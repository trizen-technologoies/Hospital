import { face } from '../data/hospital.js';
import { relativeDay } from '../data/diary.js';
import { nextAppointments, urgentWait } from '../data/live.js';
import { londonNow } from '../data/time.js';

const dateFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long' });

/**
 * The board in the first section: the time in London, the live wait in urgent care, and each
 * centre's next free consultant appointment with a button that carries it into the booking.
 * The wait and the diaries are made up but steady (see src/data/live.js).
 */
export function initLive(root, { onBook }) {
  const clock = root.querySelector('[data-now-clock]');
  const date = root.querySelector('[data-now-date]');
  const wait = root.querySelector('[data-now-wait]');
  const note = root.querySelector('[data-now-note]');
  const state = root.querySelector('[data-now-state]');
  const list = root.querySelector('[data-now-list]');

  const tick = () => {
    const now = londonNow();
    clock.innerHTML = `${String(now.hour).padStart(2, '0')}<i>:</i>${String(now.minute).padStart(2, '0')}`;
    date.textContent = `${dateFormat.format(new Date())} · London`;
  };

  const showWait = () => {
    const urgent = urgentWait();
    state.textContent = urgent.text;
    state.dataset.open = String(urgent.open);
    if (urgent.open) {
      wait.textContent = urgent.wait;
      wait.parentElement.dataset.closed = 'false';
      note.textContent = `Current wait to see a doctor · ${urgent.waiting} waiting`;
    } else {
      wait.textContent = '—';
      wait.parentElement.dataset.closed = 'true';
      note.textContent = 'For anything urgent overnight, call 999 or NHS 111.';
    }
  };

  const showSlots = () => {
    list.innerHTML = nextAppointments()
      .filter((item) => item.slot)
      .map(
        ({ centre, consultant, slot }) => `
        <li class="slot">
          <img src="${face(consultant)}" alt="" width="44" height="44" loading="lazy" />
          <span class="slot__who"><strong>${centre.name}</strong><em>${consultant.short}</em></span>
          <span class="slot__when mono">${relativeDay(slot.day)} · ${slot.label}</span>
          <button type="button" class="slot__book" data-book-slot="${centre.id}" aria-label="Book ${consultant.short}, ${relativeDay(slot.day)} at ${slot.label}">Book</button>
        </li>`,
      )
      .join('');
  };

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-book-slot]');
    if (!button) return;
    const item = nextAppointments().find((entry) => entry.centre.id === button.dataset.bookSlot);
    if (item?.slot) onBook({ centre: item.centre.id, consultant: item.consultant.id, day: item.slot.day, time: item.slot.minute });
  });

  tick();
  showWait();
  showSlots();
  setInterval(tick, 1000);
  setInterval(showWait, 30_000);
  // The next free times change when the day does.
  setInterval(showSlots, 10 * 60_000);
}
