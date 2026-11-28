import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  FolderHeart,
  Lock,
  LogIn,
  Menu,
  ShieldCheck,
  Sparkles,
  Unlock,
  User,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { AppRoute } from '../types/mading';

export function Header() {
  const {
    route,
    navigate,
    currentUser,
    loginAsUser,
    requestPanelAccess,
    hasOsisAccess,
    hasPembinaAccess,
    lockPanels,
    artworks,
    aspirations,
    reports,
    moments,
  } = useMading();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const osisPendingCount =
    artworks.filter((a) => a.status === 'menunggu_osis').length +
    aspirations.filter((a) => a.status === 'menunggu').length +
    reports.filter((r) => r.status === 'terbuka' && !r.proposedAction).length;

  const pembinaPendingCount =
    artworks.filter(
      (a) => a.status === 'menunggu_guru' || a.status === 'menunggu_pengesahan_guru'
    ).length +
    aspirations.filter((a) => a.officialResponse && !a.officialResponse.approvedByGuru).length +
    reports.filter((r) => Boolean(r.proposedAction) && !r.guruConfirmed).length +
    moments.filter((m) => m.approvedByGuru === false).length;

  const isAuthScreen = route === 'masuk' || route === 'daftar';
  if (isAuthScreen) {
    return (
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-surface-container-high/70">
        <div className="h-16 max-w-[1200px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('masuk')}
            className="inline-flex items-center gap-2 sm:gap-2.5 text-sm sm:text-xl font-extrabold tracking-tight text-on-surface whitespace-nowrap shrink-0 font-display"
          >
            <img
              src="/assets/aistudio/logo_smk_bm_al_ikhlas.png"
              alt="Logo SMK BM Al Ikhlas"
              className="w-7 h-7 sm:w-9 sm:h-9 object-contain shrink-0 mix-blend-multiply"
            />
            <span>
              Mading <span className="text-primary">SMK BM AL IKHLAS</span>
            </span>
          </button>
          <div className="flex items-center gap-4 shrink-0">
            {route === 'daftar' ? (
              <button
                type="button"
                onClick={() => navigate('masuk')}
                className="text-xs sm:text-sm font-bold text-primary-container hover:underline whitespace-nowrap shrink-0"
              >
                Sudah punya akun? Masuk
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('daftar')}
                className="text-xs sm:text-sm font-bold text-primary-container hover:underline whitespace-nowrap shrink-0"
              >
                Daftar Akun Siswa
              </button>
            )}
          </div>
        </div>
      </header>
    );
  }

  const navItems: {
    label: string;
    target: AppRoute;
    match: AppRoute[];
    requiresPanel?: 'osis' | 'pembina';
  }[] = [
    { label: 'Beranda', target: 'beranda', match: ['beranda'] },
    {
      label: 'Karya',
      target: 'karya',
      match: ['karya', 'karya-saya', 'profil-teman'],
    },
    { label: 'Keluh Kesan', target: 'keluh-kesan', match: ['keluh-kesan'] },
    { label: 'Kalender', target: 'kalender', match: ['kalender'] },
  ];

  if (hasOsisAccess) {
    navItems.push({
      label: `Moderasi OSIS (${osisPendingCount})`,
      target: 'moderasi-osis',
      match: ['moderasi-osis'],
      requiresPanel: 'osis',
    });
  }
  if (hasPembinaAccess) {
    navItems.push({
      label: `Panel Pembina (${pembinaPendingCount})`,
      target: 'pembina',
      match: ['pembina'],
      requiresPanel: 'pembina',
    });
  }

  const handleNavClick = (item: (typeof navItems)[number]) => {
    if (item.requiresPanel === 'osis') {
      requestPanelAccess('moderasi-osis', 'osis');
      return;
    }
    if (item.requiresPanel === 'pembina') {
      requestPanelAccess('pembina', 'pembina');
      return;
    }
    navigate(item.target);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-16 max-w-[1200px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="inline-flex items-center gap-2 text-sm sm:text-base lg:text-lg font-extrabold tracking-tight text-on-surface whitespace-nowrap shrink-0 font-display"
        >
          <img
            src="/assets/aistudio/logo_smk_bm_al_ikhlas.png"
            alt="Logo SMK BM Al Ikhlas"
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0 mix-blend-multiply"
          />
          <span>
            Mading <span className="text-primary">SMK BM AL IKHLAS</span>
          </span>
        </button>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav className="hidden md:flex items-center gap-6 h-full">
          {navItems.map((item) => {
            const active = item.match.includes(route);
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item)}
                aria-current={active ? 'page' : undefined}
                className={`h-full flex items-center text-sm font-bold transition-colors whitespace-nowrap shrink-0 border-b-[3px] tabular-nums ${
                  active
                    ? 'text-on-surface border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: User Menu + Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 py-1.5 px-1.5 sm:px-2 rounded-lg hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
              aria-expanded={menuOpen}
              aria-label="Menu akun pengguna"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs shrink-0">
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  currentUser.avatarInitials
                )}
              </div>
              <span className="hidden sm:inline text-sm font-bold text-on-surface">
                {currentUser.nickname}
              </span>
              <ChevronDown className="w-4 h-4 text-secondary hidden sm:inline" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="fixed inset-x-4 top-[70px] sm:inset-auto sm:absolute sm:right-0 sm:mt-2 sm:w-72 max-h-[calc(100vh-88px)] overflow-y-auto bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high p-2 z-50"
                >
                <div className="px-3 py-2.5 border-b border-surface-container">
                  <p className="text-sm font-bold text-on-surface truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-secondary truncate">
                    {currentUser.classGrade} ·{' '}
                    {hasPembinaAccess
                      ? 'Guru Pembina (Terbuka)'
                      : hasOsisAccess
                      ? 'Moderator OSIS (Terbuka)'
                      : 'Siswa'}
                  </p>
                  {currentUser.ipAddress && (
                    <p className="text-[11px] font-mono text-primary truncate mt-0.5 tabular-nums">
                      {currentUser.platformMode || 'Web'} · IP {currentUser.ipAddress}
                    </p>
                  )}
                </div>

                <div className="py-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('profil');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left"
                  >
                    <User className="w-4 h-4 text-primary" />
                    <span>Profil &amp; Privasi Saya</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('karya-saya');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left"
                  >
                    <FolderHeart className="w-4 h-4 text-tertiary" />
                    <span>Karya Saya</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      requestPanelAccess('moderasi-osis', 'osis');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span>Dashboard Moderasi OSIS</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-primary tabular-nums">
                      {hasOsisAccess ? (
                        <Unlock className="w-3.5 h-3.5 text-leaf-green" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-secondary" />
                      )}
                      {osisPendingCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      requestPanelAccess('pembina', 'pembina');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-secondary" />
                      <span>Dashboard Pembina &amp; Guru</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-tertiary tabular-nums">
                      {hasPembinaAccess ? (
                        <Unlock className="w-3.5 h-3.5 text-leaf-green" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-secondary" />
                      )}
                      {pembinaPendingCount}
                    </span>
                  </button>

                  {(hasOsisAccess || hasPembinaAccess) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        lockPanels();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-error hover:bg-error-container/30 transition-colors text-left"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Kunci Akses Panel &amp; Kembali ke Siswa</span>
                    </button>
                  )}
                </div>

                <div className="border-t border-surface-container pt-2 mt-1 px-2 pb-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-secondary px-1 mb-1.5">
                    Ganti Peran (Dengan Akses)
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        loginAsUser('rina');
                      }}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        !hasOsisAccess && !hasPembinaAccess
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      Rina (Siswa)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        loginAsUser('fajar');
                      }}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
                        hasOsisAccess && !hasPembinaAccess
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      {!hasOsisAccess && <Lock className="w-3 h-3 shrink-0" />}
                      <span>OSIS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        loginAsUser('bambang');
                      }}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
                        hasPembinaAccess
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      {!hasPembinaAccess && <Lock className="w-3 h-3 shrink-0" />}
                      <span>Pembina</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-surface-container pt-1.5 mt-1.5 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('masuk');
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-secondary hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Halaman Masuk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('daftar');
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold text-primary hover:bg-primary-fixed/40 transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Daftar OTP</span>
                  </button>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('unggah-karya')}
            className="bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            Unggah Karya
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-on-surface hover:bg-surface-container-low transition-colors"
            aria-label="Menu navigasi"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-surface-container-lowest border-t border-surface-container px-4 py-3 space-y-2.5 shadow-lg"
          >
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleNavClick(item);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-colors truncate ${
                  item.match.includes(route)
                    ? 'bg-primary-fixed/40 text-primary'
                    : 'bg-surface-container-low/60 text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('karya-saya');
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-colors truncate ${
                route === 'karya-saya'
                  ? 'bg-primary-fixed/40 text-primary'
                  : 'bg-surface-container-low/60 text-on-surface hover:bg-surface-container-low'
              }`}
            >
              Karya Saya
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-surface-container">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                requestPanelAccess('moderasi-osis', 'osis');
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-on-surface bg-surface-container-low/70 hover:bg-surface-container-low flex items-center justify-between gap-1.5"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <UserCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate">Moderasi OSIS</span>
              </span>
              {!hasOsisAccess && <Lock className="w-3 h-3 text-secondary shrink-0" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                requestPanelAccess('pembina', 'pembina');
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-on-surface bg-surface-container-low/70 hover:bg-surface-container-low flex items-center justify-between gap-1.5"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <ShieldCheck className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span className="truncate">Pembina &amp; Guru</span>
              </span>
              {!hasPembinaAccess && <Lock className="w-3 h-3 text-secondary shrink-0" />}
            </button>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
