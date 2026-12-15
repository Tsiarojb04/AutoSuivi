import { useState, type FormEvent } from 'react';
import type { QuoteLine, Stage, Vehicle } from '../types';
import { formatAr, formatKm, initials, quoteTotal, timeAgo } from '../lib/format';
import { GARAGE_STAGES, statusFor } from '../lib/status';
import { Icon, StatusBadge } from '../components/ui';

interface GarageProps {
  vehicles: Vehicle[];
  onStage: (vehicleId: string, stage: Stage) => void;
  onAddLine: (vehicleId: string, label: string, amount: number) => void;
  onUpdateLine: (
    vehicleId: string,
    lineId: string,
    patch: Partial<Pick<QuoteLine, 'label' | 'amount'>>,
  ) => void;
  onDeleteLine: (vehicleId: string, lineId: string) => void;
  onMessage: (vehicleId: string, text: string) => void;
  onCloseRepair: (vehicleId: string) => void;
  onReset: () => void;
}

export function Garage({
  vehicles,
  onStage,
  onAddLine,
  onUpdateLine,
  onDeleteLine,
  onMessage,
  onCloseRepair,
  onReset,
}: GarageProps) {
  const ready = vehicles.filter((vehicle) => vehicle.stage === 4).length;
  const pending = vehicles.filter(
    (vehicle) => vehicle.stage < 4 && !vehicle.quoteApprovedAt,
  ).length;

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Espace garagiste</p>
        <div className="view-head-row">
          <div>
            <h1>Atelier en direct</h1>
            <p>Un clic suffit : le client voit l'avancement immédiatement sur son téléphone.</p>
          </div>
          <span className="live-chip live-chip--lg">
            <i aria-hidden="true" /> Synchronisé
          </span>
        </div>
      </div>

      <div className="garage-stats">
        <div className="stat-tile">
          <span>Véhicules à l'atelier</span>
          <strong>{vehicles.length}</strong>
        </div>
        <div className="stat-tile stat-tile--emerald">
          <span>Prêts à récupérer</span>
          <strong>{ready}</strong>
        </div>
        <div className="stat-tile stat-tile--amber">
          <span>Devis à valider</span>
          <strong>{pending}</strong>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <section className="card empty-state">
          <span className="empty-icon">
            <Icon name="garage" size={28} />
          </span>
          <h2>Aucun véhicule à l'atelier</h2>
          <p>Tous les véhicules sont clôturés et archivés dans les carnets des clients.</p>
          <button type="button" className="btn btn--primary" onClick={onReset}>
            <Icon name="refresh" size={18} />
            Réinitialiser la démo
          </button>
        </section>
      ) : (
        <div className="gcard-list">
          {vehicles.map((vehicle) => (
            <GarageVehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onStage={onStage}
              onAddLine={onAddLine}
              onUpdateLine={onUpdateLine}
              onDeleteLine={onDeleteLine}
              onMessage={onMessage}
              onCloseRepair={onCloseRepair}
            />
          ))}
        </div>
      )}

      <div className="garage-footer">
        <p>
          <Icon name="shield" size={16} />
          Toutes les modifications sont enregistrées sur cet appareil et visibles dans l'espace
          automobiliste.
        </p>
        <button type="button" className="link" onClick={onReset}>
          <Icon name="refresh" size={14} />
          Réinitialiser la démo
        </button>
      </div>
    </div>
  );
}

