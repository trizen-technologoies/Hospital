import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './styles/base.css';
import './styles/site.css';
import './styles/centre.css';

import { CENTRES, centreById, consultantById, money, packageById, packagesFor, still } from './data/hospital.js';
import { dayKey, nextFree, relativeDay } from './data/diary.js';
import { ScrollTrigger, SplitText, fitText, fontsReady, gsap, reducedMotion, startSmoothScroll } from './lib/motion.js';
import { initCursor } from './ui/cursor.js';
import { initNav } from './ui/nav.js';
import { personalisation, personalise } from './ui/personalise.js';
import { initReveals } from './ui/reveals.js';

/**
 * A centre's own page, drawn from the same data as the website: ?c=heart, ?c=neuro, ?c=cancer,
 * ?c=ortho, ?c=maternity or ?c=critical. Its photo, what it treats, its lead consultant with their
 * next free times, its fixed prices, and the other five centres. Every "Book" link opens the
 * website's booking with this consultant (or a particular time) already chosen.
 */
const centre = centreById(new URLSearchParams(location.search).get('c')) ?? CENTRES[0];
const lead = consultantById(centre.lead);
const number = String(CENTRES.indexOf(centre) + 1).padStart(2, '0');
const escape = (text) => text.replace(/&/g, '&amp;');
const bookUrl = (slot) => (slot ? `index.html?book=${lead.id}&day=${dayKey(slot.day)}&time=${slot.minute}` : `index.html?book=${lead.id}`);
const $ = (selector) => document.querySelector(selector);

/** "The Heart Centre" → "The Heart <em>Centre</em>": the last word in the italic. */
function titleHtml(title) {
  const words = escape(title).split(' ');
  return `${words.slice(0, -1).join(' ')} <em>${words.at(-1)}</em>`;
}

