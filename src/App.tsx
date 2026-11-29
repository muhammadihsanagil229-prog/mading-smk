import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { MadingProvider, useMading } from './context/MadingContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { GlobalModals } from './components/GlobalModals';
import { OfflineIndicator } from './components/PWAControls';
import { BerandaPage } from './pages/BerandaPage';
import { GaleriKaryaPage } from './pages/GaleriKaryaPage';
import { KaryaSayaPage } from './pages/KaryaSayaPage';
import { UnggahKaryaPage } from './pages/UnggahKaryaPage';
import { KeluhKesanPage } from './pages/KeluhKesanPage';
import { KalenderMomenPage } from './pages/KalenderMomenPage';
import { ProfilSiswaPage } from './pages/ProfilSiswaPage';
import { ProfilTemanPage } from './pages/ProfilTemanPage';
import { ModerasiOsisPage } from './pages/ModerasiOsisPage';
import { PembinaDashboardPage } from './pages/PembinaDashboardPage';
import { BkDashboardPage } from './pages/BkDashboardPage';
import { MasukPage } from './pages/MasukPage';
import { DaftarOtpPage } from './pages/DaftarOtpPage';

class DashboardErrorBoundary extends React.Component<
  { routeKey: string; onResetHome: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { routeKey: string; onResetHome: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { routeKey: string }) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-[520px] mx-auto px-4 py-16">
          <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-lg border border-surface-container text-center flex flex-col items-center gap-4">
            <h1 className="font-display text-2xl font-extrabold text-on-surface">
              Terjadi Gangguan Tampilan
            </h1>
            <p className="text-sm text-secondary leading-relaxed">
              Halaman mengalami kendala saat dimuat. Silakan kembali ke Beranda atau muat ulang aplikasi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onResetHome();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container text-white text-sm font-bold cursor-pointer"
              >
                Kembali ke Beranda
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm font-bold cursor-pointer"
              >
                Muat Ulang Aplikasi
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { route, currentUser, navigate } = useMading();

  const renderPage = () => {
    switch (route) {
      case 'beranda':
        return <BerandaPage />;
      case 'karya':
        return <GaleriKaryaPage />;
      case 'karya-saya':
        return <KaryaSayaPage />;
      case 'unggah-karya':
        return <UnggahKaryaPage />;
      case 'keluh-kesan':
        return <KeluhKesanPage />;
      case 'kalender':
        return <KalenderMomenPage />;
      case 'profil':
        return <ProfilSiswaPage />;
      case 'profil-teman':
        return <ProfilTemanPage />;
      case 'moderasi-osis':
        return <ModerasiOsisPage />;
      case 'pembina':
        return <PembinaDashboardPage />;
      case 'bk':
        return <BkDashboardPage />;
      case 'masuk':
        return <MasukPage />;
      case 'daftar':
        return <DaftarOtpPage />;
      default:
        return <BerandaPage />;
    }
  };

  const hasMobileBottomBar = Boolean(currentUser && route !== 'masuk' && route !== 'daftar');

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider routeKey={route}>
        <div
          className={`min-h-screen flex flex-col bg-surface text-on-surface font-sans antialiased overflow-x-clip ${
            hasMobileBottomBar ? 'pb-20 md:pb-0' : ''
          }`}
        >
          <Header />
          <main className="flex-1 w-full pt-16">
            <DashboardErrorBoundary
              routeKey={route}
              onResetHome={() => navigate(currentUser ? 'beranda' : 'masuk')}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={route}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            </DashboardErrorBoundary>
          </main>
          <Footer />
          <OfflineIndicator />
          <GlobalModals />
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <MadingProvider>
      <AppContent />
    </MadingProvider>
  );
}
