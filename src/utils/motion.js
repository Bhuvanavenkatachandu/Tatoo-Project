import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
const locks = new Set();

export function setLenis(instance) {
  lenis = instance;
}

const HEADER_OFFSET = -60;

/** Smooth-scroll to a selector, element, or pixel position (Lenis when active, native otherwise). */
export function scrollToTarget(target, { offset = HEADER_OFFSET, duration = 1.2 } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration, force: true });
    return;
  }
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
}

/** Lock page scroll for a named reason (intro, modal…). Locks stack. */
export function lockScroll(key, on) {
  if (on) locks.add(key);
  else locks.delete(key);
  const locked = locks.size > 0;
  document.documentElement.classList.toggle('scroll-locked', locked);
  if (lenis) (locked ? lenis.stop() : lenis.start());
}

export { gsap, ScrollTrigger };
