import { finePointer, gsap, reducedMotion } from '../lib/motion.js';

/** Buttons (`data-magnetic`) lean towards the pointer a little, and spring back when it leaves. Mouse only. */
export function initMagnetic(scope) {
  if (reducedMotion || !finePointer) return;
  scope.querySelectorAll('[data-magnetic]:not([data-magnetised])').forEach((element) => {
    element.dataset.magnetised = '';
    const pullX = gsap.quickTo(element, 'x', { duration: 0.8, ease: 'power3' });
    const pullY = gsap.quickTo(element, 'y', { duration: 0.8, ease: 'power3' });
    element.addEventListener('pointermove', (event) => {
      const box = element.getBoundingClientRect();
      pullX((event.clientX - box.left - box.width / 2) * 0.28);
      pullY((event.clientY - box.top - box.height / 2) * 0.36);
    });
    element.addEventListener('pointerleave', () => {
      pullX(0);
      pullY(0);
    });
  });
}
