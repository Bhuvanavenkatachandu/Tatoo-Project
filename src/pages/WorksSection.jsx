import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../utils/motion';
import { STYLE_FILTERS, WORKS } from '../data/works';
import { useSiteImage } from '../hooks/useSiteImage';

function WorkCard({ work, onSelect }) {
  const imgSrc = useSiteImage(`work-${work.id}`, work.img);
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // cached images can finish loading before React attaches onLoad
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth) setLoaded(true);
  }, [imgSrc]);

  return (
    <article className={`gallery-item ${work.colSpan} border border-wire bg-slab`}>
      <button
        type="button"
        onClick={() => onSelect(work.id)}
        className="group relative w-full text-left block overflow-hidden"
      >
        <div className={`${work.aspect} overflow-hidden bg-void`}>
          <img
            ref={imgRef}
            src={imgSrc}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            alt={work.alt}
            className={`w-full h-full object-cover [@media(hover:hover)]:grayscale group-hover:grayscale-0 transition-[transform,filter,opacity] duration-700 group-hover:scale-105 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
          <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
            <span className="font-mono text-xs text-crimson uppercase">{work.style.toUpperCase()}</span>
            <h3 className="font-display font-bold text-2xl text-bone uppercase mt-1">{work.title}</h3>
            <span className="block font-mono text-xs text-ash mt-2">OPEN DETAIL →</span>
          </div>
        </div>
        <span aria-hidden="true" className="tick absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-crimson origin-top-left" />
        <span aria-hidden="true" className="tick absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-crimson origin-bottom-right" />
      </button>
      <div className="p-4 border-t border-wire flex items-center justify-between font-mono text-xs">
        <span className="text-bone uppercase">{work.shortTitle}</span>
        <span className="text-crimson uppercase">{work.style.toUpperCase()}</span>
      </div>
    </article>
  );
}

export default function WorksSection({ onSelectArtwork }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const gridRef = useRef(null);

  // staggered entrance on first view and every time the filter changes
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const cards = gsap.utils.toArray('.gallery-item', gridRef.current);
    gsap.set(cards, { opacity: 0, y: 40 });
    const triggers = ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform',
        }),
    });
    ScrollTrigger.refresh();
    return () => {
      triggers.forEach((t) => t.kill());
      gsap.set(cards, { clearProps: 'opacity,transform' });
    };
  }, [activeFilter]);

  const visibleWorks =
    activeFilter === 'all' ? WORKS : WORKS.filter((work) => work.style === activeFilter);

  return (
    <section id="works" className="border-b border-wire p-6 sm:p-10 lg:p-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-wire">
        <div data-reveal>
          <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-2">SELECTED WORKS</div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight">SKIN ARCHIVE</h2>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter works by tattoo style">
          {STYLE_FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={
                  isActive
                    ? 'filter-btn bg-crimson text-bone font-mono text-xs uppercase px-3.5 py-2 border border-crimson'
                    : 'filter-btn bg-slab text-ash hover:text-bone font-mono text-xs uppercase px-3.5 py-2 border border-wire'
                }
              >
                {filter === 'all' ? 'All' : filter}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-8">
        {visibleWorks.map((work) => (
          <WorkCard key={`${activeFilter}-${work.id}`} work={work} onSelect={onSelectArtwork} />
        ))}
      </div>
    </section>
  );
}
