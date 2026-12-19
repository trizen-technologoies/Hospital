import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './styles/base.css';
import './styles/site.css';

import { fromKey } from './data/diary.js';
import { centreById, consultantById } from './data/hospital.js';
import { Hero } from './hero/hero.js';
import { ScrollTrigger, fitText, fontsReady, gsap, lockScroll, startSmoothScroll } from './lib/motion.js';
import { initBooking } from './sections/booking.js';
import { initCentres } from './sections/centres.js';
import { initConsultants } from './sections/consultants.js';
import { initJourney } from './sections/journey.js';
import { initLive } from './sections/live.js';
import { initPrices } from './sections/prices.js';
import { initVisit } from './sections/visit.js';
import { initCursor } from './ui/cursor.js';
import { Intro } from './ui/intro.js';
import { initNav } from './ui/nav.js';
import { personalisation, personalise } from './ui/personalise.js';
import { initReveals } from './ui/reveals.js';

/** The giant name in the footer fills the page's width exactly. */
function initFooter() {
  const word = document.querySelector('[data-footer-word]');
  const fit = () => fitText(word, word.parentElement.clientWidth - parseFloat(getComputedStyle(word.parentElement).paddingLeft) * 2);
  fit();
  addEventListener('resize', fit);
}

/**
 * A centre page's "Book" links arrive as ?book=heart or ?book=osei, or with a particular time as
 * ?book=osei&day=2026-12-21&time=570, and open the booking with it chosen.
 */
function bookingFromLink() {
  const params = new URLSearchParams(location.search);
  if (!params.has('book')) return null;
  const id = params.get('book');
  if (consultantById(id)) {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(params.get('day') ?? '') ? fromKey(params.get('day')) : null;
    const time = Number(params.get('time'));
    return day && Number.isInteger(time) ? { consultant: id, day, time } : { consultant: id };
  }
  if (centreById(id)) return { centre: id };
  return {};
}

async function start() {
  scrollTo(0, 0);
  personalise(personalisation());
  startSmoothScroll();
  lockScroll(true);
  const intro = new Intro(document.querySelector('[data-intro]'));
  intro.show();

  // Picking an appointment on the live board, a centre's price, a consultant's card or a time in
  // their profile all arrive at the booking with that choice already made.
  const booking = initBooking(document.querySelector('#book'));
  const onBook = (choice) => booking.preselect(choice);
  initLive(document.querySelector('[data-now]'), { onBook });
  initCentres(document.querySelector('#centres'));
  initConsultants(document.querySelector('#consultants'), { onBook });
  initPrices(document.querySelector('#prices'), { onBook });
  initVisit(document.querySelector('#visit'));

  const hero = new Hero(document.querySelector('[data-hero]'));
  await Promise.all([intro.until(() => hero.ready()), fontsReady()]);

  initFooter();
  initNav();
  initJourney(document.querySelector('#stay'));
  initReveals();
  initCursor();
  await intro.hide();
  gsap.to('[data-nav]', { autoAlpha: 1, duration: 1.2 });
  hero.start();
  lockScroll(false);
  ScrollTrigger.refresh();

  // Arriving to book skips the opening and lands on the booking.
  const wanted = bookingFromLink();
  if (wanted) booking.preselect(wanted, { immediate: true });
}

start();
