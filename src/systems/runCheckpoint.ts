import type { RunResult } from './economy';

/**
 * BUG-1BDD9F9B: the run in progress, saved every few seconds. iOS reloads a tab that runs short of memory (or one left
 * in the background) and the whole run was lost; the next load pays this instead (app.recoverRun).
 */
const KEY = 'iz-run-checkpoint';
/** a checkpoint younger than this may still belong to a run going on in another tab (they are written every 10 s) */
export const RUN_CP_QUIET = 25_000;
/** older ones are dropped unpaid */
export const RUN_CP_MAX_AGE = 7 * 86_400_000;

export interface RunCheckpoint { at: number; r: RunResult & { level: number } }

export function saveRunCheckpoint(r: RunResult & { level: number }) {
  try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), r })); } catch { /* full or blocked storage: nothing to keep */ }
}

/** a cut run set aside because another one started before it was paid */
const PENDING = 'iz-run-checkpoint-pending';

/** a run is starting: one cut and still unpaid moves aside, so the new one doesn't write over it */
export function stashCutRun() {
  if (read(PENDING) || !read(KEY)) return;
  try { localStorage.setItem(PENDING, localStorage.getItem(KEY)!); localStorage.removeItem(KEY); } catch { /* full or blocked storage */ }
}
/** the run waiting to be paid: the one set aside goes first */
export const readRunCheckpoint = (): RunCheckpoint | null => read(PENDING) ?? read(KEY);
/** the run that readRunCheckpoint gave is paid (or too old) */
export function dropRunCheckpoint() {
  try { localStorage.removeItem(read(PENDING) ? PENDING : KEY); } catch { /* nothing */ }
}

function read(key: string): RunCheckpoint | null {
  try {
    const cp = JSON.parse(localStorage.getItem(key) || 'null') as RunCheckpoint | null;
    return cp && typeof cp.at === 'number' && cp.r?.mapId ? cp : null;
  } catch { return null; }
}

const CUT = 'iz-run-cut';
export interface RunCut { at: number; map: string; timeSec: number }
/** when the page opens with a run still saved, that run was cut (reload, crash or closed tab): kept for the bug reports */
export function noteRunCut() {
  const cp = read(KEY);
  if (!cp) return;
  try { localStorage.setItem(CUT, JSON.stringify({ at: cp.at, map: cp.r.mapId, timeSec: Math.round(cp.r.timeSec) })); } catch { /* full or blocked storage */ }
}
export function lastRunCut(): RunCut | null {
  try {
    const c = JSON.parse(localStorage.getItem(CUT) || 'null') as RunCut | null;
    return c && typeof c.at === 'number' ? c : null;
  } catch { return null; }
}

/** the run in progress ended and paid by itself */
export function clearRunCheckpoint() {
  try { localStorage.removeItem(KEY); } catch { /* nothing */ }
}
