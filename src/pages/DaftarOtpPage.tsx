import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  AtSign,
  BadgeCheck,
  Cake,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  MailCheck,
  Pin,
  Send,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import {
  MotionCard,
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const CLASS_OPTIONS = [
  'X IPA 1',
  'X IPA 2',
  'XI IPA 1',
  'XI IPA 2',
  'XI IPS 1',
  'XI IPS 2',
  'XII IPA 1',
  'XII IPS 1',
];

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
  const { registerStudentAccount, navigate, showToast } = useMading();

  const [fullName, setFullName] = useState('Aulia Putri');
  const [classGrade, setClassGrade] = useState('XI IPA 2');
  const [nisNumber, setNisNumber] = useState('25109921');
  const [schoolCode, setSchoolCode] = useState('SMK-BM-ALIKHLAS-2026');
  const [email, setEmail] = useState('aulia.putri@siswa.belajar.id');
  const [password, setPassword] = useState('SiswaBerprestasi2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [birthDate, setBirthDate] = useState('18');
  const [birthMonth, setBirthMonth] = useState('Agustus');
  const [birthdayOptIn, setBirthdayOptIn] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(true);

  const [otpDigits, setOtpDigits] = useState<string[]>(['8', '4', '2', '0', '9', '7']);
  const [secondsLeft, setSecondsLeft] = useState(48);
  const [step2Highlighted, setStep2Highlighted] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const otpSectionRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  useGsapScrollContainers(pageRef, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const initials =
    fullName
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'AP';

  const shortMonth = MONTHS.find((m) => m.full === birthMonth)?.short || 'Ags';

  const handleSubmitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      showToast('Setujui Tata Tertib Unggahan Mading terlebih dahulu.', 'error');
      return;
    }
    setStep2Highlighted(true);
    setSecondsLeft(48);
    showToast(`Kode OTP 6-digit dikirim ke ${email}!`);
    otpSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => otpRefs.current[5]?.focus(), 350);
  };

  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyAndRegister = () => {
    if (otpDigits.some((d) => !d)) {
      showToast('Lengkapi 6 digit kode OTP terlebih dahulu.', 'error');
      return;
    }
    registerStudentAccount({
      name: fullName.trim() || 'Siswa Baru',
      classGrade,
      nis: nisNumber.trim() || '25109921',
      email: email.trim() || 'siswa@siswa.belajar.id',
      birthDay: birthDate,
      birthMonth,
      birthdayOptIn,
    });
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
      {/* Header Banner Notice */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl shadow-xs">
        <div className="flex items-center gap-2 text-secondary text-xs sm:text-sm">
          <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
          <span>Penerimaan Akun Siswa Tahun Ajaran 2026/2027 Dibuka</span>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-secondary">
          <span className="font-semibold text-leaf-green">Server Presensi &amp; Redaksi Aktif</span>
          <button
            type="button"
            onClick={() => navigate('masuk')}
            className="text-primary-container font-bold hover:underline ml-2 cursor-pointer"
          >
            Sudah punya akun? Masuk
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
              className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-on-surface leading-tight"
              segments={[
                { text: 'Bikin' },
                { text: 'Akun' },
                { text: 'Mading', className: 'text-primary-container' },
                { text: 'Kelasmu.' },
              ]}
            />
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              Pamerkan karya seni, sampaikan aspirasi OSIS, dan rayakan ulang tahun teman satu sekolah dalam satu ruang
              aman &amp; kolaboratif.
            </p>
          </div>

          {/* Live Student Card Preview */}
          <div className="bg-surface-container-lowest rounded-2xl rounded-br-[48px] p-6 shadow-md relative overflow-hidden border border-surface-container">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-container via-amber-400 to-emerald-500" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary flex items-center gap-1">
                <Pin className="w-3.5 h-3.5 text-primary" />
                Pratinjau Kartu Siswa Kamu
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-surface-container text-on-surface-variant text-[11px] font-bold tabular-nums">
                Kartu Mading #{nisNumber.slice(0, 4) || '2510'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-display text-xl font-bold shadow-inner shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-lg font-bold text-on-surface truncate">
                    {fullName || 'Nama Siswa'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Terverifikasi
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-secondary truncate tabular-nums">
                  Kelas {classGrade} · NIS {nisNumber || '25109921'}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-on-surface-variant bg-surface-container-low p-3 rounded-xl italic">
              “Siap berkarya di mading digital sekolah dan berbagi inspirasi bersama teman sekelas!”
            </p>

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
                <h2 className="text-sm font-bold text-on-surface">Kurasi Karya OSIS Transparan</h2>
                <p className="text-xs text-secondary">
                  Artikel, komik, dan cerpen dikurasi santun oleh redaktur siswa didampingi guru pembina.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container">
              <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Privasi Data Dilindungi Ketat</h2>
                <p className="text-xs text-secondary">
                  Tahun lahir disembunyikan permanen. Hanya nama depan &amp; tanggal-bulan yang tampil jika diizinkan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-900 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface">Bebas Bullying &amp; Terhubung BK</h2>
                <p className="text-xs text-secondary">
                  Komentar tidak pantas disaring otomatis dan dapat dilaporkan langsung ke konseling sekolah.
                </p>
              </div>
            </div>
          </div>
        </MotionCover>

        {/* RIGHT COLUMN: Registration Form (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <MotionCard
            interactive={false}
            className="bg-surface-container-lowest rounded-2xl rounded-tl-[48px] p-6 lg:p-8 shadow-md border border-surface-container"
          >
            {/* Stepper Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-on-surface">Daftar Akun Siswa</h2>
                <p className="text-sm text-secondary">Lengkapi identitas siswa terdaftar di SMK BM AL IKHLAS.</p>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg self-start">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-primary-container text-white text-[11px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <span className="text-xs font-bold text-primary-container">Data Siswa</span>
                </div>
                <span className="w-4 h-px bg-secondary/30" />
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                      step2Highlighted ? 'bg-primary-container text-white' : 'bg-surface-container-high text-secondary'
                    }`}
                  >
                    2
                  </span>
                  <span className={`text-xs font-bold ${step2Highlighted ? 'text-primary-container' : 'text-secondary'}`}>
                    Verifikasi Surel
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitStep1} className="space-y-4 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-fullname">
                    Nama Lengkap Siswa <span className="text-primary-container">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Sesuai buku rapor"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-class">
                    Tingkat &amp; Kelas <span className="text-primary-container">*</span>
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
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-on-surface" htmlFor="reg-nis">
                      NIS (Nomor Induk Siswa) <span className="text-primary-container">*</span>
                    </label>
                    <span className="text-[11px] text-secondary">8 digit</span>
                  </div>
                  <input
                    id="reg-nis"
                    type="text"
                    required
                    maxLength={10}
                    value={nisNumber}
                    onChange={(e) => setNisNumber(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="reg-token">
                    Kode Token Sekolah <span className="text-primary-container">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-token"
                      type="text"
                      required
                      value={schoolCode}
                      onChange={(e) => setSchoolCode(e.target.value)}
                      className="w-full h-11 px-3.5 pr-9 rounded-lg bg-surface-container-low text-on-surface uppercase tracking-wider font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <BadgeCheck className="w-4 h-4 text-emerald-700 absolute right-3 top-3.5" />
                  </div>
                  <p className="text-[11px] text-secondary">Diberikan oleh wali kelas atau pengurus OSIS.</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-on-surface" htmlFor="reg-email">
                  Alamat Email Resmi Sekolah (@siswa.belajar.id) <span className="text-primary-container">*</span>
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-secondary absolute left-3.5 top-3.5" />
                  <input
                    ref={emailInputRef}
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-on-surface" htmlFor="reg-pass">
                  Buat Kata Sandi Akun <span className="text-primary-container">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-secondary absolute left-3.5 top-3.5" />
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 pl-10 pr-11 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 text-secondary hover:text-on-surface p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Birthday Opt-In Section */}
              <div className="rounded-xl bg-pink-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-pink-950 text-sm font-bold">
                    <Cake className="w-4 h-4 text-primary" />
                    <span>Hari &amp; Bulan Lahir (Kalender Momen)</span>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Privasi Terjaga</span>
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
                    className="w-4 h-4 accent-primary rounded cursor-pointer"
                  />
                  <span>Tampilkan ulang tahunku di Kalender Momen Teman</span>
                </label>

                <p className="text-xs text-pink-800 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Tahun lahir otomatis disembunyikan demi perlindungan privasi siswa.</span>
                </p>
              </div>

              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-primary shrink-0 cursor-pointer"
                />
                <span className="text-xs text-secondary leading-snug">
                  Saya mengonfirmasi bahwa saya siswa aktif terdaftar dan menyetujui seluruh{' '}
                  <strong className="text-primary">Tata Tertib Unggahan Mading</strong> serta Panduan Literasi Digital
                  Siswa.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-primary-container hover:bg-primary text-white font-display text-sm sm:text-base font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Buat Akun &amp; Lanjut Verifikasi Surel</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </MotionCard>
        </div>
      </div>

      {/* Step 2 Interactive OTP Verification Card */}
      <div ref={otpSectionRef} className="mt-10">
        <MotionCard
          interactive={false}
          className={`bg-surface-container-low rounded-3xl p-6 lg:p-10 transition-all ${
            step2Highlighted ? 'ring-2 ring-primary-container/40' : ''
          }`}
        >
          <div className="max-w-2xl mx-auto text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold mb-2">
              <MailCheck className="w-4 h-4" />
              Langkah 2: Otentikasi Email Sekolah
            </span>
            <ScrollWordTitle
              as="h2"
              text="Verifikasi Kode OTP Sekolah"
              className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface"
            />
            <p className="text-sm text-secondary mt-1">
              Untuk menjaga mading tetap eksklusif bagi warga sekolah, kode rahasia 6-digit dikirimkan ke kotak masuk
              email institusi Anda.
            </p>
          </div>

          <div className="max-w-[460px] mx-auto bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-lg border border-surface-container">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold text-secondary uppercase tracking-wider">
                Langkah 2 dari 2 · Surel
              </span>
              <span className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <Lock className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="text-center mt-1">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-fixed flex items-center justify-center text-primary mb-3">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-on-surface">Cek Email Sekolahmu</h3>
              <p className="text-xs text-secondary mt-1">Kami telah mengirimkan 6 digit kode sandi satu kali (OTP) ke:</p>
              <div className="mt-1 font-display text-sm font-bold text-primary break-all">{email}</div>
            </div>

            <div className="mt-6">
              <span className="block text-center text-xs font-bold text-secondary mb-2 uppercase tracking-wider">
                Masukkan 6 Digit Sandi
              </span>
              <div className="flex justify-center items-center gap-2 tabular-nums">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-11 h-12 text-center font-display text-xl font-bold rounded-xl bg-surface-container-low text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary transition-all"
                  />
                ))}
              </div>
            </div>

            <div className="text-center mt-4 text-xs">
              {secondsLeft > 0 ? (
                <span className="text-secondary tabular-nums">
                  Kirim ulang kode dalam{' '}
                  <strong className="text-primary">00:{String(secondsLeft).padStart(2, '0')}</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSecondsLeft(60);
                    showToast(`Kode OTP baru dikirim ke ${email}.`);
                  }}
                  className="font-bold text-primary underline cursor-pointer"
                >
                  Kirim Ulang Kode OTP
                </button>
              )}
            </div>

            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={handleVerifyAndRegister}
                className="w-full py-3 px-4 rounded-xl bg-primary text-white font-display text-sm font-bold shadow-sm hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verifikasi &amp; Masuk Beranda Mading</span>
              </button>
              <button
                type="button"
                onClick={() => emailInputRef.current?.focus()}
                className="w-full py-2.5 px-4 rounded-xl text-secondary hover:text-on-surface text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Ubah Alamat Email Sekolah</span>
              </button>
            </div>
          </div>
        </MotionCard>
      </div>
    </div>
  );
}
