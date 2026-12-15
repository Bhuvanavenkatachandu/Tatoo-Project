import { useRef } from 'react';

export default function Header({ onBookClick }) {
  const mobileDialogRef = useRef(null);

  const openMobileMenu = () => mobileDialogRef.current?.showModal();
  const closeMobileMenu = () => mobileDialogRef.current?.close();

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slab/95 backdrop-blur-sm border-b border-wire">
        <div className="px-6 lg:px-10 py-3.5 flex items-center justify-between gap-6">
          <a href="#hero" className="flex items-baseline gap-3 shrink-0">
            <span className="font-display font-extrabold text-2xl tracking-tight text-bone uppercase">
              HARSHA<span className="text-crimson">.</span>
            </span>
            <span className="hidden xl:inline font-mono text-[11px] text-ash tracking-widest uppercase">
              PRIVATE STUDIO
            </span>
          </a>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8 font-mono text-xs uppercase tracking-widest">
            <a href="#hero" className="text-ash hover:text-bone transition-colors">Home</a>
            <a href="#works" className="text-ash hover:text-bone transition-colors">Selected Works</a>
            <a href="#artist" className="text-ash hover:text-bone transition-colors">About Harsha</a>
            <a href="#process" className="text-ash hover:text-bone transition-colors">Process</a>
            <a href="#booking" className="text-crimson hover:text-bone transition-colors">Book</a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBookClick}
              className="hidden sm:inline-flex items-center bg-crimson hover:bg-crimson-dark text-bone font-mono text-xs font-bold uppercase tracking-widest px-5 py-2.5 transition-colors"
            >
              BOOK CONSULTATION ↗
            </button>
            <button
              id="mobile-menu-btn"
              type="button"
              aria-label="Toggle navigation menu"
              onClick={openMobileMenu}
              className="lg:hidden border border-wire px-3 py-2 font-mono text-xs uppercase text-bone hover:border-crimson"
            >
              MENU
            </button>
          </div>
        </div>
      </header>

      <dialog ref={mobileDialogRef} id="mobile-nav-dialog" className="bg-slab text-bone border border-wire p-6 w-full max-w-xs m-auto">
        <div className="flex items-center justify-between pb-4 border-b border-wire mb-4">
          <span className="font-display font-bold text-lg uppercase">HARSHA.</span>
          <button
            id="close-mobile-nav"
            type="button"
            aria-label="Close menu"
            onClick={closeMobileMenu}
            className="font-mono text-xs border border-wire px-2 py-1"
          >
            ESC
          </button>
        </div>
        <nav className="flex flex-col gap-4 font-mono text-sm uppercase">
          <a href="#works" onClick={closeMobileMenu} className="mobile-nav-link hover:text-crimson">Selected Works</a>
          <a href="#artist" onClick={closeMobileMenu} className="mobile-nav-link hover:text-crimson">About Harsha</a>
          <a href="#process" onClick={closeMobileMenu} className="mobile-nav-link hover:text-crimson">Design Process</a>
          <a href="#booking" onClick={closeMobileMenu} className="mobile-nav-link text-crimson">Book Consultation</a>
        </nav>
      </dialog>
    </>
  );
}
