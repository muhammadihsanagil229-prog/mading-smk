import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookHeart,
  ChevronDown,
  FolderHeart,
  HeartHandshake,
  Home,
  ImagePlus,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageSquareHeart,
  Palette,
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
import { PWAInstallButton } from './PWAControls';

export function Header() {
  const {
    route,
    navigate,
    currentUser,
    logout,
    requestPanelAccess,
    hasOsisAccess,
    hasPembinaAccess,
    hasBkAccess,
    lockPanels,
    artworks,
    aspirations,
    reports,
    moments,
    notifications,
    unreadNotificationCount,
    markNotificationsRead,
  } = useMading();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const osisPendingCount =
    artworks.filter((a) => a.status === 'menunggu_osis').length +
    aspirations.filter((a) => !a.isSensitive && a.category !== 'bk' && a.status === 'menunggu').length +
    reports.filter((r) => r.status === 'terbuka' && !r.proposedAction).length;

  const pembinaPendingCount =
    artworks.filter(
      (a) => a.status === 'menunggu_guru' || a.status === 'menunggu_pengesahan_guru'
    ).length +
    aspirations.filter(
      (a) => !a.isSensitive && a.category !== 'bk' && a.officialResponse && !a.officialResponse.approvedByGuru
    ).length +
    reports.filter((r) => Boolean(r.proposedAction) && !r.guruConfirmed).length +
    moments.filter((m) => m.approvedByGuru === false).length;

  const bkPendingCount = aspirations.filter(
    (a) => (a.isSensitive || a.category === 'bk') && a.bkStatus !== 'selesai'
  ).length;

  const isAuthScreen = route === 'masuk' || route === 'daftar';
  if (isAuthScreen) {
    return (
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-surface-container-high/70">
        <div className="h-16 max-w-[1200px] mx-auto px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('masuk')}
            className="inline-flex items-center gap-2 sm:gap-2.5 text-sm sm:text-xl font-extrabold tracking-tight text-on-surface min-w-0 font-display min-h-[44px]"
          >
            <img
              src="/assets/aistudio/logo_smk_bm_al_ikhlas.png"
              alt="Logo SMK BM Al Ikhlas"
              className="w-7 h-7 sm:w-9 sm:h-9 object-contain shrink-0 mix-blend-multiply"
            />
            <span className="truncate">
              Mading <span className="text-primary">SMK BM AL IKHLAS</span>
            </span>
          </button>
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <PWAInstallButton compact />
            {route === 'daftar' ? (
              <button
                type="button"
                onClick={() => navigate('masuk')}
                className="min-h-[44px] px-2 text-xs sm:text-sm font-bold text-primary-container hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="hidden sm:inline">Sudah punya akun? </span>Masuk
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('daftar')}
                className="min-h-[44px] px-2 text-xs sm:text-sm font-bold text-primary-container hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Daftar<span className="hidden sm:inline"> Akun Siswa</span>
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
    requiresPanel?: 'osis' | 'pembina' | 'bk';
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
  if (hasBkAccess) {
    navItems.push({
      label: `Guru BK (${bkPendingCount})`,
      target: 'bk',
      match: ['bk'],
      requiresPanel: 'bk',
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
    if (item.requiresPanel === 'bk') {
      requestPanelAccess('bk', 'bk');
      return;
    }
    navigate(item.target);
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 max-w-[1200px] mx-auto px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate(currentUser ? 'beranda' : 'masuk')}
            className="inline-flex items-center gap-2 text-xs sm:text-base lg:text-lg font-extrabold tracking-tight text-on-surface whitespace-nowrap shrink-0 font-display min-h-[44px]"
          >
            <img
              src="/assets/aistudio/logo_smk_bm_al_ikhlas.png"
              alt="Logo SMK BM Al Ikhlas"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0 mix-blend-multiply"
            />
            <span className="truncate max-w-[165px] sm:max-w-none">
              Mading <span className="text-primary">SMK BM AL IKHLAS</span>
            </span>
          </button>

          {/* Zone 2: Desktop Primary Navigation */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 h-full overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = item.match.includes(route);
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  aria-current={active ? 'page' : undefined}
                  className={`h-full flex items-center text-sm font-bold transition-colors whitespace-nowrap shrink-0 border-b-[3px] tabular-nums cursor-pointer ${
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

          {/* Zone 3: Notifications + User Menu + Primary CTA */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <PWAInstallButton compact />

            {currentUser ? (
              <>
                {/* Notification Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    aria-label="Kotak masuk notifikasi"
                    className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-surface-container-low text-on-surface transition-colors cursor-pointer"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotificationCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-xs">
                        {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:right-0 sm:mt-2 sm:w-80 max-h-[75vh] flex flex-col bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-surface-container flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-on-surface">Notifikasi Akun</h3>
                            <p className="text-[11px] text-secondary">
                              {unreadNotificationCount} belum dibaca
                            </p>
                          </div>
                          {unreadNotificationCount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                void markNotificationsRead();
                              }}
                              className="text-xs font-bold text-primary hover:underline cursor-pointer"
                            >
                              Tandai dibaca
                            </button>
                          )}
                        </div>

                        <div className="overflow-y-auto divide-y divide-surface-container-low max-h-72">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center text-xs text-secondary">
                              Belum ada notifikasi baru. Status kurasi karya, tanggapan resmi, atau pesan Guru BK akan muncul di sini dan via push luar aplikasi.
                            </div>
                          ) : (
                            notifications.slice(0, 15).map((n) => (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  if (!n.isRead) void markNotificationsRead(n.id);
                                  if (n.targetRoute) navigate(n.targetRoute);
                                }}
                                className={`w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors flex flex-col gap-1 cursor-pointer ${
                                  !n.isRead ? 'bg-primary-fixed/20' : ''
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-on-surface line-clamp-1">
                                    {n.title}
                                  </span>
                                  {!n.isRead && (
                                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs text-secondary line-clamp-2 leading-snug">
                                  {n.body}
                                </p>
                              </button>
                            ))
                          )}
                        </div>

                        <div className="p-2.5 border-t border-surface-container bg-surface-container-low/50">
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate('profil');
                            }}
                            className="w-full min-h-[38px] rounded-xl bg-surface-container-lowest hover:bg-surface-container text-xs font-bold text-primary transition-colors cursor-pointer"
                          >
                            Pengaturan Push &amp; Notifikasi Luar App
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* User Account Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex items-center gap-2 min-h-[44px] px-1.5 sm:px-2.5 rounded-xl hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    aria-expanded={menuOpen}
                    aria-label="Menu akun pengguna"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                      {currentUser.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        currentUser.avatarInitials
                      )}
                    </div>
                    <span className="hidden sm:inline text-sm font-bold text-on-surface max-w-[110px] truncate">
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
                        className="fixed inset-x-3 top-[68px] sm:inset-auto sm:absolute sm:right-0 sm:mt-2 sm:w-72 max-h-[calc(100vh-88px)] overflow-y-auto bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high p-2 z-50"
                      >
                        <div className="px-3 py-2.5 border-b border-surface-container">
                          <p className="text-sm font-bold text-on-surface truncate">
                            {currentUser.name}
                          </p>
                          <p className="text-xs text-secondary truncate">
                            {currentUser.classGrade} ·{' '}
                            {hasBkAccess
                              ? 'Guru BK (Terbuka)'
                              : hasPembinaAccess
                              ? 'Guru Pembina (Terbuka)'
                              : hasOsisAccess
                              ? 'Moderator OSIS (Terbuka)'
                              : 'Akun Pribadi Terisolasi'}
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
                            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                          >
                            <User className="w-4 h-4 text-primary shrink-0" />
                            <span>Profil, Privasi &amp; Notifikasi</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              navigate('karya-saya');
                            }}
                            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                          >
                            <FolderHeart className="w-4 h-4 text-tertiary shrink-0" />
                            <span>Karya Saya</span>
                          </button>

                          <div className="pt-1.5 mt-1 border-t border-surface-container space-y-0.5">
                            <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary">
                              Panel Pengelola Sekolah
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                requestPanelAccess('moderasi-osis', 'osis');
                              }}
                              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5">
                                <Sparkles className="w-4 h-4 text-primary shrink-0" />
                                <span>Dashboard Moderasi OSIS</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-primary tabular-nums">
                                {hasOsisAccess ? (
                                  <Unlock className="w-3.5 h-3.5 text-leaf-green" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-secondary" />
                                )}
                                {hasOsisAccess && osisPendingCount}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                requestPanelAccess('pembina', 'pembina');
                              }}
                              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5">
                                <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
                                <span>Dashboard Pembina &amp; Guru</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-tertiary tabular-nums">
                                {hasPembinaAccess ? (
                                  <Unlock className="w-3.5 h-3.5 text-leaf-green" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-secondary" />
                                )}
                                {hasPembinaAccess && pembinaPendingCount}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                requestPanelAccess('bk', 'bk');
                              }}
                              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5">
                                <HeartHandshake className="w-4 h-4 text-leaf-green shrink-0" />
                                <span>Dashboard Guru BK</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-leaf-green tabular-nums">
                                {hasBkAccess ? (
                                  <Unlock className="w-3.5 h-3.5 text-leaf-green" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-secondary" />
                                )}
                                {hasBkAccess && bkPendingCount}
                              </span>
                            </button>
                          </div>

                          {(hasOsisAccess || hasPembinaAccess || hasBkAccess) && (
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                void lockPanels();
                              }}
                              className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-error hover:bg-error-container/30 transition-colors text-left cursor-pointer"
                            >
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>Kunci Akses Panel Pengelola</span>
                            </button>
                          )}
                        </div>

                        <div className="border-t border-surface-container pt-1.5 mt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              void logout();
                            }}
                            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-xs font-bold text-error hover:bg-error-container/30 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Keluar Akun</span>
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
                  className="hidden sm:inline-flex items-center gap-1.5 bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Unggah Karya</span>
                </motion.button>
              </>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => navigate('masuk')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-primary text-on-primary text-xs sm:text-sm font-bold hover:bg-primary-container transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('daftar')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-surface-container-low text-on-surface text-xs sm:text-sm font-bold hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Daftar</span>
                </button>
              </div>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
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
              className="md:hidden bg-surface-container-lowest border-t border-surface-container px-4 py-3 space-y-3 shadow-xl max-h-[calc(100vh-64px)] overflow-y-auto"
            >
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.target}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleNavClick(item);
                    }}
                    className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors truncate cursor-pointer ${
                      item.match.includes(route)
                        ? 'bg-primary-fixed/50 text-primary'
                        : 'bg-surface-container-low/70 text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('karya-saya');
                    }}
                    className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors truncate cursor-pointer ${
                      route === 'karya-saya'
                        ? 'bg-primary-fixed/50 text-primary'
                        : 'bg-surface-container-low/70 text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    Karya Saya
                  </button>
                )}
              </div>

              {currentUser && (
                <div className="space-y-2 pt-2 border-t border-surface-container">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-secondary px-1">
                    Panel Pengelola (Kata Sandi)
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        requestPanelAccess('moderasi-osis', 'osis');
                      }}
                      className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-on-surface bg-surface-container-low/80 hover:bg-surface-container-low flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <UserCheck className="w-4 h-4 text-primary shrink-0" />
                        <span className="truncate">Dashboard Moderasi OSIS</span>
                      </span>
                      {hasOsisAccess ? (
                        <Unlock className="w-4 h-4 text-leaf-green shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-secondary shrink-0" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        requestPanelAccess('pembina', 'pembina');
                      }}
                      className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-on-surface bg-surface-container-low/80 hover:bg-surface-container-low flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <ShieldCheck className="w-4 h-4 text-secondary shrink-0" />
                        <span className="truncate">Dashboard Pembina &amp; Guru</span>
                      </span>
                      {hasPembinaAccess ? (
                        <Unlock className="w-4 h-4 text-leaf-green shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-secondary shrink-0" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        requestPanelAccess('bk', 'bk');
                      }}
                      className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-on-surface bg-surface-container-low/80 hover:bg-surface-container-low flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <BookHeart className="w-4 h-4 text-leaf-green shrink-0" />
                        <span className="truncate">Dashboard Guru BK (Rahasia)</span>
                      </span>
                      {hasBkAccess ? (
                        <Unlock className="w-4 h-4 text-leaf-green shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-secondary shrink-0" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Navigation Bar (thumb-friendly >= 44px touch targets) */}
      {currentUser && (
        <nav
          aria-label="Navigasi Cepat Mobile"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/95 backdrop-blur-lg border-t border-surface-container-high px-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(0,0,0,0.06)]"
        >
          <div className="grid grid-cols-5 gap-1 py-1">
            {[
              { id: 'beranda' as AppRoute, label: 'Beranda', icon: Home, match: ['beranda'] },
              { id: 'karya' as AppRoute, label: 'Karya', icon: Palette, match: ['karya', 'karya-saya'] },
              { id: 'unggah-karya' as AppRoute, label: 'Unggah', icon: ImagePlus, match: ['unggah-karya'], cta: true },
              { id: 'keluh-kesan' as AppRoute, label: 'Suara', icon: MessageSquareHeart, match: ['keluh-kesan'] },
              { id: 'profil' as AppRoute, label: 'Profil', icon: User, match: ['profil'] },
            ].map((tab) => {
              const active = tab.match.includes(route);
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors cursor-pointer ${
                    tab.cta
                      ? 'bg-primary text-on-primary shadow-xs'
                      : active
                      ? 'text-primary bg-primary-fixed/35'
                      : 'text-secondary hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-[10px] font-bold leading-none truncate max-w-full">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
