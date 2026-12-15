import type { AppState, Maintenance, Vehicle } from '../types';
import { addDays, invoiceSvg, localDateISO } from './format';

const DAY = 86_400_000;

export const STORAGE_KEY = 'autosuivi:v1';

function ago(now: Date, days: number, hours = 0): string {
  return new Date(now.getTime() - days * DAY - hours * 3_600_000).toISOString();
}

function demoInvoice(options: {
  reference: string;
  date: string;
  service: string;
  garage: string;
  amount: number;
  km: number;
  lines: { label: string; amount: number }[];
}): string {
  return invoiceSvg({
    reference: options.reference,
    date: options.date,
    service: options.service,
    garage: options.garage,
    client: 'Rabearimanana Hery',
    vehicle: 'Toyota Yaris',
    plate: '1245 TBA',
    km: options.km,
    lines: options.lines,
    total: options.amount,
  });
}

export function createSeedState(): AppState {
  const now = new Date();
  const garageName = 'Garage Analakely Auto';

  const pastMaintenance: Maintenance[] = [
    {
      id: 'm-vidange',
      vehicleId: 'v-yaris',
      date: '2026-06-15',
      km: 78_500,
      service: 'Vidange & filtre à huile',
      garage: 'Garage Analakely Auto',
      amount: 95_000,
      invoice: {
        reference: 'FA-2026-0612',
        title: 'Facture — Vidange & filtre à huile',
        dataUrl: demoInvoice({
          reference: 'FA-2026-0612',
          date: '2026-06-15',
          service: 'Vidange & filtre à huile',
          garage: 'Garage Analakely Auto',
          amount: 95_000,
          km: 78_500,
          lines: [
            { label: 'Huile moteur 5W-30 (4 L)', amount: 65_000 },
            { label: 'Filtre à huile', amount: 15_000 },
            { label: "Main-d'œuvre", amount: 15_000 },
          ],
        }),
      },
    },
    {
      id: 'm-pneus',
      vehicleId: 'v-yaris',
      date: '2026-02-12',
      km: 72_300,
      service: 'Remplacement des pneus avant',
      garage: 'Garage Ankorondrano Pneus',
      amount: 340_000,
      invoice: {
        reference: 'FA-2026-0189',
        title: 'Facture — Remplacement des pneus avant',
        dataUrl: demoInvoice({
          reference: 'FA-2026-0189',
          date: '2026-02-12',
          service: 'Remplacement des pneus avant',
          garage: 'Garage Ankorondrano Pneus',
          amount: 340_000,
          km: 72_300,
          lines: [
            { label: 'Pneu 175/65 R15 (x2)', amount: 280_000 },
            { label: 'Montage et équilibrage', amount: 40_000 },
            { label: 'Valves neuves', amount: 20_000 },
          ],
        }),
      },
    },
    {
      id: 'm-freins',
      vehicleId: 'v-yaris',
      date: '2025-09-05',
      km: 64_100,
      service: 'Contrôle technique & freins arrière',
      garage: 'Garage Analakely Auto',
      amount: 180_000,
      invoice: {
        reference: 'FA-2025-4271',
        title: 'Facture — Contrôle technique & freins arrière',
        dataUrl: demoInvoice({
          reference: 'FA-2025-4271',
          date: '2025-09-05',
          service: 'Contrôle technique & freins arrière',
          garage: 'Garage Analakely Auto',
          amount: 180_000,
          km: 64_100,
          lines: [
            { label: 'Contrôle technique', amount: 60_000 },
            { label: 'Plaquettes de frein arrière', amount: 90_000 },
            { label: "Main-d'œuvre", amount: 30_000 },
          ],
        }),
      },
    },
  ];

  const yaris: Vehicle = {
    id: 'v-yaris',
    model: 'Toyota Yaris',
    plate: '1245 TBA',
    km: 84_215,
    clientName: 'Rabearimanana Hery',
    garageName,
    stage: 3,
    primary: true,
    stageEvents: [
      {
        stage: 1,
        at: ago(now, 2, 2),
        note: 'Véhicule réceptionné. Le garagiste a vérifié les freins et la vidange : les plaquettes avant sont usées.',
      },
      {
        stage: 2,
        at: ago(now, 1, 1),
        note: 'Les pièces sont commandées et livrées au garage.',
      },
      {
        stage: 3,
        at: ago(now, 0, 3),
        note: 'La réparation est en cours. Le mécanicien remplace les plaquettes et réalise la vidange.',
      },
    ],
    quoteLines: [
      { id: 'q-vidange', label: 'Vidange moteur + filtre à huile', amount: 95_000 },
      { id: 'q-plaquettes', label: 'Plaquettes de frein avant (jeu)', amount: 210_000 },
      { id: 'q-filtre', label: 'Filtre à air', amount: 45_000 },
      { id: 'q-disques', label: 'Disques de frein avant (x2)', amount: 320_000 },
      { id: 'q-mo', label: "Main-d'œuvre (2 heures)", amount: 80_000 },
    ],
    messages: [
      {
        id: 'msg-info',
        from: 'garage',
        text: "Bonjour M. Hery, les pièces sont arrivées. La réparation commence aujourd'hui.",
        at: ago(now, 1, 1),
      },
    ],
  };

  const clio: Vehicle = {
    id: 'v-clio',
    model: 'Renault Clio',
    plate: '3621 TAA',
    km: 112_480,
    clientName: 'Rasoanaivo Miora',
    garageName,
    stage: 1,
    stageEvents: [
      {
        stage: 1,
        at: ago(now, 0, 4),
        note: 'Véhicule réceptionné. Le garage effectue un diagnostic avant le devis.',
      },
    ],
    quoteLines: [
      { id: 'q-diag', label: 'Diagnostic complet', amount: 40_000 },
      { id: 'q-batterie', label: 'Remplacement de la batterie', amount: 180_000 },
    ],
    messages: [],
  };

  const plan = {
    label: 'Vidange & filtres',
    dueDate: localDateISO(addDays(now, 15)),
    lastKm: 80_000,
    dueKm: 85_000,
  };

  return {
    version: 1,
    role: 'driver',
    profile: { name: 'Rabearimanana Hery' },
    vehicles: [yaris, clio],
    maintenance: pastMaintenance,
    servicePlan: plan,
  };
}

export function invoiceForMaintenance(
  state: AppState,
  vehicle: Vehicle,
  options: {
    date: string;
    service: string;
    garage: string;
    amount: number;
    km: number;
    photo?: string;
  },
): Maintenance['invoice'] {
  const reference = `FAC-${options.date.slice(0, 4)}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const dataUrl =
    options.photo ??
    invoiceSvg({
      reference,
      date: options.date,
      service: options.service,
      garage: options.garage,
      client: state.profile.name,
      vehicle: vehicle.model,
      plate: vehicle.plate,
      km: options.km,
      lines: [{ label: options.service, amount: options.amount }],
      total: options.amount,
    });
  return {
    reference,
    title: options.photo ? `Photo de facture — ${options.service}` : `Facture — ${options.service}`,
    dataUrl,
  };
}


