import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, scrollToTarget } from '../utils/motion';

export default function BackToTop() {
  const btnRef = useRef(null);

  useEffect(() => {
    const btn = btnRef.current;
    let shown = false;
    gsap.set(btn, { autoAlpha: 0, y: 16 });
    const onScroll = () => {
      const show = window.scrollY > 700;
      if (show === shown) return;
      shown = show;
      gsap.to(btn, {
        autoAlpha: show ? 1 : 0,
        y: show ? 0 : 16,
        duration: prefersReducedMotion() ? 0 : 0.35,
        ease: 'power2.out',
        overwrite: true,
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      ref={btnRef}
      type="button"
      aria-label="Back to top"
      onClick={() => scrollToTarget(0, { offset: 0, duration: 1.6 })}
      className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-30 h-11 w-11 flex items-center justify-center border border-wire bg-slab/95 text-bone hover:border-crimson hover:text-crimson transition-colors font-mono text-lg"
    >
      ↑
    </button>
  );
}
