import type { InvoiceOptions, QuoteLine } from '../types';

const numberFormat = new Intl.NumberFormat('fr-FR');

export const formatAr = (value: number): string =>
  `${numberFormat.format(Math.round(value))} Ar`;

export const formatKm = (value: number): string =>
  `${numberFormat.format(Math.round(value))} km`;

export const formatNumber = (value: number): string =>
  numberFormat.format(Math.round(value));

const longDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const dateTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const dayMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function formatDate(value: string): string {
  const date = value.length === 10 ? parseLocalDate(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return longDate.format(date);
}

export function formatShortDate(value: string): string {
  const date = value.length === 10 ? parseLocalDate(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return shortDate.format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dateTime.format(date);
}

export function dayBadge(value: string): { day: string; month: string; year: string } {
  const date = value.length === 10 ? parseLocalDate(value) : new Date(value);
  return {
    day: String(date.getDate()),
    month: dayMonth.format(date).replace('.', '').toUpperCase(),
    year: String(date.getFullYear()),
  };
}

export function timeAgo(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'hier';
  if (days < 30) return `il y a ${days} jours`;
  return formatShortDate(value);
}

export function daysUntil(value: string): number {
  const due = value.length === 10 ? parseLocalDate(value) : new Date(value);
  if (Number.isNaN(due.getTime())) return 0;
  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return Math.ceil((startDue.getTime() - startToday.getTime()) / 86_400_000);
}

export function localDateISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function uid(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function quoteTotal(lines: QuoteLine[]): number {
  return lines.reduce((sum, line) => sum + (Number.isFinite(line.amount) ? line.amount : 0), 0);
}

export function quoteSummary(lines: QuoteLine[], maxLength = 90): string {
  const labels = lines.map((line) => line.label.trim()).filter(Boolean);
  if (labels.length === 0) return '';
  const summary = labels.join(', ');
  return summary.length > maxLength ? `${summary.slice(0, maxLength - 1)}…` : summary;
}

const MONTHS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function longDateLabel(value: string): string {
  const date = value.length === 10 ? parseLocalDate(value) : new Date(value);
  return `${date.getDate()} ${MONTHS_FR[date.getMonth()]} ${date.getFullYear()}`;
}

function escapeXml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Build a clean invoice image (SVG data URL) used as a demo scan. */
export function invoiceSvg(options: InvoiceOptions): string {
  const shown = options.lines.slice(0, 7);
  const remainder = options.lines.length - shown.length;

  const rows = shown
    .map((line, index) => {
      const y = 382 + index * 48;
      return `
        <text x="86" y="${y}" font-size="14" fill="#94A3B8">${String(index + 1).padStart(2, '0')}</text>
        <text x="122" y="${y}" font-size="15" fill="#26384C">${escapeXml(line.label)}</text>
        <text x="632" y="${y}" text-anchor="end" font-size="15" fill="#17375E" font-weight="600">${escapeXml(formatAr(line.amount))}</text>
        <line x1="86" y1="${y + 16}" x2="632" y2="${y + 16}" stroke="#E8EEF4" stroke-width="1" />
      `;
    })
    .join('');

  const remainderText =
    remainder > 0
      ? `<text x="122" y="${382 + shown.length * 48}" font-size="13" fill="#64748B">+ ${remainder} autre(s) ligne(s)</text>`
      : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="980" viewBox="0 0 720 980" role="img">
  <defs>
    <linearGradient id="head" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#17375E"/>
      <stop offset="1" stop-color="#008080"/>
    </linearGradient>
  </defs>
  <rect width="720" height="980" fill="#EDF1F6"/>
  <rect x="26" y="26" width="668" height="928" rx="12" fill="#FFFFFF"/>
  <rect x="26" y="26" width="668" height="128" rx="12" fill="url(#head)"/>
  <rect x="26" y="90" width="668" height="64" fill="url(#head)"/>
  <circle cx="632" cy="76" r="30" fill="rgba(255,255,255,0.12)"/>
  <text x="632" y="83" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF">AUTO</text>
  <text x="64" y="80" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="bold" fill="#FFFFFF">AutoSuivi</text>
  <text x="64" y="110" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#BDE3E3">Carnet d'entretien &amp; facture automobile</text>
  <text x="64" y="146" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="bold" fill="#17375E">FACTURE</text>
  <text x="632" y="146" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="bold" fill="#008080">${escapeXml(options.reference)}</text>
  <text x="64" y="190" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="1.4" fill="#8A9BB0">PRESTATAIRE</text>
  <text x="64" y="216" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="bold" fill="#17375E">${escapeXml(options.garage)}</text>
  <text x="64" y="240" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#52657A">${escapeXml(options.service)}</text>
  <text x="64" y="262" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#8A9BB0">Antananarivo, Madagascar</text>
  <text x="422" y="190" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="1.4" fill="#8A9BB0">CLIENT &amp; VÉHICULE</text>
  <text x="422" y="216" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="bold" fill="#17375E">${escapeXml(options.client)}</text>
  <text x="422" y="240" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#52657A">${escapeXml(options.vehicle)} · ${escapeXml(options.plate)}</text>
  <text x="422" y="262" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#8A9BB0">Kilométrage : ${escapeXml(formatKm(options.km))}</text>
  <text x="64" y="296" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#8A9BB0">Date : ${escapeXml(formatDate(options.date))}</text>
  <rect x="64" y="316" width="592" height="40" rx="8" fill="#EEF4F8"/>
  <text x="86" y="342" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="1.2" font-weight="bold" fill="#52657A">DÉSIGNATION</text>
  <text x="632" y="342" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="1.2" font-weight="bold" fill="#52657A">MONTANT</text>
  ${rows}
  ${remainderText}
  <line x1="64" y1="748" x2="656" y2="748" stroke="#17375E" stroke-width="2"/>
  <text x="64" y="790" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="bold" fill="#17375E">TOTAL TTC</text>
  <text x="656" y="794" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="bold" fill="#008080">${escapeXml(formatAr(options.total))}</text>
  <rect x="64" y="826" width="150" height="40" rx="20" fill="#D9F5E9"/>
  <text x="139" y="852" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="bold" letter-spacing="1" fill="#047857">PAYÉ</text>
  <text x="656" y="852" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#52657A">Merci de votre confiance</text>
  <line x1="64" y1="892" x2="656" y2="892" stroke="#E8EEF4" stroke-width="1"/>
  <text x="64" y="920" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#94A3B8">Document conservé dans votre carnet AutoSuivi · www.autosuivi.mg</text>
  <text x="656" y="920" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#94A3B8">Page 1/1</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Read an image file, downscale it and keep a light JPEG data URL for localStorage. */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Format non pris en charge'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture impossible'));
    reader.onload = () => {
      const raw = String(reader.result ?? '');
      const image = new Image();
      image.onerror = () => resolve(raw);
      image.onload = () => {
        try {
          const maxSide = 1500;
          const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          if (scale === 1 && file.size < 450_000) {
            resolve(raw);
            return;
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          const context = canvas.getContext('2d');
          if (!context) {
            resolve(raw);
            return;
          }
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(raw);
        }
      };
      image.src = raw;
    };
    reader.readAsDataURL(file);
  });
}
