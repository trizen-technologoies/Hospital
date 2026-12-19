import { clinicHours, dayKey, fromKey, isBooked, loadBooking, longDay, nextDays, nextFree, steady } from '../data/diary.js';
import { CONSULTANTS, consultantById, face } from '../data/hospital.js';
import { hhmm, partOfDay } from '../data/time.js';
import { gsap, reducedMotion } from '../lib/motion.js';
import { ago, otherRequests, yourRequest } from './requests.js';

/** The visitor types their own name, number and insurer, so anything from them is escaped before showing. */
const escape = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const SOURCE = {
  Website: 'web',
  'GP referral': 'gp',
  'Missed call': 'call',
  WhatsApp: 'whatsapp',
  'Price check': 'price',
  'Follow-up text': 'rebook',
  'Insurer portal': 'insurer',
};

// Made-up patients in the clinic lists, chosen steadily from the slot.
const NAMES = ['A. Shah', 'B. Collins', 'C. Nwosu', 'D. Fraser', 'E. Rossi', 'F. Ahmed', 'G. Turner', 'H. Kaur', 'I. Novak', 'J. Bennett', 'K. Mensah', 'L. Park', 'M. Doyle', 'N. Iqbal', 'O. Hughes', 'P. Levy'];
const KINDS = ['New patient', 'Follow-up', 'Results', 'Video follow-up', 'New patient', 'Pre-op review'];

const todayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long' });

/** When nobody has booked in this browser yet, patient services shows this booking instead. */
function exampleBooking() {
  const slot = nextFree('osei');
  return {
    example: true,
    centre: 'heart',
    consultant: 'osei',
    visit: 'person',
    day: dayKey(slot.day),
    time: slot.minute,
    paying: 'insured',
    insurer: '',
    name: 'Sarah Thompson',
    phone: '07700 900123',
    email: 'sarah@example.com',
    questionnaire: true,
    fee: 250,
    at: Date.now() - 40_000,
  };
}

