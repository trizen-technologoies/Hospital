import { SplitText, ScrollTrigger, clamp, finePointer, gsap, portrait, reducedMotion, scrollToTarget } from '../lib/motion.js';

// The words over the opening. Each line holds for a stretch of the scroll (shares from 0 to 1), so
// it stays on screen while that photo does: outside at dawn, the atrium, the consultation.
// `place` is top or bottom, `align` left, centre or right; `portrait` overrides both on phones.
const COPY = [
  {
    from: 0,
    to: 0.2,
    kicker: 'Ellery · Private hospital · Marylebone, London',
    title: 'Care,<br /><em>unhurried.</em>',
    place: 'bottom',
    align: 'center',
    size: 'cover',
  },
  { from: 0.36, to: 0.56, title: 'Seen by a consultant<br /><em>within 48 hours.</em>', place: 'bottom', align: 'left' },
  {
    from: 0.72,
    to: 1,
    kicker: 'Mr Daniel Osei · Consultant cardiac surgeon',
    title: 'One consultant,<br /><em>start to finish.</em>',
    place: 'bottom',
    align: 'left',
    actions: true,
  },
];

// Where each step along the bottom begins, as a share of the scroll.
const STEPS = [0, 0.3, 0.62];

/**
 * The opening: while the stage is pinned (see .hero in site.css), the scroll walks through the
 * front doors at dawn, into the atrium and on to a consultation. Each photo pushes in and dissolves
 * into the next. Once it ends, the page rises over the last photo like a sheet.
 *
 * This stands in for the opening film. When the film is ready, it replaces the three photos and
 * the same words hold over it.
 */
export class Hero {
  constructor(root) {
    this.root = root;
    this.depth = root.querySelector('[data-depth]');
    this.drift = root.querySelector('[data-drift]');
    this.scenes = [...root.querySelectorAll('[data-scene]')];
    this.glow = root.querySelector('[data-glow]');
    this.copy = root.querySelector('[data-copy]');
    this.steps = [...root.querySelectorAll('[data-step]')];
    this.bar = root.querySelector('[data-progress]');
    this.cue = root.querySelector('[data-cue]');
    this.shown = -2;
    this.step = -1;
    this.timeline = this.build();
    this.timeline.progress(0);
    this.bindUi();
  }

  /** How much of the opening's photos have arrived, from 0 to 1 (for the loader). */
  ready() {
    return this.scenes.filter((img) => img.complete && img.naturalWidth > 0).length / this.scenes.length;
  }

  build() {
    const [dawn, atrium, consult] = this.scenes;
    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    if (reducedMotion) {
      // Without motion, each photo simply replaces the last.
      return timeline.set(atrium, { autoAlpha: 1 }, 0.3).set(consult, { autoAlpha: 1 }, 0.62).set({}, {}, 1);
    }
    return (
      timeline
        // Across the street and up to the glass doors...
        .fromTo(dawn, { scale: 1 }, { scale: 1.62, duration: 0.4 }, 0)
        // ...through them, into the light...
        .fromTo(this.glow, { opacity: 0 }, { opacity: 0.6, duration: 0.06 }, 0.26)
        .to(this.glow, { opacity: 0, duration: 0.12 }, 0.32)
        .fromTo(atrium, { autoAlpha: 0, scale: 1.26 }, { autoAlpha: 1, scale: 1.1, duration: 0.12 }, 0.28)
        // ...across the atrium...
        .to(atrium, { scale: 1, duration: 0.3 }, 0.4)
        // ...and into the consultation room.
        .fromTo(consult, { autoAlpha: 0, scale: 1.18 }, { autoAlpha: 1, scale: 1.06, duration: 0.1 }, 0.6)
        .to(consult, { scale: 1, duration: 0.22 }, 0.7)
        .set({}, {}, 1)
    );
  }

