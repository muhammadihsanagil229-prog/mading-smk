import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  ChevronRight,
  Flag,
  FolderHeart,
  Heart,
  Palette,
  Search,
  Trash2,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

export function GaleriKaryaPage() {
  const {
    artworks,
    currentUser,
    hasPembinaAccess,
    hasBkAccess,
    navigate,
    openDetailModal,
    toggleLikeArtwork,
    requestDeleteArtwork,
    openReportModal,
    openFriendProfile,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('semua');
  const [classFilter, setClassFilter] = useState('semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'terpopuler'>('terbaru');

  useGsapScrollContainers(pageRef, [categoryFilter, classFilter, sortBy]);

  const publishedArtworks = useMemo(() => {
    return artworks
      .filter((a) => a.status === 'tayang')
      .filter((a) => {
        if (categoryFilter !== 'semua' && a.category !== categoryFilter) {
          return false;
        }
        if (classFilter !== 'semua') {
          const grade = a.authorClass.split(' ')[0].toLowerCase();
          if (grade !== classFilter) return false;
        }
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            a.title.toLowerCase().includes(q) ||
            a.authorName.toLowerCase().includes(q) ||
            a.authorClass.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'terpopuler') return b.likes - a.likes;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [artworks, categoryFilter, classFilter, query, sortBy]);

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-6">
      {/* Header & Breadcrumb */}
      <MotionCover delay={0.04} className="flex flex-col items-start gap-2">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-secondary"
        >
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="hover:text-on-surface transition-colors"
          >
            Beranda
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-on-surface font-medium">Karya Siswa</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between w-full gap-4">
          <div>
            <ScrollWordTitle
              as="h1"
              immediate
              stagger={0.06}
              className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
              segments={[
                { text: 'Galeri' },
                { text: 'Karya', className: 'text-primary-container' },
                { text: 'Siswa' },
              ]}
            />
            <p className="text-base text-secondary mt-1 max-w-2xl">
              Kumpulan lukisan, ilustrasi digital, foto, dan puisi yang telah dikurasi OSIS.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('karya-saya')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-bold transition-colors"
            >
              <FolderHeart className="w-4 h-4 text-primary" />
              <span>Karya Saya</span>
            </button>
            <span className="hidden sm:inline text-xs font-bold text-secondary">
              Kurasi Edisi Pekan Ini · {publishedArtworks.length} Karya Tayang
            </span>
          </div>
        </div>
      </MotionCover>

      {/* Bilah Filter & Pencarian */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-4 flex flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:w-[340px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul karya atau nama siswa..."
            className="w-full h-11 pl-10 pr-4 bg-surface rounded-[10px] text-sm text-on-surface placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary-container/40 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter jenis karya"
            className="flex-1 sm:flex-initial h-11 bg-surface hover:bg-surface-container-low text-on-surface text-sm font-bold px-3.5 rounded-[10px] focus:outline-none"
          >
            <option value="semua">Semua Jenis</option>
            <option value="Lukisan">Lukisan</option>
            <option value="Gambar Digital">Gambar Digital</option>
            <option value="Foto">Foto</option>
            <option value="Puisi">Puisi</option>
            <option value="Kerajinan">Kerajinan</option>
            <option value="Lainnya">Lainnya</option>
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter tingkat kelas"
            className="flex-1 sm:flex-initial h-11 bg-surface hover:bg-surface-container-low text-on-surface text-sm font-bold px-3.5 rounded-[10px] focus:outline-none"
          >
            <option value="semua">Semua Kelas</option>
            <option value="x">Kelas X</option>
            <option value="xi">Kelas XI</option>
            <option value="xii">Kelas XII</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'terbaru' | 'terpopuler')
            }
            aria-label="Urutan karya"
            className="flex-1 sm:flex-initial h-11 bg-surface hover:bg-surface-container-low text-on-surface text-sm font-bold px-3.5 rounded-[10px] focus:outline-none"
          >
            <option value="terbaru">Terbaru</option>
            <option value="terpopuler">Terpopuler</option>
          </select>
        </div>
      </div>

      {/* Grid Galeri */}
      {publishedArtworks.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl p-12 text-center shadow-sm space-y-3">
          <p className="text-lg font-bold text-on-surface">
            Belum ada karya yang cocok dengan pencarianmu
          </p>
          <p className="text-sm text-secondary">
            Coba ubah filter jenis karya atau bersihkan kata kunci pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategoryFilter('semua');
              setClassFilter('semua');
            }}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {publishedArtworks.map((art, index) => {
            const isMine = Boolean(currentUser && art.authorId === currentUser.id);
            const canOpenProfile = isMine || hasPembinaAccess || hasBkAccess;
            const isLeadGoldCard = isMine && index === 0;

            return (
              <motion.article
                key={art.id}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => openDetailModal(art.id)}
                className={`group relative flex flex-col justify-between p-2.5 sm:p-4 shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer ${
                  isLeadGoldCard
                    ? 'bg-tertiary-fixed-dim rounded-xl sm:rounded-2xl rounded-tr-[32px] sm:rounded-tr-[48px]'
                    : 'bg-surface-container-lowest rounded-xl sm:rounded-2xl'
                }`}
              >
                <div className="flex flex-col">
                  {art.category === 'Puisi' && !art.imageUrl ? (
                    <div className="relative w-full aspect-[4/5] rounded-lg sm:rounded-xl overflow-hidden bg-surface-container-low p-3 sm:p-4 flex flex-col justify-between mb-2 sm:mb-3">
                      <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-voice-blue">
                        <span className="uppercase tracking-wider">Puisi</span>
                        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-secondary/60" />
                      </div>
                      <p className="text-xs sm:text-sm italic text-on-surface-variant line-clamp-4 sm:line-clamp-6 leading-relaxed my-auto">
                        “{art.poemExcerpt}”
                      </p>
                      <span className="text-[10px] sm:text-[11px] font-bold text-secondary tracking-widest uppercase">
                        Karya Sastra
                      </span>
                    </div>
                  ) : (
                    <div className="relative w-full aspect-[4/5] rounded-lg sm:rounded-xl overflow-hidden bg-surface-container mb-2 sm:mb-3">
                      <ArtworkImage
                        src={art.imageUrl}
                        alt={art.title}
                        fallbackTitle={art.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-xs font-bold mb-1">
                    <span
                      className={
                        isLeadGoldCard
                          ? 'text-on-tertiary-fixed'
                          : art.category === 'Foto'
                          ? 'text-leaf-green'
                          : art.category === 'Gambar Digital' ||
                            art.category === 'Puisi'
                          ? 'text-voice-blue'
                          : 'text-tertiary'
                      }
                    >
                      {art.category}
                    </span>
                    {isMine && (
                      <span className="text-on-secondary-fixed font-bold">
                        Karya Anda
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-sm sm:text-lg font-bold line-clamp-1 transition-colors ${
                      isLeadGoldCard
                        ? 'text-on-tertiary-fixed group-hover:text-primary-container'
                        : 'text-on-surface group-hover:text-primary-container'
                    }`}
                  >
                    {art.title}
                  </h3>
                  {canOpenProfile ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openFriendProfile(art.authorId);
                      }}
                      className={`text-xs sm:text-sm mt-0.5 text-left truncate w-full hover:underline cursor-pointer ${
                        isLeadGoldCard
                          ? 'text-on-tertiary-fixed/85'
                          : 'text-secondary'
                      }`}
                    >
                      {art.authorName}
                      {isMine ? ' (Anda)' : ''} · {art.authorClass}
                    </button>
                  ) : (
                    <p
                      className={`text-xs sm:text-sm mt-0.5 text-left truncate w-full ${
                        isLeadGoldCard
                          ? 'text-on-tertiary-fixed/85'
                          : 'text-secondary'
                      }`}
                    >
                      {art.authorName} · {art.authorClass}
                    </p>
                  )}
                </div>

                <div
                  className={`mt-2.5 sm:mt-3 flex items-center justify-between px-2 py-1.5 sm:px-2.5 rounded-lg ${
                    isLeadGoldCard
                      ? 'bg-surface-container-lowest/45'
                      : 'bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold min-w-0">
                    <span
                      className={`truncate ${
                        isLeadGoldCard
                          ? 'text-on-tertiary-fixed/75'
                          : 'text-secondary'
                      }`}
                    >
                      {art.dateLabel.replace(' 2026', '')}
                    </span>
                    <span className="opacity-40">·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeArtwork(art.id);
                      }}
                      className="inline-flex items-center gap-1 text-primary-container hover:scale-105 transition-transform tabular-nums shrink-0"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                          art.likedByMe ? 'fill-current' : ''
                        }`}
                      />
                      <span>
                        {art.likes}
                        <span className="hidden sm:inline"> Suka</span>
                      </span>
                    </button>
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isMine && (
                      <button
                        type="button"
                        title="Hapus Karya"
                        onClick={() => requestDeleteArtwork(art.id)}
                        className="w-7 h-7 rounded-md hover:bg-error/15 flex items-center justify-center text-error transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      title="Laporkan"
                      onClick={() =>
                        openReportModal('karya', art.id, art.title)
                      }
                      className="w-7 h-7 rounded-md hover:bg-black/10 flex items-center justify-center text-secondary hover:text-on-surface transition-colors"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Editorial Callout Pinned Board Footer */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="bg-surface-container-lowest rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm mt-4"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-tertiary-fixed flex items-center justify-center shrink-0 text-on-tertiary-fixed">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-on-surface">
              Punya karya lukis, foto, atau sajak untuk mading?
            </h4>
            <p className="text-sm text-secondary mt-1">
              Setiap karya yang masuk ditinjau oleh tim mading OSIS maksimal 1×24
              jam sebelum dipajang pada dinding sekolah &amp; galeri digital ini.
            </p>
          </div>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('unggah-karya')}
          className="shrink-0 bg-primary-container hover:bg-primary text-on-primary text-sm font-bold px-6 py-3 rounded-xl shadow-sm transition-colors whitespace-nowrap"
        >
          Unggah Karya Sekarang
        </motion.button>
      </motion.div>
    </div>
  );
}