export function initDashboard() {
  const login = document.querySelector('[data-login]');
  const app = document.querySelector('[data-app]');
  const detail = document.querySelector('[data-detail]');
  const detailPanel = detail.querySelector('[data-detail-panel]');
  const detailBody = detail.querySelector('[data-detail-body]');

  const saved = loadBooking();
  const booking = saved ?? exampleBooking();
  const yours = yourRequest(booking);
  const requests = [yours, ...otherRequests(booking)];
  const done = new Set();
  let openId = null;
  let opener = null;

  document.querySelectorAll('[data-part-of-day]').forEach((el) => (el.textContent = partOfDay()));
  document.querySelector('[data-today]').textContent = `${todayFormat.format(new Date())} · Marylebone`;

  /* ---------- Requests ---------- */

  const nextFor = (request) => {
    if (!request.yours) return request.next;
    const finished = request.steps.filter((_, index) => done.has(index));
    return finished.length < request.steps.length ? `${finished.at(-1)?.text ?? 'Starting'}…` : request.next;
  };

  function row(request) {
    return `
      <tr class="${request.yours ? 'is-yours' : ''}" data-request="${request.id}">
        <td class="requests__who">
          <button type="button" data-open="${request.id}">${escape(request.name)}</button>
          ${request.yours ? '<span class="you">You</span>' : ''}
          <em>${ago(request.at)}</em>
        </td>
        <td class="requests__care"><strong>${request.centre.name}</strong><em>${request.consultant.short} · ${request.visit}</em></td>
        <td class="requests__when">${escape(request.when)}</td>
        <td>${escape(request.paying)}</td>
        <td><span class="source source--${SOURCE[request.source]}">${request.source}</span></td>
        <td><span class="status status--${request.tone}">${request.status}</span></td>
        <td class="requests__next" data-next="${request.id}">${escape(nextFor(request))}</td>
      </tr>`;
  }

  function drawRequests() {
    document.querySelector('[data-requests]').innerHTML = requests.map(row).join('');
    document.querySelector('[data-count]').textContent = requests.length;
    document.querySelector('[data-example]').hidden = Boolean(saved);
    const today = dayKey(new Date());
    const bookedToday = saved && dayKey(new Date(saved.at)) === today;
    document.querySelector('[data-stat="today"]').textContent = 31 + (bookedToday ? 1 : 0);
    document.querySelector('[data-stat="cover"]').textContent = 12 + (bookedToday && saved.paying === 'insured' ? 1 : 0);
  }

  document.querySelector('[data-requests]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-open]');
    if (button) openDetail(button.dataset.open, button);
  });

  /* ---------- One request in full ---------- */

  function stepsHtml(request) {
    if (!request.steps) return '';
    return `
      <p class="label">Done on its own</p>
      <ol class="auto" data-auto>
        ${request.steps
          .map(
            (step, index) =>
              `<li class="${done.has(index) ? 'is-done' : ''}" data-auto-step="${index}"><i aria-hidden="true"></i><span>${escape(step.text)}</span></li>`,
          )
          .join('')}
      </ol>`;
  }

  function detailHtml(request) {
    const rows = [
      ['Care', `${request.centre.title}`],
      ['Consultant', request.consultant.name],
      ['When', request.when],
      ['Visit', request.visit],
      ['Paying', request.paying],
      ...(request.yours ? [['Mobile', request.phone], ['Email', request.email]] : []),
    ];
    const initials = request.name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    return `
      <div class="detail__head">
        <span class="detail__initials" aria-hidden="true">${escape(initials)}</span>
        <div>
          <p class="label"><span class="source source--${SOURCE[request.source]}">${request.source}</span> · ${ago(request.at)}</p>
          <h2 class="detail__name" id="detail-title">${escape(request.name)} ${request.yours ? '<span class="you">You</span>' : ''}</h2>
        </div>
      </div>
      <dl class="detail__rows">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
      ${request.summary ? `<p class="detail__summary">${request.summary}</p>` : ''}
      ${stepsHtml(request)}
      ${
        request.text
          ? `<p class="label">The text ${request.example ? 'they' : 'you'} received</p><p class="bubble detail__sms">${escape(request.text)}</p>`
          : ''
      }
      ${
        request.transcript
          ? `<p class="label">The call, answered by the AI receptionist</p>
             <ol class="transcript">${request.transcript
               .map(([who, said]) => `<li class="${who === 'Ellery' ? 'is-ai' : ''}"><strong>${who}</strong><span>${escape(said)}</span></li>`)
               .join('')}</ol>`
          : ''
      }`;
  }

  function openDetail(id, from = null) {
    const request = requests.find((item) => item.id === id);
    if (!request) return;
    openId = id;
    opener = from;
    detailBody.innerHTML = detailHtml(request);
    detail.hidden = false;
    if (!reducedMotion) {
      gsap.fromTo(detail, { '--shade': 0 }, { '--shade': 1, duration: 0.4 });
      gsap.fromTo(detailPanel, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: 'expo.out' });
    }
    detail.querySelector('[data-detail-close]').focus({ preventScroll: true });
  }

  function closeDetail() {
    if (detail.hidden) return;
    const finish = () => {
      detail.hidden = true;
      openId = null;
      opener?.focus({ preventScroll: true });
    };
    if (reducedMotion) return finish();
    gsap.to(detail, { '--shade': 0, duration: 0.3 });
    gsap.to(detailPanel, { xPercent: 100, duration: 0.45, ease: 'power3.in', onComplete: finish });
  }

  detail.addEventListener('click', (event) => {
    if (event.target === detail || event.target.closest('[data-detail-close]')) closeDetail();
  });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDetail();
  });

  /** The visitor's steps tick off one by one, in the table and in the open panel. */
  function runSteps() {
    yours.steps.forEach((step, index) => {
      setTimeout(() => {
        done.add(index);
        const cell = document.querySelector('[data-next="yours"]');
        if (cell) cell.textContent = nextFor(yours);
        if (openId === 'yours') {
          const item = detailBody.querySelector(`[data-auto-step="${index}"]`);
          item?.classList.add('is-done');
          if (item && !reducedMotion) gsap.from(item.querySelector('i'), { scale: 0, duration: 0.5, ease: 'back.out(2)' });
        }
      }, reducedMotion ? 0 : step.after);
    });
  }

  /* ---------- Clinic lists ---------- */

  let clinicFor = booking.consultant;

  /** The day to show: the visitor's own, for their consultant; otherwise that consultant's next clinic. */
  function clinicDay(consultant) {
    if (consultant.id === booking.consultant) return fromKey(booking.day);
    return nextDays(14).find((day) => clinicHours(consultant, day)) ?? nextDays(1)[0];
  }

  function drawClinic() {
    const consultant = consultantById(clinicFor);
    const day = clinicDay(consultant);
    const hours = clinicHours(consultant, day) ?? [9 * 60, 17 * 60];
    document.querySelector('[data-clinic-pick]').innerHTML = CONSULTANTS.map(
      (item) => `
        <button type="button" role="radio" aria-checked="${item.id === clinicFor}" data-clinic="${item.id}">
          <img src="${face(item)}" alt="" width="40" height="40" /><span>${item.short}</span>
        </button>`,
    ).join('');
    document.querySelector('[data-clinic-title]').textContent = `${consultant.name}’s clinic`;
    document.querySelector('[data-clinic-day]').textContent = `${longDay(day)} · ${consultant.role}`;
    const rows = [];
    for (let minute = hours[0]; minute < hours[1]; minute += 30) {
      const time = `<span class="clinic__time mono">${hhmm(minute)}</span>`;
      if (minute === 13 * 60) {
        rows.push(`<li class="is-break">${time}<span class="clinic__who">Lunch</span></li>`);
      } else if (consultant.id === booking.consultant && dayKey(day) === booking.day && minute === booking.time) {
        rows.push(
          `<li class="is-yours">${time}<span class="clinic__who">${escape(booking.name)} <span class="you">You</span></span><span class="clinic__kind">New patient · ${booking.visit === 'video' ? 'Video' : 'In person'}</span></li>`,
        );
      } else if (isBooked(consultant.id, day, minute)) {
        const key = `${dayKey(day)}|${consultant.id}|${minute}`;
        rows.push(
          `<li>${time}<span class="clinic__who">${NAMES[Math.floor(steady(`${key}|n`) * NAMES.length)]}</span><span class="clinic__kind">${KINDS[Math.floor(steady(`${key}|k`) * KINDS.length)]}</span></li>`,
        );
      } else {
        rows.push(`<li class="is-free">${time}<span class="clinic__who">Free</span><span class="clinic__kind">Open to book online</span></li>`);
      }
    }
    document.querySelector('[data-clinic-rows]').innerHTML = rows.join('');
  }

  document.querySelector('[data-clinic-pick]').addEventListener('click', (event) => {
    const button = event.target.closest('[data-clinic]');
    if (!button) return;
    clinicFor = button.dataset.clinic;
    drawClinic();
  });

  /* ---------- Switching views, and signing in ---------- */

  document.querySelectorAll('[data-view]').forEach((button) =>
    button.addEventListener('click', () => {
      const view = button.dataset.view;
      document.querySelectorAll('[data-view]').forEach((other) => other.toggleAttribute('aria-current', other === button));
      document.querySelectorAll('[data-panel]').forEach((panel) => (panel.hidden = panel.dataset.panel !== view));
      if (view === 'clinics') drawClinic();
    }),
  );

  document.querySelector('[data-login-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    drawRequests();
    const show = () => {
      login.hidden = true;
      app.hidden = false;
      if (!reducedMotion) {
        gsap.from('.stat', { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.06, ease: 'expo.out' });
        gsap.from('.requests tbody tr', { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.05, ease: 'expo.out', delay: 0.15 });
      }
      runSteps();
      // The visitor's own booking opens by itself, so they see its steps tick off.
      setTimeout(() => openDetail('yours', document.querySelector('[data-open="yours"]')), reducedMotion ? 0 : 700);
    };
    if (reducedMotion) return show();
    gsap.to(login, { autoAlpha: 0, duration: 0.5, onComplete: show });
  });
}
