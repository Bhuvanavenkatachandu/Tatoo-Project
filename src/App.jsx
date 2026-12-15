import { useEffect, useState } from 'react';
import IntroOverlay from './components/IntroOverlay';
import Header from './components/Header';
import MobileBookingBar from './components/MobileBookingBar';
import ArtworkModal from './components/ArtworkModal';
import HeroSection from './pages/HeroSection';
import WorksSection from './pages/WorksSection';
import ArtistSection from './pages/ArtistSection';
import ProcessSection from './pages/ProcessSection';
import BookingSection from './pages/BookingSection';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import { WORKS } from './data/works';
import { isAdminAuthenticated } from './utils/storage';

export default function App() {
  const [activeArtworkIdx, setActiveArtworkIdx] = useState(null);
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [adminAuthed, setAdminAuthed] = useState(() => isAdminAuthenticated());

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAdminRoute && !adminAuthed && pathname !== '/admin') {
      window.history.replaceState(null, '', '/admin');
      setPathname('/admin');
    }
  }, [isAdminRoute, adminAuthed, pathname]);

  if (isAdminRoute) {
    if (!adminAuthed) {
      return <AdminLogin onLoginSuccess={() => setAdminAuthed(true)} />;
    }
    return <AdminDashboard onLogout={() => setAdminAuthed(false)} />;
  }

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavigateArtwork = (delta) => {
    setActiveArtworkIdx((prev) => {
      if (prev === null) return 0;
      return (prev + delta + WORKS.length) % WORKS.length;
    });
  };

  return (
    <>
      <IntroOverlay />

      <div className="min-h-screen flex flex-col bg-void zine-grid-bg">
        <Header onBookClick={scrollToBooking} />

        <main className="flex-1">
          <HeroSection onBookClick={scrollToBooking} />
          <WorksSection onSelectArtwork={(idx) => setActiveArtworkIdx(idx)} />
          <ArtistSection />
          <ProcessSection />
          <BookingSection />
        </main>
      </div>

      <MobileBookingBar />

      <ArtworkModal
        activeIndex={activeArtworkIdx}
        onClose={() => setActiveArtworkIdx(null)}
        onNavigate={handleNavigateArtwork}
      />
    </>
  );
}
