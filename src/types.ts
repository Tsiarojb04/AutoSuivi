export type Role = 'driver' | 'garage';
export type Tab = 'home' | 'repair' | 'logbook' | 'garage';

/** 0 = en attente, 1 = vérification, 2 = pièces, 3 = réparation, 4 = prête */
export type Stage = 0 | 1 | 2 | 3 | 4;

export interface QuoteLine {
  id: string;
  label: string;
  amount: number;
}

export interface Message {
  id: string;
  from: 'client' | 'garage';
  text: string;
  at: string;
}

export interface StageEvent {
  stage: 1 | 2 | 3 | 4;
  at: string;
  note?: string;
}

export interface Invoice {
  reference: string;
  title: string;
  dataUrl: string;
}

export interface Vehicle {
  id: string;
  model: string;
  plate: string;
  km: number;
  clientName: string;
  garageName: string;
  stage: Stage;
  primary?: boolean;
  stageEvents: StageEvent[];
  quoteLines: QuoteLine[];
  quoteApprovedAt?: string;
  messages: Message[];
  archivedAt?: string;
}

export interface ServicePlan {
  label: string;
  dueDate: string;
  lastKm: number;
  dueKm: number;
}

export interface Maintenance {
  id: string;
  vehicleId: string;
  date: string;
  km: number;
  service: string;
  garage: string;
  amount: number;
  invoice: Invoice;
}

export interface AppState {
  version: 1;
  role: Role;
  profile: { name: string };
  vehicles: Vehicle[];
  maintenance: Maintenance[];
  servicePlan: ServicePlan;
}

export interface NewMaintenance {
  date: string;
  km: number;
  service: string;
  garage: string;
  amount: number;
  photo?: string;
}

export interface InvoiceOptions {
  reference: string;
  date: string;
  service: string;
  garage: string;
  client: string;
  vehicle: string;
  plate: string;
  km: number;
  lines: { label: string; amount: number }[];
  total: number;
}
