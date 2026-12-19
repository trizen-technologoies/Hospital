import { HOSPITAL } from './hospital.js';

// Everything about "now" is in London time, wherever the visitor is.
const PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: HOSPITAL.timeZone,
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The date and time in London, as plain numbers. */
export function londonNow(date = new Date()) {
  const p = Object.fromEntries(PARTS.formatToParts(date).map((part) => [part.type, part.value]));
  const hour = Number(p.hour) % 24;
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    weekday: WEEKDAYS.indexOf(p.weekday),
    hour,
    minute: Number(p.minute),
    second: Number(p.second),
    minutes: hour * 60 + Number(p.minute),
    key: `${p.year}-${p.month}-${p.day}`,
  };
}

/** 20 → "8pm", 9.5 → "9.30am". */
export function clock(hours) {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  return `${whole % 12 || 12}${minutes ? `.${String(minutes).padStart(2, '0')}` : ''}${whole < 12 ? 'am' : 'pm'}`;
}

/** Minutes since midnight → "14:30". */
export const hhmm = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** Whether a daily [opens, closes] span is open now, and a short line saying so. */
function spanState([opens, closes], now, nextOpens) {
  const hours = now.minutes / 60;
  if (hours >= opens && hours < closes) return { open: true, until: closes, text: `Open until ${clock(closes)}` };
  if (hours < opens) return { open: false, text: `Opens ${clock(opens)} today` };
  return { open: false, text: nextOpens };
}

/** The urgent care centre: open every day. */
export function urgentState(now = londonNow()) {
  return spanState(HOSPITAL.urgent, now, `Opens ${clock(HOSPITAL.urgent[0])} tomorrow`);
}

/** Outpatient clinics: closed on Sundays. */
export function clinicState(now = londonNow()) {
  const today = HOSPITAL.clinics[now.weekday];
  let ahead = 1;
  while (!HOSPITAL.clinics[(now.weekday + ahead) % 7]) ahead += 1;
  const next = HOSPITAL.clinics[(now.weekday + ahead) % 7];
  const nextDay = ahead === 1 ? 'tomorrow' : DAY_NAMES[(now.weekday + ahead) % 7];
  const nextOpens = `Opens ${clock(next[0])} ${nextDay}`;
  if (!today) return { open: false, text: nextOpens };
  return spanState(today, now, nextOpens);
}

/** The clinic hours, grouped into lines like "Mon – Fri  8am – 8pm", Monday first. */
export function clinicLines() {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const lines = [];
  for (const day of order) {
    const span = HOSPITAL.clinics[day];
    const key = span ? span.join('-') : 'closed';
    const last = lines.at(-1);
    if (last && last.key === key) last.days.push(day);
    else lines.push({ key, days: [day], span });
  }
  return lines.map(({ days, span }) => ({
    days,
    label: days.length > 1 ? `${DAY_NAMES[days[0]].slice(0, 3)} – ${DAY_NAMES[days.at(-1)].slice(0, 3)}` : DAY_NAMES[days[0]],
    hours: span ? `${clock(span[0])} – ${clock(span[1])}` : 'Closed',
  }));
}

/** "Morning", "afternoon" or "evening", for greetings. */
export function partOfDay(now = londonNow()) {
  if (now.hour < 12) return 'morning';
  if (now.hour < 18) return 'afternoon';
  return 'evening';
}
