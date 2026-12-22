import { CENTRES, HOSPITAL, centreById, consultantById, consultantsFor, face, money } from '../data/hospital.js';
import { calendarFile, dayKey, describe, nextDays, saveBooking, shortDay, times } from '../data/diary.js';
import { gsap, reducedMotion, scrollToTarget, wait } from '../lib/motion.js';
import { initMagnetic } from '../ui/magnetic.js';

const STEPS = 4;
const PHONE = /^(?:\+?44\s?|0)7\d{3}\s?\d{3}\s?\d{3}$|^(?:\+?44\s?|0)\d{2,4}\s?\d{3,4}\s?\d{3,4}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Booking a consultation in four steps: what it's for, who and how (in person or by video), when,
 * then a few details. Choosing the care moves on by itself. The times come from each consultant's
 * clinic diary. Confirming shows the text the patient would get, offers a calendar file, and keeps
 * the booking in this browser for the patient services side.
 *
 * `preselect` lets the rest of the page arrive with choices already made: a centre, a consultant,
 * or a particular appointment from the live board or a profile.
 */
export function initBooking(root) {
  const form = root.querySelector('[data-book-form]');
  const steps = [...root.querySelectorAll('[data-step]')];
  const tabs = [...root.querySelectorAll('[data-tab]')];
  const progressBar = root.querySelector('[data-progress-bar]');
  const count = root.querySelector('[data-step-count]');
  const back = root.querySelector('[data-back]');
  const next = root.querySelector('[data-next]');
  const error = root.querySelector('[data-book-error]');
  const centresBox = root.querySelector('[data-centres]');
  const docsBox = root.querySelector('[data-docs]');
  const visitsBox = root.querySelector('[data-visits]');
  const payingsBox = root.querySelector('[data-payings]');
  const daysBox = root.querySelector('[data-days]');
  const timesBox = root.querySelector('[data-times]');
  const wizard = root.querySelector('[data-wizard]');
  const ticket = root.querySelector('.ticket');
  const booked = root.querySelector('[data-booked]');

  const state = { step: 0, centre: null, consultant: null, visit: 'person', day: null, time: null, paying: 'insured' };
  const days = nextDays(12);

  /* ---------- Drawing the choices ---------- */

  centresBox.innerHTML = CENTRES.map(
    (centre) => `
      <button type="button" class="option" role="radio" aria-checked="false" data-centre="${centre.id}">
        <strong>${centre.name}</strong><em>${centre.kicker}</em>
      </button>`,
  ).join('');

  function drawConsultants() {
    const list = state.centre ? consultantsFor(state.centre) : [];
    docsBox.innerHTML = list
      .map(
        (consultant) => `
        <button type="button" class="option option--doc" role="radio" aria-checked="${consultant.id === state.consultant}" data-consultant="${consultant.id}">
          <img src="${face(consultant)}" alt="" width="64" height="64" />
          <span><strong>${consultant.name}</strong><em>${consultant.role} · first appointment ${money(consultant.fee)}</em></span>
        </button>`,
      )
      .join('');
  }

  function drawDays() {
    const consultant = consultantById(state.consultant);
    daysBox.innerHTML = days
      .map((day) => {
        const slots = consultant ? times(consultant.id, day) : [];
        const free = slots.filter((slot) => slot.free).length;
        const on = state.day && dayKey(day) === dayKey(state.day);
        const [weekday, date, month] = shortDay(day).replace(',', '').split(' ');
        return `
          <button type="button" class="day" role="radio" aria-checked="${Boolean(on)}" data-day="${dayKey(day)}" ${free ? '' : 'disabled'}>
            <span class="day__name">${weekday}</span><strong>${date}</strong><span class="day__month">${month}</span>
            <em>${slots.length ? (free ? `${free} free` : 'Full') : 'No clinic'}</em>
          </button>`;
      })
      .join('');
    drawTimes();
  }

  function drawTimes() {
    if (!state.day) {
      timesBox.innerHTML = '<p class="times__hint">Choose a day to see the times.</p>';
      return;
    }
    const list = times(state.consultant, state.day);
    timesBox.innerHTML = list
      .map(
        (slot) =>
          `<button type="button" class="time" role="radio" aria-checked="${slot.minute === state.time}" data-time="${slot.minute}" ${slot.free ? '' : 'disabled'}>${slot.label}</button>`,
      )
      .join('');
  }

  const setChecked = (box, attribute, value) =>
    box.querySelectorAll(`[${attribute}]`).forEach((button) => button.setAttribute('aria-checked', String(button.getAttribute(attribute) === value)));

  /* ---------- Changing the choices ---------- */

  function setCentre(id) {
    if (state.centre !== id) {
      state.centre = id;
      state.consultant = consultantsFor(id)[0]?.id ?? null;
      state.day = null;
      state.time = null;
    }
    setChecked(centresBox, 'data-centre', id);
    drawConsultants();
    pickFirstDay();
  }

  function setConsultant(id) {
    if (state.consultant !== id) {
      state.consultant = id;
      state.day = null;
      state.time = null;
    }
    setChecked(docsBox, 'data-consultant', id);
    pickFirstDay();
  }

  /** Opens the diary on the first day that still has a free time. */
  function pickFirstDay() {
    if (!state.day && state.consultant) {
      state.day = days.find((day) => times(state.consultant, day).some((slot) => slot.free)) ?? null;
    }
    drawDays();
    updateTicket();
  }

  function updateTicket() {
    const centre = centreById(state.centre);
    const consultant = consultantById(state.consultant);
    const set = (key, value) => (ticket.querySelector(`[data-ticket="${key}"]`).textContent = value);
    set('centre', centre ? centre.name : '—');
    set('consultant', consultant ? consultant.name : '—');
    set('visit', state.visit === 'video' ? 'Video call' : 'In person');
    set('when', state.day && state.time != null ? `${shortDay(state.day)} · ${times(state.consultant, state.day).find((s) => s.minute === state.time)?.label ?? ''}` : '—');
    set('paying', state.paying === 'insured' ? 'Health insurance' : 'Paying myself');
    set('total-label', state.paying === 'insured' ? 'Billed to your insurer' : 'First appointment');
    set('total', consultant ? money(consultant.fee) : '—');
  }

  /* ---------- Moving between steps ---------- */

  const complete = (step) => {
    if (step === 0) return Boolean(state.centre);
    if (step === 1) return Boolean(state.consultant);
    if (step === 2) return Boolean(state.day && state.time != null);
    return false;
  };

  function go(step, { focus = true } = {}) {
    state.step = step;
    error.textContent = '';
    steps.forEach((element, index) => (element.hidden = index !== step));
    tabs.forEach((tab, index) => {
      tab.setAttribute('aria-selected', String(index === step));
      tab.classList.toggle('is-done', index < step || complete(index));
      // A later step opens only once every step before it is done.
      tab.disabled = index > step && ![...Array(index).keys()].every(complete);
    });
    progressBar.style.transform = `scaleX(${(step + 1) / STEPS})`;
    count.textContent = `Step ${step + 1} of ${STEPS}`;
    back.hidden = step === 0;
    next.querySelector('span').textContent = step === STEPS - 1 ? 'Confirm booking' : 'Continue';
    if (!reducedMotion) gsap.from(steps[step], { autoAlpha: 0, y: 14, duration: 0.6, ease: 'expo.out' });
    if (focus) steps[step].querySelector('button:not([disabled]), input')?.focus({ preventScroll: true });
  }

  function advance() {
    if (state.step < STEPS - 1) {
      if (!complete(state.step)) {
        error.textContent = ['Choose what the appointment is for.', 'Choose a consultant.', 'Choose a day and a time.'][state.step];
        return;
      }
      go(state.step + 1);
      return;
    }
    confirm();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    advance();
  });
  // A message about a missing detail goes as soon as the visitor starts typing.
  form.addEventListener('input', () => (error.textContent = ''));
  back.addEventListener('click', () => go(Math.max(0, state.step - 1)));
  tabs.forEach((tab, index) => tab.addEventListener('click', () => go(index)));

  centresBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-centre]');
    if (!button) return;
    setCentre(button.dataset.centre);
    // Choosing the care moves straight on to who and how.
    setTimeout(() => go(1), reducedMotion ? 0 : 260);
  });
  docsBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-consultant]');
    if (button) setConsultant(button.dataset.consultant);
  });
  visitsBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-visit]');
    if (!button) return;
    state.visit = button.dataset.visit;
    setChecked(visitsBox, 'data-visit', state.visit);
    updateTicket();
  });
  payingsBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-paying]');
    if (!button) return;
    state.paying = button.dataset.paying;
    setChecked(payingsBox, 'data-paying', state.paying);
    root.querySelectorAll('[data-insured-only]').forEach((field) => (field.hidden = state.paying !== 'insured'));
    updateTicket();
  });
  daysBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-day]');
    if (!button || button.disabled) return;
    state.day = days.find((day) => dayKey(day) === button.dataset.day);
    state.time = null;
    setChecked(daysBox, 'data-day', button.dataset.day);
    drawTimes();
    updateTicket();
  });
  timesBox.addEventListener('click', (event) => {
    const button = event.target.closest('[data-time]');
    if (!button || button.disabled) return;
    state.time = Number(button.dataset.time);
    setChecked(timesBox, 'data-time', button.dataset.time);
    error.textContent = '';
    updateTicket();
  });

  /* ---------- Confirming ---------- */

  function confirm() {
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const problem = name.length < 2
      ? ['name', 'Add your full name.']
      : !PHONE.test(phone.replace(/[()-]/g, ''))
        ? ['phone', 'Add a UK mobile number, like 07700 900123.']
        : !EMAIL.test(email)
          ? ['email', 'Add an email address for your questionnaire and directions.']
          : null;
    if (problem) {
      error.textContent = problem[1];
      form.elements[problem[0]].focus();
      return;
    }
    const consultant = consultantById(state.consultant);
    const booking = {
      centre: state.centre,
      consultant: state.consultant,
      visit: state.visit,
      day: dayKey(state.day),
      time: state.time,
      paying: state.paying,
      insurer: state.paying === 'insured' ? String(data.get('insurer') ?? '').trim().slice(0, 40) : '',
      member: state.paying === 'insured' ? String(data.get('member') ?? '').trim().slice(0, 24) : '',
      name: name.slice(0, 60),
      phone: phone.slice(0, 20),
      email: email.slice(0, 80),
      questionnaire: data.get('questionnaire') === 'on',
      fee: consultant.fee,
      at: Date.now(),
    };
    saveBooking(booking);
    showBooked(booking);
  }

  async function showBooked(booking) {
    const said = describe(booking);
    booked.querySelector('[data-booked-name]').textContent = said.first;
    booked.querySelector('[data-booked-when]').textContent = `${said.whenLong}, with ${said.consultant.name}. ${said.video ? 'By video call.' : `At ${HOSPITAL.address.join(', ')}.`}`;
    const ics = booked.querySelector('[data-ics]');
    URL.revokeObjectURL(ics.href);
    ics.href = URL.createObjectURL(new Blob([calendarFile(booking)], { type: 'text/calendar' }));
    booked.querySelector('[data-phone-time]').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const sms = booked.querySelector('[data-sms]');
    const typing = booked.querySelector('[data-typing]');
    sms.textContent = said.text;
    sms.hidden = true;
    typing.hidden = false;

    wizard.hidden = true;
    ticket.hidden = true;
    booked.hidden = false;
    initMagnetic(booked);
    scrollToTarget('#book', { duration: 1.2, offset: -40 });
    booked.querySelector('.booked__title').focus({ preventScroll: true });
    if (!reducedMotion) {
      gsap.from(booked.querySelectorAll('[data-booked-rise]'), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08, ease: 'expo.out' });
      gsap.from(booked.querySelector('.phone'), { autoAlpha: 0, y: 60, rotate: 4, duration: 1.4, ease: 'expo.out' });
    }
    await wait(reducedMotion ? 0 : 1500);
    typing.hidden = true;
    sms.hidden = false;
    if (!reducedMotion) gsap.from(sms, { autoAlpha: 0, y: 10, scale: 0.96, transformOrigin: '0% 100%', duration: 0.6, ease: 'back.out(1.6)' });
  }

  booked.querySelector('[data-book-again]').addEventListener('click', () => {
    booked.hidden = true;
    wizard.hidden = false;
    ticket.hidden = false;
    go(2);
  });

  /* ---------- Arriving from elsewhere on the page ---------- */

  function preselect({ centre, consultant, day, time, visit } = {}, { immediate = false } = {}) {
    booked.hidden = true;
    wizard.hidden = false;
    ticket.hidden = false;
    const chosen = consultant ? consultantById(consultant) : null;
    const centreId = chosen?.centre ?? centre ?? null;
    let step = 0;
    if (centreId) {
      setCentre(centreId);
      step = 1;
    }
    if (chosen) {
      setConsultant(chosen.id);
      step = 2;
    }
    if (visit) {
      state.visit = visit;
      setChecked(visitsBox, 'data-visit', visit);
    }
    if (chosen && day && time != null) {
      const match = days.find((d) => dayKey(d) === dayKey(day));
      if (match && times(chosen.id, match).some((slot) => slot.minute === time && slot.free)) {
        state.day = match;
        state.time = time;
        drawDays();
        step = 3;
      }
    }
    updateTicket();
    go(step, { focus: false });
    scrollToTarget('#book', { duration: 1.8, immediate });
    setTimeout(() => steps[step].querySelector('button:not([disabled]), input')?.focus({ preventScroll: true }), immediate ? 100 : 1900);
  }

  drawConsultants();
  drawDays();
  updateTicket();
  go(0, { focus: false });

  return { preselect };
}
