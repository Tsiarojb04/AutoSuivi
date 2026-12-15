import { useEffect, useState, type FormEvent } from 'react';
import type { Maintenance, NewMaintenance, Vehicle } from '../types';
import {
  dayBadge,
  fileToDataUrl,
  formatAr,
  formatDate,
  formatKm,
  formatShortDate,
  localDateISO,
} from '../lib/format';
import { Icon, InvoiceViewer, Modal } from '../components/ui';

interface LogbookProps {
  vehicle: Vehicle;
  entries: Maintenance[];
  ownerName: string;
  addOpen: boolean;
  onOpenAdd: () => void;
  onCloseAdd: () => void;
  onAdd: (entry: NewMaintenance) => void;
}

export function Logbook({
  vehicle,
  entries,
  ownerName,
  addOpen,
  onOpenAdd,
  onCloseAdd,
  onAdd,
}: LogbookProps) {
  const [invoice, setInvoice] = useState<Maintenance | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const [date, setDate] = useState(localDateISO());
  const [km, setKm] = useState(String(vehicle.km));
  const [service, setService] = useState('');
  const [garage, setGarage] = useState(vehicle.garageName);
  const [amount, setAmount] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!addOpen) return;
    setDate(localDateISO());
    setKm(String(vehicle.km));
    setService('');
    setGarage(vehicle.garageName);
    setAmount('');
    setPhoto(undefined);
    setError('');
    setBusy(false);
  }, [addOpen, vehicle.km, vehicle.garageName]);

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      setPhoto(await fileToDataUrl(file));
    } catch {
      setError("Impossible de lire cette image. Choisissez une photo ou un scan.");
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const label = service.trim();
    if (!label) {
      setError('Indiquez la prestation réalisée.');
      return;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      setError('Indiquez un montant valide en Ariary.');
      return;
    }
    onAdd({
      date,
      km: Number(km) || vehicle.km,
      service: label,
      garage: garage.trim() || vehicle.garageName,
      amount: numericAmount,
      photo,
    });
    onCloseAdd();
  };

  return (
    <div className="view">
      <div className="view-head">
        <div className="view-head-row">
          <div>
            <p className="eyebrow">Carnet d'entretien</p>
            <h1>Carnet & factures</h1>
            <p>
              {vehicle.model} · {vehicle.plate} · {formatKm(vehicle.km)}
            </p>
          </div>
          <div className="head-actions">
            <button type="button" className="btn btn--ghost" onClick={() => setExportOpen(true)}>
              <Icon name="printer" size={18} />
              Exporter
            </button>
            <button type="button" className="btn btn--primary" onClick={onOpenAdd}>
              <Icon name="plus" size={18} />
              Ajouter
            </button>
          </div>
        </div>
      </div>

      <div className="log-stats">
        <div className="stat-tile">
          <span>Interventions</span>
          <strong>{entries.length}</strong>
        </div>
        <div className="stat-tile">
          <span>Total dépensé</span>
          <strong>{formatAr(total)}</strong>
        </div>
        <div className="stat-tile">
          <span>Dernière visite</span>
          <strong>{entries[0] ? formatShortDate(entries[0].date) : '—'}</strong>
        </div>
      </div>

      <section className="card logbook-card">
        <div className="card-head">
          <span className="card-kicker">Historique chronologique</span>
          <span className="muted small">Factures incluses</span>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state empty-state--inline">
            <span className="empty-icon">
              <Icon name="book" size={26} />
            </span>
            <h2>Votre carnet est vide</h2>
            <p>Ajoutez votre premier entretien pour garder une trace de chaque facture.</p>
            <button type="button" className="btn btn--primary" onClick={onOpenAdd}>
              <Icon name="plus" size={18} />
              Ajouter un entretien
            </button>
          </div>
        ) : (
          <ul className="log-list">
            {entries.map((entry) => {
              const badge = dayBadge(entry.date);
              return (
                <li className="log-item" key={entry.id}>
                  <div className="date-block" aria-hidden="true">
                    <strong>{badge.day}</strong>
                    <span>{badge.month}</span>
                    <small>{badge.year}</small>
                  </div>

                  <button
                    type="button"
                    className="log-thumb"
                    onClick={() => setInvoice(entry)}
                    aria-label={`Voir la facture — ${entry.service}`}
                  >
                    <img src={entry.invoice.dataUrl} alt="" loading="lazy" />
                    <span className="log-thumb-zoom">
                      <Icon name="file" size={14} />
                    </span>
                  </button>

                  <div className="log-copy">
                    <h3>{entry.service}</h3>
                    <p>
                      {entry.garage} · {formatKm(entry.km)}
                    </p>
                    <p className="log-ref">Facture {entry.invoice.reference}</p>
                  </div>

                  <div className="log-right">
                    <span className="log-amount">{formatAr(entry.amount)}</span>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm btn--invoice"
                      onClick={() => setInvoice(entry)}
                    >
                      <Icon name="file" size={16} />
                      Voir la facture
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="logbook-note">
        <Icon name="shield" size={16} />
        Vos factures sont conservées sur cet appareil. Pensez à exporter votre carnet avant de vendre
        le véhicule.
      </p>

      <Modal open={addOpen} onClose={onCloseAdd} label="Ajouter un entretien" className="modal--form">
        <div className="modal-head">
          <p className="eyebrow">Carnet d'entretien</p>
          <h2>Ajouter un entretien</h2>
          <p className="muted">Enregistrez une intervention passée et sa facture photo.</p>
        </div>

        <form className="form" onSubmit={submit}>
          <div className="form-grid">
            <div className="field field--wide">
              <label htmlFor="service">Prestation</label>
              <input
                id="service"
                list="service-types"
                value={service}
                onChange={(event) => setService(event.target.value)}
                placeholder="Ex. Vidange & filtres"
                autoComplete="off"
                required
              />
              <datalist id="service-types">
                <option value="Vidange & filtres" />
                <option value="Freins" />
                <option value="Pneus" />
                <option value="Révision" />
                <option value="Contrôle technique" />
                <option value="Batterie" />
                <option value="Climatisation" />
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                max={localDateISO()}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="km">Kilométrage</label>
              <div className="input-suffix">
                <input
                  id="km"
                  type="number"
                  min={0}
                  step={1}
                  value={km}
                  onChange={(event) => setKm(event.target.value)}
                  required
                />
                <span>km</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="garage">Garage</label>
              <input
                id="garage"
                value={garage}
                onChange={(event) => setGarage(event.target.value)}
                placeholder="Nom du garage"
              />
            </div>

            <div className="field">
              <label htmlFor="amount">Montant payé</label>
              <div className="input-suffix">
                <input
                  id="amount"
                  type="number"
                  min={0}
                  step={500}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0"
                  required
                />
                <span>Ar</span>
              </div>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Photo de la facture</span>
            <label className={`upload ${photo ? 'upload--filled' : ''}`}>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
              {photo ? (
                <>
                  <img src={photo} alt="Aperçu de la facture ajoutée" />
                  <span className="upload-action">
                    <Icon name="camera" size={16} />
                    Changer la photo
                  </span>
                </>
              ) : (
                <>
                  <span className="upload-icon">
                    <Icon name="camera" size={24} />
                  </span>
                  <strong>{busy ? 'Préparation de la photo…' : 'Ajouter une photo'}</strong>
                  <span>Prenez le reçu en photo ou importez un scan</span>
                </>
              )}
            </label>
            <p className="field-help">
              {photo
                ? 'La photo sera liée à cette intervention.'
                : 'Sans photo, une facture propre est générée automatiquement.'}
            </p>
          </div>

          {error && (
            <p className="form-error">
              <Icon name="alert" size={16} />
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onCloseAdd}>
              Annuler
            </button>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              <Icon name="check" size={18} />
              {busy ? 'Préparation…' : "Enregistrer l'entretien"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        label="Récapitulatif du carnet d'entretien"
        className="modal--export"
      >
        <div className="export-sheet">
          <header className="export-head">
            <div>
              <span className="export-brand">AutoSuivi</span>
              <p>Carnet d'entretien numérique</p>
            </div>
            <div className="export-vehicle">
              <strong>{vehicle.model}</strong>
              <span>
                {vehicle.plate} · {formatKm(vehicle.km)}
              </span>
            </div>
          </header>

          <div className="export-owner">
            <span>Propriétaire</span>
            <strong>{ownerName}</strong>
          </div>

          <table className="export-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Prestation</th>
                <th>Garage</th>
                <th className="right">Kilométrage</th>
                <th className="right">Montant</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatShortDate(entry.date)}</td>
                  <td>{entry.service}</td>
                  <td>{entry.garage}</td>
                  <td className="right">{formatKm(entry.km)}</td>
                  <td className="right">{formatAr(entry.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="export-total">
            <span>Total des entretiens</span>
            <strong>{formatAr(total)}</strong>
          </div>

          <footer className="export-foot">
            Récapitulatif généré le {formatDate(localDateISO())} avec AutoSuivi. Document remis pour
            information lors de la vente du véhicule.
          </footer>
        </div>

        <div className="modal-actions print-hide">
          <button type="button" className="btn btn--ghost" onClick={() => setExportOpen(false)}>
            Fermer
          </button>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            <Icon name="printer" size={18} />
            Imprimer / Enregistrer en PDF
          </button>
        </div>
        <p className="print-note print-hide">
          Dans la fenêtre d'impression, choisissez « Enregistrer en PDF » pour partager ce
          récapitulatif.
        </p>
      </Modal>

      <InvoiceViewer entry={invoice} onClose={() => setInvoice(null)} />
    </div>
  );
}
