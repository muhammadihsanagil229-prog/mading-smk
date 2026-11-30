import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  AtSign,
  BadgeCheck,
  Cake,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  Pin,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import {
  MotionCard,
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const CLASS_OPTIONS = ['TJKT', 'MPLB', 'BD', 'AKL', 'Pembina Guru', 'OSIS'];

const MONTHS = [
  { short: 'Jan', full: 'Januari' },
  { short: 'Feb', full: 'Februari' },
  { short: 'Mar', full: 'Maret' },
  { short: 'Apr', full: 'April' },
  { short: 'Mei', full: 'Mei' },
  { short: 'Jun', full: 'Juni' },
  { short: 'Jul', full: 'Juli' },
  { short: 'Ags', full: 'Agustus' },
  { short: 'Sep', full: 'September' },
  { short: 'Okt', full: 'Oktober' },
  { short: 'Nov', full: 'November' },
  { short: 'Des', full: 'Desember' },
];

export function DaftarOtpPage() {
  const {
    supabaseAuthEnabled,
    authLoading,
    registerWithEmail,
    loginWithGoogle,
    loginWithFacebook,
    loginWithTwitter,
    navigate,
    showToast,
  } = useMading();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [classGrade, setClassGrade] = useState('TJKT');
  const [nisNumber, setNisNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [birthDate, setBirthDate] = useState('15');
  const [birthMonth, setBirthMonth] = useState('November');
  const [birthdayOptIn, setBirthdayOptIn] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  useGsapScrollContainers(pageRef, []);

  const handleSupabaseGoogleSignup = async () => {
    setFormError(null);
    const res = await loginWithGoogle({
      classGrade,
      nis: nisNumber.trim() || undefined,
    });
    if (!res.ok) {
      setFormError(res.error || 'Gagal mendaftar dengan Google via Supabase.');
    }
  };

  const handleSupabaseFacebookSignup = async () => {
    setFormError(null);
    const res = await loginWithFacebook({
      classGrade,
      nis: nisNumber.trim() || undefined,
    });
    if (!res.ok) {
      setFormError(res.error || 'Gagal mendaftar dengan Facebook via Supabase.');
    }
  };

  const handleSupabaseTwitterSignup = async () => {
    setFormError(null);
    const res = await loginWithTwitter({
      classGrade,
      nis: nisNumber.trim() || undefined,
    });
    if (!res.ok) {
      setFormError(res.error || 'Gagal mendaftar dengan Twitter / X via Supabase.');
    }
  };

  const initials =
    fullName
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'SW';

  const shortMonth = MONTHS.find((m) => m.full === birthMonth)?.short || 'Nov';

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Masukkan nama lengkap minimal 2 karakter.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Format alamat email tidak valid.');
      return;
    }
    if (password.length < 8) {
      setFormError('Kata sandi akun minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (!agreedTerms) {
      setFormError('Centang persetujuan Tata Tertib Mading sebelum mendaftar.');
      return;
    }

    const res = await registerWithEmail({
      name: fullName.trim(),
      username: username.trim() || undefined,
      email: email.trim(),
      password,
      classGrade,
      nis: nisNumber.trim(),
      birthDay: birthDate,
      birthMonth,
      birthdayOptIn,
    });

    if (!res.ok) {
      setFormError(res.error || 'Pendaftaran gagal diproses.');
      showToast(res.error || 'Pendaftaran gagal diproses.', 'error');
    }
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
      {/* Header Banner Notice */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl shadow-xs">
        <div className="flex items-center gap-2 text-secondary text-xs sm:text-sm">
          <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
          <span>Pendaftaran Akun Siswa Mandiri · SMK BM AL IKHLAS</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-secondary">
          <button
            type="button"
            onClick={() => navigate('masuk')}
            className="text-primary-container font-bold hover:underline cursor-pointer min-h-[36px]"
          >
            Sudah punya akun? Masuk di sini
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Brand Story + Live Kartu Siswa Preview (5 cols) */}
        <MotionCover delay={0.05} className="lg:col-span-5 flex flex-col gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-bold shadow-xs">
              <Shield className="w-4 h-4 text-emerald-700" />
              <span>Khusus Warga Sekolah SMK BM AL IKHLAS</span>
            </div>
            <ScrollWordTitle
              as="h1"
              immediate
              stagger={0.06}
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-on-surface leading-tight"
              segments={[
                { text: 'Bikin' },
                { text: 'Akun' },
                { text: 'Mading', className: 'text-primary-container' },
                { text: 'Pribadimu.' },
              ]}
            />
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              Buat akun pribadi menggunakan akun Google, Facebook, Twitter, atau email &amp; kata sandimu sendiri. Data pribadimu hanya bisa dibuka oleh pemilik akun yang sedang login.
            </p>
          </div>

          {/* Live Student Card Preview */}
          <div className="bg-surface-container-lowest rounded-2xl rounded-br-[48px] p-5 sm:p-6 shadow-md relative overflow-hidden border border-surface-container">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-container via-amber-400 to-emerald-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary flex items-center gap-1">
                <Pin className="w-3.5 h-3.5 text-primary" />
                Pratinjau Kartu Siswa Kamu
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-surface-container text-on-surface-variant text-[11px] font-bold">
                {nisNumber.trim() ? nisNumber.trim().slice(0, 18) : 'Akun Privat'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-display text-xl font-bold shadow-inner shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-lg font-bold text-on-surface truncate">
                    {fullName.trim() || 'Nama Lengkap Kamu'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Privat
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-secondary truncate tabular-nums">
                  Jurusan / Kelas {classGrade}
                  {username.trim() ? ` · @${username.trim()}` : ''}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="p-2 rounded-lg bg-surface-container-low/70">
                <div className="font-display text-lg font-extrabold text-primary">0</div>
                <div className="text-[11px] font-bold text-secondary">Karya Terbit</div>
              </div>
              <div className="p-2 rounded-lg bg-surface-container-low/70">
                <div className="font-display text-lg font-extrabold text-tertiary">0</div>
                <div className="text-[11px] font-bold text-secondary">Apresiasi</div>
              </div>
              <div className="p-2 rounded-lg bg-pink-50 text-pink-900">
                <div className="font-display text-lg font-extrabold text-pink-700">
                  {birthdayOptIn ? `${birthDate} ${shortMonth}` : 'Privat'}
                </div>
                <div className="text-[11px] font-bold text-pink-800 flex items-center justify-center gap-0.5">
                  <Cake className="w-3 h-3" /> Kalender
                </div>
              </div>
            </div>
          </div>

          {/* Trust & Safety Cards */}
          <div className="space-y-2.5">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Moderasi Publik Otomatis</h2>
                <p className="text-xs text-secondary">
                  Karya &amp; keluh kesah umum otomatis terbit ke semua orang setelah disetujui.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container">
              <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Akun Siswa Terisolasi Penuh</h2>
                <p className="text-xs text-secondary">
                  Profil, draf karya, dan riwayat keluhanmu tidak dapat diintip siswa lain.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-900 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Saluran Privat Guru BK</h2>
                <p className="text-xs text-secondary">
                  Laporan sensitif otomatis dialihkan eksklusif ke Dashboard Guru BK berpassword.
                </p>
              </div>
            </div>
          </div>
        </MotionCover>

        {/* RIGHT COLUMN: Registration Form (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <MotionCard
            interactive={false}
            className="bg-surface-container-lowest rounded-2xl rounded-tl-[48px] p-5 sm:p-6 lg:p-8 shadow-md border border-surface-container"
          >
            <div className="pb-4">
              <h2 className="font-display text-2xl font-bold text-on-surface">
                Buat Akun Siswa Mandiri
              </h2>
              <p className="text-sm text-secondary mt-0.5">
                Daftar dengan akun Google, Facebook, Twitter, atau isi identitas &amp; kata sandimu sendiri.
              </p>
            </div>

            {/* Google, Facebook & Twitter Quick Registration via Supabase */}
            <div className="mb-5 p-4 rounded-xl bg-surface-container-low border border-surface-container space-y-2.5">
              <p className="text-xs font-bold text-on-surface">
                Daftar Instan dengan Google, Facebook, atau Twitter (Supabase)
              </p>
              {supabaseAuthEnabled ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      void handleSupabaseGoogleSignup();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container-high text-on-surface text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>{authLoading ? 'Menghubungkan...' : 'Google'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      void handleSupabaseFacebookSignup();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.269h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
                    </svg>
                    <span>{authLoading ? 'Menghubungkan...' : 'Facebook'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      void handleSupabaseTwitterSignup();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-on-surface hover:opacity-90 text-surface text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-opacity shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>{authLoading ? 'Menghubungkan...' : 'Twitter / X'}</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-secondary">
                  Pendaftaran Google, Facebook &amp; Twitter via Supabase aktif otomatis apabila administrator mengisi <code className="font-mono text-on-surface">VITE_SUPABASE_URL</code> dan <code className="font-mono text-on-surface">VITE_SUPABASE_ANON_KEY</code>. Silakan lengkapi pendaftaran akun mandiri di bawah ini.
                </p>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-error-container/50 text-error text-xs font-bold flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-fullname">
                    Nama Lengkap <span className="text-primary-container">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-class">
                    Jurusan / Kelas <span className="text-primary-container">*</span>
                  </label>
                  <select
                    id="reg-class"
                    value={classGrade}
                    onChange={(e) => setClassGrade(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
                  >
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-username">
                    Username Akun
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-secondary absolute left-3.5 top-3.5" />
                    <input
                      id="reg-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="contoh: sitiaminah.tjkt"
                      className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-on-surface" htmlFor="reg-nis">
                      Identitas / ID Bebas (Opsional)
                    </label>
                    <span className="text-[11px] text-secondary">Boleh apa saja</span>
                  </div>
                  <input
                    id="reg-nis"
                    type="text"
                    maxLength={40}
                    value={nisNumber}
                    onChange={(e) => setNisNumber(e.target.value)}
                    placeholder="Contoh: panggilan, absen, atau bebas"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-on-surface" htmlFor="reg-email">
                  Alamat Email Aktif <span className="text-primary-container">*</span>
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-secondary absolute left-3.5 top-3.5" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@gmail.com atau @siswa.belajar.id"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-pass">
                    Buat Kata Sandi <span className="text-primary-container">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-secondary absolute left-3.5 top-3.5" />
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full h-11 pl-10 pr-11 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Lihat atau sembunyikan kata sandi"
                      className="absolute right-3 top-2.5 text-secondary hover:text-on-surface p-1 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-pass-confirm">
                    Konfirmasi Kata Sandi <span className="text-primary-container">*</span>
                  </label>
                  <input
                    id="reg-pass-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              {/* Birthday Opt-In Section */}
              <div className="rounded-xl bg-pink-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-pink-950 text-sm font-bold">
                    <Cake className="w-4 h-4 text-primary" />
                    <span>Hari &amp; Bulan Lahir (Kalender Momen)</span>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Privasi Terjaga
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-pink-900 mb-1" htmlFor="reg-bday">
                      Tanggal
                    </label>
                    <select
                      id="reg-bday"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary tabular-nums"
                    >
                      {Array.from({ length: 31 }, (_, i) => String(i + 1)).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-pink-900 mb-1" htmlFor="reg-bmonth">
                      Bulan
                    </label>
                    <select
                      id="reg-bmonth"
                      value={birthMonth}
                      onChange={(e) => setBirthMonth(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {MONTHS.map((m) => (
                        <option key={m.full} value={m.full}>
                          {m.full}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="text-xs sm:text-sm text-pink-950 cursor-pointer flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={birthdayOptIn}
                    onChange={(e) => setBirthdayOptIn(e.target.checked)}
                    className="w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                  />
                  <span>Tampilkan ulang tahunku di Kalender Momen (tanpa tahun lahir)</span>
                </label>
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-primary shrink-0 cursor-pointer"
                />
                <span className="text-xs text-secondary leading-snug">
                  Saya mengonfirmasi bahwa saya warga sekolah terdaftar dan menyetujui{' '}
                  <strong className="text-primary">Tata Tertib Mading SMK BM AL IKHLAS</strong>.
                </span>
              </label>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] py-3.5 px-5 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white font-display text-sm sm:text-base font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {authLoading ? 'Membuat Akun...' : 'Buat Akun Mandiri & Masuk Beranda'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </MotionCard>
        </div>
      </div>
    </div>
  );
}
