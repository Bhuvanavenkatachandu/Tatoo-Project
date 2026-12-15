export default function MobileBookingBar() {
  return (
    <div className="lg:hidden sticky bottom-0 z-30 bg-void/95 border-t border-wire p-3">
      <a
        href="#booking"
        className="block w-full bg-crimson text-bone text-center font-mono text-xs font-bold uppercase tracking-widest py-3"
      >
        BOOK A CONSULTATION ↗
      </a>
    </div>
  );
}