function GarageVehicleCard({
  vehicle,
  onStage,
  onAddLine,
  onUpdateLine,
  onDeleteLine,
  onMessage,
  onCloseRepair,
}: {
  vehicle: Vehicle;
  onStage: GarageProps['onStage'];
  onAddLine: GarageProps['onAddLine'];
  onUpdateLine: GarageProps['onUpdateLine'];
  onDeleteLine: GarageProps['onDeleteLine'];
  onMessage: GarageProps['onMessage'];
  onCloseRepair: GarageProps['onCloseRepair'];
}) {
  const [newLabel, setNewLabel] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [lineError, setLineError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);

  const total = quoteTotal(vehicle.quoteLines);
  const status = statusFor(vehicle.stage);
  const clientQuestions = vehicle.messages.filter((item) => item.from === 'client');
  const lastGarageMessage = [...vehicle.messages]
    .reverse()
    .find((item) => item.from === 'garage');
  const primary = vehicle.primary;

  const submitLine = (event: FormEvent) => {
    event.preventDefault();
    const label = newLabel.trim();
    const amount = Number(newAmount);
    if (!label) {
      setLineError('Écrivez un libellé simple.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setLineError('Indiquez un montant en Ariary.');
      return;
    }
    onAddLine(vehicle.id, label, amount);
    setNewLabel('');
    setNewAmount('');
    setLineError('');
  };

  const submitMessage = (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    onMessage(vehicle.id, text);
    setMessage('');
  };

  return (
    <article className={`gcard ${vehicle.stage === 4 ? 'gcard--ready' : ''}`}>
      <header className="gcard-head">
        <span className="avatar" aria-hidden="true">
          {initials(vehicle.clientName)}
        </span>
        <div className="gcard-id">
          <h2>
            {vehicle.model}
            <span className="plate plate--sm">{vehicle.plate}</span>
          </h2>
          <p>
            {vehicle.clientName} · {formatKm(vehicle.km)}
            {primary && <span className="tag-primary">Véhicule de démo</span>}
          </p>
        </div>
        <StatusBadge stage={vehicle.stage} />
      </header>

      <div className="gcard-grid">
        <section className="gcard-panel">
          <p className="panel-label">Étape des travaux</p>
          <div className="stage-picker" role="group" aria-label="Étape des travaux">
            {GARAGE_STAGES.map((item, index) => {
              const isActive = vehicle.stage === item.stage;
              const isDone = vehicle.stage > item.stage;
              return (
                <button
                  key={item.stage}
                  type="button"
                  className={isActive ? 'is-active' : isDone ? 'is-done' : ''}
                  aria-pressed={isActive}
                  onClick={() => onStage(vehicle.id, item.stage)}
                >
                  <span className="stage-num">
                    {isDone ? <Icon name="check" size={13} /> : index + 1}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {vehicle.stage > 0 && (
            <button
              type="button"
              className="link link--muted stage-reset"
              onClick={() => onStage(vehicle.id, 0)}
            >
              Remettre en attente
            </button>
          )}

          <div className="gcard-info">
            <p className="panel-label">
              <Icon name="clock" size={14} />
              État côté client
            </p>
            <p className="gcard-info-text">{status.detail}</p>
          </div>

          <div className="gcard-questions">
            <div className="panel-head">
              <p className="panel-label">
                <Icon name="message" size={14} />
                Questions du client
              </p>
              {clientQuestions.length > 0 && (
                <span className="count-pill">{clientQuestions.length}</span>
              )}
            </div>
            {clientQuestions.length === 0 ? (
              <p className="muted small">Aucune question pour le moment.</p>
            ) : (
              <ul className="question-list">
                {clientQuestions.slice(-2).map((question) => (
                  <li key={question.id}>
                    <p>{question.text}</p>
                    <span>{timeAgo(question.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="gcard-panel">
          <div className="panel-head">
            <p className="panel-label">Devis</p>
            <strong className="quote-editor-total">{formatAr(total)}</strong>
          </div>

          {vehicle.quoteApprovedAt && (
            <p className="quote-ok">
              <Icon name="checkCircle" size={16} />
              Devis approuvé par le client
            </p>
          )}

          <div className="quote-editor">
            {vehicle.quoteLines.map((line) => (
              <div className="qline-edit" key={line.id}>
                <input
                  value={line.label}
                  aria-label={`Libellé de la ligne ${line.label}`}
                  onChange={(event) =>
                    onUpdateLine(vehicle.id, line.id, { label: event.target.value })
                  }
                />
                <div className="amount-input">
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={line.amount}
                    aria-label={`Montant de la ligne ${line.label}`}
                    onChange={(event) =>
                      onUpdateLine(vehicle.id, line.id, { amount: Number(event.target.value) })
                    }
                  />
                  <span>Ar</span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Supprimer la ligne ${line.label}`}
                  onClick={() => onDeleteLine(vehicle.id, line.id)}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}

            <form className="qline-add" onSubmit={submitLine}>
              <input
                value={newLabel}
                onChange={(event) => {
                  setNewLabel(event.target.value);
                  setLineError('');
                }}
                placeholder="Nouvelle ligne (ex. Vidange)"
                aria-label="Libellé de la nouvelle ligne"
              />
              <div className="amount-input">
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={newAmount}
                  onChange={(event) => {
                    setNewAmount(event.target.value);
                    setLineError('');
                  }}
                  placeholder="Montant"
                  aria-label="Montant de la nouvelle ligne"
                />
                <span>Ar</span>
              </div>
              <button type="submit" className="icon-btn icon-btn--add" aria-label="Ajouter la ligne">
                <Icon name="plus" size={18} />
              </button>
            </form>
            {lineError && (
              <p className="form-error form-error--inline">
                <Icon name="alert" size={14} />
                {lineError}
              </p>
            )}
          </div>

          <form className="message-row" onSubmit={submitMessage}>
            <label className="sr-only" htmlFor={`message-${vehicle.id}`}>
              Message au client
            </label>
            <input
              id={`message-${vehicle.id}`}
              value={message}
              maxLength={400}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Laisser un message au client..."
            />
            <button
              type="submit"
              className="btn btn--navy btn--sm"
              disabled={!message.trim()}
            >
              <Icon name="send" size={16} />
              Envoyer
            </button>
          </form>

          {lastGarageMessage && (
            <p className="last-message-preview">
              <Icon name="message" size={14} />
              <span>« {lastGarageMessage.text} »</span>
              <small>{timeAgo(lastGarageMessage.at)}</small>
            </p>
          )}
        </section>
      </div>

      {vehicle.stage === 4 && (
        <div className="close-panel">
          <div className="close-panel-copy">
            <span className="close-icon">
              <Icon name="checkCircle" size={24} />
            </span>
            <div>
              <strong>Véhicule prêt à récupérer</strong>
              <span>Clôturez la réparation pour archiver la facture dans le carnet du client.</span>
            </div>
          </div>
          {confirmClose ? (
            <div className="close-actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setConfirmClose(false)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn--success btn--sm"
                onClick={() => onCloseRepair(vehicle.id)}
              >
                <Icon name="check" size={16} />
                Confirmer la clôture
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--success"
              onClick={() => setConfirmClose(true)}
            >
              <Icon name="check" size={18} />
              Clôturer et archiver
            </button>
          )}
        </div>
      )}
    </article>
  );
}
