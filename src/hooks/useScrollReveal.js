import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../utils/motion';

/** Fades + lifts every [data-reveal] element as it scrolls into view. */
export function useScrollReveal() {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('[data-reveal]');
      gsap.set(items, { opacity: 0, y: 32 });
      ScrollTrigger.batch(items, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform',
          }),
      });
    });
    return () => ctx.revert();
  }, []);
}
