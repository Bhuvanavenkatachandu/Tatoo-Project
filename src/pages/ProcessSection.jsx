import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../utils/motion';

const PROCESS_STEPS = [
  {
    number: '01',
    icon: 'forum',
    title: 'Consultation',
    desc: 'Submit your placement, scale, and story. We align on direction, session length, and transparent pricing.',
  },
  {
    number: '02',
    icon: 'draw',
    title: 'Custom Design',
    desc: 'Harsha illustrates a one-of-one piece tailored to your anatomy, refined on stencil day before any ink touches skin.',
  },
  {
    number: '03',
    icon: 'verified',
    title: 'Tattoo Session',
    desc: 'Private, unhurried execution with archival pigments, followed by medical-grade aftercare guidance.',
  },
];

export default function ProcessSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const steps = gsap.utils.toArray('.process-step', sectionRef.current);

    if (prefersReducedMotion()) {
      steps.forEach((s) => s.classList.add('is-active'));
      return;
    }

    const ctx = gsap.context(() => {
      steps.forEach((step) => {
        const bar = step.querySelector('.step-bar');
        gsap.set(bar, { scaleX: 0 });

        // the crimson line draws across each step as it scrolls into place
        gsap.to(bar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 80%', end: 'top 35%', scrub: true },
        });

        // highlight the step once its line has started drawing
        ScrollTrigger.create({
          trigger: step,
          start: 'top 70%',
          onEnter: () => step.classList.add('is-active'),
          onLeaveBack: () => step.classList.remove('is-active'),
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      steps.forEach((s) => s.classList.remove('is-active'));
    };
  }, []);

  return (
    <section ref={sectionRef} id="process" className="border-b border-wire p-6 sm:p-10 lg:p-14">
      <div data-reveal>
        <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-2">DESIGN PROCESS</div>
        <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight mb-10">
          THREE STAGES TO SKIN
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-wire">
        {PROCESS_STEPS.map((step) => (
          <div
            key={step.number}
            className="process-step relative overflow-hidden border-r border-b border-wire bg-slab p-8 flex flex-col gap-4"
          >
            <span className="step-bar absolute inset-x-0 top-0 h-[3px] origin-left bg-crimson" aria-hidden="true" />
            <span
              className="outline-num pointer-events-none absolute -bottom-10 -right-2 select-none font-display font-extrabold text-[8rem] leading-none"
              aria-hidden="true"
            >
              {step.number}
            </span>
            <div className="relative flex items-center justify-between">
              <span className="step-num font-mono text-2xl font-bold text-crimson">{step.number}</span>
              <span className="material-symbols-outlined text-ash">{step.icon}</span>
            </div>
            <h3 className="relative font-display font-bold text-xl uppercase">{step.title}</h3>
            <p className="relative text-sm text-ash leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
