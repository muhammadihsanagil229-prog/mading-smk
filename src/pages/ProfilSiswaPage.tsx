import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BellOff,
  BellRing,
  Cake,
  Camera,
  ChevronDown,
  FileText,
  Globe,
  Heart,
  HelpCircle,
  Home,
  Info,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  Pin,
  Save,
  School,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { usePushNotifications } from '../hooks/usePushNotifications';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const CLASS_OPTIONS = [
  'TJKT',
  'MPLB',
  'BD',
  'AKL',
  'Pembina Guru',
  'OSIS',
];

function resolveClassOption(value: string, role?: string): string {
  if (CLASS_OPTIONS.includes(value)) return value;
  if (role === 'pembina' || /pembina|guru/i.test(value)) return 'Pembina Guru';
  if (role === 'osis' || /osis/i.test(value)) return 'OSIS';
  return 'TJKT';
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function ProfilSiswaPage() {
  const {
    authToken,
    currentUser,
    artworks,
    updateProfile,
    updateNotificationSettings,
    triggerTestPush,
    logout,
    navigate,
    showToast,
  } = useMading();

  const {
    isSupported,
    permission,
    isSubscribed,
    isIframeBlocked,
    busy: pushBusy,
    subscribePush,
    unsubscribePush,
  } = usePushNotifications();

  const pageRef = useRef<HTMLDivElement>(null);
  useGsapScrollContainers(pageRef, [Boolean(currentUser)]);

  const [name, setName] = useState(currentUser?.name || '');
  const [nickname, setNickname] = useState(currentUser?.nickname || '');
  const [classGrade, setClassGrade] = useState(() =>
    resolveClassOption(currentUser?.classGrade || 'TJKT', currentUser?.role)
  );
  const [birthDay, setBirthDay] = useState(currentUser?.birthDay || '15');
  const [birthMonth, setBirthMonth] = useState(currentUser?.birthMonth || 'November');
  const [birthdayOptIn, setBirthdayOptIn] = useState(currentUser?.birthdayOptIn ?? true);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser?.avatarUrl);
  const [savedNotice, setSavedNotice] = useState(false);

  const [pushEnabled, setPushEnabled] = useState(
    currentUser?.notificationSettings?.pushEnabled ?? true
  );
  const [alertOnArtwork, setAlertOnArtwork] = useState(
    currentUser?.notificationSettings?.alertOnArtwork ?? true
  );
  const [alertOnAspiration, setAlertOnAspiration] = useState(
    currentUser?.notificationSettings?.alertOnAspiration ?? true
  );
  const [alertOnBk, setAlertOnBk] = useState(
    currentUser?.notificationSettings?.alertOnBk ?? true
  );
  const [emailAlertEnabled, setEmailAlertEnabled] = useState(
    currentUser?.notificationSettings?.emailAlertEnabled ?? false
  );
  const [webhookEnabled, setWebhookEnabled] = useState(
    currentUser?.notificationSettings?.webhookEnabled ?? false
  );
  const [externalWebhookUrl, setExternalWebhookUrl] = useState(
    currentUser?.notificationSettings?.externalWebhookUrl || ''
  );
  const [savingNotif, setSavingNotif] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setNickname(currentUser.nickname);
    setClassGrade(resolveClassOption(currentUser.classGrade, currentUser.role));
    setBirthDay(currentUser.birthDay);
    setBirthMonth(currentUser.birthMonth);
    setBirthdayOptIn(currentUser.birthdayOptIn);
    setAvatarUrl(currentUser.avatarUrl);
    if (currentUser.notificationSettings) {
      setPushEnabled(currentUser.notificationSettings.pushEnabled);
      setAlertOnArtwork(currentUser.notificationSettings.alertOnArtwork);
      setAlertOnAspiration(currentUser.notificationSettings.alertOnAspiration);
      setAlertOnBk(currentUser.notificationSettings.alertOnBk);
      setEmailAlertEnabled(currentUser.notificationSettings.emailAlertEnabled);
      setWebhookEnabled(currentUser.notificationSettings.webhookEnabled);
      setExternalWebhookUrl(currentUser.notificationSettings.externalWebhookUrl || '');
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-lg border border-surface-container text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-on-surface">
            Profil Akun Pribadi
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Setiap akun siswa SMK BM AL IKHLAS bersifat pribadi dan terisolasi. Silakan masuk atau buat akun mandiri untuk mengelola profil dan notifikasi perangkatmu.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('masuk')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary text-white text-sm font-bold cursor-pointer"
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => navigate('daftar')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-bold cursor-pointer"
            >
              Daftar Akun Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myArtworks = artworks.filter((a) => a.authorId === currentUser.id);
  const publishedCount = myArtworks.filter((a) => a.status === 'tayang').length;
  const totalLikes = myArtworks.reduce((sum, a) => sum + a.likes, 0);

  const initials =
    name
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || currentUser.avatarInitials;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto melebihi batas 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : undefined;
      setAvatarUrl(result);
      showToast(`Foto profil "${file.name}" siap disimpan.`);
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setName(currentUser.name);
    setNickname(currentUser.nickname);
    setClassGrade(resolveClassOption(currentUser.classGrade, currentUser.role));
    setBirthDay(currentUser.birthDay);
    setBirthMonth(currentUser.birthMonth);
    setBirthdayOptIn(currentUser.birthdayOptIn);
    setAvatarUrl(currentUser.avatarUrl);
    showToast('Perubahan formulir dikembalikan.', 'info');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    void updateProfile({
      name: name.trim(),
      nickname: nickname.trim() || name.trim().split(' ')[0],
      classGrade,
      birthDay,
      birthMonth,
      birthdayOptIn,
      avatarInitials: initials,
      avatarUrl,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleToggleBrowserPush = async () => {
    if (isSubscribed) {
      await unsubscribePush(authToken);
      await updateNotificationSettings({ pushEnabled: false });
      setPushEnabled(false);
      showToast('Langganan notifikasi push perangkat dinonaktifkan.', 'info');
    } else {
      const res = await subscribePush(authToken);
      if (res.ok) {
        setPushEnabled(true);
        await updateNotificationSettings({ pushEnabled: true });
        showToast(res.message, 'success');
      } else {
        showToast(res.message, 'info');
      }
    }
  };

  const handleSaveNotifications = async () => {
    if (webhookEnabled && externalWebhookUrl.trim()) {
      try {
        const parsed = new URL(externalWebhookUrl.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          showToast('URL webhook harus menggunakan http:// atau https://', 'error');
          return;
        }
      } catch {
        showToast('Format URL webhook tidak valid.', 'error');
        return;
      }
    }
    setSavingNotif(true);
    await updateNotificationSettings({
      pushEnabled,
      alertOnArtwork,
      alertOnAspiration,
      alertOnBk,
      emailAlertEnabled,
      webhookEnabled,
      externalWebhookUrl: externalWebhookUrl.trim(),
    });
    setSavingNotif(false);
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 lg:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-bold text-secondary mb-4">
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </button>
        <span className="text-surface-dim">/</span>
        <span className="text-on-surface">Profil Siswa</span>
      </nav>

      {/* Page Title */}
      <MotionCover delay={0.04} className="max-w-[780px] mb-6 lg:mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-50 text-leaf-green text-xs font-bold tracking-wider uppercase mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Akun Pribadi Terisolasi · Pemilik Tunggal</span>
        </div>
        <ScrollWordTitle
          as="h1"
          immediate
          stagger={0.06}
          className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-on-surface"
          segments={[
            { text: 'Profil', className: 'text-primary-container' },
            { text: 'Siswa' },
          ]}
        />
        <p className="text-base sm:text-lg text-secondary mt-2 leading-relaxed">
          Data diri, draf karya, riwayat keluh kesah pribadi, dan pengaturan notifikasi luar aplikasi hanya bisa dibuka oleh dirimu sendiri saat login.
        </p>
      </MotionCover>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] shadow-sm p-5 sm:p-8 relative overflow-hidden border border-surface-container">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-container via-primary to-primary-fixed" />

            {/* Avatar & Identity Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6">
              <div className="relative group shrink-0">
                <div className="w-[88px] h-[88px] rounded-full p-1 bg-surface-container-lowest shadow-[0_4px_12px_rgba(229,35,75,0.18)]">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary-fixed to-primary-container flex items-center justify-center text-white font-display text-2xl font-bold select-none overflow-hidden relative">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="tracking-wider">{initials}</span>
                    )}
                    <label
                      htmlFor="foto-input"
                      className="absolute inset-0 bg-on-surface/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      <Camera className="w-6 h-6 text-white" />
                    </label>
                  </div>
                </div>
                <span
                  className="absolute bottom-0 right-0 bg-tertiary text-white p-1 rounded-full shadow-sm flex items-center justify-center"
                  title="Akun Pribadi Terverifikasi"
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h2 className="font-display text-xl font-bold text-on-surface">{name}</h2>
                  <span className="bg-surface-container-high text-on-surface-variant text-xs font-bold px-2.5 py-0.5 rounded-md">
                    {currentUser.role === 'osis'
                      ? 'Pengurus OSIS'
                      : currentUser.role === 'pembina'
                      ? 'Pembina Guru'
                      : currentUser.role === 'bk'
                      ? 'Guru BK'
                      : 'Siswa Aktif'}
                  </span>
                </div>
                <p className="text-sm text-secondary mb-3">
                  Profil lengkapmu terisolasi dan tidak dapat diintip siswa lain. Hanya nama dan kelas yang tampil pada karya publik yang disetujui.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="foto-input"
                    className="min-h-[44px] cursor-pointer inline-flex items-center gap-2 bg-surface-container-low hover:bg-surface-container transition-colors text-on-surface text-sm font-bold px-4 py-2 rounded-lg shadow-xs"
                  >
                    <Camera className="w-4 h-4 text-primary-container" />
                    <span>Ganti Foto</span>
                    <input
                      id="foto-input"
                      type="file"
                      accept="image/png, image/jpeg"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-secondary">Format JPG, PNG maks. 2 MB</span>
                </div>
              </div>
            </div>

            <div className="h-px w-full bg-surface-container mb-6" />

            {/* Profile Form */}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-on-surface" htmlFor="nama-lengkap">
                  Nama Lengkap <span className="text-primary-container">*</span>
                </label>
                <input
                  id="nama-lengkap"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-sm rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-on-surface" htmlFor="nama-panggilan">
                  Nama Panggilan
                </label>
                <input
                  id="nama-panggilan"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full h-11 px-3.5 bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-sm rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="kelas-siswa">
                    Kelas / Bagian <span className="text-primary-container">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="kelas-siswa"
                      value={classGrade}
                      onChange={(e) => setClassGrade(e.target.value)}
                      className="w-full h-11 px-3.5 pr-8 bg-surface-container-low text-on-surface text-sm rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all appearance-none cursor-pointer"
                    >
                      {CLASS_OPTIONS.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-on-surface" htmlFor="nis-siswa">
                      NIS / Identitas
                    </label>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-secondary bg-surface-container px-2 py-0.5 rounded">
                      <Lock className="w-3 h-3" /> Privat
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="nis-siswa"
                      type="text"
                      readOnly
                      value={currentUser.nis || '-'}
                      className="w-full h-11 px-3.5 bg-surface-container-high/60 text-secondary font-mono text-sm rounded-lg cursor-not-allowed select-none outline-none"
                    />
                    <Lock className="w-4 h-4 text-secondary/60 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-bold text-on-surface" htmlFor="email-akun">
                    Email Akun Terhubung
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-tertiary bg-tertiary-fixed/40 px-2 py-0.5 rounded">
                    <MailCheck className="w-3.5 h-3.5" /> Terverifikasi
                  </span>
                </div>
                <div className="relative">
                  <School className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="email-akun"
                    type="email"
                    readOnly
                    value={currentUser.email}
                    className="w-full h-11 pl-10 pr-3.5 bg-surface-container-high/60 text-secondary text-sm rounded-lg cursor-not-allowed select-none outline-none"
                  />
                </div>
              </div>

              <div className="pt-3">
                <div className="h-px w-full bg-surface-container" />
              </div>

              {/* Pengaturan Momen & Privasi Kalender */}
              <div className="space-y-4 pt-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-on-surface">
                      Pengaturan Momen &amp; Privasi Kalender
                    </h3>
                    <p className="text-sm text-secondary mt-0.5">
                      Atur keikutsertaan hari kelahiranmu di Kalender Momen sekolah (tahun kelahiran tetap dirahasiakan).
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex p-2 rounded-xl bg-primary-fixed/40 text-primary-container">
                    <Cake className="w-5 h-5" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-sm font-bold text-on-surface">Hari &amp; Bulan Kelahiran</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <select
                        value={birthDay}
                        onChange={(e) => setBirthDay(e.target.value)}
                        aria-label="Tanggal lahir"
                        className="w-full h-11 px-3.5 pr-8 bg-surface-container-low text-on-surface text-sm rounded-lg outline-none focus:ring-2 focus:ring-primary-container appearance-none cursor-pointer tabular-nums"
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1)).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <div className="relative">
                      <select
                        value={birthMonth}
                        onChange={(e) => setBirthMonth(e.target.value)}
                        aria-label="Bulan lahir"
                        className="w-full h-11 px-3.5 pr-8 bg-surface-container-low text-on-surface text-sm rounded-lg outline-none focus:ring-2 focus:ring-primary-container appearance-none cursor-pointer"
                      >
                        {MONTHS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="bg-primary-fixed/30 rounded-2xl p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary-container" />
                        <label
                          htmlFor="toggle-bday"
                          className="font-display text-base font-bold text-on-surface cursor-pointer select-none"
                        >
                          Tampilkan ulang tahun saya di Kalender Momen
                        </label>
                      </div>
                      <p className="text-xs sm:text-sm text-secondary mt-2 leading-relaxed">
                        Jika aktif, hanya nama depan, kelas, dan tanggal lahirmu yang tampil di kalender sekolah agar teman sekelas bisa mengirim kartu ucapan.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer pt-0.5 shrink-0">
                      <input
                        id="toggle-bday"
                        type="checkbox"
                        checked={birthdayOptIn}
                        onChange={(e) => setBirthdayOptIn(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-surface-dim rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-container shadow-inner" />
                    </label>
                  </div>
                  <div className="mt-3 pt-2 flex items-center gap-1.5 text-xs font-bold text-on-surface-variant">
                    <Shield className="w-4 h-4 text-tertiary" />
                    <span>Privasi Terproteksi: Isolasi Akun &amp; Perlindungan Data Siswa</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-5 min-h-[44px] rounded-lg hover:bg-surface-container transition-colors text-sm font-bold text-on-surface cursor-pointer"
                >
                  Reset Perubahan
                </button>
                <button
                  type="submit"
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white text-sm font-bold min-h-[44px] px-6 rounded-lg shadow-sm transition-all cursor-pointer ${
                    savedNotice ? 'bg-leaf-green' : 'bg-primary-container hover:bg-primary'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  <span>{savedNotice ? 'Tersimpan!' : 'Simpan Perubahan Profil'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* OUT-OF-APP & PUSH NOTIFICATIONS SETTINGS CARD */}
          <section className="bg-surface-container-lowest rounded-[20px] shadow-sm p-5 sm:p-8 border border-surface-container flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-on-surface">
                    Notifikasi di Luar Aplikasi &amp; Web Push
                  </h2>
                  <p className="text-xs sm:text-sm text-secondary mt-0.5 leading-relaxed">
                    Terima pemberitahuan langsung di perangkat atau saluran eksternal saat karya disetujui/ditolak atau ada balasan privat dari Guru BK.
                  </p>
                </div>
              </div>

              <span
                className={`self-start px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap ${
                  permission === 'granted'
                    ? 'bg-emerald-50 text-leaf-green'
                    : permission === 'denied'
                    ? 'bg-error-container text-error'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {permission === 'granted'
                  ? isSubscribed
                    ? 'Web Push Aktif'
                    : 'Notifikasi Sistem Aktif'
                  : permission === 'denied'
                  ? 'Izin Diblokir Browser'
                  : permission === 'unsupported'
                  ? 'Tidak Didukung Perangkat'
                  : 'Belum Diaktifkan'}
              </span>
            </div>

            {(isIframeBlocked || permission === 'denied') && (
              <div className="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-xs leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Izin notifikasi sistem diblokir oleh pengaturan browser atau mode pratinjau tersemat. Kamu tetap menerima seluruh pembaruan di <strong>Kotak Masuk Lonceng</strong> di aplikasi, dan bisa menambahkan <strong>Webhook / Email Eksternal</strong> di bawah atau membuka aplikasi di tab/PWA penuh.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={pushBusy || !isSupported}
                onClick={() => {
                  void handleToggleBrowserPush();
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${
                  isSubscribed
                    ? 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                    : 'bg-primary-container hover:bg-primary text-white shadow-xs'
                }`}
              >
                {isSubscribed ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                <span>
                  {pushBusy
                    ? 'Memproses Izin...'
                    : isSubscribed
                    ? 'Nonaktifkan Push Perangkat'
                    : 'Aktifkan Notifikasi Push Perangkat'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void triggerTestPush();
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4 text-primary" />
                <span>Kirim Uji Notifikasi</span>
              </button>
            </div>

            {/* Event Preferences */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-on-surface block">Status Karya Mading</span>
                  <span className="text-[11px] text-secondary">Disetujui publik atau revisi</span>
                </div>
                <input
                  type="checkbox"
                  checked={alertOnArtwork}
                  onChange={(e) => setAlertOnArtwork(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-on-surface block">Tanggapan Keluh Kesah</span>
                  <span className="text-[11px] text-secondary">Saat OSIS/Pembina menanggapi</span>
                </div>
                <input
                  type="checkbox"
                  checked={alertOnAspiration}
                  onChange={(e) => setAlertOnAspiration(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-on-surface block">Pesan Privat Guru BK</span>
                  <span className="text-[11px] text-secondary">Jadwal &amp; balasan konseling</span>
                </div>
                <input
                  type="checkbox"
                  checked={alertOnBk}
                  onChange={(e) => setAlertOnBk(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-on-surface block">Ringkasan Email Eksternal</span>
                  <span className="text-[11px] text-secondary">Saat layanan SMTP/relay dikonfigurasi</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlertEnabled}
                  onChange={(e) => setEmailAlertEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>
            </div>

            {/* External Webhook Option */}
            <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-on-surface">
                    Aktifkan Pengiriman Webhook Eksternal (Discord / Telegram / ntfy / Custom)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={webhookEnabled}
                  onChange={(e) => setWebhookEnabled(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>
              {webhookEnabled && (
                <div>
                  <label htmlFor="external-webhook-url" className="text-[11px] font-bold text-secondary block mb-1">
                    URL Webhook Tujuan (Opsional)
                  </label>
                  <input
                    id="external-webhook-url"
                    type="url"
                    value={externalWebhookUrl}
                    onChange={(e) => setExternalWebhookUrl(e.target.value)}
                    placeholder="https://ntfy.sh/topik-kamu atau URL webhook eksternal..."
                    className="w-full h-11 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1 border-t border-surface-container">
              <button
                type="button"
                disabled={savingNotif}
                onClick={() => {
                  void handleSaveNotifications();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-on-surface hover:opacity-90 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingNotif ? 'Menyimpan...' : 'Simpan Pengaturan Notifikasi'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void logout();
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-error hover:bg-error-container/30 px-4 py-2 rounded-xl cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar dari Akun</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Editorial Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Kartu Kalender Teman Live Preview */}
          <div className="bg-surface-container-lowest rounded-[20px] p-5 shadow-sm relative overflow-hidden border border-surface-container">
            <div className="flex items-center justify-between mb-2">
              <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                Pratinjau Mading
              </span>
              <Pin className="w-4 h-4 text-secondary" />
            </div>
            <h4 className="font-display text-lg font-bold text-on-surface mb-1">Kartu Kalender Teman</h4>
            <p className="text-xs text-secondary mb-3 leading-relaxed">
              Beginilah tampilan namamu di Kalender Momen saat hari ulang tahunmu tiba:
            </p>
            <div
              className={`bg-primary-fixed/25 p-3.5 rounded-xl transition-opacity ${
                birthdayOptIn ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-sm shadow-xs overflow-hidden shrink-0">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">{name || 'Nama Siswa'}</p>
                  <p className="text-xs text-secondary tabular-nums">
                    {classGrade} · {birthDay} {birthMonth}
                  </p>
                </div>
                <Cake className="w-4 h-4 text-primary-container shrink-0" />
              </div>
              <div className="mt-2.5 bg-surface-container-lowest/80 rounded-lg p-2 text-[11px] text-on-surface-variant flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-tertiary shrink-0" />
                <span>
                  {birthdayOptIn
                    ? 'Teman sekolah dapat menitipkan pesan ucapan'
                    : 'Ulang tahun disembunyikan dari kalender publik'}
                </span>
              </div>
            </div>
          </div>

          {/* Statistik Karya */}
          <div className="bg-surface-container-lowest rounded-[20px] p-5 shadow-sm border border-surface-container">
            <h4 className="font-display text-lg font-bold text-on-surface mb-1">
              Statistik Karya {nickname}
            </h4>
            <p className="text-xs text-secondary mb-3">
              Aktivitas tulisan dan apresiasi yang telah terbit di etalase digital.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-4 tabular-nums">
              <div className="bg-surface-container-low p-3 rounded-xl">
                <div className="flex items-center gap-1.5 text-secondary mb-1">
                  <FileText className="w-4 h-4 text-primary-container" />
                  <span className="text-xs font-bold">Karya Terbit</span>
                </div>
                <span className="font-display text-2xl font-extrabold text-on-surface">{publishedCount}</span>
                <span className="text-[11px] text-secondary block mt-0.5">
                  Dari {myArtworks.length} total kiriman
                </span>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl">
                <div className="flex items-center gap-1.5 text-secondary mb-1">
                  <Heart className="w-4 h-4 text-tertiary" />
                  <span className="text-xs font-bold">Apresiasi</span>
                </div>
                <span className="font-display text-2xl font-extrabold text-on-surface">{totalLikes}</span>
                <span className="text-[11px] text-secondary block mt-0.5">Stiker &amp; Suka</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('karya-saya')}
              className="min-h-[44px] inline-flex items-center justify-between w-full p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-xs font-bold text-on-surface cursor-pointer"
            >
              <span>Kelola Semua Karyaku</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Help Pin */}
          <div className="bg-surface-container-low rounded-[20px] p-5 text-xs text-secondary leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-on-surface mb-1">
              <HelpCircle className="w-4 h-4 text-primary-container" />
              <span>Privasi &amp; Keamanan Akun</span>
            </div>
            Akun ini terisolasi ketat oleh sistem. Tidak ada siswa lain yang dapat membuka profil, draf, atau pesan pribadi milikmu.
          </div>
        </div>
      </div>
    </div>
  );
}
