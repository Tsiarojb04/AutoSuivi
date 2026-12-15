import type { AppState } from '../types';
import { createSeedState, STORAGE_KEY } from './seed';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.vehicles)) {
        return parsed;
      }
    }
  } catch {
    // Corrupted or inaccessible storage: fall back to the demo data.
  }
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded: the UI keeps working in memory for this session.
  }
}

export function resetDemo(): AppState {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}
