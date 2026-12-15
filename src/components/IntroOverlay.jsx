import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const INTRO_SEEN_KEY = 'harsha_intro_seen';

export default function IntroOverlay() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(INTRO_SEEN_KEY);
    } catch {
      return true;
    }
  });
  const overlayRef = useRef(null);
  const signatureRef = useRef(null);
  const studioNameRef = useRef(null);

  const dismissIntro = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduced) {
      const ctx = gsap.context(() => {
        const paths = overlayRef.current?.querySelectorAll('.sig-path') || [];
        paths.forEach((p) => {
          const len = p.getTotalLength();
          p.style.strokeDasharray = len;
          p.style.strokeDashoffset = len;
        });

        gsap
          .timeline({ onComplete: dismissIntro })
          .fromTo(
            signatureRef.current,
            { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power2.inOut' },
            0
          )
          .to(paths, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.35)
          .to(studioNameRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0.95)
          .to(overlayRef.current, { opacity: 0, yPercent: -8, duration: 0.5, ease: 'power2.inOut' }, 2.1);
      }, overlayRef);

      return () => ctx.revert();
    } else {
      studioNameRef.current?.classList.remove('opacity-0');
      const timer = setTimeout(dismissIntro, 2000);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      id="intro-overlay"
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-void border-b-4 border-crimson px-6"
    >
      <div className="relative flex flex-col items-center gap-6">
        <div className="flex flex-col items-center">
          <div
            ref={signatureRef}
            id="signature-text"
            className="font-signature text-6xl sm:text-8xl text-bone tracking-wide select-none leading-none pr-2"
          >
            Harsha
          </div>
          <svg
            id="signature-svg"
            viewBox="0 0 320 24"
            fill="none"
            className="w-60 sm:w-80 h-auto mt-1"
            aria-hidden="true"
          >
            <path
              className="sig-path"
              d="M12 14 C105 6, 215 4, 308 12"
              stroke="#C81E1E"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div
          ref={studioNameRef}
          id="intro-studio-name"
          className="opacity-0 border border-wire bg-slab px-4 py-1.5 font-mono text-xs tracking-widest text-bone uppercase"
        >
          HARSHA TATTOOS
        </div>
      </div>
      <button
        id="skip-intro-btn"
        type="button"
        onClick={dismissIntro}
        className="mt-10 font-mono text-xs uppercase tracking-widest text-ash hover:text-crimson border border-wire px-3 py-1.5"
      >
        [ SKIP INTRO ]
      </button>
    </div>
  );
}