function draw() {
  document.title = `${centre.title} | Ellery Hospital`;
  document.querySelector('meta[name="description"]').content = `${centre.title} at Ellery: ${centre.line} A fictional private hospital in Marylebone, created as a concept by Trizen Technologies.`;

  const photo = $('[data-centre-photo]');
  photo.src = still(centre.photo);
  photo.srcset = `${still(centre.photo, true)} 900w, ${still(centre.photo)} 1536w`;
  photo.sizes = '100vw';
  photo.alt = centre.alt;
  $('[data-centre-crumb]').textContent = centre.name;
  $('[data-centre-kicker]').textContent = `${number} · ${centre.kicker}`;
  $('[data-centre-title]').innerHTML = titleHtml(centre.title);
  $('[data-centre-line]').textContent = centre.line;
  $('[data-centre-no]').textContent = `Nº ${number}`;
  $('[data-centre-folio]').textContent = centre.title;
  $('[data-centre-intro]').textContent = centre.intro;
  $('[data-centre-facts]').innerHTML = centre.facts.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');

  const list = (items) => items.map(([name, note]) => `<li data-fade><strong>${escape(name)}</strong><span>${note}</span></li>`).join('');
  $('[data-centre-conditions]').innerHTML = list(centre.conditions);
  $('[data-centre-treatments]').innerHTML = list(centre.treatments);

  const slots = nextFree(lead.id, { count: 4 });
  $('[data-centre-lead]').innerHTML = `
    <div class="lead__photo" data-reveal-media><img src="${still(lead.photo)}" alt="${lead.name}, ${lead.role.toLowerCase()}" width="1024" height="1536" loading="lazy" /></div>
    <div class="lead__text">
      <p class="folio" data-fade><span class="folio__no">Lead consultant</span><span>${escape(centre.title)}</span></p>
      <h2 class="lead__name" id="lead-title" data-rise>${lead.name}</h2>
      <p class="lead__role" data-fade>${lead.role} · ${lead.years} years as a consultant</p>
      <p class="lead__line" data-fade>${lead.line}</p>
      <p class="lead__bio" data-fade>${lead.bio}</p>
      <ul class="doc__tags" data-fade>${lead.interests.map((item) => `<li>${item}</li>`).join('')}</ul>
      <div class="lead__slots" data-fade>
        <p class="label">Next free appointments · in person or by video</p>
        <div class="profile__slots">${slots
          .map((slot) => `<a class="chip" href="${bookUrl(slot)}"><strong>${relativeDay(slot.day)}</strong>${slot.label}</a>`)
          .join('')}</div>
      </div>
      <div class="lead__actions" data-fade>
        <a class="button button--navy" href="${bookUrl()}" data-magnetic><span>Book with ${lead.short}</span></a>
        <a class="link" href="index.html#consultants">See all our consultants</a>
      </div>
    </div>`;

  // This centre's packages, and the consultant appointment every centre offers.
  const packages = [...packagesFor(centre.id), packageById('consult')];
  $('[data-centre-packages]').innerHTML = packages
    .map(
      (item) => `
      <article class="package" data-fade>
        <p class="label">${item.stay}</p>
        <h3 class="package__name">${item.name}</h3>
        <p class="package__price">${money(item.price)}</p>
        <p class="package__monthly">${item.price >= 1000 ? `or ${money(Math.ceil(item.price / 12))} a month, interest-free` : 'Or billed to your insurer'}</p>
        <ul class="price-card__includes">${item.includes.map((text) => `<li>${text}</li>`).join('')}</ul>
        <a class="link" href="${bookUrl()}">Book a first appointment</a>
      </article>`,
    )
    .join('');

  $('[data-centre-others]').innerHTML = CENTRES.filter((other) => other !== centre)
    .map(
      (other) => `
      <a class="other" href="centre.html?c=${other.id}" data-fade data-cursor="Open">
        <span class="other__media"><img src="${still(other.photo, true)}" alt="" width="900" height="600" loading="lazy" /></span>
        <span class="other__name">${escape(other.name)}</span>
        <span class="other__kicker">${escape(other.kicker)}</span>
      </a>`,
    )
    .join('');

  $('[data-centre-cta]').innerHTML = `Book with<br /><em>${lead.short}.</em>`;
  document.querySelectorAll('[data-book-link]').forEach((link) => (link.href = bookUrl()));
  document.querySelectorAll('[data-book-label]').forEach((label) => (label.textContent = `Book with ${lead.short}`));
}

/** The giant name in the footer fills the page's width exactly. */
function initFooter() {
  const word = $('[data-footer-word]');
  const fit = () => fitText(word, word.parentElement.clientWidth - parseFloat(getComputedStyle(word.parentElement).paddingLeft) * 2);
  fit();
  addEventListener('resize', fit);
}

/** The photo settles from a slight zoom and the name rises, then the photo drifts as the page scrolls. */
function enterHero() {
  const hero = $('[data-centre-hero]');
  const photo = hero.querySelector('img');
  const title = SplitText.create(hero.querySelector('.centre-hero__title'), { type: 'lines', mask: 'lines', linesClass: 'line' });
  gsap.to('[data-nav]', { autoAlpha: 1, duration: 1 });
  if (reducedMotion) return;
  gsap
    .timeline()
    .from(photo, { scale: 1.18, duration: 2.4, ease: 'expo.out' }, 0)
    .from(hero.querySelectorAll('.centre-hero__crumbs, .centre-hero__kicker'), { autoAlpha: 0, y: 12, duration: 1, stagger: 0.08 }, 0.2)
    .from(title.lines, { yPercent: 120, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, 0.25)
    .from(hero.querySelectorAll('.centre-hero__line, .centre-hero__actions'), { autoAlpha: 0, y: 16, duration: 1, stagger: 0.1 }, 0.6);
  gsap.to(photo, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

async function start() {
  draw();
  personalise(personalisation());
  startSmoothScroll();
  await fontsReady();
  initNav({ solidFrom: '[data-centre-body]' });
  initFooter();
  initReveals();
  initCursor();
  enterHero();
  ScrollTrigger.refresh();
}

start();
