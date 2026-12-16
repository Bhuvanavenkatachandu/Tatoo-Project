import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { useScrollReveal } from '../hooks/useScrollReveal';
import ScrollProgress from './ScrollProgress';
import BackToTop from './BackToTop';

/** Site-wide motion layer: smooth scroll, scroll reveals, progress bar, grain, back-to-top. */
export default function PageEffects() {
  useSmoothScroll();
  useScrollReveal();
  return (
    <>
      <ScrollProgress />
      <BackToTop />
      <div aria-hidden="true" className="grain-overlay" />
    </>
  );
}
