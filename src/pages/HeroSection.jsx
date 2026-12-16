import { useEffect, useRef } from 'react';
import { gsap } from '../utils/motion';
import { useMagnetic } from '../hooks/useMagnetic';
import { STUDIO_PORTRAIT_URL } from '../data/works';
import { INTRO_DONE_EVENT } from '../components/IntroOverlay';
import { useSiteImage } from '../hooks/useSiteImage';

export default function HeroSection({ onBookClick }) {
  const heroPortrait = useSiteImage('hero-portrait', STUDIO_PORTRAIT_URL);
  const rootRef = useRef(null);
  const bookRef = useMagnetic(0.3);
  const exploreRef = useMagnetic(0.3);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // On first visit, wait for the intro overlay to hand off before playing
    let introPending = true;
    try {
      introPending = !sessionStorage.getItem('harsha_intro_seen');
    } catch {
      // ignore
    }

    // Hide everything up front so nothing flashes while the intro plays
    const ctx = gsap.context(() => {
      const path = rootRef.current.querySelector('.hero-sig-path');
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.set('.hero-line-inner', { yPercent: 110 });
      gsap.set('.hero-reveal', { opacity: 0, y: 24 });
      gsap.set('.hero-portrait-img', { clipPath: 'inset(0 100% 0 0)', scale: 1.28 });
      gsap.set('.hero-portrait-tag', { opacity: 0 });
    }, rootRef);

    let fallback;
    let started = false;
    const play = (handoff) => {
      if (started) return;
      started = true;
      ctx.add(() => {
        const path = rootRef.current.querySelector('.hero-sig-path');
        // when the intro underline flew in, it is already sitting in this slot
        if (handoff) gsap.set(path, { strokeDashoffset: 0 });

        const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
        tl.to('.hero-line-inner', { yPercent: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out' }, 0)
          .to('.hero-portrait-img', { clipPath: 'inset(0 0% 0 0)', duration: 1.1 }, 0.2)
          .to('.hero-portrait-img', { scale: 1.1, duration: 1.6, ease: 'power2.out' }, 0.2)
          .to('.hero-portrait-tag', { opacity: 1, duration: 0.4, stagger: 0.12, ease: 'power2.out' }, 1.0)
          .to('.hero-reveal', { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out' }, 0.6);
        // slow parallax drift on the portrait as the page scrolls (image is oversized to allow it)
        gsap.fromTo(
          '.hero-portrait-img',
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: { trigger: '#hero-portrait-frame', start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
        if (!handoff) tl.to(path, { strokeDashoffset: 0, duration: 0.9 }, 0.55);
      });
    };

    const onIntroDone = (e) => {
      clearTimeout(fallback);
      play(!!e.detail?.handoff);
    };

    if (introPending) {
      window.addEventListener(INTRO_DONE_EVENT, onIntroDone, { once: true });
      fallback = setTimeout(() => play(false), 9000);
    } else {
      play(false);
    }

    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, onIntroDone);
      clearTimeout(fallback);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} id="hero" className="border-b border-wire">
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-10 border-b xl:border-b-0 xl:border-r border-wire">
          <div className="flex items-center justify-between font-mono text-xs text-ash uppercase tracking-widest">
            <span>HARSHA TATTOOS · CUSTOM ONLY</span>
            <span className="text-crimson font-bold">● SLOTS OPEN</span>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-tight text-bone uppercase">
                <span className="block overflow-hidden pb-1">
                  <span className="hero-line-inner block">NOT JUST INK.</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="hero-line-inner block text-crimson">AN IDENTITY.</span>
                </span>
              </h1>
              <svg viewBox="0 0 320 24" fill="none" className="w-60 sm:w-80 h-auto mt-1" aria-hidden="true">
                <path
                  className="hero-sig-path"
                  d="M12 14 C105 6, 215 4, 308 12"
                  stroke="#C81E1E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="hero-reveal text-base sm:text-lg text-ash max-w-xl leading-relaxed">
              Raw blackwork, Neo-Traditional weight, and precision Fine Line—engineered directly onto your anatomy by{' '}
              <strong className="text-bone font-medium">Harsha</strong>. Zero flash repeats. One client per room.
            </p>
          </div>

          <div className="hero-reveal flex flex-wrap items-center gap-4">
            <button
              ref={bookRef}
              type="button"
              onClick={onBookClick}
              className="group bg-crimson hover:bg-crimson-dark text-bone font-mono text-xs sm:text-sm font-bold uppercase tracking-widest px-7 py-4 transition-colors"
            >
              BOOK A CONSULTATION{' '}
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
            </button>
            <a
              ref={exploreRef}
              href="#works"
              className="group border border-wire hover:border-bone text-bone font-mono text-xs sm:text-sm uppercase tracking-widest px-7 py-4 transition-colors"
            >
              EXPLORE ARCHIVE{' '}
              <span className="inline-block transition-transform duration-300 group-hover:translate-y-1">↓</span>
            </a>
          </div>
        </div>

        <div className="xl:col-span-5 bg-slab p-6 sm:p-10 flex flex-col justify-center">
          <div id="hero-portrait-frame" className="relative border border-wire overflow-hidden aspect-[3/4] bg-void">
            <img
              src={heroPortrait}
              alt="Harsha tattoo artist portrait in dark studio"
              className="hero-portrait-img w-full h-full object-cover grayscale contrast-125"
            />
            <div className="hero-portrait-tag absolute top-3 left-3 bg-void/90 border border-wire px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-bone">
              HARSHA · RESIDENT ARTIST
            </div>
            <div className="hero-portrait-tag absolute bottom-0 inset-x-0 bg-void/90 border-t border-wire p-3 flex justify-between font-mono text-[11px] uppercase text-ash">
              <span>SPECIALITY: NEO-TRAD &amp; BLACKWORK</span>
              <span className="text-crimson">PRIVATE STUDIO</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
