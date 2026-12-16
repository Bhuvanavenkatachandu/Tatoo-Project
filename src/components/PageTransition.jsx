import { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../utils/motion';

/** Fades a route/view in when it mounts. Public page uses opacity only so fixed/sticky UI is unaffected. */
export default function PageTransition({ children, slide = false, skip = false }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (skip || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      ref.current,
      { opacity: 0, y: slide ? 24 : 0 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', clearProps: 'opacity,transform' }
    );
    return () => tween.kill();
  }, [skip, slide]);

  return <div ref={ref}>{children}</div>;
}
