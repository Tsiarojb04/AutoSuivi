import { useState } from 'react';
import type { AppState, Maintenance, Tab, Vehicle } from '../types';
import {
  daysUntil,
  formatAr,
  formatDate,
  formatKm,
  formatNumber,
  timeAgo,
} from '../lib/format';
import { statusFor } from '../lib/status';
import { ButtonIconNext, Icon, InvoiceViewer, StatusBadge } from '../components/ui';
import { CarArt } from '../components/Chrome';

interface DashboardProps {
  state: AppState;
  vehicle: Vehicle;
  onNavigate: (tab: Tab) => void;
  onAddInvoice: () => void;
}

export function Dashboard({ state, vehicle, onNavigate, onAddInvoice }: DashboardProps) {
  const [invoice, setInvoice] = useState<Maintenance | null>(null);

  const entries = [...state.maintenance]
    .filter((entry) => entry.vehicleId === vehicle.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latest = entries[0];
  const status = statusFor(vehicle.stage);
  const lastEvent = vehicle.stageEvents[vehicle.stageEvents.length - 1];
  const garageMessage = [...vehicle.messages].reverse().find((message) => message.from === 'garage');
  const firstName = state.profile.name.split(/\s+/).filter(Boolean).pop() ?? state.profile.name;

  const plan = state.servicePlan;
  const progress = Math.max(
    0,
    Math.min(100, ((vehicle.km - plan.lastKm) / (plan.dueKm - plan.lastKm)) * 100),
  );
  const days = daysUntil(plan.dueDate);
  const kmLeft = Math.max(0, plan.dueKm - vehicle.km);

  const whenLabel =
    days > 0
      ? `dans ${days} jour${days > 1 ? 's' : ''}`
      : days === 0
        ? "aujourd'hui"
        : `en retard de ${Math.abs(days)} jour${Math.abs(days) > 1 ? 's' : ''}`;

  return (
    <div className="view">
      <section className="hero">
        <span className="hero-glow hero-glow--one" aria-hidden="true" />
        <span className="hero-glow hero-glow--two" aria-hidden="true" />
        <CarArt className="hero-car" />
        <div className="hero-content">
          <p className="hero-hello">
            Bonjour {firstName} <span aria-hidden="true">👋</span>
          </p>
          <div className="hero-title-row">
            <div>
              <h1>{vehicle.model}</h1>
              <p className="hero-plate">
                <Icon name="car" size={16} />
                {vehicle.plate} · Ma voiture
              </p>
            </div>
            <StatusBadge stage={vehicle.stage} />
          </div>
          <div className="hero-bottom">
            <div className="hero-km">
              <span>Kilométrage actuel</span>
              <strong>
                {formatNumber(vehicle.km)} <small>km</small>
              </strong>
            </div>
            <p className="hero-garage">
              <Icon name="garage" size={16} />
              {vehicle.garageName}
            </p>
          </div>
        </div>
      </section>

      {vehicle.archivedAt && (
        <div className="banner banner--success">
          <span className="banner-icon">
            <Icon name="checkCircle" size={22} />
          </span>
          <div>
            <strong>Réparation terminée</strong>
            <span>Votre facture est disponible dans votre carnet d'entretien.</span>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('logbook')}>
            Ouvrir le carnet
          </button>
        </div>
      )}

      <div className="dash-grid">
        <section className="card status-card">
          <div className="card-head">
            <span className="card-kicker">Statut en direct</span>
            <span className="live-chip">
              <i aria-hidden="true" /> En direct
            </span>
          </div>
          <div className={`status-main status-main--${status.tone}`}>
            <span className="status-icon" aria-hidden="true">
              <Icon
                name={vehicle.stage === 4 ? 'checkCircle' : vehicle.stage === 0 ? 'clock' : 'wrench'}
                size={24}
              />
            </span>
            <div>
              <h2>{status.label}</h2>
              <p>
                {vehicle.archivedAt
                  ? 'Réparation clôturée par le garage.'
                  : status.detail}
              </p>
            </div>
          </div>
          {lastEvent && (
            <p className="status-updated">
              <Icon name="clock" size={14} />
              Mis à jour {timeAgo(lastEvent.at)}
            </p>
          )}
          <button type="button" className="btn btn--navy btn--block" onClick={() => onNavigate('repair')}>
            Suivre la réparation
            <Icon name="arrowRight" size={18} />
          </button>
        </section>

        <section className="card service-card">
          <div className="card-head">
            <span className="card-kicker">
              <Icon name="calendar" size={17} />
              Prochaine révision
            </span>
            {days <= 30 && <span className="badge badge--amber">À prévoir</span>}
          </div>
          <h2>{plan.label}</h2>
          <p className="service-when">
            {whenLabel.charAt(0).toUpperCase() + whenLabel.slice(1)} ou à{' '}
            <strong>{formatKm(plan.dueKm)}</strong>
          </p>
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Progression avant la prochaine révision"
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-labels">
            <span>{formatKm(plan.lastKm)}</span>
            <span className="progress-current">{formatKm(vehicle.km)}</span>
            <span>{formatKm(plan.dueKm)}</span>
          </div>
          <p className="service-note">
            <Icon name="bell" size={16} />
            {kmLeft > 0
              ? `Il vous reste ${formatNumber(kmLeft)} km avant l'échéance.`
              : "L'échéance est arrivée. Pensez à prendre rendez-vous."}
          </p>
        </section>
      </div>

      <section className="quick-grid" aria-label="Accès rapides">
        <button type="button" className="action-tile" onClick={() => onNavigate('repair')}>
          <span className="action-icon action-icon--teal" aria-hidden="true">
            <Icon name="wrench" size={22} />
          </span>
          <span className="action-text">
            <strong>Suivre la réparation</strong>
            <span>Étapes et devis en direct</span>
          </span>
          <ButtonIconNext />
        </button>
        <button type="button" className="action-tile" onClick={() => onNavigate('logbook')}>
          <span className="action-icon action-icon--navy" aria-hidden="true">
            <Icon name="book" size={22} />
          </span>
          <span className="action-text">
            <strong>Mon carnet d'entretien</strong>
            <span>
              {entries.length} intervention{entries.length > 1 ? 's' : ''} archivée
              {entries.length > 1 ? 's' : ''}
            </span>
          </span>
          <ButtonIconNext />
        </button>
        <button type="button" className="action-tile" onClick={onAddInvoice}>
          <span className="action-icon action-icon--amber" aria-hidden="true">
            <Icon name="camera" size={22} />
          </span>
          <span className="action-text">
            <strong>Ajouter une facture photo</strong>
            <span>Gardez une trace de chaque reçu</span>
          </span>
          <ButtonIconNext />
        </button>
      </section>

      {garageMessage && (
        <section className="card garage-message-card">
          <span className="message-avatar" aria-hidden="true">
            <Icon name="wrench" size={19} />
          </span>
          <div className="garage-message-body">
            <p className="card-kicker">
              Message du garage
              <span>{timeAgo(garageMessage.at)}</span>
            </p>
            <p className="garage-message-text">« {garageMessage.text} »</p>
          </div>
          <button type="button" className="link" onClick={() => onNavigate('repair')}>
            Répondre
          </button>
        </section>
      )}

      {latest && (
        <section className="card last-service">
          <div className="card-head">
            <span className="card-kicker">Mon dernier entretien</span>
            <button type="button" className="link" onClick={() => onNavigate('logbook')}>
              Voir tout le carnet
            </button>
          </div>
          <div className="last-service-row">
            <span className="last-service-icon" aria-hidden="true">
              <Icon name="file" size={20} />
            </span>
            <div className="last-service-copy">
              <h3>{latest.service}</h3>
              <p>
                {formatDate(latest.date)} · {formatKm(latest.km)} · {latest.garage}
              </p>
            </div>
            <span className="last-service-amount">{formatAr(latest.amount)}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setInvoice(latest)}>
              <Icon name="file" size={16} />
              Voir la facture
            </button>
          </div>
        </section>
      )}

      <InvoiceViewer entry={invoice} onClose={() => setInvoice(null)} />
    </div>
  );
}
