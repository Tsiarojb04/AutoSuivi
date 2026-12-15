import { useEffect, useState } from 'react';
import type { AppState, NewMaintenance, QuoteLine, Role, Stage, Tab } from './types';
import { invoiceSvg, localDateISO, quoteSummary, quoteTotal, uid } from './lib/format';
import { invoiceForMaintenance } from './lib/seed';
import { loadState, resetDemo, saveState } from './lib/store';
import { STAGE_NOTES } from './lib/status';
import { BottomNav, DesktopTabs, Header } from './components/Chrome';
import { Icon } from './components/ui';
import { Dashboard } from './views/Dashboard';
import { Repair } from './views/Repair';
import { Logbook } from './views/Logbook';
import { Garage } from './views/Garage';

type Toast = { text: string; tone: 'success' | 'info'; id: number };

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [tab, setTab] = useState<Tab>(() =>
    state.role === 'garage' ? 'garage' : 'home',
  );
  const [toast, setToast] = useState<Toast | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tab, state.role]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const notify = (text: string, tone: Toast['tone'] = 'success') => {
    setToast({ text, tone, id: Date.now() });
  };

  const mutate = (recipe: (draft: AppState) => void) => {
    setState((previous) => {
      const draft = structuredClone(previous);
      recipe(draft);
      return draft;
    });
  };

  const navigate = (next: Tab) => {
    setTab(next);
    const nextRole: Role = next === 'garage' ? 'garage' : 'driver';
    if (state.role !== nextRole) {
      mutate((draft) => {
        draft.role = nextRole;
      });
    }
  };

  const changeRole = (role: Role) => {
    mutate((draft) => {
      draft.role = role;
    });
    if (role === 'garage') setTab('garage');
    else if (tab === 'garage') setTab('home');
  };

  const primary = state.vehicles.find((vehicle) => vehicle.primary) ?? state.vehicles[0];
  const garageVehicles = state.vehicles.filter((vehicle) => !vehicle.archivedAt);
  const logbookEntries = [...state.maintenance]
    .filter((entry) => entry.vehicleId === primary.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const setStage = (vehicleId: string, stage: Stage) => {
    const current = state.vehicles.find((vehicle) => vehicle.id === vehicleId);
    if (!current || current.stage === stage) return;
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === vehicleId);
      if (!vehicle) return;
      vehicle.stage = stage;
      vehicle.stageEvents = vehicle.stageEvents.filter((event) => event.stage < stage);
      if (stage > 0) {
        const typed = stage as 1 | 2 | 3 | 4;
        vehicle.stageEvents.push({
          stage: typed,
          at: new Date().toISOString(),
          note: STAGE_NOTES[typed],
        });
      }
      if (stage < 4) vehicle.archivedAt = undefined;
    });
    notify(
      stage === 4
        ? 'Véhicule marqué prêt. Le client peut venir le récupérer.'
        : stage === 0
          ? 'Véhicule remis en attente.'
          : 'Étape mise à jour — le client voit le changement en direct.',
    );
  };

  const addQuoteLine = (vehicleId: string, label: string, amount: number) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === vehicleId);
      if (!vehicle) return;
      vehicle.quoteLines.push({ id: uid('q'), label, amount });
    });
    notify('Ligne ajoutée au devis.');
  };

  const updateQuoteLine = (
    vehicleId: string,
    lineId: string,
    patch: Partial<Pick<QuoteLine, 'label' | 'amount'>>,
  ) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === vehicleId);
      const line = vehicle?.quoteLines.find((item) => item.id === lineId);
      if (!line) return;
      Object.assign(line, patch);
    });
  };

  const deleteQuoteLine = (vehicleId: string, lineId: string) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === vehicleId);
      if (!vehicle) return;
      vehicle.quoteLines = vehicle.quoteLines.filter((line) => line.id !== lineId);
    });
    notify('Ligne supprimée du devis.', 'info');
  };

  const approveQuote = () => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === primary.id);
      if (!vehicle) return;
      vehicle.quoteApprovedAt = new Date().toISOString();
    });
    notify('Devis approuvé. Le garage est informé.');
  };

  const askQuestion = (text: string) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === primary.id);
      if (!vehicle) return;
      vehicle.messages.push({ id: uid('msg'), from: 'client', text, at: new Date().toISOString() });
    });
    notify('Votre question a été envoyée au garage.');
  };

  const sendGarageMessage = (vehicleId: string, text: string) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.id === vehicleId);
      if (!vehicle) return;
      vehicle.messages.push({ id: uid('msg'), from: 'garage', text, at: new Date().toISOString() });
    });
    notify('Message envoyé au client.', 'info');
  };

  const addMaintenance = (input: NewMaintenance) => {
    mutate((draft) => {
      const vehicle = draft.vehicles.find((item) => item.primary) ?? draft.vehicles[0];
      const invoice = invoiceForMaintenance(draft, vehicle, {
        date: input.date,
        service: input.service,
        garage: input.garage,
        amount: input.amount,
        km: input.km,
        photo: input.photo,
      });
      draft.maintenance = [
        {
          id: uid('m'),
          vehicleId: vehicle.id,
          date: input.date,
          km: input.km,
          service: input.service,
          garage: input.garage,
          amount: input.amount,
          invoice,
        },
        ...draft.maintenance,
      ];
    });
    notify("Entretien ajouté à votre carnet d'entretien.");
  };

  const closeRepair = (vehicleId: string) => {
    const vehicle = state.vehicles.find((item) => item.id === vehicleId);
    if (!vehicle || vehicle.stage !== 4 || vehicle.archivedAt) return;
    const total = quoteTotal(vehicle.quoteLines);
    const summary = quoteSummary(vehicle.quoteLines) || 'Réparation au garage';
    mutate((draft) => {
      const target = draft.vehicles.find((item) => item.id === vehicleId);
      if (!target) return;
      const date = localDateISO();
      const reference = `FA-${date.slice(0, 4)}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      const service = `Réparation — ${summary}`;
      const invoice = {
        reference,
        title: `Facture — ${service}`,
        dataUrl: invoiceSvg({
          reference,
          date,
          service,
          garage: target.garageName,
          client: target.clientName,
          vehicle: target.model,
          plate: target.plate,
          km: target.km,
          lines: target.quoteLines.map((line) => ({ label: line.label, amount: line.amount })),
          total,
        }),
      };
      draft.maintenance = [
        {
          id: uid('m'),
          vehicleId: target.id,
          date,
          km: target.km,
          service,
          garage: target.garageName,
          amount: total,
          invoice,
        },
        ...draft.maintenance,
      ];
      target.archivedAt = new Date().toISOString();
    });
    notify('Réparation clôturée. La facture est archivée dans le carnet du client.');
  };

  const openAddInvoice = () => {
    navigate('logbook');
    setAddOpen(true);
  };

  const handleReset = () => {
    if (
      !window.confirm(
        'Réinitialiser la démonstration ? Les modifications enregistrées sur cet appareil seront effacées.',
      )
    ) {
      return;
    }
    const fresh = resetDemo();
    fresh.role = 'garage';
    setState(fresh);
    setTab('garage');
    setAddOpen(false);
    notify('Démonstration réinitialisée.', 'info');
  };

  return (
    <div className="app">
      <Header role={state.role} onRoleChange={changeRole} />
      <DesktopTabs activeTab={tab} role={state.role} onNavigate={navigate} />

      <main className="shell app-main" id="main">
        {state.role === 'garage' ? (
          <Garage
            vehicles={garageVehicles}
            onStage={setStage}
            onAddLine={addQuoteLine}
            onUpdateLine={updateQuoteLine}
            onDeleteLine={deleteQuoteLine}
            onMessage={sendGarageMessage}
            onCloseRepair={closeRepair}
            onReset={handleReset}
          />
        ) : tab === 'repair' ? (
          <Repair
            vehicle={primary}
            onApprove={approveQuote}
            onAsk={askQuestion}
            onNavigate={navigate}
          />
        ) : tab === 'logbook' ? (
          <Logbook
            vehicle={primary}
            entries={logbookEntries}
            ownerName={state.profile.name}
            addOpen={addOpen}
            onOpenAdd={() => setAddOpen(true)}
            onCloseAdd={() => setAddOpen(false)}
            onAdd={addMaintenance}
          />
        ) : (
          <Dashboard
            state={state}
            vehicle={primary}
            onNavigate={navigate}
            onAddInvoice={openAddInvoice}
          />
        )}
      </main>

      <footer className="app-foot shell">
        <span>
          <Icon name="shield" size={15} />
          Données enregistrées sur cet appareil
        </span>
        <span>AutoSuivi · Carnet d'entretien & suivi garage</span>
      </footer>

      <BottomNav activeTab={tab} role={state.role} onNavigate={navigate} />

      {toast && (
        <div className={`toast toast--${toast.tone}`} role="status" key={toast.id}>
          <Icon name={toast.tone === 'success' ? 'checkCircle' : 'bell'} size={19} />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
