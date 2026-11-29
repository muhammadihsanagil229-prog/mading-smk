import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  HeartHandshake,
  KeyRound,
  Lock,
  MessageSquareLock,
  Palette,
  Send,
  ShieldCheck,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import { StatsCard } from '../components/StatsCard';
import { AspirationStatus, BkHandlingStatus } from '../types/mading';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

type BkTab = 'sensitif' | 'kurasi-publik';

export function BkDashboardPage() {
  const {
    currentUser,
    artworks,
    aspirations,
    hasBkAccess,
    panelStatus,
    claimPanelPassword,
    verifyPanelAccessCode,
    lockPanels,
    respondBkAspiration,
    deleteAspiration,
    bkModerateArtwork,
    respondAspiration,
    openDetailModal,
    navigate,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const [gatePassword, setGatePassword] = useState('');
  const [gateConfirm, setGateConfirm] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<BkTab>('sensitif');
  const [statusFilter, setStatusFilter] = useState<'all' | BkHandlingStatus>('all');
  useGsapScrollContainers(pageRef, [activeTab, statusFilter, hasBkAccess]);

  const [bkStatusDrafts, setBkStatusDrafts] = useState<Record<string, BkHandlingStatus>>({});
  const [bkReplyDrafts, setBkReplyDrafts] = useState<Record<string, string>>({});
  const [bkNotesDrafts, setBkNotesDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [rejectDrafts, setRejectDrafts] = useState<Record<string, string>>({});
  const [openRejectId, setOpenRejectId] = useState<string | null>(null);

  const [publicReplyDrafts, setPublicReplyDrafts] = useState<Record<string, string>>({});
  const [publicStatusDrafts, setPublicStatusDrafts] = useState<Record<string, AspirationStatus>>({});

  const sensitiveAspirations = useMemo(() => {
    return aspirations
      .filter((a) => a.isSensitive || a.category === 'bk')
      .filter((a) => statusFilter === 'all' || (a.bkStatus || 'baru') === statusFilter);
  }, [aspirations, statusFilter]);

  const allSensitive = useMemo(
    () => aspirations.filter((a) => a.isSensitive || a.category === 'bk'),
    [aspirations]
  );

  const pendingPublicArtworks = useMemo(
    () => artworks.filter((a) => a.status !== 'tayang' && a.status !== 'ditolak'),
    [artworks]
  );

  const generalAspirations = useMemo(
    () => aspirations.filter((a) => !a.isSensitive && a.category !== 'bk'),
    [aspirations]
  );

  const isBkConfigured = panelStatus.bk.configured;

  if (!hasBkAccess) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-12 sm:py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-xl border border-surface-container flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-leaf-green flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-leaf-green">
                Ruang Konseling Terproteksi
              </span>
              <h1 className="font-display text-2xl font-extrabold text-on-surface">
                Dashboard Guru BK
              </h1>
            </div>
          </div>

          <p className="text-sm text-secondary leading-relaxed">
            Ruang khusus Bimbingan Konseling untuk menindaklanjuti keluh kesah sensitif/pribadi siswa dengan privasi tinggi serta membantu kurasi persetujuan konten mading bila diperlukan.
          </p>

          {!currentUser && (
            <div className="p-3.5 rounded-xl bg-error-container/50 text-error text-xs font-medium flex flex-col gap-2.5">
              <span>Masuk ke akunmu terlebih dahulu sebelum membuka Dashboard Guru BK.</span>
              <button
                type="button"
                onClick={() => navigate('masuk')}
                className="self-start min-h-[38px] px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold cursor-pointer"
              >
                Masuk Akun Terlebih Dahulu
              </button>
            </div>
          )}

          {!isBkConfigured && currentUser && (
            <div className="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-xs leading-relaxed">
              Kata sandi Guru BK belum ditetapkan. Buat kata sandi awal minimal 6 karakter yang hanya diketahui oleh Guru BK SMK BM AL IKHLAS.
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
              if (!isBkConfigured) {
                if (gatePassword.trim().length < 6) {
                  setGateError('Kata sandi Guru BK minimal 6 karakter.');
                  return;
                }
                if (gatePassword !== gateConfirm) {
                  setGateError('Konfirmasi kata sandi tidak sama.');
                  return;
                }
                setGateBusy(true);
                const res = await claimPanelPassword('bk', gatePassword, 'bk');
                setGateBusy(false);
                if (!res.ok) setGateError(res.error || 'Gagal menetapkan kata sandi Guru BK.');
                return;
              }
              if (!gatePassword.trim()) {
                setGateError('Masukkan kata sandi akses Guru BK.');
                return;
              }
              setGateBusy(true);
              const res = await verifyPanelAccessCode(gatePassword, 'bk', 'bk');
              setGateBusy(false);
              if (!res.ok) setGateError(res.error || 'Kata sandi Guru BK tidak sesuai.');
            }}
            className="flex flex-col gap-3"
          >
            <div>
              <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="bk-gate-password">
                {isBkConfigured ? 'Kata Sandi Guru BK' : 'Buat Kata Sandi Guru BK'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="bk-gate-password"
                  type={showGatePassword ? 'text' : 'password'}
                  required
                  value={gatePassword}
                  onChange={(e) => {
                    setGatePassword(e.target.value);
                    if (gateError) setGateError(null);
                  }}
                  placeholder="Masukkan kata sandi Guru BK..."
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <button
                  type="button"
                  onClick={() => setShowGatePassword((v) => !v)}
                  aria-label="Lihat atau sembunyikan kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary hover:text-on-surface cursor-pointer"
                >
                  {showGatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isBkConfigured && (
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="bk-gate-confirm">
                  Ulangi Kata Sandi Guru BK
                </label>
                <input
                  id="bk-gate-confirm"
                  type={showGatePassword ? 'text' : 'password'}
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
              <p className="text-xs font-bold text-error flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{gateError}</span>
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2">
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
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-leaf-green hover:opacity-95 disabled:opacity-60 text-white text-sm font-bold shadow-xs cursor-pointer"
              >
                {gateBusy
                  ? 'Memproses...'
                  : isBkConfigured
                  ? 'Buka Dashboard Guru BK'
                  : 'Simpan Sandi & Buka'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const countBaru = allSensitive.filter((a) => (a.bkStatus || 'baru') === 'baru').length;
  const countDijadwalkan = allSensitive.filter((a) => a.bkStatus === 'dijadwalkan').length;
  const countKonseling = allSensitive.filter((a) => a.bkStatus === 'konseling').length;
  const countSelesai = allSensitive.filter((a) => a.bkStatus === 'selesai').length;

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      <MotionCover delay={0.04}>
        <section className="flex flex-col gap-2">
          <nav className="flex items-center gap-1.5 text-xs font-bold text-secondary">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="hover:text-on-surface transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-leaf-green">Dashboard Guru BK</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-leaf-green text-xs font-bold uppercase tracking-wider mb-1.5">
                <MessageSquareLock className="w-3.5 h-3.5" />
                <span>Layanan Bimbingan Konseling Privat</span>
              </div>
              <ScrollWordTitle
                as="h1"
                immediate
                stagger={0.06}
                className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
                segments={[
                  { text: 'Dashboard' },
                  { text: 'Guru' },
                  { text: 'BK', className: 'text-leaf-green' },
                ]}
              />
              <p className="text-sm sm:text-base text-secondary mt-1">
                Tangani laporan sensitif/pribadi siswa secara rahasia (tidak pernah dipublikasikan ke OSIS maupun galeri umum) serta kelola persetujuan karya bila diperlukan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void lockPanels();
              }}
              className="min-h-[44px] self-start lg:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-lowest border border-surface-container text-xs font-bold text-error hover:bg-error-container/30 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci Dashboard BK</span>
            </button>
          </div>
        </section>
      </MotionCover>

      {/* Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          index={0}
          title="Laporan Baru"
          value={`${countBaru} Kasus`}
          change={allSensitive.length ? Math.round((countBaru / allSensitive.length) * 100) : 0}
          changeLabel="Belum Ditangani"
          icon={AlertTriangle}
          gradient="from-primary to-primary-container"
          onClick={() => {
            setActiveTab('sensitif');
            setStatusFilter('baru');
          }}
        />
        <StatsCard
          index={1}
          title="Dijadwalkan"
          value={`${countDijadwalkan} Sesi`}
          change={allSensitive.length ? Math.round((countDijadwalkan / allSensitive.length) * 100) : 0}
          changeLabel="Terjadwal"
          icon={Clock}
          gradient="from-voice-blue to-[#1d4ed8]"
          onClick={() => {
            setActiveTab('sensitif');
            setStatusFilter('dijadwalkan');
          }}
        />
        <StatsCard
          index={2}
          title="Dalam Konseling"
          value={`${countKonseling} Siswa`}
          change={allSensitive.length ? Math.round((countKonseling / allSensitive.length) * 100) : 0}
          changeLabel="Aktif"
          icon={HeartHandshake}
          gradient="from-tertiary to-tertiary-container"
          onClick={() => {
            setActiveTab('sensitif');
            setStatusFilter('konseling');
          }}
        />
        <StatsCard
          index={3}
          title="Terselesaikan"
          value={`${countSelesai} Sesi`}
          change={allSensitive.length ? Math.round((countSelesai / allSensitive.length) * 100) : 100}
          changeLabel="Selesai"
          icon={CheckCircle2}
          gradient="from-leaf-green to-[#0b7137]"
          onClick={() => {
            setActiveTab('sensitif');
            setStatusFilter('selesai');
          }}
        />
      </section>

      {/* Main Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container pb-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('sensitif')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'sensitif'
                ? 'bg-leaf-green text-white shadow-xs'
                : 'bg-surface-container-low text-secondary hover:text-on-surface'
            }`}
          >
            Keluh Kesah Sensitif ({allSensitive.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('kurasi-publik')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'kurasi-publik'
                ? 'bg-primary-container text-white shadow-xs'
                : 'bg-surface-container-low text-secondary hover:text-on-surface'
            }`}
          >
            Persetujuan Karya &amp; Umum ({pendingPublicArtworks.length})
          </button>
        </div>

        {activeTab === 'sensitif' && (
          <div className="flex items-center gap-2">
            <label htmlFor="bk-status-filter" className="text-xs font-bold text-secondary">
              Filter:
            </label>
            <select
              id="bk-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | BkHandlingStatus)}
              className="h-10 px-3 rounded-xl bg-surface-container-lowest border border-surface-container text-xs font-bold text-on-surface"
            >
              <option value="all">Semua Status ({allSensitive.length})</option>
              <option value="baru">Baru ({countBaru})</option>
              <option value="dijadwalkan">Dijadwalkan ({countDijadwalkan})</option>
              <option value="konseling">Dalam Konseling ({countKonseling})</option>
              <option value="selesai">Selesai ({countSelesai})</option>
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: SENSITIVE COUNSELING */}
      {activeTab === 'sensitif' && (
        <section className="flex flex-col gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-leaf-green shrink-0 mt-0.5" />
            <span>
              <strong>Isolasi Privasi Ekstra:</strong> Seluruh laporan di halaman ini bersifat rahasia antara siswa pengirim dan Guru BK. Tidak ada data yang bocor ke OSIS, daftar publik, atau sesama siswa. Membalas pesan ini otomatis mengirim notifikasi privat ke pemilik akun.
            </span>
          </div>

          {sensitiveAspirations.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center border border-surface-container">
              <HeartHandshake className="w-10 h-10 text-leaf-green mx-auto mb-2" />
              <h2 className="font-display text-lg font-bold text-on-surface">
                Belum ada laporan konseling pada filter ini
              </h2>
              <p className="text-sm text-secondary mt-1">
                Keluhan sensitif dari siswa (termasuk deteksi kata kunci otomatis) akan langsung masuk secara aman ke kotak masuk ini.
              </p>
            </div>
          ) : (
            sensitiveAspirations.map((asp) => {
              const currentStatus: BkHandlingStatus =
                bkStatusDrafts[asp.id] || asp.bkStatus || 'baru';
              const currentReply =
                bkReplyDrafts[asp.id] ??
                (asp.bkResponse?.message ||
                  'Halo, terima kasih sudah berani bercerita ke Guru BK. Kami siap mendampingi dan menjaga kerahasiaan ceritamu. Kapan kamu bersedia ngobrol lebih lanjut di Ruang BK?');
              const currentNote = bkNotesDrafts[asp.id] ?? (asp.bkInternalNote || '');

              return (
                <article
                  key={asp.id}
                  className="bg-surface-container-lowest rounded-[20px] p-5 sm:p-6 shadow-sm border border-emerald-200/80 flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-leaf-green text-xs font-bold">
                        <Lock className="w-3.5 h-3.5" />
                        Privat Guru BK
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-surface-container-low text-on-surface text-xs font-bold">
                        Topik: {asp.topic}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-surface-container text-secondary text-xs font-semibold">
                        Pengirim: {asp.authorLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-secondary">{asp.timestampLabel}</span>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteAspiration(asp.id);
                        }}
                        title="Hapus laporan"
                        className="min-w-[36px] min-h-[36px] rounded-lg text-error hover:bg-error-container/40 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/40 text-sm sm:text-base text-on-surface leading-relaxed">
                    “{asp.message}”
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`bk-reply-${asp.id}`}
                        className="text-xs font-bold text-on-surface"
                      >
                        Balasan Privat ke Siswa (Terkirim ke Akun &amp; Notifikasi Luar App)
                      </label>
                      <textarea
                        id={`bk-reply-${asp.id}`}
                        rows={3}
                        value={currentReply}
                        onChange={(e) =>
                          setBkReplyDrafts((prev) => ({ ...prev, [asp.id]: e.target.value }))
                        }
                        className="w-full p-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-leaf-green/50"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`bk-note-${asp.id}`}
                        className="text-xs font-bold text-secondary"
                      >
                        Catatan Internal Konselor (Hanya terlihat di Dashboard Guru BK)
                      </label>
                      <textarea
                        id={`bk-note-${asp.id}`}
                        rows={3}
                        value={currentNote}
                        onChange={(e) =>
                          setBkNotesDrafts((prev) => ({ ...prev, [asp.id]: e.target.value }))
                        }
                        placeholder="Catatan asesmen, jadwal tatap muka, atau tindak lanjut wali kelas..."
                        className="w-full p-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/40"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-surface-container">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`bk-status-${asp.id}`}
                        className="text-xs font-bold text-secondary"
                      >
                        Status Penanganan:
                      </label>
                      <select
                        id={`bk-status-${asp.id}`}
                        value={currentStatus}
                        onChange={(e) =>
                          setBkStatusDrafts((prev) => ({
                            ...prev,
                            [asp.id]: e.target.value as BkHandlingStatus,
                          }))
                        }
                        className="h-10 px-3 rounded-xl bg-surface-container-low text-xs font-bold text-on-surface"
                      >
                        <option value="baru">Baru Masuk</option>
                        <option value="dijadwalkan">Dijadwalkan Pertemuan</option>
                        <option value="konseling">Dalam Pendampingan</option>
                        <option value="selesai">Selesai Ditangani</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={savingId === asp.id}
                      onClick={async () => {
                        setSavingId(asp.id);
                        await respondBkAspiration(asp.id, {
                          bkStatus: currentStatus,
                          responseMessage: currentReply,
                          internalNote: currentNote,
                        });
                        setSavingId(null);
                      }}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-leaf-green hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {savingId === asp.id
                          ? 'Menyimpan...'
                          : 'Simpan Catatan & Kirim Balasan ke Siswa'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: PUBLIC CURATION & APPROVALS */}
      {activeTab === 'kurasi-publik' && (
        <section className="flex flex-col gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary-container" />
              <h2 className="font-display text-xl font-bold text-on-surface">
                Persetujuan Karya Masuk ({pendingPublicArtworks.length})
              </h2>
            </div>

            {pendingPublicArtworks.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-surface-container">
                <CheckCircle2 className="w-8 h-8 text-leaf-green mx-auto mb-2" />
                <p className="font-bold text-on-surface">Tidak ada karya menunggu persetujuan</p>
              </div>
            ) : (
              pendingPublicArtworks.map((art) => {
                const isRejectOpen = openRejectId === art.id;
                return (
                  <div
                    key={art.id}
                    className="p-4 sm:p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-xs flex flex-col gap-3"
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="w-full md:w-44 aspect-[4/3] rounded-xl overflow-hidden bg-surface-container shrink-0">
                        {art.imageUrl ? (
                          <ArtworkImage
                            src={art.imageUrl}
                            alt={art.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3">
                            <BookOpen className="w-7 h-7 text-secondary" />
                            <span className="text-xs font-bold text-secondary mt-1">
                              {art.category}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-xs font-bold mb-1">
                            Status: {art.status.replace(/_/g, ' ')}
                          </span>
                          <h3 className="font-display text-lg font-bold text-on-surface">
                            {art.title}
                          </h3>
                          <p className="text-xs text-secondary flex items-center gap-1.5 mt-0.5">
                            <User className="w-3.5 h-3.5" />
                            <strong className="text-on-surface">{art.authorName}</strong> ·{' '}
                            {art.authorClass}
                          </p>
                          <p className="text-sm text-on-surface-variant mt-2 line-clamp-2">
                            {art.poemExcerpt || art.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-surface-container">
                          <button
                            type="button"
                            onClick={() => openDetailModal(art.id)}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-surface-container-low text-xs font-bold text-on-surface inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenRejectId((prev) => (prev === art.id ? null : art.id))
                            }
                            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-error-container/40 text-error text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void bkModerateArtwork(art.id, 'tayang');
                            }}
                            className="min-h-[40px] px-4 py-1.5 rounded-lg bg-leaf-green text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Setujui &amp; Tayangkan Publik
                          </button>
                        </div>
                      </div>
                    </div>

                    {isRejectOpen && (
                      <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-2">
                        <textarea
                          rows={2}
                          value={
                            rejectDrafts[art.id] ??
                            'Mohon perbaiki karya sesuai tata tertib mading sebelum diajukan kembali.'
                          }
                          onChange={(e) =>
                            setRejectDrafts((prev) => ({ ...prev, [art.id]: e.target.value }))
                          }
                          className="w-full p-2.5 rounded-lg bg-surface-container-lowest text-xs focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenRejectId(null)}
                            className="px-3 py-1.5 text-xs font-bold text-secondary cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void bkModerateArtwork(
                                art.id,
                                'ditolak',
                                rejectDrafts[art.id] || 'Karya perlu revisi.'
                              );
                              setOpenRejectId(null);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-error text-white text-xs font-bold cursor-pointer"
                          >
                            Kirim Penolakan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="font-display text-xl font-bold text-on-surface">
              Persetujuan Keluh Kesah Umum ({generalAspirations.length})
            </h2>
            {generalAspirations.map((asp) => {
              const draftMsg =
                publicReplyDrafts[asp.id] ??
                (asp.officialResponse?.message ||
                  'Terima kasih atas masukannya. Guru BK & pihak sekolah menindaklanjuti aspirasi ini.');
              const draftSt: AspirationStatus =
                publicStatusDrafts[asp.id] ||
                asp.officialResponse?.targetStatus ||
                'diterima';

              return (
                <div
                  key={asp.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#f0f4ff] border border-[#dce6ff] flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#ebf1ff] text-[#2f6bff] text-xs font-bold">
                      {asp.category === 'osis' ? 'OSIS' : 'Pembelajaran'} · {asp.topic}
                    </span>
                    <span className="text-xs font-bold text-secondary">
                      {asp.officialResponse?.approvedByGuru
                        ? 'Tayang Publik'
                        : 'Menunggu Persetujuan'}
                    </span>
                  </div>
                  <p className="text-sm text-on-surface bg-white/80 p-3 rounded-xl">
                    “{asp.message}”
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={draftMsg}
                      onChange={(e) =>
                        setPublicReplyDrafts((prev) => ({ ...prev, [asp.id]: e.target.value }))
                      }
                      className="flex-1 h-10 px-3 rounded-lg bg-surface-container-lowest text-sm focus:outline-none"
                    />
                    <select
                      value={draftSt}
                      onChange={(e) =>
                        setPublicStatusDrafts((prev) => ({
                          ...prev,
                          [asp.id]: e.target.value as AspirationStatus,
                        }))
                      }
                      className="h-10 px-3 rounded-lg bg-surface-container-lowest text-xs font-bold"
                    >
                      <option value="diproses">Diproses</option>
                      <option value="diterima">Diterima</option>
                      <option value="selesai">Selesai</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        void respondAspiration(asp.id, draftSt, draftMsg);
                      }}
                      className="min-h-[40px] px-4 rounded-lg bg-primary-container text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Sahkan &amp; Publikasikan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
