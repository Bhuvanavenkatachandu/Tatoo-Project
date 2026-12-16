import { useEffect, useRef } from 'react';
import { gsap, lockScroll, prefersReducedMotion } from '../utils/motion';
import { WORKS } from '../data/works';
import { useSiteImage } from '../hooks/useSiteImage';

export default function ArtworkModal({ activeIndex, onClose, onNavigate }) {
  const dialogRef = useRef(null);
  const lastIndex = useRef(0);
  const touchStartX = useRef(null);

  // keep showing the last artwork while the close animation plays
  if (activeIndex !== null) lastIndex.current = activeIndex;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const reduced = prefersReducedMotion();

    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
      lockScroll('modal', true);
      if (!reduced) {
        gsap.fromTo(dialog, { opacity: 0, y: 28, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' });
      }
    } else if (activeIndex === null && dialog.open) {
      lockScroll('modal', false);
      if (reduced) {
        dialog.close();
      } else {
        gsap.to(dialog, {
          opacity: 0,
          y: 20,
          scale: 0.98,
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => {
            dialog.close();
            gsap.set(dialog, { clearProps: 'opacity,transform' });
          },
        });
      }
    }
  }, [activeIndex]);

  // release the scroll lock if the modal unmounts while open
  useEffect(() => () => lockScroll('modal', false), []);

  // keyboard arrows while open
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, onNavigate]);

  const idx = activeIndex ?? lastIndex.current;
  const work = WORKS[(idx + WORKS.length) % WORKS.length];
  const modalImgSrc = useSiteImage(`work-${work.id}`, work.img);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) onNavigate(dx < 0 ? 1 : -1);
  };

  return (
    <dialog
      ref={dialogRef}
      id="artwork-modal"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="bg-slab text-bone border border-wire p-0 max-w-4xl w-full m-auto"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7 bg-void border-b md:border-b-0 md:border-r border-wire overflow-hidden">
          <img
            key={work.id}
            id="modal-img"
            src={modalImgSrc}
            alt={work.title}
            decoding="async"
            className="modal-swap w-full h-full max-h-[65vh] object-cover"
          />
        </div>
        <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6">
          <div key={work.id} className="modal-swap flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span id="modal-style" className="font-mono text-xs text-crimson uppercase">{work.style}</span>
              <button
                id="close-modal"
                type="button"
                aria-label="Close preview"
                onClick={onClose}
                className="min-h-10 border border-wire px-3 font-mono text-xs hover:border-crimson"
              >
                CLOSE
              </button>
            </div>
            <h3 id="modal-title" className="font-display font-bold text-2xl uppercase">{work.title}</h3>
            <div id="modal-meta" className="font-mono text-xs text-ash">{work.meta}</div>
            <p id="modal-desc" className="text-sm text-ash leading-relaxed">{work.desc}</p>
          </div>
          <div className="flex flex-col gap-3 pt-4 border-t border-wire">
            <div className="grid grid-cols-2 gap-2">
              <button
                id="prev-artwork"
                type="button"
                onClick={() => onNavigate(-1)}
                className="min-h-11 border border-wire hover:border-bone py-2 font-mono text-xs uppercase"
              >
                ← PREV
              </button>
              <button
                id="next-artwork"
                type="button"
                onClick={() => onNavigate(1)}
                className="min-h-11 border border-wire hover:border-bone py-2 font-mono text-xs uppercase"
              >
                NEXT →
              </button>
            </div>
            <p className="font-mono text-[10px] text-ash uppercase tracking-widest text-center sm:hidden">Swipe to browse</p>
            <a
              id="modal-book-link"
              href="#booking"
              onClick={onClose}
              className="bg-crimson hover:bg-crimson-dark text-bone text-center py-3.5 font-mono text-xs font-bold uppercase tracking-widest"
            >
              BOOK SIMILAR PIECE ↗
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
