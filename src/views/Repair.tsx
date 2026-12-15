import { useState, type FormEvent } from 'react';
import type { Tab, Vehicle } from '../types';
import {
  formatAr,
  formatDateTime,
  quoteTotal,
  timeAgo,
} from '../lib/format';
import { statusFor, timelineFor } from '../lib/status';
import { Icon, StatusBadge } from '../components/ui';

interface RepairProps {
  vehicle: Vehicle;
  onApprove: () => void;
  onAsk: (text: string) => void;
  onNavigate: (tab: Tab) => void;
}

export function Repair({ vehicle, onApprove, onAsk, onNavigate }: RepairProps) {
  const [question, setQuestion] = useState('');
  const status = statusFor(vehicle.stage);
  const steps = timelineFor(vehicle);
  const total = quoteTotal(vehicle.quoteLines);
  const approved = Boolean(vehicle.quoteApprovedAt);
  const archived = Boolean(vehicle.archivedAt);

  const submitQuestion = (event: FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text) return;
    onAsk(text);
    setQuestion('');
  };

  return (
    <div className="view">
      <div className="view-head">
        <button type="button" className="back-link" onClick={() => onNavigate('home')}>
          <Icon name="arrowLeft" size={17} />
          Accueil
        </button>
        <div className="view-head-row">
          <div>
            <h1>Suivi de la réparation</h1>
            <p>
              {vehicle.model} · {vehicle.plate} · {vehicle.garageName}
            </p>
          </div>
          <StatusBadge stage={vehicle.stage} />
        </div>
      </div>

      {archived && (
        <div className="banner banner--success">
          <span className="banner-icon">
            <Icon name="checkCircle" size={22} />
          </span>
          <div>
            <strong>Réparation clôturée</strong>
            <span>La facture a été archivée dans votre carnet d'entretien.</span>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('logbook')}>
            Voir la facture
          </button>
        </div>
      )}

      <div className="repair-layout">
        <div className="repair-main">
          <section className="card timeline-card">
            <div className="card-head">
              <span className="card-kicker">Avancement des travaux</span>
              <span className="live-chip">
                <i aria-hidden="true" /> En direct
              </span>
            </div>
            <ol className="timeline">
              {steps.map((step) => (
                <li key={step.number} className={`tl-item tl-item--${step.state}`}>
                  <span className="tl-marker" aria-hidden="true">
                    <span className="tl-dot">
                      {step.state === 'done' ? <Icon name="check" size={16} /> : step.number}
                    </span>
                  </span>
                  <div className="tl-content">
                    <div className="tl-title-row">
                      <h3>{step.title}</h3>
                      {step.state === 'active' && <span className="tl-now">En cours</span>}
                    </div>
                    <p className="tl-time">
                      <Icon name="clock" size={13} />
                      {step.at ? formatDateTime(step.at) : step.state === 'todo' ? 'À venir' : 'En cours'}
                    </p>
                    <p className="tl-sub">{step.subtitle}</p>
                    {step.note && <p className="tl-note">« {step.note} »</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="card messages-card">
            <div className="card-head">
              <span className="card-kicker">Échanges avec le garage</span>
              <span className="muted small">
                {vehicle.messages.length} message{vehicle.messages.length > 1 ? 's' : ''}
              </span>
            </div>

            {vehicle.messages.length === 0 ? (
              <p className="thread-empty">
                <Icon name="message" size={18} />
                Aucun message pour le moment. Posez votre question ci-dessous.
              </p>
            ) : (
              <div className="thread">
                {vehicle.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`bubble ${message.from === 'client' ? 'bubble--client' : 'bubble--garage'}`}
                  >
                    <div className="bubble-meta">
                      <strong>{message.from === 'client' ? 'Vous' : vehicle.garageName}</strong>
                      <span>{timeAgo(message.at)}</span>
                    </div>
                    <p>{message.text}</p>
                  </div>
                ))}
              </div>
            )}

            {!archived && (
              <form className="ask-form" onSubmit={submitQuestion}>
                <label className="sr-only" htmlFor="question">
                  Votre question au garage
                </label>
                <textarea
                  id="question"
                  rows={2}
                  maxLength={400}
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Une question ? Écrivez-la ici, le garage vous répond sans appel."
                />
                <button type="submit" className="btn btn--navy" disabled={!question.trim()}>
                  <Icon name="send" size={17} />
                  Envoyer
                </button>
              </form>
            )}
          </section>
        </div>

        <aside className="card quote-card">
          <div className="card-head">
            <span className="card-kicker">Devis transparent</span>
            {archived ? (
              <span className="badge badge--emerald">
                <Icon name="check" size={13} />
                Clôturé
              </span>
            ) : approved ? (
              <span className="badge badge--emerald">
                <Icon name="check" size={13} />
                Approuvé
              </span>
            ) : (
              <span className="badge badge--slate">À valider</span>
            )}
          </div>

          <ul className="quote-lines">
            {vehicle.quoteLines.map((line) => (
              <li key={line.id}>
                <span>{line.label}</span>
                <strong>{formatAr(line.amount)}</strong>
              </li>
            ))}
          </ul>

          <div className="quote-total">
            <span>Total TTC</span>
            <strong>{formatAr(total)}</strong>
          </div>

          {archived ? (
            <p className="quote-approved">
              <Icon name="checkCircle" size={18} />
              Réparation clôturée. La facture est disponible dans votre carnet d'entretien.
            </p>
          ) : approved ? (
            <p className="quote-approved">
              <Icon name="checkCircle" size={18} />
              Devis approuvé le {formatDateTime(vehicle.quoteApprovedAt!)}. Le garage est informé.
            </p>
          ) : (
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={onApprove}
              disabled={vehicle.quoteLines.length === 0 || archived}
            >
              <Icon name="check" size={18} />
              Approuver le devis
            </button>
          )}

          <p className="quote-help">
            <Icon name="shield" size={16} />
            Prix estimé par le garage, sans frais cachés. Vous restez libre de poser vos questions.
          </p>

          <div className={`quote-status-note quote-status-note--${status.tone}`}>
            <Icon name="wrench" size={17} />
            <span>{status.detail}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
