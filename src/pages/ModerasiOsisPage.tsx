import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Flag,
  Info,
  KeyRound,
  Lock,
  Megaphone,
  MoonStar,
  Palette,
  Plus,
  Reply,
  School,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import { CalendarEventModal } from '../components/CalendarEventModal';
import { StatsCard } from '../components/StatsCard';
import { MONTHS_2026 } from '../data/calendarMonths';
import { AspirationStatus, CalendarMoment } from '../types/mading';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

type ModerationTab = 'karya' | 'keluh-kesan' | 'laporan' | 'riwayat';

export function ModerasiOsisPage() {
  const {
    currentUser,
    artworks,
    aspirations,
    reports,
    moments,
    hasOsisAccess,
    hasPembinaAccess,
    panelStatus,
    claimPanelPassword,
    verifyPanelAccessCode,
    lockPanels,
    openDetailModal,
    moderateArtwork,
    respondAspiration,
    resolveReport,
    addCalendarMoment,
    updateCalendarMoment,
    deleteCalendarMoment,
    navigate,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const [gateCode, setGateCode] = useState('');
  const [gateConfirm, setGateConfirm] = useState('');
  const [showGateCode, setShowGateCode] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<ModerationTab>('karya');
  useGsapScrollContainers(pageRef, [activeTab, hasOsisAccess, hasPembinaAccess]);
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Semua Kelas');

  // Track open rejection note forms by artwork ID
  const [rejectDrafts, setRejectDrafts] = useState<Record<string, string>>({});
  const [openRejectId, setOpenRejectId] = useState<string | null>(null);

  // Track aspiration response drafts
  const [aspStatusDrafts, setAspStatusDrafts] = useState<Record<string, AspirationStatus>>({});
  const [aspResponseDrafts, setAspResponseDrafts] = useState<Record<string, string>>({});

  // Calendar event modal & filters
  const [momentModalOpen, setMomentModalOpen] = useState(false);
  const [editingMoment, setEditingMoment] = useState<CalendarMoment | null>(null);
  const [momentMonthFilter, setMomentMonthFilter] = useState<number | 'all'>('all');
  const [momentTypeFilter, setMomentTypeFilter] = useState<'all' | 'nasional' | 'islam' | 'festival'>('all');

  const waitingGuruCount = useMemo(
    () => artworks.filter((a) => a.status === 'menunggu_guru').length,
    [artworks]
  );

  const waitingFinalGuruCount = useMemo(
    () => artworks.filter((a) => a.status === 'menunggu_pengesahan_guru').length,
    [artworks]
  );

  // OSIS curates artworks that have passed Guru's initial check ('menunggu_osis')
  const pendingArtworks = useMemo(() => {
    return artworks.filter((a) => {
      if (a.status !== 'menunggu_osis') return false;
      const matchesClass = classFilter === 'Semua Kelas' || a.authorClass === classFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q) ||
        a.authorClass.toLowerCase().includes(q);
      return matchesClass && matchesSearch;
    });
  }, [artworks, classFilter, searchQuery]);

  const curatedArtworks = useMemo(() => {
    return artworks.filter(
      (a) => a.status === 'tayang' || a.status === 'menunggu_pengesahan_guru'
    );
  }, [artworks]);

  const osisAspirations = useMemo(() => {
    return aspirations.filter((a) => !a.isSensitive && a.category !== 'bk');
  }, [aspirations]);

  const pendingAspirations = useMemo(() => {
    return osisAspirations.filter((a) => !a.officialResponse || a.status === 'menunggu');
  }, [osisAspirations]);

  const openReports = useMemo(() => {
    return reports.filter((r) => r.status === 'terbuka' && !r.proposedAction);
  }, [reports]);

  const uniqueClasses = useMemo(() => {
    const set = new Set(artworks.map((a) => a.authorClass));
    return ['Semua Kelas', ...Array.from(set)];
  }, [artworks]);

  const schoolMoments = useMemo(() => {
    return moments
      .filter((m) => m.type !== 'ulang-tahun')
      .filter((m) => momentMonthFilter === 'all' || m.monthIndex === momentMonthFilter)
      .filter((m) => momentTypeFilter === 'all' || m.type === momentTypeFilter)
      .sort((a, b) => a.monthIndex - b.monthIndex || a.day - b.day);
  }, [moments, momentMonthFilter, momentTypeFilter]);

  const isOsisConfigured = panelStatus.osis.configured;

  if (!hasOsisAccess && !hasPembinaAccess) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-12 sm:py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-xl border border-surface-container flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                Panel Terproteksi Kata Sandi
              </span>
              <h1 className="font-display text-2xl font-extrabold text-on-surface">
                Dashboard Moderasi OSIS
              </h1>
            </div>
          </div>

          <p className="text-sm text-secondary leading-relaxed">
            Panel OSIS digunakan untuk membaca &amp; menanggapi keluh kesah umum siswa serta
            mengkurasi karya yang telah disetujui Guru Pembina. Masukkan kata sandi akses OSIS untuk melanjutkan.
          </p>

          {!currentUser && (
            <div className="p-3.5 rounded-xl bg-error-container/50 text-error text-xs font-medium flex flex-col gap-2.5">
              <span>Masuk ke akunmu terlebih dahulu sebelum membuka Panel Moderasi OSIS.</span>
              <button
                type="button"
                onClick={() => navigate('masuk')}
                className="self-start min-h-[38px] px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold cursor-pointer"
              >
                Masuk Akun Terlebih Dahulu
              </button>
            </div>
          )}

          {!isOsisConfigured && currentUser && (
            <div className="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-xs leading-relaxed">
              Kata sandi Panel OSIS belum ditetapkan. Buat kata sandi awal minimal 6 karakter yang hanya diketahui pengurus OSIS resmi.
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setGateError(null);
              if (!currentUser) {
                setGateError('Silakan masuk akun terlebih dahulu.');
                return;
              }
              if (!isOsisConfigured) {
                if (gateCode.trim().length < 6) {
                  setGateError('Kata sandi minimal 6 karakter.');
                  return;
                }
                if (gateCode !== gateConfirm) {
                  setGateError('Konfirmasi kata sandi tidak sama.');
                  return;
                }
                setGateBusy(true);
                const res = await claimPanelPassword('osis', gateCode, 'moderasi-osis');
                setGateBusy(false);
                if (!res.ok) setGateError(res.error || 'Gagal menetapkan kata sandi OSIS.');
                return;
              }
              if (!gateCode.trim()) {
                setGateError('Masukkan kata sandi akses OSIS.');
                return;
              }
              setGateBusy(true);
              const res = await verifyPanelAccessCode(gateCode, 'osis', 'moderasi-osis');
              setGateBusy(false);
              if (!res.ok) setGateError(res.error || 'Kata sandi akses tidak sesuai.');
            }}
            className="flex flex-col gap-3"
          >
            <div>
              <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="osis-gate-code">
                {isOsisConfigured ? 'Kata Sandi Akses OSIS' : 'Buat Kata Sandi Akses OSIS'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="osis-gate-code"
                  type={showGateCode ? 'text' : 'password'}
                  required
                  value={gateCode}
                  onChange={(e) => {
                    setGateCode(e.target.value);
                    if (gateError) setGateError(null);
                  }}
                  placeholder="Masukkan kata sandi panel OSIS..."
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <button
                  type="button"
                  onClick={() => setShowGateCode((v) => !v)}
                  aria-label="Lihat atau sembunyikan kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary hover:text-on-surface cursor-pointer"
                >
                  {showGateCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isOsisConfigured && (
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="osis-gate-confirm">
                  Konfirmasi Kata Sandi OSIS
                </label>
                <input
                  id="osis-gate-confirm"
                  type={showGateCode ? 'text' : 'password'}
                  required
                  value={gateConfirm}
                  onChange={(e) => {
                    setGateConfirm(e.target.value);
                    if (gateError) setGateError(null);
                  }}
                  placeholder="Ketik ulang kata sandi..."
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            )}

            {gateError && (
              <p className="text-xs font-bold text-error flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{gateError}</span>
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('beranda')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-sm font-bold text-secondary cursor-pointer"
              >
                Kembali ke Beranda
              </button>
              <button
                type="submit"
                disabled={gateBusy}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-sm font-bold shadow-xs cursor-pointer"
              >
                {gateBusy
                  ? 'Memeriksa...'
                  : isOsisConfigured
                  ? 'Buka Panel OSIS'
                  : 'Simpan Sandi & Buka'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const handleOpenReject = (id: string) => {
    setOpenRejectId((prev) => (prev === id ? null : id));
    if (!rejectDrafts[id]) {
      setRejectDrafts((prev) => ({
        ...prev,
        [id]:
          'Karya memiliki konsep yang baik, namun mohon sesuaikan kembali detail atau bahasa agar selaras dengan tata tertib mading sebelum dipublikasikan.',
      }));
    }
  };

  const handleSaveMomentModal = (payload: {
    day: number;
    monthIndex: number;
    monthName: string;
    title: string;
    subtitle: string;
    type: 'nasional' | 'islam' | 'festival';
  }) => {
    if (editingMoment) {
      updateCalendarMoment(editingMoment.id, payload);
    } else {
      addCalendarMoment(payload);
    }
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* 1. Breadcrumb & Page Header */}
      <MotionCover delay={0.04}>
      <section className="flex flex-col gap-2">
        <nav className="flex items-center gap-2 text-xs font-bold text-secondary">
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="hover:text-on-surface transition-colors cursor-pointer"
          >
            Beranda
          </button>
          <span className="text-surface-dim">/</span>
          <span>Panel OSIS</span>
          <span className="text-surface-dim">/</span>
          <span className="text-primary">Antrean Moderasi</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
          <div className="flex flex-col max-w-3xl">
            <div className="inline-flex items-center gap-2 self-start mb-1.5 px-2.5 py-1 rounded-md bg-primary-fixed text-on-primary-fixed text-xs font-bold uppercase tracking-wider">
              Panel Kurasi &amp; Aspirasi OSIS
            </div>
            <ScrollWordTitle
              as="h1"
              immediate
              stagger={0.06}
              className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
              segments={[
                { text: 'Dashboard' },
                { text: 'Moderasi', className: 'text-primary-container' },
                { text: 'OSIS' },
              ]}
            />
            <p className="text-sm sm:text-base text-on-surface-variant mt-1">
              Menerima &amp; menanggapi keluh kesah siswa serta menyetujui karya yang telah lolos pemeriksaan awal
              Guru Pembina. Keputusan OSIS diteruskan ke Pembina untuk pengesahan akhir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high text-on-surface text-xs font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>
                Petugas: <strong>{currentUser?.name || 'Pengurus OSIS'}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                void lockPanels();
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-lowest border border-surface-container text-xs font-bold text-error hover:bg-error-container/30 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci Panel</span>
            </button>
          </div>
        </div>

        {/* Two-tier status strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
          <div className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-surface-container-low text-[11px] sm:text-xs text-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
            <span className="flex items-start sm:items-center gap-1.5 sm:gap-2">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#986d00] shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">Menunggu persetujuan awal Guru Pembina:</span>
            </span>
            <strong className="text-on-surface tabular-nums shrink-0">{waitingGuruCount} Karya</strong>
          </div>
          <div className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-surface-container-low text-[11px] sm:text-xs text-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
            <span className="flex items-start sm:items-center gap-1.5 sm:gap-2">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-container shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">Menunggu pengesahan akhir Guru Pembina:</span>
            </span>
            <strong className="text-on-surface tabular-nums shrink-0">{waitingFinalGuruCount} Karya</strong>
          </div>
        </div>
      </section>
      </MotionCover>

      {/* 2. Metric Summary Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
        <StatsCard
          index={0}
          title="Karya Siap Dikurasi OSIS"
          value={`${pendingArtworks.length} Karya`}
          change={
            artworks.length
              ? Math.round((curatedArtworks.length / artworks.length) * 100)
              : 0
          }
          changeLabel="Sudah Dikurasi"
          subtitle="Telah disetujui awal oleh Guru Pembina"
          actionLabel="Kurasi Sekarang"
          icon={Palette}
          gradient="from-tertiary to-tertiary-container"
          onClick={() => setActiveTab('karya')}
        />

        <StatsCard
          index={1}
          title="Keluh Kesan Baru"
          value={`${pendingAspirations.length} Suara`}
          change={
            osisAspirations.length
              ? Math.round(
                  ((osisAspirations.length - pendingAspirations.length) /
                    osisAspirations.length) *
                    100
                )
              : 100
          }
          changeLabel="Ditanggapi"
          subtitle="Keluhan umum · Tanggapan disahkan Guru"
          actionLabel="Baca & Tanggapi"
          icon={Megaphone}
          gradient="from-voice-blue to-[#1d4ed8]"
          onClick={() => setActiveTab('keluh-kesan')}
        />

        <StatsCard
          index={2}
          title="Laporan Konten Siswa"
          value={`${openReports.length} Terbuka`}
          change={
            reports.length
              ? Math.round(
                  ((reports.length - openReports.length) / reports.length) * 100
                )
              : 100
          }
          changeLabel="Ditindaklanjuti"
          subtitle="Aduan pelanggaran tata tertib atau komentar"
          actionLabel="Tindak Lanjuti"
          icon={Flag}
          gradient="from-primary to-primary-container"
          onClick={() => setActiveTab('laporan')}
          className="col-span-2 md:col-span-1"
        />
      </section>

      {/* 3. Navigation Filter Tabs & Search */}
      <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('karya')}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold relative flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'karya'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-secondary hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span>Kurasi Karya</span>
            <span className="px-1.5 py-0.5 rounded-md bg-primary-fixed text-on-primary-fixed text-xs tabular-nums">
              {pendingArtworks.length}
            </span>
            {activeTab === 'karya' && <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-container" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('keluh-kesan')}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold relative flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'keluh-kesan'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-secondary hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span>Keluh Kesan Siswa</span>
            <span className="px-1.5 py-0.5 rounded-md bg-secondary-fixed text-on-secondary-fixed text-xs tabular-nums">
              {pendingAspirations.length}
            </span>
            {activeTab === 'keluh-kesan' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-container" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('laporan')}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold relative flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'laporan'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-secondary hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span>Laporan Pelanggaran</span>
            <span className="px-1.5 py-0.5 rounded-md bg-error-container text-on-error-container text-xs tabular-nums">
              {openReports.length}
            </span>
            {activeTab === 'laporan' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-container" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('riwayat')}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold relative whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
              activeTab === 'riwayat'
                ? 'bg-surface-container-lowest text-primary shadow-xs'
                : 'text-secondary hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            Riwayat Kurasi ({curatedArtworks.length})
            {activeTab === 'riwayat' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-container" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, nama, atau kelas..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-bold shadow-xs focus:outline-none cursor-pointer"
          >
            {uniqueClasses.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 4. Moderation Content Queue */}
      {activeTab === 'karya' && (
        <section className="flex flex-col gap-5">
          {pendingArtworks.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center border border-[#e6e2da]">
              <CheckCircle2 className="w-10 h-10 text-leaf-green mx-auto mb-2" />
              <h3 className="font-display text-lg font-bold text-on-surface">
                Semua Karya Lolos Guru Telah Dikurasi OSIS
              </h3>
              <p className="text-sm text-secondary mt-1">
                {waitingGuruCount > 0
                  ? `Masih ada ${waitingGuruCount} karya baru menunggu persetujuan awal dari Guru Pembina sebelum masuk antrean OSIS.`
                  : 'Tidak ada karya yang sedang menunggu kurasi OSIS saat ini.'}
              </p>
            </div>
          ) : (
            pendingArtworks.map((art) => {
              const isRejectOpen = openRejectId === art.id;
              return (
                <article
                  key={art.id}
                  className="p-6 rounded-[20px] bg-surface-container-lowest shadow-sm border border-[#e6e2da] flex flex-col gap-4 relative overflow-hidden"
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                      art.filterWarning ? 'bg-error' : 'bg-[#2f6bff]'
                    }`}
                  />

                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Thumbnail or Poem Box */}
                    {art.imageUrl ? (
                      <div className="w-full lg:w-72 shrink-0 aspect-[4/3] rounded-xl overflow-hidden bg-surface-container relative group">
                        <ArtworkImage
                          src={art.imageUrl}
                          alt={art.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-surface-container-lowest/90 backdrop-blur-xs text-xs font-bold text-on-surface shadow-xs">
                          {art.category}
                        </div>
                      </div>
                    ) : (
                      <div className="w-full lg:w-48 shrink-0 aspect-[4/3] lg:aspect-auto rounded-xl bg-surface-container flex flex-col items-center justify-center p-4 text-center">
                        <BookOpen className="w-10 h-10 text-secondary" />
                        <span className="text-xs font-bold text-secondary mt-2">{art.category}</span>
                        <span className="text-[11px] text-secondary mt-0.5">{art.resolution}</span>
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-[#986d00] bg-[#fff7e6]">
                            {art.category}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-leaf-green bg-[#e7f6ec]">
                            <BadgeCheck className="w-3.5 h-3.5" /> Disetujui Awal Guru ({art.guruInitialApprovedAt || 'Terverifikasi'})
                          </span>
                          {art.filterWarning && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold text-error bg-error-container">
                              <AlertTriangle className="w-3.5 h-3.5" /> Perhatian: Kata Perlu Verifikasi
                            </span>
                          )}
                          <span className="text-secondary text-xs ml-auto">{art.dateLabel}</span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-on-surface">{art.title}</h3>
                        <div className="flex items-center gap-2 text-xs text-secondary">
                          <User className="w-4 h-4" />
                          <strong className="text-on-surface">{art.authorName}</strong> · Kelas {art.authorClass}
                          {art.authorNis ? ` · NIS ${art.authorNis}` : ''}
                        </div>

                        {art.poemExcerpt ? (
                          <blockquote className="p-3 rounded-lg bg-surface-container-low text-sm text-on-surface italic">
                            “{art.poemExcerpt}”
                          </blockquote>
                        ) : (
                          <p className="text-sm sm:text-base text-on-surface-variant line-clamp-2">{art.description}</p>
                        )}

                        {art.filterWarning && (
                          <div className="p-3 rounded-lg bg-error-container/30 text-on-surface text-xs flex items-start gap-2">
                            <Info className="w-4 h-4 text-error shrink-0 mt-0.5" />
                            <span>
                              <strong>Catatan Algoritma Filter:</strong> {art.filterWarning}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 mt-4 border-t border-surface-container-high flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-secondary tabular-nums">
                          <span>
                            Resolusi: <strong>{art.resolution || '2400 x 1800 px'}</strong>
                          </span>
                          <span>·</span>
                          <span>
                            Ukuran: <strong>{art.fileSize || '2.0 MB'}</strong>
                          </span>
                          <span>·</span>
                          <span>
                            Format: <strong>{art.fileFormat || 'PNG'}</strong>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDetailModal(art.id)}
                            className="px-3.5 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" /> Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenReject(art.id)}
                            className="px-3.5 py-2 rounded-lg hover:bg-error-container/40 text-error text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" /> Tolak / Revisi
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateArtwork(art.id, 'tayang')}
                            className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-white text-xs font-bold shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {hasPembinaAccess
                                ? 'Sahkan & Tayangkan'
                                : 'Setujui & Ajukan Pengesahan Guru'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Rejection / Revision Note Form */}
                  {isRejectOpen && (
                    <div className="mt-1 p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-on-surface">
                        <span>Kirim Catatan / Alasan Penolakan kepada Siswa:</span>
                        <span className="text-secondary font-medium">Siswa akan menerima notifikasi revisi</span>
                      </div>
                      <textarea
                        rows={2}
                        value={rejectDrafts[art.id] || ''}
                        onChange={(e) =>
                          setRejectDrafts((prev) => ({
                            ...prev,
                            [art.id]: e.target.value,
                          }))
                        }
                        placeholder="Tuliskan alasan penolakan secara santun dan konstruktif..."
                        className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenRejectId(null)}
                          className="px-3.5 py-1.5 rounded-lg text-secondary text-xs font-bold hover:text-on-surface cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            moderateArtwork(art.id, 'ditolak', rejectDrafts[art.id]);
                            setOpenRejectId(null);
                          }}
                          className="px-4 py-1.5 rounded-lg bg-error text-white text-xs font-bold hover:bg-error/90 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" /> Kirim Catatan &amp; Tolak
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      {activeTab === 'keluh-kesan' && (
        <section className="flex flex-col gap-5">
          <div className="p-4 rounded-xl bg-[#ebf1ff]/60 border border-[#dce6ff] text-xs text-secondary flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-voice-blue shrink-0" />
            <span>
              <strong className="text-on-surface">Akses Khusus OSIS &amp; Guru:</strong> Keluh kesah umum siswa
              ditinjau di sini dan di Panel Pembina (keluhan sensitif dialihkan khusus ke Guru BK). Tanggapan OSIS tampil publik setelah{' '}
              <strong>disahkan Guru Pembina</strong>.
            </span>
          </div>

          {osisAspirations.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center border border-[#e6e2da]">
              <CheckCircle2 className="w-10 h-10 text-leaf-green mx-auto mb-2" />
              <h3 className="font-display text-lg font-bold text-on-surface">
                Belum Ada Keluh Kesah Umum
              </h3>
              <p className="text-sm text-secondary mt-1">
                Semua keluhan umum yang masuk akan tampil di sini untuk ditanggapi tim OSIS.
              </p>
            </div>
          ) : (
            osisAspirations.map((asp) => {
            const draftStatus =
              aspStatusDrafts[asp.id] ||
              asp.officialResponse?.targetStatus ||
              (asp.status === 'menunggu' || asp.status === 'menunggu_pengesahan_guru'
                ? 'diproses'
                : asp.status);
            const draftReply =
              aspResponseDrafts[asp.id] ??
              (asp.officialResponse?.message ||
                'Terima kasih atas masukannya. Tim Advokasi OSIS sedang menindaklanjuti hal ini bersama pihak terkait.');

            const isApproved = asp.officialResponse?.approvedByGuru === true;
            const isPendingGuru = Boolean(asp.officialResponse) && !isApproved;

            return (
              <article
                key={asp.id}
                className="p-6 rounded-[20px] bg-surface-container-lowest shadow-sm border border-[#e6e2da] flex flex-col gap-4 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-voice-blue" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-voice-blue bg-[#ebf1ff]">
                      Aspirasi: {asp.topic}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-secondary bg-surface-container-high">
                      Pengirim: {asp.authorLabel}
                    </span>
                    {isApproved ? (
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-leaf-green bg-[#e7f6ec]">
                        Disahkan Guru · Tanggapan Tayang
                      </span>
                    ) : isPendingGuru ? (
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-[#986d00] bg-[#fff7e6]">
                        Menunggu Pengesahan Guru Pembina
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold text-error bg-error-container">
                        Belum Ditanggapi
                      </span>
                    )}
                  </div>
                  <span className="text-secondary text-xs">{asp.timestampLabel}</span>
                </div>

                <div className="p-4 rounded-xl bg-[#ebf1ff]/45">
                  <p className="text-base text-on-surface leading-relaxed">“{asp.message}”</p>
                </div>

                {asp.officialResponse?.guruNote && (
                  <div className="p-3 rounded-lg bg-error-container/30 text-xs text-error font-medium">
                    <strong>Catatan Guru Pembina:</strong> {asp.officialResponse.guruNote}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Reply className="w-4 h-4 text-primary" />
                      <span className="font-display text-base font-bold text-on-surface">
                        Tulis Tanggapan Resmi Redaksi OSIS
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-secondary">Status Respons:</span>
                      <select
                        value={draftStatus}
                        onChange={(e) =>
                          setAspStatusDrafts((prev) => ({
                            ...prev,
                            [asp.id]: e.target.value as AspirationStatus,
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-bold shadow-xs focus:outline-none cursor-pointer"
                      >
                        <option value="diproses">Sedang Diproses</option>
                        <option value="diterima">Diteruskan ke Sekolah</option>
                        <option value="selesai">Selesai Ditangani</option>
                      </select>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={draftReply}
                    onChange={(e) =>
                      setAspResponseDrafts((prev) => ({
                        ...prev,
                        [asp.id]: e.target.value,
                      }))
                    }
                    className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-voice-blue/30"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-secondary">
                      Penanggap: <strong className="text-on-surface">Divisi Advokasi &amp; Sarpras OSIS</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => respondAspiration(asp.id, draftStatus, draftReply)}
                      className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-bold shadow-xs hover:bg-primary transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {hasPembinaAccess
                          ? 'Sahkan & Terbitkan ke Siswa'
                          : asp.officialResponse
                          ? 'Perbarui & Ajukan ke Guru'
                          : 'Kirim Tanggapan ke Guru Pembina'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
          )}
        </section>
      )}

      {activeTab === 'laporan' && (
        <section className="flex flex-col gap-4">
          {reports.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center border border-[#e6e2da]">
              <p className="font-display text-lg font-bold text-on-surface">Tidak ada laporan pelanggaran</p>
            </div>
          ) : (
            reports.map((rep) => (
              <article
                key={rep.id}
                className="p-5 rounded-2xl bg-error-container/20 shadow-xs border border-[#ffdad6] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0 mt-0.5">
                    <Flag className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-on-surface">
                        Laporan Pelanggaran {rep.code} · {rep.targetTitle}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          rep.status !== 'terbuka'
                            ? 'bg-surface-container-high text-secondary'
                            : rep.proposedAction
                            ? 'bg-[#fff7e6] text-[#986d00]'
                            : 'bg-error text-white'
                        }`}
                      >
                        {rep.status !== 'terbuka'
                          ? `Disahkan (${rep.status})`
                          : rep.proposedAction
                          ? `Usulan OSIS: ${rep.proposedAction} (Menunggu Guru)`
                          : 'Butuh Tindakan'}
                      </span>
                    </div>
                    <p className="text-sm text-on-surface-variant mt-1">{rep.reason}</p>
                    <p className="text-xs text-secondary mt-1">
                      Dilaporkan oleh {rep.reporterCount} siswa · {rep.createdAt}
                    </p>
                  </div>
                </div>

                {rep.status === 'terbuka' && !rep.proposedAction && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-auto">
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'diabaikan')}
                      className="px-3.5 py-2 rounded-lg bg-surface-container-lowest text-secondary hover:text-on-surface text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Usul Abaikan
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'dihapus')}
                      className="px-3.5 py-2 rounded-lg bg-error text-white text-xs font-bold hover:bg-error/90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Usul Hapus &amp; Tegur
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'eskalasi')}
                      className="px-3.5 py-2 rounded-lg bg-surface-container-highest text-on-surface text-xs font-bold hover:bg-surface-container-high inline-flex items-center gap-1 cursor-pointer"
                    >
                      <School className="w-3.5 h-3.5" /> Eskalasi Pembina
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}

      {activeTab === 'riwayat' && (
        <section className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {curatedArtworks.map((art) => (
            <div
              key={art.id}
              onClick={() => openDetailModal(art.id)}
              className="p-2.5 sm:p-4 rounded-xl bg-surface-container-lowest border border-[#e6e2da] flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-3 cursor-pointer hover:shadow-sm transition-shadow"
            >
              <div className="w-full h-24 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-surface-container shrink-0 flex items-center justify-center">
                {art.imageUrl ? (
                  <ArtworkImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="w-6 h-6 text-secondary" />
                )}
              </div>
              <div className="min-w-0 w-full flex-1">
                <span
                  className={`block truncate text-[10px] sm:text-[11px] font-bold ${
                    art.status === 'tayang' ? 'text-leaf-green' : 'text-[#986d00]'
                  }`}
                >
                  {art.status === 'tayang' ? 'Tayang' : 'Menunggu Guru'} · {art.category}
                </span>
                <h4 className="font-display text-xs sm:text-sm font-bold text-on-surface truncate mt-0.5">
                  {art.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-secondary truncate">
                  {art.authorName} · {art.authorClass}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 5. Seksi Pengelolaan Kalender Momen Sekolah (Januari - Desember 2026) */}
      <section className="mt-2 p-4 sm:p-6 rounded-[20px] bg-surface-container-lowest shadow-sm border border-[#e6e2da] flex flex-col gap-4 sm:gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarPlus className="w-5 h-5 text-primary shrink-0" />
              <ScrollWordTitle
                as="h2"
                text="Kelola Acara Kalender Nasional & Islam (Jan–Des 2026)"
                className="font-display text-lg sm:text-2xl font-bold text-on-surface"
              />
            </div>
            <p className="text-xs sm:text-sm text-secondary mt-1">
              Tambah, edit, dan kelola acara nasional, hari besar Islam, serta agenda sekolah sepanjang tahun (disahkan Guru Pembina sebelum tayang ke siswa).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingMoment(null);
                setMomentModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Acara Kalender
            </button>
            <button
              type="button"
              onClick={() => navigate('kalender')}
              className="px-3.5 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Buka Kalender Penuh
            </button>
          </div>
        </div>

        {/* Filter Month & Type */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { key: 'all' as const, label: 'Semua Acara' },
              { key: 'nasional' as const, label: 'Hari Nasional' },
              { key: 'islam' as const, label: 'Acara Islam' },
              { key: 'festival' as const, label: 'Agenda Sekolah' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setMomentTypeFilter(t.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  momentTypeFilter === t.key
                    ? 'bg-on-surface text-surface-container-lowest'
                    : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-secondary">Bulan:</span>
            <select
              value={momentMonthFilter}
              onChange={(e) =>
                setMomentMonthFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="h-9 px-3 rounded-lg bg-surface-container-lowest text-xs font-bold text-on-surface shadow-xs focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Bulan (Jan–Des)</option>
              {MONTHS_2026.map((m) => (
                <option key={m.monthIndex} value={m.monthIndex}>
                  {m.name} 2026
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {schoolMoments.map((mom) => (
            <motion.div
              key={mom.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="p-3 sm:p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-2.5 sm:gap-3 hover:bg-surface-container transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span
                  className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 ${
                    mom.type === 'islam'
                      ? 'text-[#0f766e] bg-[#ccfbf1]'
                      : mom.type === 'nasional'
                      ? 'text-leaf-green bg-[#e7f6ec]'
                      : 'text-[#986d00] bg-[#fff7e6]'
                  }`}
                >
                  {mom.type === 'islam' && <MoonStar className="w-3 h-3" />}
                  {mom.type === 'islam'
                    ? 'Acara Islam'
                    : mom.type === 'nasional'
                    ? 'Hari Nasional'
                    : 'Sekolah'}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] font-bold ${
                    mom.approvedByGuru === false ? 'text-[#986d00]' : 'text-primary'
                  }`}
                >
                  {mom.approvedByGuru === false ? 'Menunggu Guru' : mom.statusLabel || 'Terjadwal'}
                </span>
              </div>

              <div className="min-w-0">
                <h4 className="font-display text-xs sm:text-base font-bold text-on-surface line-clamp-2 leading-snug">
                  {mom.title}
                </h4>
                <p className="text-[11px] sm:text-xs font-semibold text-primary mt-0.5 tabular-nums">
                  {mom.day} {mom.monthName} {mom.year}
                </p>
                <p className="text-[11px] sm:text-xs text-secondary mt-1 line-clamp-2">{mom.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-surface-container-high text-[11px] sm:text-xs font-bold">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMoment(mom);
                      setMomentModalOpen(true);
                    }}
                    className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-primary-fixed transition-colors inline-flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCalendarMoment(mom.id)}
                    className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-surface-container-lowest text-error hover:bg-error-container/40 transition-colors inline-flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="hidden sm:inline">Hapus</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('kalender', { momentId: mom.id })}
                  className="text-secondary hover:text-primary inline-flex items-center gap-0.5 sm:gap-1 cursor-pointer"
                >
                  <span>Lihat</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modal Tambah / Edit Acara Kalender (Januari - Desember 2026) */}
      <CalendarEventModal
        open={momentModalOpen}
        editingMoment={editingMoment}
        defaultMonthIndex={momentMonthFilter === 'all' ? 10 : momentMonthFilter}
        isPembina={hasPembinaAccess}
        onClose={() => {
          setMomentModalOpen(false);
          setEditingMoment(null);
        }}
        onSave={handleSaveMomentModal}
      />
    </div>
  );
}
