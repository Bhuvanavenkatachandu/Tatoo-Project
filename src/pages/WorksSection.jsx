import { useState } from 'react';
import { STYLE_FILTERS, WORKS } from '../data/works';
import { useSiteImage } from '../hooks/useSiteImage';

function WorkCard({ work, onSelect }) {
  const imgSrc = useSiteImage(`work-${work.id}`, work.img);

  return (
    <article className={`gallery-item ${work.colSpan} border border-wire bg-slab`}>
      <button
        type="button"
        onClick={() => onSelect(work.id)}
        className="group relative w-full text-left block overflow-hidden"
      >
        <div className={`${work.aspect} overflow-hidden bg-void`}>
          <img
            src={imgSrc}
            loading="lazy"
            alt={work.alt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-0 bg-void/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
          <span className="font-mono text-xs text-crimson uppercase">{work.style.toUpperCase()}</span>
          <h3 className="font-display font-bold text-2xl text-bone uppercase mt-1">{work.title}</h3>
          <span className="font-mono text-xs text-ash mt-2">OPEN DETAIL →</span>
        </div>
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

  const visibleWorks =
    activeFilter === 'all' ? WORKS : WORKS.filter((work) => work.style === activeFilter);

  return (
    <section id="works" className="border-b border-wire p-6 sm:p-10 lg:p-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-wire">
        <div>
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

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-8">
        {visibleWorks.map((work) => (
          <WorkCard key={work.id} work={work} onSelect={onSelectArtwork} />
        ))}
      </div>
    </section>
  );
}
