// Lanternlight — the run's records: best score, best find-streak and
// the mute choice, kept in this browser only (localStorage) so a
// return visit still sees them. Storage can be off (private windows):
// reads then return their defaults and writes are silently dropped,
// and the game never depends on them — a record is garnish, not a
// rule. New in round 2 (16 Dec 2026): the best streak joins the best
// score, and the mute choice moved here from main.js so every stored
// value lives in one place.
import { BEST_KEY, BEST_STREAK_KEY, MUTE_KEY } from './config.js';

function readStored(key) {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function saveStored(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be off (private windows): the choice then lasts this visit only.
  }
}

/** The records this browser holds, or their defaults on a first visit. */
export function loadRecords() {
  return {
    best: Number.parseInt(readStored(BEST_KEY), 10) || 0,
    bestStreak: Number.parseInt(readStored(BEST_STREAK_KEY), 10) || 0,
    muted: readStored(MUTE_KEY) === '1',
  };
}

export function saveBest(score) {
  saveStored(BEST_KEY, String(score));
}

export function saveBestStreak(streak) {
  saveStored(BEST_STREAK_KEY, String(streak));
}

export function saveMuted(muted) {
  saveStored(MUTE_KEY, muted ? '1' : '0');
}
