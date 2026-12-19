import { dayKey, describe, longDay, nextFree, shortDay } from '../data/diary.js';
import { centreById, consultantById, money } from '../data/hospital.js';

/** "just now", "12 min ago", "3 hr ago", "2 days ago". */
export function ago(at) {
  const seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (seconds < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * The visitor's own booking as a request, with the steps that run on their own: each has `after`,
 * milliseconds after the patient services side opens, so they tick off live in front of the visitor.
 */
export function yourRequest(booking) {
  const said = describe(booking);
  const dayBefore = new Date(said.day);
  dayBefore.setDate(dayBefore.getDate() - 1);
  const insured = booking.paying === 'insured';
  const insurer = booking.insurer?.trim() || 'their insurer';
  const steps = [
    { text: `Confirmation texted to ${booking.phone}`, after: 0 },
    { text: `Added to ${said.consultant.short}’s clinic, ${said.when}`, after: 1400 },
    insured
      ? { text: `Cover check sent to ${insurer}`, after: 2800 }
      : { text: `Fixed fee confirmed by email: ${money(said.consultant.fee)}, paid on the day`, after: 2800 },
    booking.questionnaire
      ? { text: `Health questionnaire emailed to ${booking.email}`, after: 4200 }
      : { text: 'Health questionnaire ready to fill in on arrival', after: 4200 },
    insured ? { text: `Cover confirmed: authorisation ELY-${String(booking.at).slice(-6)}`, after: 6600 } : null,
    said.video
      ? { text: 'Video link set to send an hour before', after: 7800 }
      : { text: 'Directions, valet parking and what to bring emailed', after: 7800 },
    { text: `Reminder text booked for ${longDay(dayBefore)}`, after: 9000 },
  ].filter(Boolean);
  return {
    id: 'yours',
    yours: true,
    example: Boolean(booking.example),
    name: booking.name,
    phone: booking.phone,
    email: booking.email,
    centre: said.centre,
    consultant: said.consultant,
    when: said.when,
    visit: said.video ? 'Video' : 'In person',
    paying: insured ? (booking.insurer?.trim() ? `Insured · ${booking.insurer.trim()}` : 'Insured') : 'Self-pay',
    source: 'Website',
    status: 'Confirmed',
    tone: 'good',
    next: 'Reminder the day before',
    at: booking.at,
    steps,
    text: said.text,
  };
}

/** A free appointment for a consultant that isn't the visitor's own. */
function slotFor(consultantId, taken, skip = 0) {
  const slots = nextFree(consultantId, { count: 6 }).filter((slot) => `${dayKey(slot.day)}|${slot.minute}` !== taken);
  const slot = slots[Math.min(skip, slots.length - 1)];
  return slot ? `${shortDay(slot.day)} · ${slot.label}` : 'To be arranged';
}

/** This week's other requests, from everywhere patients get in touch. Made up, but steady. */
export function otherRequests(booking) {
  const taken = booking ? `${booking.day}|${booking.time}` : '';
  const make = (consultantId, fields) => {
    const consultant = consultantById(consultantId);
    return { consultant, centre: centreById(consultant.centre), ...fields };
  };
  const mehraSlot = slotFor('mehra', taken);
  return [
    make('hadley', {
      id: 'gp',
      name: 'Margaret Ellison',
      when: slotFor('hadley', taken),
      visit: 'In person',
      paying: 'Insured',
      source: 'GP referral',
      status: 'Confirmed',
      tone: 'good',
      next: 'Cover confirmed · questionnaire back',
      at: Date.now() - 14 * MINUTE,
      summary: 'Referral letter from her GP for a painful right knee. Booked, insurer authorised and X-ray arranged for the same visit.',
    }),
    make('mehra', {
      id: 'call',
      name: 'Ravi Patel',
      when: mehraSlot,
      visit: 'In person',
      paying: 'Insured',
      source: 'Missed call',
      status: 'Booked by AI receptionist',
      tone: 'good',
      next: 'MRI held for the same morning',
      at: Date.now() - 7 * HOUR,
      summary: 'Called at 11.14pm, after the switchboard closed. The AI receptionist answered, booked him in and held an MRI slot.',
      transcript: [
        ['Ellery', 'Ellery Hospital, this is the out-of-hours assistant. How can I help?'],
        ['Caller', 'Hi, I’ve had headaches for a few weeks and my GP mentioned an MRI. Can I get one quickly?'],
        ['Ellery', `I can help with that. Dr Anjali Mehra has a neurology appointment on ${mehraSlot.replace(' · ', ' at ')}, and we can usually scan on the same morning. Would that suit?`],
        ['Caller', 'Yes, please. I’m insured.'],
        ['Ellery', 'Lovely. I’ll hold it, text you the details and check your cover first thing. Is this the best number for you?'],
        ['Caller', 'It is, thank you.'],
      ],
    }),
    make('whitcombe', {
      id: 'whatsapp',
      name: 'Nadia Haddad',
      when: slotFor('whitcombe', taken, 1),
      visit: 'Video',
      paying: 'Self-pay',
      source: 'WhatsApp',
      status: 'Records received',
      tone: 'busy',
      next: 'Interpreter booked · second opinion',
      at: Date.now() - 9 * HOUR,
      summary: 'Asked for a second opinion on a breast cancer treatment plan from abroad. Scans and letters received securely; an Arabic interpreter joins the video call.',
    }),
    make('hadley', {
      id: 'price',
      name: 'James Okoro',
      when: 'Not booked yet',
      visit: '—',
      paying: 'Self-pay',
      source: 'Price check',
      status: 'Quote sent',
      tone: 'busy',
      next: 'Finance pack sent · call tomorrow',
      at: Date.now() - 20 * HOUR,
      summary: 'Looked at robotic hip replacement on the prices page and asked for a quote. Fixed price of £15,950 and the interest-free option sent; a nurse calls tomorrow.',
    }),
    make('osei', {
      id: 'rebook',
      name: 'Peter Walsh',
      when: slotFor('osei', taken, 2),
      visit: 'Video',
      paying: 'Insured',
      source: 'Follow-up text',
      status: 'Confirmed',
      tone: 'good',
      next: '6-week review booked by reply',
      at: Date.now() - 26 * HOUR,
      summary: 'Six weeks after his valve repair, a text offered him a review. He replied “Yes” and was booked into Mr Osei’s next video clinic.',
    }),
    make('adebayo', {
      id: 'web',
      name: 'Chloe Martin',
      when: slotFor('adebayo', taken),
      visit: 'In person',
      paying: 'Self-pay',
      source: 'Website',
      status: 'Confirmed',
      tone: 'good',
      next: '12-week scan · birth package sent',
      at: Date.now() - 30 * HOUR,
      summary: 'Booked her first antenatal appointment online. The consultant-led birth package and a tour of the suites were emailed straight away.',
    }),
    make('wu', {
      id: 'insurer',
      name: 'Sanjay Rao',
      when: slotFor('wu', taken),
      visit: 'In person',
      paying: 'Insured',
      source: 'Insurer portal',
      status: 'Authorised',
      tone: 'good',
      next: 'Pre-surgery assessment · family tour',
      at: Date.now() - 50 * HOUR,
      summary: 'Pre-authorisation for a kidney transplant assessment came through the insurer’s portal overnight. Booked with Dr Wu, with a tour of intensive care for his family.',
    }),
  ];
}
