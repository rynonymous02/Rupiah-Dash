import type { BestRecord } from '@/types/game';

const LS_SCORE = 'rupiah_tracker_best_score_v2';
const LS_YEAR = 'rupiah_tracker_best_year_v2';

export function loadBestRecord(): BestRecord {
  if (typeof window === 'undefined') {
    return { bestScore: 0, bestYear: 1997 };
  }
  const bestScore = Number.parseInt(window.localStorage.getItem(LS_SCORE) || '0', 10) || 0;
  const bestYear = Number.parseInt(window.localStorage.getItem(LS_YEAR) || '1997', 10) || 1997;
  return { bestScore, bestYear };
}

export function saveBestRecord(record: BestRecord): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LS_SCORE, String(record.bestScore));
  window.localStorage.setItem(LS_YEAR, String(record.bestYear));
}
