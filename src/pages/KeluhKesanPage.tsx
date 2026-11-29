import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  EyeOff,
  Flag,
  HeartHandshake,
  Info,
  Lock,
  Megaphone,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { AspirationCategory } from '../types/mading';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const SENSITIVE_KEYWORDS = [
  'bully',
  'perundung',
  'pelecehan',
  'kekerasan',
  'depresi',
  'ancaman',
  'intimidasi',
  'trauma',
  'konseling',
  'guru bk',
  'masalah keluarga',
  'tertekan',
  'stres berat',
  'bunuh diri',
  'menyakiti diri',
  'cemooh',
];

function containsSensitiveKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  return SENSITIVE_KEYWORDS.some((kw) => lower.includes(kw));
}

export function KeluhKesanPage() {
  const {
    aspirations,
    currentUser,
    hasOsisAccess,
    hasPembinaAccess,
    hasBkAccess,
    navigate,
    addAspiration,
    deleteAspiration,
    toggleSupportAspiration,
    openReportModal,
    showToast,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const canViewRawComplaints = hasOsisAccess || hasPembinaAccess || hasBkAccess;

  const [category, setCategory] = useState<AspirationCategory>('pembelajaran');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSensitive, setIsSensitive] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [feedFilter, setFeedFilter] = useState<'all' | 'pembelajaran' | 'osis' | 'mine'>('all');
  const [sortBy, setSortBy] = useState<'terbaru' | 'dukungan'>('terbaru');

  useGsapScrollContainers(pageRef, [feedFilter, sortBy]);

  const [confirmDeleteAspId, setConfirmDeleteAspId] = useState<string | null>(null);
  const [bkModalOpen, setBkModalOpen] = useState(false);
  const [bkTopic, setBkTopic] = useState('Konsultasi Pribadi & Belajar');
  const [bkMessage, setBkMessage] = useState('');
  const [bkAnonymous, setBkAnonymous] = useState(false);
  const [bkSubmitting, setBkSubmitting] = useState(false);

  const autoSensitiveMatch = useMemo(
    () => containsSensitiveKeywords(`${topic} ${message}`),
    [topic, message]
  );
  const effectiveSensitive = isSensitive || category === 'bk' || autoSensitiveMatch;

  // Public pool NEVER exposes sensitive/BK entries unless user is Guru BK (or owner in "mine" tab)
  const visiblePool = useMemo(() => {
    const nonSensitive = aspirations.filter((a) => !a.isSensitive && a.category !== 'bk');
    if (canViewRawComplaints) {
      return hasBkAccess ? aspirations : nonSensitive;
    }
    return nonSensitive.filter((a) => a.officialResponse?.approvedByGuru === true);
  }, [aspirations, canViewRawComplaints, hasBkAccess]);

  const counts = useMemo(() => {
    const uid = currentUser?.id;
    return {
      all: visiblePool.length,
      pembelajaran: visiblePool.filter((a) => a.category === 'pembelajaran').length,
      osis: visiblePool.filter((a) => a.category === 'osis').length,
      mine: uid ? aspirations.filter((a) => a.authorId === uid).length : 0,
    };
  }, [visiblePool, aspirations, currentUser?.id]);

  const filteredAspirations = useMemo(() => {
    const uid = currentUser?.id;
    const base =
      feedFilter === 'mine'
        ? uid
          ? aspirations.filter((a) => a.authorId === uid)
          : []
        : visiblePool.filter((item) => {
            if (feedFilter === 'all') return true;
            return item.category === feedFilter;
          });

    if (sortBy === 'dukungan') {
      return [...base].sort((a, b) => b.supportsCount - a.supportsCount);
    }
    return base;
  }, [aspirations, visiblePool, feedFilter, sortBy, currentUser?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Masuk akun terlebih dahulu untuk mengirim keluh kesah.', 'info');
      navigate('masuk');
      return;
    }
    if (!message.trim()) {
      showToast('Mohon isi pesan keluh kesan terlebih dahulu.', 'error');
      return;
    }
    setSubmitting(true);
    const res = await addAspiration({
      category: effectiveSensitive ? 'bk' : category,
      topic: topic.trim() || (effectiveSensitive ? 'Konseling Pribadi' : 'Umum'),
      message: message.trim(),
      isAnonymous,
      isSensitive: effectiveSensitive,
    });
    setSubmitting(false);
    if (res.ok) {
      setTopic('');
      setMessage('');
      setIsSensitive(false);
      if (effectiveSensitive) {
        setFeedFilter('mine');
      }
    }
  };

  const handleSendBk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Masuk akun terlebih dahulu untuk menghubungi Guru BK.', 'info');
      navigate('masuk');
      return;
    }
    if (!bkMessage.trim()) return;
    setBkSubmitting(true);
    const res = await addAspiration({
      category: 'bk',
      topic: bkTopic,
      message: bkMessage.trim(),
      isAnonymous: bkAnonymous,
      isSensitive: true,
    });
    setBkSubmitting(false);
    if (res.ok) {
      setBkModalOpen(false);
      setBkMessage('');
      setFeedFilter('mine');
    }
  };

  const statusBadge = (status: string, isBk?: boolean, bkStatus?: string) => {
    if (isBk) {
      switch (bkStatus) {
        case 'selesai':
          return { label: 'BK: Selesai', cls: 'bg-[#e7f6ec] text-[#0e8a43]' };
        case 'konseling':
          return { label: 'BK: Dalam Konseling', cls: 'bg-[#ebf1ff] text-[#2f6bff]' };
        case 'dijadwalkan':
          return { label: 'BK: Dijadwalkan', cls: 'bg-[#fff7e6] text-[#986d00]' };
        default:
          return { label: 'Terkirim Privat ke Guru BK', cls: 'bg-emerald-50 text-leaf-green' };
      }
    }
    switch (status) {
      case 'selesai':
        return { label: 'Selesai', cls: 'bg-[#e7f6ec] text-[#0e8a43]' };
      case 'diterima':
        return { label: 'Diterima', cls: 'bg-[#fff7e6] text-[#986d00]' };
      case 'diproses':
        return { label: 'Diproses', cls: 'bg-[#ebf1ff] text-[#2f6bff]' };
      case 'menunggu_pengesahan_guru':
        return {
          label: 'Menunggu Pengesahan Guru',
          cls: 'bg-primary-fixed text-on-primary-fixed',
        };
      default:
        return { label: 'Menunggu Persetujuan', cls: 'bg-surface-container text-secondary' };
    }
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Header & Breadcrumb */}
      <MotionCover delay={0.04}>
        <header className="flex flex-col gap-2 pt-1">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-bold text-secondary">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="hover:text-primary-container transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-on-surface">Keluh Kesan</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mt-1">
            <div className="flex flex-col gap-1 max-w-2xl">
              <ScrollWordTitle
                as="h1"
                immediate
                stagger={0.06}
                className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-tight"
                segments={[
                  { text: 'Suara' },
                  { text: '&' },
                  { text: 'Keluh' },
                  { text: 'Kesan', className: 'text-primary-container' },
                ]}
              />
              <p className="text-sm sm:text-lg text-secondary leading-relaxed">
                Keluh kesah umum otomatis tampil ke publik setelah disetujui. Keluhan sensitif atau pribadi otomatis dialihkan rahasia khusus ke <strong className="text-on-surface">Guru BK</strong>.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start lg:self-auto bg-surface-container-low px-4 py-2.5 rounded-xl shadow-xs text-secondary text-xs">
              <Lock className="w-4 h-4 text-primary-container shrink-0" />
              <span>
                <strong className="text-on-surface">
                  {hasBkAccess
                    ? 'Akses Guru BK Aktif'
                    : canViewRawComplaints
                    ? 'Akses Guru / OSIS Aktif'
                    : 'Privasi Terlindungi'}
                </strong>{' '}
                · {hasBkAccess ? 'Kotak masuk konseling aktif' : 'Keluhan sensitif tidak pernah tampil publik'}
              </span>
            </div>
          </div>
        </header>
      </MotionCover>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Form (5 cols) */}
        <aside className="lg:col-span-5 w-full lg:sticky lg:top-20">
          <div className="bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] p-5 sm:p-6 shadow-sm flex flex-col gap-4 relative overflow-hidden border border-surface-container">
            <div
              className={`absolute top-0 left-0 right-0 h-1.5 ${
                effectiveSensitive ? 'bg-leaf-green' : 'bg-primary-container'
              }`}
            />
            <div>
              <div className="flex items-center gap-2">
                {effectiveSensitive ? (
                  <HeartHandshake className="w-5 h-5 text-leaf-green" />
                ) : (
                  <Megaphone className="w-5 h-5 text-primary-container" />
                )}
                <h2 className="font-display text-xl sm:text-2xl font-bold text-on-surface tracking-tight">
                  {effectiveSensitive ? 'Kirim Privat ke Guru BK' : 'Kirimkan Suaramu'}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-secondary mt-1">
                {effectiveSensitive
                  ? 'Mode Sensitif aktif: pesan tidak akan tampil ke publik maupun OSIS, dan langsung diteruskan ke Dashboard Guru BK.'
                  : 'Keluhan umum ditinjau Guru & OSIS dan otomatis terbit ke semua orang setelah disetujui.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Category Segmented Buttons */}
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-on-surface">
                  Pilih Kategori <span className="text-primary-container">*</span>
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-surface-container-low rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('pembelajaran');
                      setIsSensitive(false);
                    }}
                    className={`min-h-[42px] flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      category === 'pembelajaran' && !isSensitive
                        ? 'bg-surface-container-lowest text-on-primary-container shadow-sm'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Belajar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('osis');
                      setIsSensitive(false);
                    }}
                    className={`min-h-[42px] flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      category === 'osis' && !isSensitive
                        ? 'bg-surface-container-lowest text-on-primary-container shadow-sm'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">OSIS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('bk');
                      setIsSensitive(true);
                    }}
                    className={`min-h-[42px] flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      category === 'bk' || isSensitive
                        ? 'bg-leaf-green text-white shadow-sm'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Guru BK</span>
                  </button>
                </div>
              </div>

              {/* Optional Topic */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-on-surface" htmlFor="topic-input">
                  Topik atau Mata Pelajaran{' '}
                  <span className="font-normal text-secondary text-xs">(Opsional)</span>
                </label>
                <input
                  id="topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Sarpras Kelas, Program OSIS, atau Konseling..."
                  className="w-full h-11 px-3.5 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg text-sm text-on-surface placeholder:text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                />
              </div>

              {/* Main Textarea */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-on-surface" htmlFor="message-input">
                    Isi Keluh Kesan <span className="text-primary-container">*</span>
                  </label>
                  <span className="text-xs font-bold text-secondary tabular-nums">{message.length}/500</span>
                </div>
                <textarea
                  id="message-input"
                  rows={5}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan aspirasi atau ceritakan hal yang ingin disampaikan..."
                  className="w-full p-3.5 bg-surface-container-low focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface placeholder:text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary-container transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Automatic sensitive keyword detection alert */}
              {autoSensitiveMatch && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-leaf-green shrink-0 mt-0.5" />
                  <span>
                    <strong>Deteksi Privasi Otomatis:</strong> Sistem mendeteksi topik sensitif/pribadi. Laporan ini otomatis dikunci khusus untuk <strong>Guru BK</strong> dan tidak akan tampil ke publik.
                  </span>
                </div>
              )}

              {/* Sensitive Mode Toggle */}
              <div className="p-3.5 bg-emerald-50/70 rounded-xl flex flex-col gap-2 border border-emerald-100">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-leaf-green shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-on-surface">
                      Keluhan Sensitif / Pribadi (Khusus Guru BK)
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={effectiveSensitive}
                      onChange={(e) => {
                        setIsSensitive(e.target.checked);
                        if (e.target.checked) setCategory('bk');
                        else if (category === 'bk') setCategory('pembelajaran');
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-leaf-green" />
                  </label>
                </div>
                <p className="text-[11px] sm:text-xs text-secondary leading-snug">
                  Aktifkan bila menyangkut masalah pribadi, perundungan, atau konseling. Tidak tampil publik &amp; tidak dapat dilihat OSIS.
                </p>
              </div>

              {/* Anonymous Toggle */}
              <div className="p-3.5 bg-surface-container-low rounded-xl flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-secondary shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-on-surface">
                      Sembunyikan Nama (Anonim)
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-container" />
                  </label>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                className={`w-full min-h-[48px] rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60 ${
                  effectiveSensitive
                    ? 'bg-leaf-green hover:opacity-95'
                    : 'bg-primary-container hover:bg-primary'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Mengirim...'
                    : effectiveSensitive
                    ? 'Kirim Rahasia ke Guru BK'
                    : 'Kirim ke Antrean Moderasi'}
                </span>
              </motion.button>

              <div className="flex items-start gap-2 pt-1">
                <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <p className="text-xs text-secondary leading-tight">
                  Kamu akan menerima notifikasi di aplikasi &amp; luar aplikasi saat keluhanmu disetujui publik atau dibalas Guru BK.
                </p>
              </div>
            </form>
          </div>
        </aside>

        {/* RIGHT COLUMN: Feed (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4 w-full">
          {/* Privacy Notice Banner */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary-container shrink-0 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-xs text-secondary leading-relaxed">
              {hasBkAccess ? (
                <span>
                  <strong className="text-on-surface">Mode Guru BK Aktif:</strong> Keluhan sensitif dapat ditindaklanjuti lebih lengkap dengan catatan konselor di{' '}
                  <button
                    type="button"
                    onClick={() => navigate('bk')}
                    className="text-leaf-green font-bold hover:underline cursor-pointer"
                  >
                    Dashboard Guru BK
                  </button>
                  .
                </span>
              ) : canViewRawComplaints ? (
                <span>
                  <strong className="text-on-surface">Mode Pembina / OSIS Aktif:</strong> Anda melihat antrean keluh kesah umum (laporan sensitif BK tetap terisolasi hanya untuk Guru BK).
                </span>
              ) : (
                <span>
                  <strong className="text-on-surface">Papan Keluh Kesah Umum Terkurasi:</strong> Kiriman umum yang telah disetujui otomatis tampil publik untuk semua orang di bawah ini. Pantau juga kiriman privat &amp; balasan BK di tab <strong>Keluh Kesan Saya</strong>.
                </span>
              )}
            </div>
          </div>

          {/* Feed Control Bar */}
          <div className="bg-surface-container-lowest p-2 rounded-xl shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border border-surface-container">
            <div className="flex items-center gap-1 overflow-x-auto p-1 no-scrollbar">
              {[
                {
                  key: 'all' as const,
                  label: canViewRawComplaints
                    ? `Semua (${counts.all})`
                    : `Terbit Publik (${counts.all})`,
                },
                { key: 'pembelajaran' as const, label: `Pembelajaran (${counts.pembelajaran})` },
                { key: 'osis' as const, label: `OSIS (${counts.osis})` },
                { key: 'mine' as const, label: `Keluh Kesan Saya (${counts.mine})` },
              ].map((tab) => {
                const active = feedFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFeedFilter(tab.key)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer tabular-nums ${
                      active
                        ? tab.key === 'mine'
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface-container-high text-on-surface'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 px-2 self-end sm:self-auto shrink-0">
              <span className="text-xs font-bold text-secondary">Urut:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'terbaru' | 'dukungan')}
                className="bg-transparent text-xs font-bold text-on-surface focus:outline-none cursor-pointer pr-1 min-h-[36px]"
              >
                <option value="terbaru">Terbaru</option>
                <option value="dukungan">Paling Banyak Didukung</option>
              </select>
            </div>
          </div>

          {/* Feed Cards */}
          <div className="flex flex-col gap-4">
            {filteredAspirations.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-8 sm:p-10 text-center border border-surface-container">
                <p className="font-display text-lg font-bold text-on-surface">
                  {feedFilter === 'mine'
                    ? 'Kamu belum mengirim keluh kesah'
                    : 'Belum ada keluh kesah terbit pada kategori ini'}
                </p>
                <p className="text-sm text-secondary mt-1">
                  Tulis aspirasimu di formulir. Keluhan umum akan tayang setelah disetujui, sedangkan keluhan sensitif langsung masuk privat ke Guru BK.
                </p>
              </div>
            ) : (
              filteredAspirations.map((item) => {
                const isMine = Boolean(currentUser && item.authorId === currentUser.id);
                const isBkItem = Boolean(item.isSensitive || item.category === 'bk');
                const hasApprovedResponse = item.officialResponse?.approvedByGuru === true;
                const canReadRawItem =
                  isMine ||
                  (isBkItem ? hasBkAccess : canViewRawComplaints || hasApprovedResponse);
                const badge = statusBadge(item.status, isBkItem, item.bkStatus);

                return (
                  <article
                    key={item.id}
                    className={`rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col gap-3.5 transition-all hover:shadow-md ${
                      isBkItem ? 'bg-emerald-50/70 border border-emerald-200' : 'bg-[#f0f4ff]'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {isMine && (
                          <span className="bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            Kiriman Saya
                          </span>
                        )}
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide ${
                            isBkItem
                              ? 'bg-leaf-green text-white'
                              : 'bg-[#ebf1ff] text-[#2f6bff]'
                          }`}
                        >
                          {isBkItem
                            ? 'Privat Guru BK'
                            : item.category === 'pembelajaran'
                            ? 'Pembelajaran'
                            : 'OSIS'}
                        </span>
                        <span className="bg-surface-container-lowest text-secondary text-xs font-semibold px-2.5 py-0.5 rounded-md">
                          Topik: {item.topic}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isMine && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAspId(item.id)}
                            className="bg-surface-container-lowest text-error hover:bg-error-container hover:text-on-error-container text-xs font-bold px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                        {!isBkItem && (
                          <button
                            type="button"
                            aria-label="Laporkan tanggapan"
                            onClick={() =>
                              openReportModal('keluh-kesan', item.id, `Aspirasi: ${item.topic}`)
                            }
                            className="text-secondary hover:text-primary-container transition-colors p-1.5 rounded-lg hover:bg-white/70 cursor-pointer"
                            title="Laporkan konten"
                          >
                            <Flag className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Message Content */}
                    {canReadRawItem ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2 text-secondary text-xs">
                          {item.isAnonymous ? (
                            <EyeOff className="w-4 h-4 text-secondary shrink-0" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-primary-container shrink-0" />
                          )}
                          <span className="font-semibold text-on-surface">{item.authorLabel}</span>
                          <span>·</span>
                          <time>{item.timestampLabel}</time>
                          {isBkItem && (
                            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-leaf-green">
                              <Lock className="w-3 h-3" /> Terisolasi · Hanya Kamu &amp; Guru BK
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base text-on-surface leading-relaxed">
                          “{item.message}”
                        </p>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-secondary bg-white/70 px-3 py-2 rounded-lg">
                        <Lock className="w-3.5 h-3.5 text-primary-container shrink-0" />
                        <span>Isi keluh kesah siswa dirahasiakan oleh sekolah.</span>
                      </div>
                    )}

                    {/* Footer Action Row */}
                    <div className="flex items-center justify-between pt-1">
                      {!isBkItem ? (
                        <button
                          type="button"
                          onClick={() => {
                            void toggleSupportAspiration(item.id);
                          }}
                          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                            item.supportedByMe
                              ? 'bg-[#2f6bff] text-white'
                              : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Dukung ({item.supportsCount})</span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-leaf-green flex items-center gap-1">
                          <HeartHandshake className="w-4 h-4" />
                          Konseling Rahasia
                        </span>
                      )}
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    {/* Private Guru BK Response (visible to owner and Guru BK) */}
                    {isBkItem && item.bkResponse && (isMine || hasBkAccess) && (
                      <div className="bg-surface-container-lowest rounded-xl p-4 mt-1 shadow-xs flex flex-col gap-1.5 border border-emerald-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-leaf-green flex items-center gap-1.5">
                            <HeartHandshake className="w-4 h-4" />
                            Balasan Privat {item.bkResponse.counselorName}
                          </span>
                          <span className="text-xs text-secondary">{item.bkResponse.respondedAt}</span>
                        </div>
                        <p className="text-sm text-on-surface leading-normal">
                          {item.bkResponse.message}
                        </p>
                      </div>
                    )}

                    {/* Public Official Response Box */}
                    {!isBkItem &&
                      item.officialResponse &&
                      (hasApprovedResponse || canViewRawComplaints) && (
                        <div className="bg-surface-container-lowest rounded-xl p-4 mt-1 shadow-xs flex flex-col gap-2 border border-[#dce6ff]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-on-surface">
                                {item.officialResponse.responderRole} (
                                {item.officialResponse.responderName})
                              </span>
                              {hasApprovedResponse ? (
                                <span className="text-[11px] font-bold text-leaf-green bg-[#e7f6ec] px-2 py-0.5 rounded-md">
                                  Disetujui &amp; Tampil Publik
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold text-[#986d00] bg-[#fff7e6] px-2 py-0.5 rounded-md">
                                  Draf OSIS · Menunggu Persetujuan
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-secondary">
                              {item.officialResponse.respondedAt}
                            </span>
                          </div>
                          <p className="text-sm text-on-surface leading-normal">
                            {item.officialResponse.message}
                          </p>
                        </div>
                      )}
                  </article>
                );
              })
            )}
          </div>

          {/* Ruang Curhat BK Banner */}
          <div className="bg-surface-container-low rounded-[20px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-1">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0 text-leaf-green shadow-xs">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">
                  Butuh bimbingan atau cerita rahasia dengan Guru BK?
                </h4>
                <p className="text-xs text-secondary mt-0.5">
                  Terkirim aman ke Dashboard Guru BK dan tidak muncul di mading publik atau OSIS.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBkModalOpen(true)}
              className="w-full sm:w-auto min-h-[44px] shrink-0 bg-leaf-green hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              Hubungi Guru BK
            </button>
          </div>
        </section>
      </div>

      {/* Confirm Delete Aspiration Modal */}
      {confirmDeleteAspId && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteAspId(null)}
        >
          <div
            className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-on-surface">
                Tarik &amp; Hapus Keluh Kesan?
              </h3>
              <button
                type="button"
                onClick={() => setConfirmDeleteAspId(null)}
                className="p-1.5 rounded-full hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <p className="text-sm text-secondary">
              Aspirasi yang sudah dihapus tidak dapat dikembalikan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteAspId(null)}
                className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-bold text-secondary hover:bg-surface-container cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  void deleteAspiration(confirmDeleteAspId);
                  setConfirmDeleteAspId(null);
                }}
                className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-bold bg-error text-white hover:bg-error/90 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ruang Curhat Guru BK Modal */}
      {bkModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setBkModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-leaf-green" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Ruang Curhat Privat Guru BK
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBkModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <p className="text-xs text-secondary leading-relaxed">
              Pesan ini diisolasi khusus untuk Dashboard Guru Bimbingan Konseling dan tidak dipublikasikan ke umum maupun panel OSIS. Balasan akan muncul di kotak masuk &amp; notifikasi akunmu.
            </p>
            <form onSubmit={handleSendBk} className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Topik Konseling</label>
                <select
                  value={bkTopic}
                  onChange={(e) => setBkTopic(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-leaf-green"
                >
                  <option>Konsultasi Pribadi &amp; Belajar</option>
                  <option>Laporan Perundungan / Kenyamanan Kelas</option>
                  <option>Jadwal Tatap Muka Ruang BK</option>
                  <option>Keluarga &amp; Kesehatan Mental</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Pesan untuk Guru BK</label>
                <textarea
                  rows={4}
                  required
                  value={bkMessage}
                  onChange={(e) => setBkMessage(e.target.value)}
                  placeholder="Ceritakan hal yang ingin dikonsultasikan secara aman..."
                  className="w-full p-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-leaf-green resize-none"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={bkAnonymous}
                  onChange={(e) => setBkAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-leaf-green rounded"
                />
                <span>Kirim sebagai anonim ke Guru BK</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBkModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold text-secondary hover:bg-surface-container cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={bkSubmitting}
                  className="min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold bg-leaf-green text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {bkSubmitting ? 'Mengirim...' : 'Kirim Privat ke BK'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
