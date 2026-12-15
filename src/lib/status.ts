import type { Stage, Vehicle } from '../types';

export type Tone = 'slate' | 'amber' | 'emerald' | 'teal';

export interface StatusInfo {
  label: string;
  detail: string;
  tone: Tone;
}

export function statusFor(stage: Stage): StatusInfo {
  switch (stage) {
    case 0:
      return {
        label: 'En attente de prise en charge',
        detail: 'Le garage va bientôt prendre votre véhicule en charge.',
        tone: 'slate',
      };
    case 1:
      return {
        label: 'Contrôle & devis en cours',
        detail: 'Le garage vérifie le véhicule et prépare le devis.',
        tone: 'amber',
      };
    case 2:
      return {
        label: 'Contrôle & devis en cours',
        detail: 'Les pièces nécessaires sont en cours de préparation.',
        tone: 'amber',
      };
    case 3:
      return {
        label: 'Réparation en cours',
        detail: 'Le mécanicien réalise les travaux sur votre véhicule.',
        tone: 'amber',
      };
    case 4:
      return {
        label: 'Prête à récupérer',
        detail: 'Votre véhicule est prêt. Vous pouvez venir le récupérer.',
        tone: 'emerald',
      };
  }
}

export const GARAGE_STAGES: { stage: 1 | 2 | 3 | 4; label: string }[] = [
  { stage: 1, label: 'Vérification' },
  { stage: 2, label: 'Pièces' },
  { stage: 3, label: 'Réparation' },
  { stage: 4, label: 'Prête' },
];

export const STAGE_NOTES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Le garage prend en charge le véhicule et vérifie son état.',
  2: 'Les pièces nécessaires sont commandées et préparées.',
  3: 'La réparation est en cours.',
  4: 'Le véhicule est prêt. Vous pouvez venir le récupérer.',
};

export interface TimelineStep {
  number: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  at?: string;
  note?: string;
  state: 'done' | 'active' | 'todo';
}

export function timelineFor(vehicle: Vehicle): TimelineStep[] {
  const stage = vehicle.stage;
  const at = (value: 1 | 2 | 3 | 4) => {
    const events = vehicle.stageEvents.filter((event) => event.stage === value);
    return events.length ? events[events.length - 1] : undefined;
  };

  const base: Omit<TimelineStep, 'state'>[] = [
    {
      number: 1,
      title: 'Vérification du véhicule',
      subtitle: 'Le garage contrôle la voiture et prépare le devis.',
      at: at(1)?.at,
      note: at(1)?.note,
    },
    {
      number: 2,
      title: 'Commande / préparation des pièces',
      subtitle: 'Les pièces nécessaires sont commandées.',
      at: at(2)?.at,
      note: at(2)?.note,
    },
    {
      number: 3,
      title: 'Réparation en cours',
      subtitle: 'Le mécanicien réalise les travaux prévus.',
      at: at(3)?.at,
      note: at(3)?.note,
    },
    {
      number: 4,
      title: 'Véhicule prêt',
      subtitle: 'Vous pouvez venir récupérer votre voiture.',
      at: at(4)?.at,
      note: at(4)?.note,
    },
  ];

  return base.map((step) => {
    let state: TimelineStep['state'] = 'todo';
    if (step.number === 1) state = stage >= 2 ? 'done' : stage === 1 ? 'active' : 'todo';
    if (step.number === 2) state = stage >= 3 ? 'done' : stage === 2 ? 'active' : 'todo';
    if (step.number === 3) state = stage >= 4 ? 'done' : stage === 3 ? 'active' : 'todo';
    if (step.number === 4) state = stage === 4 ? 'done' : 'todo';
    return { ...step, state };
  });
}
