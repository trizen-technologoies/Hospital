import { CONSULTANTS, HOSPITAL, centreById, consultantById, money } from './hospital.js';
import { hhmm } from './time.js';

// The demo booking lives only in the visitor's own browser, so the patient services side can show
// it back. Nothing is sent anywhere.
const BOOKING = 'ellery:booking';

export function saveBooking(booking) {
  try {
    localStorage.setItem(BOOKING, JSON.stringify(booking));
  } catch {
    // Private windows can refuse storage; the patient services side then shows an example instead.
  }
}

export function loadBooking() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOOKING));
    return saved && saved.name && saved.day && consultantById(saved.consultant) ? saved : null;
  } catch {
    return null;
  }
}

/** A steady pseudo-random number from 0 to 1 for any text: the same text always gives the same number. */
export function steady(text) {
  let h = 2166136261;
  for (const char of text) {
    h ^= char.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export const dayKey = (day) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;

export const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

/** The next `count` days the clinics are open, starting tomorrow. */
export function nextDays(count = 12, from = new Date()) {
  const days = [];
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  while (days.length < count) {
    day.setDate(day.getDate() + 1);
    if (HOSPITAL.clinics[day.getDay()]) days.push(new Date(day));
  }
  return days;
}

export const SLOT = 30; // minutes in an appointment
const LUNCH = 13 * 60;

/** A consultant's clinic on a day, in minutes since midnight: weekdays 9 to 5, Saturdays 9 to 1. */
export function clinicHours(consultant, day) {
  if (!consultant.days.includes(day.getDay())) return null;
  return day.getDay() === 6 ? [9 * 60, 13 * 60] : [9 * 60, 17 * 60];
}

/** Whether a half-hour of a consultant's clinic is already taken: the same answer on every visit. */
export const isBooked = (consultantId, day, minute) => minute === LUNCH || steady(`${dayKey(day)}|${consultantId}|${minute}`) < 0.56;

/** Every appointment time in a consultant's clinic on a day, and whether it is free. */
export function times(consultantId, day) {
  const consultant = consultantById(consultantId);
  const hours = consultant && clinicHours(consultant, day);
  if (!hours) return [];
  const list = [];
  for (let minute = hours[0]; minute < hours[1]; minute += SLOT) {
    if (minute === LUNCH) continue;
    list.push({ minute, label: hhmm(minute), free: !isBooked(consultantId, day, minute) });
  }
  return list;
}

/** The first free appointments for a consultant in the days ahead. */
export function nextFree(consultantId, { count = 1, days = nextDays(14) } = {}) {
  const found = [];
  for (const day of days) {
    for (const slot of times(consultantId, day)) {
      if (slot.free) found.push({ day, ...slot });
      if (found.length >= count) return count === 1 ? found[0] : found;
    }
  }
  return count === 1 ? (found[0] ?? null) : found;
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const longDayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDay = (day) => dayFormat.format(day);
export const longDay = (day) => longDayFormat.format(day);

/** "Tomorrow", or "Tue 22 Dec". */
export function relativeDay(day, from = new Date()) {
  const tomorrow = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  return dayKey(day) === dayKey(tomorrow) ? 'Tomorrow' : shortDay(day);
}

/** Everything the confirmation, the text and the patient services side say about a booking. */
export function describe(booking) {
  const consultant = consultantById(booking.consultant) ?? CONSULTANTS[0];
  const centre = centreById(booking.centre) ?? centreById(consultant.centre);
  const day = fromKey(booking.day);
  const first = booking.name.trim().split(/\s+/)[0];
  const time = hhmm(booking.time);
  const video = booking.visit === 'video';
  const insurer = (booking.insurer ?? '').trim();
  return {
    consultant,
    centre,
    day,
    first,
    time,
    video,
    when: `${shortDay(day)} · ${time}`,
    whenLong: `${longDay(day)} at ${time}`,
    visit: video ? 'Video call' : `In person · ${HOSPITAL.address[0]}`,
    paying: booking.paying === 'insured' ? (insurer ? `Insured · ${insurer}` : 'Insured') : `Paying myself · ${money(consultant.fee)}`,
    text:
      `${HOSPITAL.fullName}: Thank you, ${first}. You’re booked with ${consultant.name} on ${longDay(day)} at ${time}` +
      (video ? ' by video. We’ll text your link an hour before.' : ` at ${HOSPITAL.address[0]}, W1G.`) +
      ' We’ve emailed a short health questionnaire. Reply C to change.',
  };
}

/** A calendar file for the booking, so it can go straight into the visitor's own calendar. */
export function calendarFile(booking) {
  const said = describe(booking);
  const start = new Date(said.day);
  start.setHours(Math.floor(booking.time / 60), booking.time % 60, 0, 0);
  const end = new Date(start.getTime() + SLOT * 60_000);
  const stamp = (date) =>
    `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}T` +
    `${String(date.getHours()).padStart(2, '0')}${String(date.getMinutes()).padStart(2, '0')}00`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ellery//Demo by Trizen//EN',
    'BEGIN:VEVENT',
    `UID:${booking.at}@ellery.example`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART;TZID=Europe/London:${stamp(start)}`,
    `DTEND;TZID=Europe/London:${stamp(end)}`,
    `SUMMARY:Appointment with ${said.consultant.name}, ${HOSPITAL.fullName}`,
    `LOCATION:${said.video ? 'Video call' : HOSPITAL.address.join(', ')}`,
    'DESCRIPTION:A demonstration booking. Nothing was booked.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
