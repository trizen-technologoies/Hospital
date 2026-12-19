import { gsap, reducedMotion } from '../lib/motion.js';

/**
 * "Your stay": five steps from the first appointment to going home. On wide screens the section
 * pins and the steps travel sideways with the scroll, each photo easing within its frame; on
 * phones, and with reduced motion, they simply stack.
 */
export function initJourney(root) {
  const track = root.querySelector('[data-track]');
  const steps = [...track.querySelectorAll('[data-stage]')];
  const bar = root.querySelector('[data-journey-bar]');
  const counter = root.querySelector('[data-journey-count]');

  const media = gsap.matchMedia();
  media.add('(min-width: 1000px) and (min-height: 620px)', () => {
    if (reducedMotion) return;
    const distance = () => track.scrollWidth - innerWidth;
    const travel = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: root.querySelector('[data-pin]'),
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          counter.textContent = String(Math.min(steps.length, Math.floor(self.progress * steps.length) + 1)).padStart(2, '0');
        },
      },
    });
    // Each photo drifts across its own frame as its step travels past.
    for (const step of steps) {
      gsap.fromTo(
        step.querySelector('img'),
        { xPercent: -6 },
        {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: step, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true },
        },
      );
    }
    return () => {
      bar.style.transform = '';
      counter.textContent = '01';
    };
  });
}
