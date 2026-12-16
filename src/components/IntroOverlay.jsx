import { useEffect, useRef, useState } from 'react';
import { gsap, lockScroll } from '../utils/motion';
import { SIGNATURE_PATHS, SIGNATURE_VIEWBOX } from '../data/signaturePaths';

const INTRO_SEEN_KEY = 'harsha_intro_seen';
export const INTRO_DONE_EVENT = 'harsha-intro-done';

export default function IntroOverlay() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(INTRO_SEEN_KEY);
    } catch {
      return true;
    }
  });
  const overlayRef = useRef(null);
  const doneRef = useRef(false);

  const dismissIntro = (handoff = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
    lockScroll('intro', false);
    window.dispatchEvent(new CustomEvent(INTRO_DONE_EVENT, { detail: { handoff } }));
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    doneRef.current = false;

    const root = overlayRef.current;
    window.scrollTo(0, 0);
    lockScroll('intro', true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      root.querySelector('.intro-studio').classList.remove('opacity-0');
      const timer = setTimeout(() => dismissIntro(false), 2000);
      return () => {
        clearTimeout(timer);
        lockScroll('intro', false);
      };
    }

    const ctx = gsap.context(() => {
      const glyphs = gsap.utils.toArray('.sig-glyph');
      const lens = glyphs.map((g) => g.getTotalLength());
      const total = lens.reduce((a, b) => a + b, 0);
      const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
      const pen = root.querySelector('.sig-pen');
      const underline = root.querySelector('.intro-underline');
      const uLen = underline.getTotalLength();

      glyphs.forEach((g, i) =>
        gsap.set(g, { strokeDasharray: lens[i], strokeDashoffset: lens[i], fillOpacity: 0 })
      );
      gsap.set(underline, { strokeDasharray: uLen, strokeDashoffset: uLen });
      gsap.set('.intro-grid', { opacity: 0 });
      gsap.set('.intro-sweep', { scaleX: 0 });
      gsap.set(pen, { opacity: 0 });

      // Master progress 0..1 drives every letter in sequence plus the pen tip.
      const state = { p: 0 };
      const render = () => {
        const drawn = state.p * total;
        let active = -1;
        glyphs.forEach((g, i) => {
          const d = Math.min(Math.max(drawn - starts[i], 0), lens[i]);
          g.style.strokeDashoffset = lens[i] - d;
          if (d > 0 && d < lens[i]) active = i;
        });
        if (active >= 0) {
          const pt = glyphs[active].getPointAtLength(drawn - starts[active]);
          pen.setAttribute('cx', pt.x);
          pen.setAttribute('cy', pt.y);
        }
      };

      const handoffTarget = () => {
        const heroSvg = document.querySelector('#hero .hero-sig-path')?.closest('svg');
        if (!heroSvg) return null;
        const from = underline.closest('svg').getBoundingClientRect();
        const to = heroSvg.getBoundingClientRect();
        if (!to.width) return null;
        return {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
        };
      };

      let hasTarget = false;
      const tl = gsap.timeline();

      // 6. grid fades in behind the signature
      tl.to('.intro-grid', { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0)
        // 2 + 3. pen-tip appears, slow start -> quick flourish
        .to(pen, { opacity: 1, duration: 0.2 }, 0.5)
        .to(state, { p: 1, duration: 2.4, ease: 'power2.in', onUpdate: render }, 0.5)
        .to(pen, { opacity: 0, duration: 0.25 }, 2.85)
        // 4. ink-bleed: fill soaks in with a crimson glow that sharpens away
        .fromTo(
          '.intro-sig-wrap',
          { filter: 'blur(3px) drop-shadow(0 0 16px rgba(200,30,30,0.75))' },
          { filter: 'blur(0px) drop-shadow(0 0 0px rgba(200,30,30,0))', duration: 0.9, ease: 'power2.out' },
          2.7
        )
        .to(glyphs, { fillOpacity: 1, duration: 0.7, ease: 'power1.out' }, 2.7)
        .to(underline, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 3.0)
        // 9. studio name tracking opens up as it fades in
        .fromTo(
          '.intro-studio',
          { opacity: 0, letterSpacing: '0em' },
          { opacity: 1, letterSpacing: '0.2em', duration: 0.9, ease: 'power2.out' },
          3.2
        )
        // 7. curtain split exit
        .add('exit', 4.7)
        .to(['.intro-sig-wrap', '.intro-studio', '.intro-skip', '.intro-grid'], { opacity: 0, duration: 0.3, ease: 'power1.in' }, 'exit')
        .to('.intro-sweep', { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, 'exit')
        .to('.intro-panel-top', { yPercent: -100, duration: 0.8, ease: 'power3.inOut' }, 'exit+=0.45')
        .to('.intro-panel-bottom', { yPercent: 100, duration: 0.8, ease: 'power3.inOut' }, 'exit+=0.45')
        .to('.intro-sweep', { opacity: 0, duration: 0.3 }, 'exit+=0.6')
        // 8. the underline travels into the hero's underline slot
        .add(() => {
          const t = handoffTarget();
          if (t) {
            hasTarget = true;
            gsap.to(underline.closest('svg'), { x: t.x, y: t.y, scale: t.scale, duration: 0.85, ease: 'power3.inOut' });
          }
        }, 'exit+=0.45')
        .add(() => dismissIntro(hasTarget), 'exit+=1.35');
    }, root);

    return () => {
      ctx.revert();
      lockScroll('intro', false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div ref={overlayRef} id="intro-overlay" aria-hidden="true" className="fixed inset-0 z-50">
      {/* curtain halves */}
      <div className="intro-panel-top absolute inset-x-0 top-0 h-1/2 bg-void" />
      <div className="intro-panel-bottom absolute inset-x-0 bottom-0 h-1/2 bg-void" />
      <div className="intro-grid zine-grid-bg absolute inset-0" />
      <div className="intro-sweep absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-crimson origin-left" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center">
            <div className="intro-sig-wrap">
              <svg
                id="signature-svg"
                viewBox={SIGNATURE_VIEWBOX}
                className="w-72 sm:w-[28rem] h-auto text-bone overflow-visible"
                fill="none"
              >
                {SIGNATURE_PATHS.map((d, i) => (
                  <path
                    key={i}
                    className="sig-glyph"
                    d={d}
                    stroke="currentColor"
                    strokeWidth="0.8"
                    strokeLinejoin="round"
                    fill="currentColor"
                  />
                ))}
                <circle className="sig-pen" r="2.4" fill="#C81E1E" style={{ filter: 'drop-shadow(0 0 4px #C81E1E)' }} />
              </svg>
            </div>
            <svg viewBox="0 0 320 24" fill="none" className="w-60 sm:w-80 h-auto mt-1" aria-hidden="true">
              <path
                className="intro-underline"
                d="M12 14 C105 6, 215 4, 308 12"
                stroke="#C81E1E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="intro-studio opacity-0 border border-wire bg-slab px-4 py-1.5 font-mono text-xs tracking-widest text-bone uppercase">
            HARSHA TATTOOS
          </div>
        </div>
        <button
          type="button"
          onClick={() => dismissIntro(false)}
          className="intro-skip mt-10 font-mono text-xs uppercase tracking-widest text-ash hover:text-crimson border border-wire px-3 py-1.5"
        >
          [ SKIP INTRO ]
        </button>
      </div>
    </div>
  );
}
