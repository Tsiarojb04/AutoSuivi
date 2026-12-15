import type { Role, Tab } from '../types';
import { Icon, type IconName } from './ui';

export const NAV_ITEMS: { tab: Tab; label: string; shortLabel: string; icon: IconName }[] = [
  { tab: 'home', label: 'Accueil', shortLabel: 'Accueil', icon: 'home' },
  { tab: 'repair', label: 'Suivi garage', shortLabel: 'Suivi', icon: 'wrench' },
  { tab: 'logbook', label: 'Carnet & factures', shortLabel: 'Carnet', icon: 'book' },
  { tab: 'garage', label: 'Mode garagiste', shortLabel: 'Garagiste', icon: 'garage' },
];

export function Header({
  role,
  onRoleChange,
}: {
  role: Role;
  onRoleChange: (role: Role) => void;
}) {
  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="car" size={24} />
          </span>
          <span className="brand-copy">
            <span className="brand-name">AutoSuivi</span>
            <span className="brand-tag">Carnet & suivi auto</span>
          </span>
        </div>

        <div className="role-switch" role="group" aria-label="Choisir l'espace">
          <span className="role-switch-hint" aria-hidden="true">
            Je suis
          </span>
          <button
            type="button"
            className={role === 'driver' ? 'is-active' : ''}
            aria-pressed={role === 'driver'}
            onClick={() => onRoleChange('driver')}
          >
            <Icon name="user" size={17} />
            <span>Automobiliste</span>
          </button>
          <button
            type="button"
            className={role === 'garage' ? 'is-active' : ''}
            aria-pressed={role === 'garage'}
            onClick={() => onRoleChange('garage')}
          >
            <Icon name="wrench" size={17} />
            <span>Garagiste</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function DesktopTabs({
  activeTab,
  role,
  onNavigate,
}: {
  activeTab: Tab;
  role: Role;
  onNavigate: (tab: Tab) => void;
}) {
  const current: Tab = role === 'garage' ? 'garage' : activeTab;
  return (
    <div className="desktop-tabs-wrap">
      <div className="shell">
        <nav className="desktop-tabs" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.tab}
              type="button"
              className={current === item.tab ? 'is-active' : ''}
              aria-current={current === item.tab ? 'page' : undefined}
              onClick={() => onNavigate(item.tab)}
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function BottomNav({
  activeTab,
  role,
  onNavigate,
}: {
  activeTab: Tab;
  role: Role;
  onNavigate: (tab: Tab) => void;
}) {
  const current: Tab = role === 'garage' ? 'garage' : activeTab;
  return (
    <nav className="bottom-nav" aria-label="Navigation mobile">
      <div className="bottom-nav-inner">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.tab}
            type="button"
            className={current === item.tab ? 'is-active' : ''}
            aria-current={current === item.tab ? 'page' : undefined}
            aria-label={item.label}
            onClick={() => onNavigate(item.tab)}
          >
            <span className="bottom-nav-icon">
              <Icon name={item.icon} size={22} />
            </span>
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

export function CarArt({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 110"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 90h240" stroke="rgba(255,255,255,.18)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M34 84c2-16 12-26 30-29l26-22c5-4 11-6 18-6h55c9 0 17 4 22 11l17 24 20 6c8 2 13 9 13 17v3H34Z"
        fill="rgba(255,255,255,.1)"
        stroke="rgba(255,255,255,.55)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M103 34h54c5 0 10 2 13 6l13 17H93l10-23Z"
        fill="rgba(0,128,128,.55)"
        stroke="rgba(255,255,255,.4)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M58 82h146" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="83" cy="88" r="14" fill="#0E2744" stroke="rgba(255,255,255,.85)" strokeWidth="3" />
      <circle cx="83" cy="88" r="5" fill="rgba(255,255,255,.35)" />
      <circle cx="193" cy="88" r="14" fill="#0E2744" stroke="rgba(255,255,255,.85)" strokeWidth="3" />
      <circle cx="193" cy="88" r="5" fill="rgba(255,255,255,.35)" />
      <path d="M28 76h15M222 72h12" stroke="rgba(255,255,255,.6)" strokeWidth="3" strokeLinecap="round" />
      <path d="M238 64h8" stroke="rgba(255,255,255,.25)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
