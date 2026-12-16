import { useEffect, useState } from 'react';

export default function MobileBookingBar() {
  const [hidden, setHidden] = useState(false);

  // slide away while the booking form is on screen so it never covers the fields
  useEffect(() => {
    const el = document.getElementById('booking');
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      rootMargin: '0px 0px -10% 0px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`lg:hidden sticky bottom-0 z-30 bg-void/95 border-t border-wire p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${
        hidden ? 'translate-y-full' : ''
      }`}
    >
      <a
        href="#booking"
        tabIndex={hidden ? -1 : 0}
        className="block w-full bg-crimson text-bone text-center font-mono text-xs font-bold uppercase tracking-widest py-3.5"
      >
        BOOK A CONSULTATION ↗
      </a>
    </div>
  );
}
