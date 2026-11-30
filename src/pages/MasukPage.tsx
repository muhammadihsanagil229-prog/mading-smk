import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  HeartHandshake,
  KeyRound,
  Megaphone,
  Palette,
  Pin,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { PanelRole } from '../types/mading';
import {
  MotionCard,
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            ux_mode?: 'popup' | 'redirect';
            itp_support?: boolean;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            el: HTMLElement,
            options: Record<string, string | number | boolean>
          ) => void;
        };
      };
    };
  }
}

type LoginRoleMode = 'siswa' | PanelRole;

export function MasukPage() {
  const {
    googleClientId,
    panelStatus,
    authLoading,
    loginWithPassword,
    loginWithGoogle,
    navigate,
    showToast,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  useGsapScrollContainers(pageRef, []);

  const [roleMode, setRoleMode] = useState<LoginRoleMode>('siswa');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [panelPassword, setPanelPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPanelPassword, setShowPanelPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [agreedRules, setAgreedRules] = useState(false);

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    const initGis = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        ux_mode: 'popup',
        itp_support: true,
        use_fedcm_for_prompt: false,
        callback: async (response) => {
          if (!response.credential) return;
          const res = await loginWithGoogle(response.credential);
          if (!res.ok) {
            setFormError(res.error || 'Gagal masuk dengan Google.');
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: 'signin_with',
        locale: 'id',
      });
    };

    if (window.google?.accounts?.id) {
      initGis();
      return;
    }

    const existing = document.getElementById('google-gsi-script') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', initGis);
      return () => existing.removeEventListener('load', initGis);
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGis;
    document.head.appendChild(script);
  }, [googleClientId, loginWithGoogle]);

  const executeLogin = async () => {
    setFormError(null);
    const staffRole = roleMode === 'siswa' ? undefined : roleMode;
    const staffPanelConfigured = staffRole ? panelStatus[staffRole]?.configured : false;

    const res = await loginWithPassword(identifier.trim(), password, {
      panelRole: staffRole && staffPanelConfigured ? staffRole : undefined,
      panelPassword: staffRole && staffPanelConfigured ? panelPassword : undefined,
    });

    if (!res.ok) {
      setFormError(res.error || 'Email/username atau kata sandi tidak sesuai.');
      return;
    }

    if (staffRole && !staffPanelConfigured) {
      navigate(staffRole === 'bk' ? 'bk' : staffRole === 'pembina' ? 'pembina' : 'moderasi-osis');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!identifier.trim()) {
      setFormError('Masukkan email, username, atau ID.');
      return;
    }
    if (!password) {
      setFormError('Masukkan kata sandi akun Anda.');
      return;
    }

    if (roleMode !== 'siswa') {
      const configured = panelStatus[roleMode]?.configured;
      if (configured && !panelPassword.trim()) {
        setFormError('Masukkan kata sandi akses panel pengelola.');
        return;
      }
      await executeLogin();
      return;
    }

    setRulesModalOpen(true);
  };

  const handleContinueAfterRules = async () => {
    if (!agreedRules) {
      showToast('Centang persetujuan tata tertib terlebih dahulu.', 'error');
      return;
    }
    setRulesModalOpen(false);
    await executeLogin();
  };

  const isStaffMode = roleMode !== 'siswa';
  const staffPanelConfigured = isStaffMode ? panelStatus[roleMode]?.configured : false;

  return (
    <div
      ref={pageRef}
      className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 lg:px-8 py-8 sm:py-10"
    >
      <div className="max-w-[1140px] w-full flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Left Column (46%): Editorial Collage of 3 Layered Mading Cards */}
        <MotionCover delay={0.06} className="w-full lg:w-[46%] flex flex-col items-start gap-6">
          <div data-gsap-parallax className="relative w-full h-56 sm:h-60 mb-2 select-none">
            {/* Card 1: Kuning Karya */}
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.92, rotate: -6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -3 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 left-0 w-48 sm:w-56 p-3.5 sm:p-4 bg-tertiary-fixed-dim text-on-tertiary-fixed rounded-2xl rounded-tr-[48px] shadow-lg cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-tertiary-fixed">
                  Karya Seni
                </span>
                <Palette className="w-4 h-4 text-on-tertiary-fixed" />
              </div>
              <p className="font-display text-base sm:text-lg font-bold leading-snug">
                Ilustrasi Senja di Lapangan
              </p>
              <p className="text-xs mt-1 opacity-80">TJKT · MPLB · BD · AKL</p>
            </motion.div>

            {/* Card 2: Biru Suara */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.92, rotate: 6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 2 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.52, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-10 left-20 sm:left-36 w-52 sm:w-60 p-3.5 sm:p-4 bg-secondary-fixed text-on-secondary-fixed rounded-2xl rounded-bl-[48px] shadow-xl z-10 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-secondary-fixed">
                  Keluh Kesan
                </span>
                <Megaphone className="w-4 h-4 text-on-secondary-fixed" />
              </div>
              <p className="font-display text-base sm:text-lg font-bold leading-snug">
                Kantin Sehat &amp; Ruang Konseling BK
              </p>
              <p className="text-xs mt-1 opacity-80">Terjaga Privasi Siswa</p>
            </motion.div>

            {/* Card 3: Merah Muda / Hari Nasional */}
            <motion.div
              initial={{ opacity: 0, y: 34, scale: 0.92, rotate: -4 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.54, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-28 left-8 sm:left-16 w-48 sm:w-56 p-3.5 sm:p-4 bg-primary-fixed text-on-primary-fixed rounded-2xl rounded-tr-[48px] shadow-lg z-20 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-primary-fixed-variant">
                  Hari Nasional
                </span>
                <Sparkles className="w-4 h-4 text-on-primary-fixed-variant" />
              </div>
              <p className="font-display text-base sm:text-lg font-bold leading-snug">
                Refleksi Sumpah Pemuda
              </p>
              <p className="text-xs mt-1 opacity-80">OSIS SMK BM AL IKHLAS</p>
            </motion.div>
          </div>

          <motion.div
            data-gsap-stagger
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-3"
          >
            <div
              data-gsap-item
              className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-md bg-surface-container-high text-on-surface-variant text-xs font-bold uppercase"
            >
              <Pin className="w-4 h-4 text-primary-container" />
              <span>Mading Digital SMK BM AL IKHLAS</span>
            </div>
            <ScrollWordTitle
              as="h1"
              stagger={0.065}
              className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-tight"
              segments={[
                { text: 'Ruang' },
                { text: 'Ekspresi' },
                { text: 'Mading', className: 'text-primary-container' },
                { text: 'Siswa.', className: 'text-primary-container' },
              ]}
            />
            <motion.p
              data-gsap-item
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-lg text-secondary max-w-md leading-relaxed"
            >
              Setiap akun siswa bersifat pribadi &amp; terisolasi. Pamerkan karyamu dan sampaikan keluh kesah dengan aman di lingkungan sekolah.
            </motion.p>
          </motion.div>
        </MotionCover>

        {/* Right Column (54%): Login Card */}
        <div className="w-full lg:w-[54%] flex justify-end">
          <MotionCard
            interactive={false}
            index={1}
            className="w-full max-w-[520px] bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] shadow-xl p-6 sm:p-9 border border-surface-container"
          >
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                  Portal Akun Privat &amp; Pengelola
                </span>
                <ScrollWordTitle
                  as="h2"
                  stagger={0.055}
                  className="font-display text-2xl font-bold text-on-surface"
                  segments={[
                    { text: 'Masuk' },
                    { text: 'ke' },
                    { text: 'Mading', className: 'text-primary-container' },
                  ]}
                />
              </div>

              {/* Role selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-surface-container-low rounded-xl">
                {[
                  { id: 'siswa' as LoginRoleMode, label: 'Siswa', icon: User },
                  { id: 'osis' as LoginRoleMode, label: 'OSIS', icon: UserCheck },
                  { id: 'pembina' as LoginRoleMode, label: 'Pembina', icon: ShieldCheck },
                  { id: 'bk' as LoginRoleMode, label: 'Guru BK', icon: HeartHandshake },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = roleMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setRoleMode(opt.id);
                        setFormError(null);
                      }}
                      className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-surface-container-lowest text-primary-container shadow-xs'
                          : 'text-secondary hover:text-on-surface'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-error-container/50 text-error text-xs font-bold flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-on-surface" htmlFor="login-identifier">
                    Email, Username, atau ID
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Contoh: nama@email.com atau username"
                    className="w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm placeholder:text-secondary focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-on-surface" htmlFor="login-password">
                    Kata Sandi Akun
                  </label>
                  <div className="relative w-full">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Masukkan kata sandi akun..."
                      className="w-full h-12 px-4 pr-12 rounded-xl bg-surface-container-low text-on-surface text-sm placeholder:text-secondary focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                    />
                    <button
                      type="button"
                      aria-label="Tampilkan atau sembunyikan kata sandi"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-secondary hover:text-on-surface transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {isStaffMode && (
                  <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container flex flex-col gap-2">
                    <label
                      htmlFor="login-panel-code"
                      className="text-xs font-bold text-on-surface flex items-center gap-1.5"
                    >
                      <KeyRound className="w-4 h-4 text-primary-container" />
                      <span>
                        Kata Sandi Panel{' '}
                        {roleMode === 'bk'
                          ? 'Guru BK'
                          : roleMode === 'pembina'
                          ? 'Pembina / Guru'
                          : 'Pengurus OSIS'}
                      </span>
                    </label>
                    {staffPanelConfigured ? (
                      <div className="relative">
                        <input
                          id="login-panel-code"
                          type={showPanelPassword ? 'text' : 'password'}
                          required
                          value={panelPassword}
                          onChange={(e) => {
                            setPanelPassword(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Masukkan kata sandi akses panel..."
                          className="w-full h-11 px-3.5 pr-10 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPanelPassword((v) => !v)}
                          aria-label="Lihat atau sembunyikan kata sandi panel"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-secondary hover:text-on-surface cursor-pointer"
                        >
                          {showPanelPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-secondary leading-snug">
                        Kode akses panel ini belum dibuat. Masuk dengan akun Anda terlebih dahulu (atau daftar jika belum punya akun), lalu buat kata sandi panelnya saat membuka tab panel tersebut.
                      </p>
                    )}
                  </div>
                )}

                <motion.button
                  type="submit"
                  disabled={authLoading}
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full h-12 mt-1 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-sm font-bold transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{authLoading ? 'Memverifikasi...' : 'Masuk ke Mading'}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>

              {/* Google Sign-In Section */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-secondary">
                  <span className="flex-1 h-px bg-surface-container" />
                  <span>atau masuk dengan Google</span>
                  <span className="flex-1 h-px bg-surface-container" />
                </div>

                {googleClientId ? (
                  <div ref={googleBtnRef} className="w-full flex justify-center min-h-[44px]" />
                ) : (
                  <p className="text-xs text-secondary text-center bg-surface-container-low rounded-xl px-3 py-2.5">
                    Login Google tersedia setelah administrator mengatur <code className="font-mono text-on-surface">VITE_GOOGLE_CLIENT_ID</code>. Gunakan akun mandiri atau daftar baru di bawah.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-surface-container text-xs text-secondary gap-2">
                <span>Belum punya akun siswa?</span>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('daftar')}
                  className="min-h-[40px] inline-flex items-center gap-1 font-bold text-primary-container hover:underline cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar Akun Mandiri</span>
                </motion.button>
              </div>
            </div>
          </MotionCard>
        </div>
      </div>

      {/* Modal Persetujuan Tata Tertib */}
      {rulesModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
          onClick={() => setRulesModalOpen(false)}
        >
          <div
            className="w-full max-w-[480px] bg-surface-container-lowest rounded-[20px] shadow-2xl p-6 sm:p-7 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                  Komitmen Warga Sekolah
                </span>
                <h3 className="font-display text-2xl font-bold text-on-surface">
                  Tata Tertib Unggahan Mading
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setRulesModalOpen(false)}
                className="p-1.5 rounded-full bg-surface-container-low text-secondary hover:text-on-surface transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { no: 1, text: 'Karya orisinal milik sendiri' },
                { no: 2, text: 'Tidak mengandung SARA atau perundungan' },
                { no: 3, text: 'Menjaga privasi dan etika warga SMK BM AL IKHLAS' },
              ].map((rule) => (
                <div
                  key={rule.no}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low"
                >
                  <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-sm font-bold flex items-center justify-center shrink-0">
                    {rule.no}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-on-surface">
                    {rule.text}
                  </span>
                </div>
              ))}
            </div>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreedRules}
                onChange={(e) => setAgreedRules(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded accent-primary-container cursor-pointer shrink-0"
              />
              <span className="text-sm text-secondary">
                Saya telah membaca dan menyetujui tata tertib mading.
              </span>
            </label>

            <button
              type="button"
              disabled={authLoading}
              onClick={() => {
                void handleContinueAfterRules();
              }}
              className="w-full h-12 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-sm font-bold transition-colors shadow-md cursor-pointer"
            >
              {authLoading ? 'Memproses...' : 'Lanjut ke Beranda'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
