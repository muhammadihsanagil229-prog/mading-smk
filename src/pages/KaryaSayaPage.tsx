import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Lightbulb,
  MessageSquare,
  Palette,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkStatus } from '../types/mading';
import { ArtworkImage } from '../components/ArtworkImage';
import { StatsCard } from '../components/StatsCard';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

type FilterTab = 'semua' | 'tayang' | 'menunggu' | 'ditolak';

export function KaryaSayaPage() {
  const {
    artworks,
    currentUser,
    navigate,
    openDetailModal,
    requestDeleteArtwork,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<FilterTab>('semua');
  useGsapScrollContainers(pageRef, [tab, Boolean(currentUser)]);

  if (!currentUser) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-lg border border-surface-container text-center flex flex-col items-center gap-4">
          <h1 className="font-display text-2xl font-extrabold text-on-surface">
            Studio Karya Pribadi
          </h1>
          <p className="text-sm text-secondary">
            Masuk dengan akunmu terlebih dahulu untuk melihat draf, status moderasi, dan riwayat karya pribadimu.
          </p>
          <button
            type="button"
            onClick={() => navigate('masuk')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container text-white text-sm font-bold cursor-pointer"
          >
            Masuk Akun
          </button>
        </div>
      </div>
    );
  }

  const isPendingStatus = (status: ArtworkStatus) =>
    status === 'menunggu_guru' ||
    status === 'menunggu_osis' ||
    status === 'menunggu_pengesahan_guru';

  const myArtworks = artworks.filter((a) => a.authorId === currentUser.id);
  const filtered =
    tab === 'semua'
      ? myArtworks
      : tab === 'menunggu'
      ? myArtworks.filter((a) => isPendingStatus(a.status))
      : myArtworks.filter((a) => a.status === tab);

  const countTayang = myArtworks.filter((a) => a.status === 'tayang').length;
  const countMenunggu = myArtworks.filter((a) => isPendingStatus(a.status)).length;
  const countDitolak = myArtworks.filter((a) => a.status === 'ditolak').length;
  const myTotalLikes = myArtworks.reduce((sum, a) => sum + a.likes, 0);
  const publishedPct = myArtworks.length
    ? Math.round((countTayang / myArtworks.length) * 100)
    : 0;
  const pendingPct = myArtworks.length
    ? Math.round((countMenunggu / myArtworks.length) * 100)
    : 0;
  const engagementPct = myArtworks.length
    ? Math.min(100, Math.round((myTotalLikes / Math.max(1, myArtworks.length * 10)) * 100))
    : 0;

  const statusBadgeInfo = (status: ArtworkStatus) => {
    switch (status) {
      case 'tayang':
        return { label: 'Tayang', cls: 'bg-leaf-green text-white' };
      case 'menunggu_guru':
        return {
          label: '1. Menunggu Guru',
          cls: 'bg-tertiary-fixed-dim text-on-surface',
        };
      case 'menunggu_osis':
        return {
          label: '2. Kurasi OSIS',
          cls: 'bg-[#ebf1ff] text-[#2f6bff]',
        };
      case 'menunggu_pengesahan_guru':
        return {
          label: '3. Pengesahan Guru',
          cls: 'bg-primary-fixed text-on-primary-fixed',
        };
      case 'ditolak':
        return { label: 'Ditolak', cls: 'bg-error text-white' };
    }
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-secondary"
      >
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="hover:text-primary transition-colors"
        >
          Beranda
        </button>
        <ChevronRight className="w-4 h-4 text-outline" />
        <button
          type="button"
          onClick={() => navigate('karya')}
          className="hover:text-primary transition-colors"
        >
          Karya
        </button>
        <ChevronRight className="w-4 h-4 text-outline" />
        <span className="text-on-surface font-semibold">Karya Saya</span>
      </nav>

      {/* Page Header */}
      <MotionCover delay={0.04} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Studio Kurasi Pribadi
          </span>
          <ScrollWordTitle
            as="h1"
            immediate
            stagger={0.06}
            className="text-4xl sm:text-[52px] sm:leading-[58px] font-extrabold tracking-tight text-on-surface"
            segments={[
              { text: 'Karya' },
              { text: 'Saya', className: 'text-primary-container' },
            ]}
          />
          <p className="text-base text-secondary">
            Kelola karya yang kamu tempel di mading digital. Setiap karya melewati
            persetujuan awal Guru Pembina, kurasi OSIS, dan pengesahan akhir.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('unggah-karya')}
          className="inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary text-sm font-bold px-5 py-3 rounded-[10px] shadow-sm transition-all whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Unggah Karya Baru</span>
        </motion.button>
      </MotionCover>

      {/* Personal Studio Stats Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          index={0}
          title="Total Karya Saya"
          value={`${myArtworks.length} Karya`}
          change={publishedPct}
          changeLabel="Sudah Tayang"
          icon={Palette}
          gradient="from-primary to-primary-container"
          onClick={() => setTab('semua')}
        />
        <StatsCard
          index={1}
          title="Karya Tayang"
          value={`${countTayang} Karya`}
          change={publishedPct}
          changeLabel="Lolos Kurasi"
          icon={CheckCircle2}
          gradient="from-leaf-green to-[#0b7137]"
          onClick={() => setTab('tayang')}
        />
        <StatsCard
          index={2}
          title="Dalam Antrean Kurasi"
          value={`${countMenunggu} Karya`}
          change={pendingPct}
          changeLabel="Diproses"
          icon={Clock}
          gradient="from-tertiary to-tertiary-container"
          onClick={() => setTab('menunggu')}
        />
        <StatsCard
          index={3}
          title="Total Apresiasi"
          value={`${myTotalLikes} Suka`}
          change={engagementPct}
          changeLabel="Interaksi"
          icon={Heart}
          gradient="from-voice-blue to-[#1d4ed8]"
          onClick={() => setTab('tayang')}
        />
      </section>

      {/* Filter Tab Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container-high pt-1">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'semua', label: 'Semua', count: myArtworks.length },
            { id: 'tayang', label: 'Tayang', count: countTayang },
            {
              id: 'menunggu',
              label: 'Menunggu Persetujuan',
              count: countMenunggu,
            },
            { id: 'ditolak', label: 'Ditolak', count: countDitolak },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as FilterTab)}
                className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 border-b-[3px] ${
                  active
                    ? 'text-on-surface border-primary-container'
                    : 'text-secondary border-transparent hover:text-on-surface'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-xs opacity-75 tabular-nums">
                  ({item.count})
                </span>
              </button>
            );
          })}
        </div>
        <div className="text-sm text-secondary pb-3 hidden sm:block tabular-nums">
          Total <span className="font-bold text-on-surface">{myArtworks.length} Karya</span> terdata
        </div>
      </div>

      {/* Works Grid */}
      {filtered.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl p-12 text-center shadow-sm space-y-3">
          <p className="text-lg font-bold text-on-surface">
            Belum ada karya di kategori ini
          </p>
          <p className="text-sm text-secondary">
            Unggah lukisan, puisi, foto, atau kerajinan tanganmu untuk dipajang di
            mading sekolah.
          </p>
          <button
            type="button"
            onClick={() => navigate('unggah-karya')}
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-bold"
          >
            Unggah Karya Sekarang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((art) => {
            const badge = statusBadgeInfo(art.status);
            return (
              <motion.article
                key={art.id}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => openDetailModal(art.id)}
                className="group relative flex flex-col bg-surface-container-lowest rounded-2xl sm:rounded-[20px] shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer"
              >
                <div className="relative w-full aspect-[4/5] overflow-hidden bg-surface-container">
                  {art.category === 'Puisi' && !art.imageUrl ? (
                    <div className="w-full h-full p-3 sm:p-4 bg-surface-container-low flex flex-col justify-center">
                      <p className="text-xs sm:text-sm italic text-on-surface-variant line-clamp-5 sm:line-clamp-6">
                        “{art.poemExcerpt}”
                      </p>
                    </div>
                  ) : (
                    <ArtworkImage
                      src={art.imageUrl}
                      alt={art.title}
                      fallbackTitle={art.title}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        art.status === 'ditolak' ? 'grayscale contrast-90' : ''
                      }`}
                    />
                  )}

                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 max-w-[calc(100%-3rem)]">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg text-[10px] sm:text-[11px] font-bold shadow-sm truncate max-w-full ${badge.cls}`}
                    >
                      {isPendingStatus(art.status) && <Clock className="w-3 h-3 shrink-0" />}
                      {art.status === 'ditolak' && <XCircle className="w-3 h-3 shrink-0" />}
                      <span className="truncate">{badge.label}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    title="Hapus karya"
                    onClick={(e) => {
                      e.stopPropagation();
                      requestDeleteArtwork(art.id);
                    }}
                    className="absolute top-2 right-2 sm:top-3 sm:right-3 w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-[10px] bg-white text-error hover:bg-error-container transition-all flex items-center justify-center shadow-md"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2 sm:gap-3">
                  <div>
                    <span className="text-[10px] sm:text-xs uppercase tracking-wider text-tertiary font-bold">
                      {art.category}
                    </span>
                    <h2 className="text-sm sm:text-lg font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors mt-0.5">
                      {art.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-secondary mt-0.5 truncate">
                      {art.dateLabel}
                    </p>
                  </div>

                  {art.status === 'tayang' && (
                    <div className="pt-2 sm:pt-2.5 border-t border-surface-container flex items-center justify-between text-[11px] sm:text-xs font-bold text-secondary">
                      <div className="flex items-center gap-2 sm:gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary fill-current" />
                          {art.likes}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-secondary" />
                          {art.commentsCount}
                        </span>
                      </div>
                      <span className="text-primary hover:underline">
                        Detail
                      </span>
                    </div>
                  )}

                  {isPendingStatus(art.status) && (
                    <div className="pt-2 border-t border-surface-container">
                      <div className="bg-surface-container-high rounded-lg sm:rounded-[10px] p-2 sm:p-2.5 text-[11px] sm:text-xs text-secondary leading-relaxed">
                        {art.status === 'menunggu_guru'
                          ? 'Tahap 1/3: Menunggu persetujuan awal Guru.'
                          : art.status === 'menunggu_osis'
                          ? 'Tahap 2/3: Lolos Guru · Dikurasi OSIS.'
                          : 'Tahap 3/3: Lolos OSIS · Menunggu Guru.'}
                      </div>
                    </div>
                  )}

                  {art.status === 'ditolak' && (
                    <div
                      className="pt-2 border-t border-surface-container flex flex-col gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="bg-error-container/40 rounded-lg sm:rounded-[10px] p-2 sm:p-2.5 text-[11px] sm:text-xs text-on-error-container leading-relaxed">
                        <p className="font-bold uppercase tracking-wide mb-0.5">
                          {art.rejectedBy === 'guru'
                            ? 'Catatan Guru'
                            : 'Catatan OSIS'}
                        </p>
                        <p className="line-clamp-2">{art.rejectionReason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('unggah-karya')}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-lg bg-primary text-white text-[11px] sm:text-xs font-bold hover:bg-primary-container transition-colors"
                      >
                        <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>Unggah Revisi</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Tips Footer Note */}
      <div className="mt-2 p-5 rounded-2xl bg-surface-container-low flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">
              Tips Kurasi Cepat OSIS
            </h4>
            <p className="text-xs text-secondary mt-0.5">
              Karya seni dengan foto tegak lurus dan deskripsi media yang jelas
              diproses lebih cepat setiap hari Jumat sore.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('karya')}
          className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-bold whitespace-nowrap"
        >
          <span>Kembali ke Galeri Publik</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
