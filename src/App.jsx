import { useEffect, useState } from 'react';
import IntroOverlay from './components/IntroOverlay';
import Header from './components/Header';
import MobileBookingBar from './components/MobileBookingBar';
import ArtworkModal from './components/ArtworkModal';
import Footer from './components/Footer';
import PageEffects from './components/PageEffects';
import PageTransition from './components/PageTransition';
import { scrollToTarget } from './utils/motion';
import HeroSection from './pages/HeroSection';
import WorksSection from './pages/WorksSection';
import ArtistSection from './pages/ArtistSection';
import ProcessSection from './pages/ProcessSection';
import BookingSection from './pages/BookingSection';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import { WORKS } from './data/works';
import { isAdminAuthenticated } from './utils/storage';

const introSeen = () => {
  try {
    return !!sessionStorage.getItem('harsha_intro_seen');
  } catch {
    return false;
  }
};

export default function App() {
  const [activeArtworkIdx, setActiveArtworkIdx] = useState(null);
  const [pathname, setPathname] = useState(() => window.location.pathname);
  // fade the page in on return visits only; first visits get the intro instead (decided once)
  const [animateEntry] = useState(() => introSeen());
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
      return (
        <PageTransition key="admin-login" slide>
          <AdminLogin onLoginSuccess={() => setAdminAuthed(true)} />
        </PageTransition>
      );
    }
    return (
      <PageTransition key="admin-dashboard" slide>
        <AdminDashboard onLogout={() => setAdminAuthed(false)} />
      </PageTransition>
    );
  }

  const scrollToBooking = () => {
    scrollToTarget('#booking');
  };

  const handleNavigateArtwork = (delta) => {
    setActiveArtworkIdx((prev) => {
      if (prev === null) return 0;
      return (prev + delta + WORKS.length) % WORKS.length;
    });
  };

  return (
    <PageTransition key="site" skip={!animateEntry}>
      <IntroOverlay />
      <PageEffects />

      <div className="min-h-screen flex flex-col bg-void zine-grid-bg">
        <Header onBookClick={scrollToBooking} />

        <main className="flex-1">
          <HeroSection onBookClick={scrollToBooking} />
          <WorksSection onSelectArtwork={(idx) => setActiveArtworkIdx(idx)} />
          <ArtistSection />
          <ProcessSection />
          <BookingSection />
        </main>
        <Footer />
      </div>

      <MobileBookingBar />

      <ArtworkModal
        activeIndex={activeArtworkIdx}
        onClose={() => setActiveArtworkIdx(null)}
        onNavigate={handleNavigateArtwork}
      />
    </PageTransition>
  );
}
