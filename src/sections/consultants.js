import { CONSULTANTS, centreById, money, still } from '../data/hospital.js';
import { nextFree, relativeDay } from '../data/diary.js';
import { gsap, lockScroll, reducedMotion } from '../lib/motion.js';

const DAY_NAMES = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

/** "Mondays, Tuesdays and Thursdays". */
const listDays = (days) => {
  const names = days.map((day) => DAY_NAMES[day]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
};

/** Everything a search can match for a consultant: name, role, centre, interests and what the centre treats. */
function haystack(consultant) {
  const centre = centreById(consultant.centre);
  return [
    consultant.name,
    consultant.role,
    centre.name,
    centre.title,
    centre.keywords,
    ...consultant.interests,
    ...centre.conditions.map(([name]) => name),
    ...centre.treatments.map(([name]) => name),
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * The consultants: a card for each, a search that matches names, conditions and treatments (type
 * "knee" or "migraine"), and a profile drawer with their next free appointments, any of which
 * carries straight into the booking.
 */
export function initConsultants(root, { onBook }) {
  const grid = root.querySelector('[data-doc-grid]');
  const search = root.querySelector('[data-doc-search]');
  const none = root.querySelector('[data-doc-none]');
  const count = root.querySelector('[data-doc-count]');
  const drawer = document.querySelector('[data-drawer]');

  grid.innerHTML = CONSULTANTS.map((consultant) => {
    const centre = centreById(consultant.centre);
    const slot = nextFree(consultant.id);
    return `
      <article class="doc" data-doc="${consultant.id}" data-fade>
        <button type="button" class="doc__photo" data-profile="${consultant.id}" data-cursor="Profile" aria-label="${consultant.name}’s profile">
          <span class="doc__frame" data-reveal-media><img src="${still(consultant.photo, true)}" alt="${consultant.name}, ${consultant.role.toLowerCase()}" width="560" height="840" loading="lazy" /></span>
        </button>
        <p class="doc__centre label">${centre.name}</p>
        <h3 class="doc__name">${consultant.name}</h3>
        <p class="doc__role">${consultant.role}</p>
        <ul class="doc__tags">${consultant.interests.map((item) => `<li>${item}</li>`).join('')}</ul>
        <p class="doc__next mono"><i></i>${slot ? `Next free · ${relativeDay(slot.day)} ${slot.label}` : 'Call to book'}</p>
        <div class="doc__actions">
          <button type="button" class="button button--navy" data-book-doc="${consultant.id}" data-magnetic><span>Book</span></button>
          <button type="button" class="link" data-profile="${consultant.id}">Profile</button>
        </div>
      </article>`;
  }).join('');

  const cards = [...grid.querySelectorAll('[data-doc]')];
  const index = new Map(CONSULTANTS.map((consultant) => [consultant.id, haystack(consultant)]));

  const filter = () => {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const match = words.every((word) => index.get(card.dataset.doc).includes(word));
      card.hidden = !match;
      if (match) shown += 1;
    }
    none.hidden = shown > 0;
    count.textContent = words.length ? `${shown} of ${cards.length} consultants` : `${cards.length} consultants`;
  };
  search.addEventListener('input', filter);
  filter();

  grid.addEventListener('click', (event) => {
    const book = event.target.closest('[data-book-doc]');
    if (book) {
      const consultant = CONSULTANTS.find((item) => item.id === book.dataset.bookDoc);
      onBook({ centre: consultant.centre, consultant: consultant.id });
      return;
    }
    const profile = event.target.closest('[data-profile]');
    if (profile) openProfile(profile.dataset.profile, profile);
  });

  /* ---------- The profile drawer ---------- */

  const panel = drawer.querySelector('[data-drawer-panel]');
  const body = drawer.querySelector('[data-drawer-body]');
  let opener = null;

  function openProfile(id, from) {
    const consultant = CONSULTANTS.find((item) => item.id === id);
    const centre = centreById(consultant.centre);
    const slots = nextFree(consultant.id, { count: 4 });
    opener = from;
    body.innerHTML = `
      <div class="profile__photo"><img src="${still(consultant.photo)}" alt="${consultant.name}" width="1024" height="1536" /></div>
      <div class="profile__text">
        <p class="label">${centre.title}</p>
        <h2 class="profile__name" id="profile-title">${consultant.name}</h2>
        <p class="profile__role">${consultant.role} · ${consultant.years} years as a consultant</p>
        <p class="profile__bio">${consultant.bio}</p>
        <dl class="profile__facts">
          <div><dt>Special interests</dt><dd>${consultant.interests.join(', ')}</dd></div>
          <div><dt>Clinics</dt><dd>${listDays(consultant.days)}, in person or by video</dd></div>
          <div><dt>Languages</dt><dd>${consultant.languages.join(', ')}</dd></div>
          <div><dt>First appointment</dt><dd>${money(consultant.fee)}, or covered by your insurer</dd></div>
        </dl>
        <p class="label">Next free appointments</p>
        <div class="profile__slots">
          ${slots
            .map(
              (slot) =>
                `<button type="button" class="chip" data-slot="${slot.day.getTime()}|${slot.minute}"><strong>${relativeDay(slot.day)}</strong>${slot.label}</button>`,
            )
            .join('')}
        </div>
        <div class="profile__actions">
          <button type="button" class="button button--navy" data-profile-book data-magnetic><span>Book with ${consultant.short}</span></button>
          <a class="link" href="centre.html?c=${centre.id}">About the ${centre.name.toLowerCase()} centre</a>
        </div>
      </div>`;
    body.dataset.consultant = consultant.id;
    drawer.hidden = false;
    lockScroll(true);
    if (!reducedMotion) {
      gsap.fromTo(drawer, { '--shade': 0 }, { '--shade': 1, duration: 0.5, ease: 'power2.out' });
      gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.9, ease: 'expo.out' });
    }
    drawer.querySelector('[data-drawer-close]').focus({ preventScroll: true });
  }

  function closeProfile(then) {
    if (drawer.hidden) return;
    const finish = () => {
      drawer.hidden = true;
      lockScroll(false);
      if (then) then();
      else opener?.focus({ preventScroll: true });
    };
    if (reducedMotion) return finish();
    gsap.to(drawer, { '--shade': 0, duration: 0.4 });
    gsap.to(panel, { xPercent: 100, duration: 0.5, ease: 'power3.in', onComplete: finish });
  }

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer || event.target.closest('[data-drawer-close]')) return closeProfile();
    const id = body.dataset.consultant;
    const consultant = CONSULTANTS.find((item) => item.id === id);
    const slot = event.target.closest('[data-slot]');
    if (slot) {
      const [time, minute] = slot.dataset.slot.split('|').map(Number);
      return closeProfile(() => onBook({ centre: consultant.centre, consultant: id, day: new Date(time), time: minute }));
    }
    if (event.target.closest('[data-profile-book]')) closeProfile(() => onBook({ centre: consultant.centre, consultant: id }));
  });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeProfile();
    // Keep the keyboard inside the drawer while it is open.
    if (event.key === 'Tab' && !drawer.hidden) {
      const focusable = [...drawer.querySelectorAll('button, a[href]')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}
