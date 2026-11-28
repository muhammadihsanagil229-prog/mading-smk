import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Megaphone,
  Palette,
  Pin,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { OSIS_ACCESS_CODE, PEMBINA_ACCESS_CODE, useMading } from '../context/MadingContext';
import {
  MotionCard,
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

export function MasukPage() {
  const { users, loginWithCredentials, navigate, showToast } = useMading();
  const pageRef = useRef<HTMLDivElement>(null);
  useGsapScrollContainers(pageRef, []);

  const [identifier, setIdentifier] = useState('rina.kartika@siswa.belajar.id');
  const [password, setPassword] = useState('SiswaMading2026!');
  const [panelAccessCode, setPanelAccessCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [agreedRules, setAgreedRules] = useState(false);

  const matchedStaffRole = useMemo(() => {
    const norm = identifier.trim().toLowerCase();
    if (!norm) return null;
    const match = users.find(
      (u) =>
        u.email.toLowerCase() === norm ||
        u.nis.toLowerCase() === norm ||
        u.nickname.toLowerCase() === norm ||
        u.name.toLowerCase() === norm
    );
    if (match && (match.role === 'osis' || match.role === 'pembina')) {
      return match.role;
    }
    return null;
  }, [identifier, users]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    if (matchedStaffRole) {
      const check = loginWithCredentials(identifier, panelAccessCode);
      if (!check.ok) {
        showToast(check.error || 'Kata sandi akses panel tidak sesuai.', 'error');
        return;
      }
      navigate(check.targetRoute || 'beranda');
      return;
    }
    setRulesModalOpen(true);
  };

  const handleContinueAfterRules = () => {
    if (!agreedRules) {
      showToast('Centang persetujuan tata tertib terlebih dahulu.', 'error');
      return;
    }
    const res = loginWithCredentials(identifier, panelAccessCode);
    if (!res.ok) {
      showToast(res.error || 'Gagal masuk.', 'error');
      return;
    }
    setRulesModalOpen(false);
    navigate(res.targetRoute || 'beranda');
  };

  return (
    <div ref={pageRef} className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 lg:px-8 py-10">
      <div className="max-w-[1140px] w-full flex flex-col lg:flex-row items-center justify-between gap-10">
        {/* Left Column (45%): Editorial Collage of 3 Layered Mading Cards */}
        <MotionCover delay={0.06} className="w-full lg:w-[46%] flex flex-col items-start gap-6">
          <div
            data-gsap-parallax
            className="relative w-full h-60 mb-2 select-none"
          >
            {/* Card 1: Kuning Karya */}
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.92, rotate: -6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -3 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 left-0 w-52 sm:w-56 p-4 bg-tertiary-fixed-dim text-on-tertiary-fixed rounded-2xl rounded-tr-[48px] shadow-lg cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-tertiary-fixed">
                  Karya Seni
                </span>
                <Palette className="w-4 h-4 text-on-tertiary-fixed" />
              </div>
              <p className="font-display text-lg font-bold leading-snug">Ilustrasi Senja di Lapangan</p>
              <p className="text-xs mt-1 opacity-80">XI IPA 2 · 14 Nov</p>
            </motion.div>

            {/* Card 2: Biru Suara */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.92, rotate: 6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 2 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.52, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-10 left-24 sm:left-36 w-56 sm:w-60 p-4 bg-secondary-fixed text-on-secondary-fixed rounded-2xl rounded-bl-[48px] shadow-xl z-10 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-secondary-fixed">
                  Keluh Kesan
                </span>
                <Megaphone className="w-4 h-4 text-on-secondary-fixed" />
              </div>
              <p className="font-display text-lg font-bold leading-snug">Kantin Sehat &amp; Ramah Lingkungan</p>
              <p className="text-xs mt-1 opacity-80">XII IPS 1 · 15 Nov</p>
            </motion.div>

            {/* Card 3: Merah Muda / Hari Nasional */}
            <motion.div
              initial={{ opacity: 0, y: 34, scale: 0.92, rotate: -4 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
              whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 30 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.54, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-28 left-10 sm:left-16 w-52 sm:w-56 p-4 bg-primary-fixed text-on-primary-fixed rounded-2xl rounded-tr-[48px] shadow-lg z-20 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-surface-container-lowest/85 text-on-primary-fixed-variant">
                  Hari Nasional
                </span>
                <Sparkles className="w-4 h-4 text-on-primary-fixed-variant" />
              </div>
              <p className="font-display text-lg font-bold leading-snug">Refleksi Sumpah Pemuda</p>
              <p className="text-xs mt-1 opacity-80">OSIS SMK BM AL IKHLAS · 28 Okt</p>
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
              className="font-display text-4xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-tight"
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
              className="text-base sm:text-lg text-secondary max-w-md leading-relaxed"
            >
              Tempat memajang karya terbaikmu dan menyuarakan pendapat secara positif di lingkungan sekolah.
            </motion.p>
          </motion.div>
        </MotionCover>

        {/* Right Column (54%): Login Card */}
        <div className="w-full lg:w-[54%] flex justify-end">
          <MotionCard
            interactive={false}
            index={1}
            className="w-full max-w-[520px] bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] shadow-xl p-7 sm:p-10 border border-surface-container"
          >
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-container">Portal Siswa &amp; Pengelola</span>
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

              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-on-surface" htmlFor="login-identifier">
                    Email Sekolah atau NIS / NIP
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="nama@siswa.belajar.id atau 24108849"
                    className="w-full h-12 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm placeholder:text-secondary focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-on-surface" htmlFor="login-password">
                    Kata Sandi
                  </label>
                  <div className="relative w-full">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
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

                {matchedStaffRole && (
                  <div className="p-3.5 rounded-xl bg-primary-fixed/35 border border-primary-fixed flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="login-panel-code"
                        className="text-xs font-bold text-on-surface flex items-center gap-1.5"
                      >
                        <KeyRound className="w-4 h-4 text-primary-container" />
                        <span>
                          Kata Sandi Akses{' '}
                          {matchedStaffRole === 'pembina' ? 'Panel Pembina / Guru' : 'Panel OSIS'}
                        </span>
                      </label>
                      <span className="text-[11px] font-mono font-bold text-primary-container">
                        Kode: {matchedStaffRole === 'pembina' ? PEMBINA_ACCESS_CODE : OSIS_ACCESS_CODE}
                      </span>
                    </div>
                    <input
                      id="login-panel-code"
                      type="password"
                      required
                      value={panelAccessCode}
                      onChange={(e) => setPanelAccessCode(e.target.value)}
                      placeholder="Masukkan kata sandi akses panel..."
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                  </div>
                )}

                <p className="text-xs text-secondary">
                  Hubungi Pembina OSIS untuk atur ulang sandi akun belajar.id atau kode akses panel.
                </p>

                <motion.button
                  type="submit"
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full h-12 mt-1 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>

              <div className="flex items-center justify-between pt-3 border-t border-surface-container text-xs text-secondary">
                <span>Siswa baru belum punya akun?</span>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('daftar')}
                  className="inline-flex items-center gap-1 font-bold text-primary-container hover:underline cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar Akun Baru</span>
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
            className="w-full max-w-[480px] bg-surface-container-lowest rounded-[20px] shadow-2xl p-7 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                  Komitmen Warga Sekolah
                </span>
                <h3 className="font-display text-2xl font-bold text-on-surface">Tata Tertib Unggahan Mading</h3>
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
                { no: 3, text: 'Siap ditinjau moderator OSIS' },
              ].map((rule) => (
                <div key={rule.no} className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low">
                  <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-sm font-bold flex items-center justify-center shrink-0">
                    {rule.no}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-on-surface">{rule.text}</span>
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
              onClick={handleContinueAfterRules}
              className="w-full h-12 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold transition-colors shadow-md cursor-pointer"
            >
              Lanjut ke Beranda
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
