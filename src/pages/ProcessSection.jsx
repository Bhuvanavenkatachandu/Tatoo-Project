import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.process-step', {
        y: 20,
        opacity: 0,
        stagger: 0.12,
        duration: 0.6,
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="process" className="border-b border-wire p-6 sm:p-10 lg:p-14">
      <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-2">DESIGN PROCESS</div>
      <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight mb-10">
        THREE STAGES TO SKIN
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-wire">
        {PROCESS_STEPS.map((step) => (
          <div key={step.number} className="process-step border-r border-b border-wire bg-slab p-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xl font-bold text-crimson">{step.number}</span>
              <span className="material-symbols-outlined text-ash">{step.icon}</span>
            </div>
            <h3 className="font-display font-bold text-xl uppercase">{step.title}</h3>
            <p className="text-sm text-ash leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
