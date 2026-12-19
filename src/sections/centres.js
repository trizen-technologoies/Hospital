import { CENTRES, consultantById, still } from '../data/hospital.js';
import { nextFree, relativeDay } from '../data/diary.js';
import { gsap, reducedMotion } from '../lib/motion.js';

/**
 * The six centres as an index: a list of names on one side and, on wide screens, one large photo
 * beside it that changes to whichever centre the pointer or keyboard is on. On phones each centre
 * carries its own photo. Every row opens that centre's page.
 */
export function initCentres(root) {
  const list = root.querySelector('[data-centre-list]');
  const media = root.querySelector('[data-centre-media]');
  const caption = root.querySelector('[data-centre-caption]');

  list.innerHTML = CENTRES.map((centre, index) => {
    const lead = consultantById(centre.lead);
    const slot = nextFree(lead.id);
    return `
      <li class="centre-row" data-row="${centre.id}" data-fade>
        <a href="centre.html?c=${centre.id}" data-cursor="Open">
          <span class="centre-row__no mono">${String(index + 1).padStart(2, '0')}</span>
          <span class="centre-row__body">
            <span class="centre-row__name">${centre.name}</span>
            <span class="centre-row__kicker">${centre.kicker}</span>
          </span>
          <span class="centre-row__next mono">${slot ? `Next · ${relativeDay(slot.day)} ${slot.label}` : 'Call to book'}<em>${lead.short}</em></span>
          <span class="centre-row__arrow" aria-hidden="true">→</span>
          <span class="centre-row__photo" aria-hidden="true"><img src="${still(centre.photo, true)}" alt="" width="900" height="600" loading="lazy" /></span>
        </a>
      </li>`;
  }).join('');

  media.innerHTML = CENTRES.map(
    (centre) => `<img src="${still(centre.photo)}" srcset="${still(centre.photo, true)} 900w, ${still(centre.photo)} 1536w" sizes="(min-width: 1000px) 50vw, 100vw"
      alt="${centre.alt}" width="1536" height="1024" loading="lazy" decoding="async" data-centre-photo="${centre.id}" />`,
  ).join('');

  const photos = [...media.querySelectorAll('[data-centre-photo]')];
  const rows = [...list.querySelectorAll('[data-row]')];
  let current = null;

  const show = (id) => {
    if (id === current) return;
    const previous = photos.find((img) => img.dataset.centrePhoto === current);
    const next = photos.find((img) => img.dataset.centrePhoto === id);
    current = id;
    rows.forEach((row) => row.classList.toggle('is-on', row.dataset.row === id));
    caption.textContent = CENTRES.find((centre) => centre.id === id).line;
    photos.forEach((img) => (img.style.zIndex = img === next ? 2 : img === previous ? 1 : 0));
    if (reducedMotion || !previous) {
      gsap.set(next, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 });
      return;
    }
    gsap.killTweensOf(next);
    gsap.fromTo(next, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.out' });
  };

  photos.forEach((img) => gsap.set(img, { clipPath: 'inset(100% 0% 0% 0%)' }));
  show(CENTRES[0].id);
  for (const row of rows) {
    row.addEventListener('pointerenter', () => show(row.dataset.row));
    row.addEventListener('focusin', () => show(row.dataset.row));
  }
}
