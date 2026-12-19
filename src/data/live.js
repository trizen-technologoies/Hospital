import { CENTRES, consultantById } from './hospital.js';
import { nextFree, steady } from './diary.js';
import { londonNow, urgentState } from './time.js';

// How busy urgent care usually is through the day: [from hour, typical wait in minutes]. Quiet
// first thing, a lunchtime bump, busiest after work.
const CURVE = [
  [8, 9],
  [10, 16],
  [13, 13],
  [17, 24],
  [20, 15],
];

/**
 * The wait in urgent care right now, made up but steady: the same five minutes always show the
 * same wait, and it drifts through the day the way a real one does. Null when it's closed.
 */
export function urgentWait(now = londonNow()) {
  const state = urgentState(now);
  if (!state.open) return { ...state, wait: null, waiting: 0 };
  const hours = now.minutes / 60;
  const typical = CURVE.filter(([from]) => hours >= from).at(-1)?.[1] ?? CURVE[0][1];
  const bucket = Math.floor(now.minutes / 5);
  const wait = Math.max(5, Math.round(typical + (steady(`${now.key}|${bucket}`) - 0.45) * 10));
  return { ...state, wait, waiting: Math.max(1, Math.round(wait / 4 + steady(`${now.key}|${bucket}|n`) * 3)) };
}

/** Each centre's next free appointment with its lead consultant. */
export function nextAppointments() {
  return CENTRES.map((centre) => {
    const consultant = consultantById(centre.lead);
    return { centre, consultant, slot: nextFree(consultant.id) };
  });
}