  /** Ties the opening to the scroll. Called once the loader has lifted. */
  start() {
    ScrollTrigger.create({
      trigger: this.root,
      start: 'top top',
      // The opening plays out while the stage is pinned, less the last screen, when the page rises over it.
      end: () => `+=${Math.max(1, this.root.offsetHeight - 2 * innerHeight)}`,
      animation: this.timeline,
      // With a touch screen the scroll arrives in uneven steps from the finger, so the photos ease
      // after it; the mouse wheel is already smoothed (see motion.js).
      scrub: finePointer ? true : 0.5,
      onUpdate: (self) => this.update(self.progress),
      onRefresh: (self) => this.update(self.progress),
    });

    // As the page rises over the opening, the photo sinks back and darkens beneath it.
    if (!reducedMotion) {
      gsap.fromTo(
        this.depth,
        { scale: 1, '--dim': 0 },
        { scale: 0.9, '--dim': 0.6, ease: 'none', scrollTrigger: { trigger: '[data-page]', start: 'top bottom', end: 'top top', scrub: true } },
      );
    }

    // A slight drift with the pointer, as if the camera breathes.
    if (finePointer && !reducedMotion) {
      const x = gsap.quickTo(this.drift, 'xPercent', { duration: 1.4, ease: 'power3' });
      const y = gsap.quickTo(this.drift, 'yPercent', { duration: 1.4, ease: 'power3' });
      this.root.addEventListener('pointermove', (event) => {
        x((event.clientX / innerWidth - 0.5) * -1.2);
        y((event.clientY / innerHeight - 0.5) * -1.2);
      });
    }
    this.update(0);
  }

  update(progress) {
    this.setWords(COPY.findIndex((line) => progress >= line.from && progress <= line.to));
    const step = STEPS.filter((from) => progress >= from).length - 1;
    if (step !== this.step) {
      this.step = step;
      this.steps.forEach((element, index) => element.classList.toggle('is-on', index === step));
    }
    this.bar.style.transform = `scaleX(${clamp(progress / 0.9, 0, 1).toFixed(4)})`;
    this.cue.classList.toggle('is-gone', progress > 0.015);
  }

  /* ---------- Words ---------- */

  setWords(index) {
    if (index === this.shown) return;
    this.shown = index;
    const copy = COPY[index];
    if (!copy) return this.hideCopy();
    this.showCopy(portrait() && copy.portrait ? { ...copy, ...copy.portrait } : copy);
  }

  showCopy({ kicker, title, place = 'bottom', align = 'left', size = 'large', actions = false }) {
    this.copyTween?.kill();
    this.split?.revert();
    Object.assign(this.copy.dataset, { place, align, size });
    this.copy.innerHTML =
      `${kicker ? `<p class="hero__kicker mono"><i></i><span>${kicker}</span></p>` : ''}<h2 class="hero__title">${title}</h2>` +
      (actions
        ? `<div class="hero__actions"><a class="button button--light" href="#book" data-hero-go data-magnetic><span>Book a consultation</span></a>` +
          `<a class="link link--light" href="#consultants" data-hero-go>Find a consultant</a></div>`
        : '');
    const heading = this.copy.querySelector('.hero__title');
    this.split = SplitText.create(heading, { type: 'lines', mask: 'lines', linesClass: 'line' });
    gsap.set(this.copy, { autoAlpha: 1, y: 0 });
    if (reducedMotion) return;
    this.copyTween = gsap.timeline();
    if (kicker) {
      this.copyTween
        .from(this.copy.querySelector('.hero__kicker i'), { scaleX: 0, duration: 0.9, ease: 'power3.inOut' }, 0)
        .from(this.copy.querySelector('.hero__kicker span'), { opacity: 0, x: -12, duration: 0.7 }, 0.2);
    }
    this.copyTween.from(this.split.lines, { yPercent: 120, duration: 1, stagger: 0.09, ease: 'expo.out' }, 0);
    if (actions) this.copyTween.from(this.copy.querySelector('.hero__actions'), { autoAlpha: 0, y: 16, duration: 0.8 }, 0.35);
  }

  hideCopy() {
    this.copyTween?.kill();
    this.copyTween = gsap.to(this.copy, { autoAlpha: 0, y: -14, duration: 0.35, ease: 'power2.in' });
  }

  /* ---------- Buttons ---------- */

  bindUi() {
    this.root.querySelector('[data-skip-hero]').addEventListener('click', () => scrollToTarget('#hospital', { duration: 2 }));
    this.copy.addEventListener('click', (event) => {
      const link = event.target.closest('[data-hero-go]');
      if (!link) return;
      event.preventDefault();
      scrollToTarget(link.getAttribute('href'), { duration: 2 });
    });
  }
}
