import { STUDIO_PORTRAIT_URL } from '../data/works';
import { useSiteImage } from '../hooks/useSiteImage';

export default function ArtistSection() {
  const artistPortrait = useSiteImage('artist-portrait', STUDIO_PORTRAIT_URL);
  return (
    <section id="artist" className="border-b border-wire bg-slab p-6 sm:p-10 lg:p-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div data-reveal className="lg:col-span-5 border border-wire bg-void p-3">
          <img
            src={artistPortrait}
            loading="lazy"
            alt="Harsha in his private tattoo studio"
            className="w-full aspect-[3/4] object-cover"
          />
        </div>
        <div data-reveal className="lg:col-span-7 flex flex-col gap-6">
          <div className="font-mono text-xs text-crimson uppercase tracking-widest">THE ARTIST</div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight">
            BUILT ON CONTRAST &amp; PERMANENCE.
          </h2>
          <p className="text-base sm:text-lg text-ash leading-relaxed">
            Harsha approaches skin as living architecture. Rather than forcing pre-made flash onto a body, every
            composition is mapped to muscle tension, bone structure, and natural movement.
          </p>
          <blockquote className="border-l-2 border-crimson pl-5 py-1">
            <p className="font-signature text-4xl sm:text-5xl leading-tight text-bone">
              Every piece is drawn for one body only.
            </p>
            <footer className="mt-2 font-mono text-[11px] uppercase tracking-widest text-ash">— Harsha</footer>
          </blockquote>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-wire font-mono text-xs">
            <div className="border border-wire bg-void p-4">
              <div className="text-crimson uppercase mb-1">SPECIALITIES</div>
              <div className="text-bone">Blackwork · Neo-Traditional · Neo-Japanese · Fine Line</div>
            </div>
            <div className="border border-wire bg-void p-4">
              <div className="text-crimson uppercase mb-1">STUDIO ETHOS</div>
              <div className="text-bone">One client per sitting. Custom-drawn only. Sterile single-use precision.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
