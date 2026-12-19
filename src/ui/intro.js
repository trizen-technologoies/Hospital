import { SplitText, gsap, reducedMotion, wait } from '../lib/motion.js';

/**
 * The loader: the name settles between two panes of frosted glass while the opening's photos
 * arrive, then the panes slide apart onto the first photo, whose middle is the same glass entrance.
 */
export class Intro {
  constructor(root) {
    this.root = root;
    this.bar = root.querySelector('[data-intro-bar]');
    this.note = root.querySelector('[data-intro-note]');
    this.mark = root.querySelector('[data-intro-mark]');
    this.panes = root.querySelectorAll('[data-pane]');
    this.letters = SplitText.create(root.querySelector('[data-intro-word]'), { type: 'chars', mask: 'chars' }).chars;
    this.started = performance.now();
  }

  show() {
    if (reducedMotion) return;
    gsap
      .timeline()
      .from(this.mark, { autoAlpha: 0, scale: 0.6, rotate: -45, duration: 1.4, ease: 'expo.out' }, 0)
      .from(this.letters, { yPercent: 110, duration: 1.4, stagger: 0.06, ease: 'expo.out' }, 0.15)
      .from(this.note, { autoAlpha: 0, y: 10, duration: 1 }, 0.6);
  }

  progress(share) {
    gsap.to(this.bar, { scaleX: Math.max(0.04, share), duration: 0.4, overwrite: true });
  }

  /** Waits for `ready` (a function returning 0 to 1), at least `least` ms and at most `most` ms. */
  async until(ready, { least = 1700, most = 9000 } = {}) {
    await new Promise((resolve) => {
      const check = () => {
        const elapsed = performance.now() - this.started;
        const share = ready();
        this.progress(Math.max(share, Math.min(elapsed / 6000, 0.9)));
        if ((share >= 1 && elapsed > least) || elapsed > most) resolve();
        else setTimeout(check, 120);
      };
      check();
    });
  }

  async hide() {
    if (reducedMotion) {
      this.root.remove();
      return;
    }
    const [left, right] = this.panes;
    const timeline = gsap
      .timeline()
      .to(this.bar, { scaleX: 1, duration: 0.3 })
      .to(this.letters, { yPercent: -110, duration: 0.9, stagger: { each: 0.04, from: 'center' }, ease: 'power3.in' })
      .to([this.note, this.mark, this.bar.parentElement], { autoAlpha: 0, duration: 0.4 }, '<')
      .to(left, { xPercent: -100, duration: 1.8, ease: 'expo.inOut' }, '-=0.15')
      .to(right, { xPercent: 100, duration: 1.8, ease: 'expo.inOut' }, '<')
      .set(this.root, { display: 'none' });
    await wait(timeline.duration() * 1000 - 1000);
  }
}
