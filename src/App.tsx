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

function AppContent() {
  const { route, currentUser } = useMading();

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
