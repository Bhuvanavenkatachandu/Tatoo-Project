import { useEffect, useRef } from 'react';
import { WORKS } from '../data/works';
import { useSiteImage } from '../hooks/useSiteImage';

export default function ArtworkModal({ activeIndex, onClose, onNavigate }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (activeIndex === null && dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  const work = activeIndex !== null ? WORKS[(activeIndex + WORKS.length) % WORKS.length] : null;
  const modalImgSrc = useSiteImage(work ? `work-${work.id}` : '', work?.img || '');

  return (
    <dialog
      ref={dialogRef}
      id="artwork-modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="bg-slab text-bone border border-wire p-0 max-w-4xl w-full m-auto"
    >
      {work && (
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-7 bg-void border-b md:border-b-0 md:border-r border-wire">
            <img
              id="modal-img"
              src={modalImgSrc}
              alt={work.title}
              className="w-full h-full max-h-[65vh] object-cover"
            />
          </div>
          <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span id="modal-style" className="font-mono text-xs text-crimson uppercase">{work.style}</span>
                <button
                  id="close-modal"
                  type="button"
                  aria-label="Close preview"
                  onClick={onClose}
                  className="border border-wire px-2.5 py-1 font-mono text-xs hover:border-crimson"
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
                  className="border border-wire hover:border-bone py-2 font-mono text-xs uppercase"
                >
                  ← PREV
                </button>
                <button
                  id="next-artwork"
                  type="button"
                  onClick={() => onNavigate(1)}
                  className="border border-wire hover:border-bone py-2 font-mono text-xs uppercase"
                >
                  NEXT →
                </button>
              </div>
              <a
                id="modal-book-link"
                href="#booking"
                onClick={onClose}
                className="bg-crimson hover:bg-crimson-dark text-bone text-center py-3 font-mono text-xs font-bold uppercase tracking-widest"
              >
                BOOK SIMILAR PIECE ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
