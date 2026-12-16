import { scrollToTarget } from '../utils/motion';
import { SIGNATURE_PATHS, SIGNATURE_VIEWBOX } from '../data/signaturePaths';

const LINKS = [
  ['#works', 'Selected Works'],
  ['#artist', 'About Harsha'],
  ['#process', 'Process'],
  ['#booking', 'Book'],
];

export default function Footer() {
  return (
    <footer className="border-t border-wire bg-void pb-4 lg:pb-0">
      <div className="p-6 sm:p-10 lg:p-14 grid grid-cols-1 md:grid-cols-12 gap-10 items-end">
        <div className="md:col-span-6 flex flex-col gap-4">
          <svg viewBox={SIGNATURE_VIEWBOX} className="w-56 sm:w-72 h-auto text-bone" aria-label="Harsha" role="img">
            {SIGNATURE_PATHS.map((d, i) => (
              <path key={i} d={d} fill="currentColor" />
            ))}
          </svg>
          <svg viewBox="0 0 320 24" fill="none" className="w-48 h-auto -mt-2" aria-hidden="true">
            <path d="M12 14 C105 6, 215 4, 308 12" stroke="#C81E1E" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <p className="font-mono text-xs text-ash uppercase tracking-widest">
            Harsha Tattoos · Custom only · Private studio
          </p>
        </div>

        <nav aria-label="Footer" className="md:col-span-4 flex flex-col gap-3 font-mono text-xs uppercase tracking-widest">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="nav-link self-start text-ash hover:text-bone transition-colors">
              {label}
            </a>
          ))}
        </nav>

        <div className="md:col-span-2 md:justify-self-end">
          <button
            type="button"
            onClick={() => scrollToTarget(0, { offset: 0, duration: 1.6 })}
            className="group border border-wire hover:border-crimson px-4 py-3 font-mono text-xs uppercase tracking-widest text-bone transition-colors"
          >
            Back to top{' '}
            <span className="inline-block transition-transform duration-300 group-hover:-translate-y-1">↑</span>
          </button>
        </div>
      </div>
      <div className="border-t border-wire px-6 sm:px-10 lg:px-14 py-4 font-mono text-[11px] text-ash uppercase tracking-widest flex flex-wrap justify-between gap-2">
        <span>© {new Date().getFullYear()} Harsha Tattoos</span>
        <span>One client per room</span>
      </div>
    </footer>
  );
}
