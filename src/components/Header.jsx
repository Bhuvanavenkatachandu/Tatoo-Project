import { useEffect, useRef, useState } from 'react';
import { useMagnetic } from '../hooks/useMagnetic';

const NAV = [
  ['hero', 'Home'],
  ['works', 'Selected Works'],
  ['artist', 'About Harsha'],
  ['process', 'Process'],
];

export default function Header({ onBookClick }) {
  const mobileDialogRef = useRef(null);
  const bookRef = useMagnetic(0.3);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('hero');

  const openMobileMenu = () => {
    const d = mobileDialogRef.current;
    if (!d || d.open) return;
    d.removeAttribute('data-closing');
    d.showModal();
  };
  const closeMobileMenu = () => {
    const d = mobileDialogRef.current;
    if (!d?.open || d.hasAttribute('data-closing')) return;
    d.setAttribute('data-closing', '');
    setTimeout(() => {
      d.removeAttribute('data-closing');
      d.close();
    }, 280);
  };

  // shrink header after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // highlight the section currently in view
  useEffect(() => {
    const ids = [...NAV.map(([id]) => id), 'booking'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slab/95 backdrop-blur-sm border-b border-wire">
        <div
          className={`px-6 lg:px-10 flex items-center justify-between gap-6 transition-[padding] duration-300 ${
            scrolled ? 'py-2' : 'py-3.5'
          }`}
        >
          <a href="#hero" className="flex items-baseline gap-3 shrink-0">
            <span
              className={`font-display font-extrabold tracking-tight text-bone uppercase transition-[font-size] duration-300 ${
                scrolled ? 'text-xl' : 'text-2xl'
              }`}
            >
              HARSHA<span className="text-crimson">.</span>
            </span>
            <span className="hidden xl:inline font-mono text-[11px] text-ash tracking-widest uppercase">
              PRIVATE STUDIO
            </span>
          </a>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8 font-mono text-xs uppercase tracking-widest">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className="nav-link text-ash hover:text-bone transition-colors"
              >
                {label}
              </a>
            ))}
            <a
              href="#booking"
              aria-current={active === 'booking' ? 'true' : undefined}
              className="nav-link text-crimson hover:text-bone transition-colors"
            >
              Book
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              ref={bookRef}
              type="button"
              onClick={onBookClick}
              className="group hidden sm:inline-flex items-center bg-crimson hover:bg-crimson-dark text-bone font-mono text-xs font-bold uppercase tracking-widest px-5 py-2.5 transition-colors"
            >
              BOOK CONSULTATION&nbsp;
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
            </button>
            <button
              id="mobile-menu-btn"
              type="button"
              aria-label="Toggle navigation menu"
              onClick={openMobileMenu}
              className="lg:hidden min-h-11 border border-wire px-4 py-2 font-mono text-xs uppercase text-bone hover:border-crimson"
            >
              MENU
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={mobileDialogRef}
        id="mobile-nav-dialog"
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && closeMobileMenu()}
        onCancel={(e) => {
          e.preventDefault();
          closeMobileMenu();
        }}
        className="bg-slab text-bone border-l border-wire"
      >
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center justify-between pb-4 border-b border-wire mb-8">
            <span className="font-display font-bold text-lg uppercase">HARSHA<span className="text-crimson">.</span></span>
            <button
              id="close-mobile-nav"
              type="button"
              aria-label="Close menu"
              onClick={closeMobileMenu}
              className="min-h-11 font-mono text-xs border border-wire px-3 hover:border-crimson"
            >
              CLOSE ✕
            </button>
          </div>
          <nav className="flex flex-col font-display font-bold uppercase text-3xl">
            {[...NAV.slice(1), ['booking', 'Book Consultation']].map(([id, label], i) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMobileMenu}
                className={`mobile-nav-link flex items-baseline gap-4 py-4 border-b border-wire hover:text-crimson transition-colors ${
                  id === 'booking' ? 'text-crimson' : ''
                }`}
              >
                <span className="font-mono text-xs text-ash">0{i + 1}</span>
                {label}
              </a>
            ))}
          </nav>
          <p className="mt-auto pt-8 font-mono text-[11px] uppercase tracking-widest text-ash">
            Harsha Tattoos · Custom only · Private studio
          </p>
        </div>
      </dialog>
    </>
  );
}
