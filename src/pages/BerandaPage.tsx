import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Cake,
  Calendar,
  CalendarDays,
  Heart,
  ImagePlus,
  Lock,
  Megaphone,
  Palette,
  PartyPopper,
  PencilLine,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import { StatsCard } from '../components/StatsCard';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

export function BerandaPage() {
  const {
    currentUser,
    hasOsisAccess,
    hasPembinaAccess,
    hasBkAccess,
    artworks,
    aspirations,
    moments,
    announcements,
    navigate,
    openDetailModal,
    toggleLikeArtwork,
    requestDeleteArtwork,
    openWishModal,
    openFriendProfile,
  } = useMading();

  const [homeCategory, setHomeCategory] = useState<string>('Semua');
  const pageRef = useRef<HTMLDivElement>(null);

  useGsapScrollContainers(pageRef, [homeCategory]);

  const canViewRawComplaints = hasOsisAccess || hasPembinaAccess;

  const publishedArtworks = artworks.filter((a) => a.status === 'tayang');
  const filteredArtworks =
    homeCategory === 'Semua'
      ? publishedArtworks.slice(0, 4)
      : publishedArtworks.filter((a) => a.category === homeCategory).slice(0, 4);

  const generalAspirations = aspirations.filter(
    (a) => !a.isSensitive && a.category !== 'bk'
  );
  const approvedResponses = generalAspirations.filter(
    (a) => a.officialResponse?.approvedByGuru === true
  );
  const recentAspirations = canViewRawComplaints
    ? generalAspirations.slice(0, 3)
    : approvedResponses.slice(0, 3);
  const upcomingBirthdays = moments
    .filter((m) => m.type === 'ulang-tahun' && m.monthIndex === 10)
    .slice(0, 3);
  const timelineMoments = moments
    .filter((m) => m.approvedByGuru !== false && m.monthIndex >= 9)
    .slice(0, 4);

  return (
    <div
      ref={pageRef}
      className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-10 flex flex-col gap-12"
    >
      {/* 1. Hero Section */}
      <MotionCover delay={0.04}>
        <section className="flex flex-col items-start gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
            <span>Beranda</span>
            {currentUser?.ipAddress && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-primary">
                  {currentUser.platformMode || 'Web'} · IP {currentUser.ipAddress}
                </span>
              </>
            )}
          </div>
          <ScrollWordTitle
            as="h1"
            immediate
            stagger={0.06}
            className="text-4xl sm:text-[52px] sm:leading-[58px] font-extrabold tracking-tight text-on-surface max-w-2xl"
            segments={
              currentUser
                ? [
                    { text: 'Halo,' },
                    { text: `${currentUser.nickname}!`, className: 'text-primary' },
                  ]
                : [
                    { text: 'Mading' },
                    { text: 'SMK BM AL IKHLAS', className: 'text-primary' },
                  ]
            }
          />
          <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
            {currentUser
              ? `Tempel karyamu dan suarakan pendapatmu di mading kelas ${currentUser.classGrade}.`
              : 'Etalase karya kreatif, ruang keluh kesah terproteksi, dan kalender momen SMK BM AL IKHLAS.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(currentUser ? 'unggah-karya' : 'masuk')}
              className="min-h-[44px] inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold px-6 py-3 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md cursor-pointer"
            >
              <ImagePlus className="w-5 h-5" />
              <span>{currentUser ? 'Unggah Karya' : 'Masuk Akun'}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(currentUser ? 'karya-saya' : 'daftar')}
              className="min-h-[44px] inline-flex items-center gap-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-bold px-5 py-3 rounded-lg transition-colors cursor-pointer"
            >
              <span>{currentUser ? 'Kelola Karya Saya' : 'Daftar Akun Siswa'}</span>
            </motion.button>
          </div>
        </section>
      </MotionCover>

      {/* 1b. Dashboard Ringkasan Mading (StatsCard) */}
      <section data-gsap-stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          index={0}
          title="Karya Tayang"
          value={`${publishedArtworks.length} Karya`}
          change={
            artworks.length
              ? Math.round((publishedArtworks.length / artworks.length) * 100)
              : 0
          }
          changeLabel="Lolos Kurasi"
          actionLabel="Galeri"
          icon={Palette}
          gradient="from-primary to-primary-container"
          onClick={() => navigate('karya')}
        />
        <StatsCard
          index={1}
          title="Total Apresiasi"
          value={`${publishedArtworks.reduce((sum, a) => sum + a.likes, 0)} Suka`}
          change={
            publishedArtworks.length
              ? Math.min(
                  100,
                  Math.round(
                    (publishedArtworks.reduce((sum, a) => sum + a.likes, 0) /
                      Math.max(1, publishedArtworks.length * 15)) *
                      100
                  )
                )
              : 0
          }
          changeLabel="Dukungan"
          actionLabel="Lihat"
          icon={Heart}
          gradient="from-tertiary to-tertiary-container"
          onClick={() => navigate('karya')}
        />
        <StatsCard
          index={2}
          title="Tanggapan Resmi"
          value={`${approvedResponses.length} Suara`}
          change={
            aspirations.length
              ? Math.round((approvedResponses.length / aspirations.length) * 100)
              : 0
          }
          changeLabel="Disahkan Guru"
          actionLabel="Suara"
          icon={Megaphone}
          gradient="from-voice-blue to-[#1d4ed8]"
          onClick={() => navigate('keluh-kesan')}
        />
        <StatsCard
          index={3}
          title="Agenda 2026"
          value={`${
            moments.filter(
              (m) => m.approvedByGuru !== false && m.type !== 'ulang-tahun'
            ).length
          } Acara`}
          change={
            moments.length
              ? Math.round(
                  (moments.filter((m) => m.approvedByGuru !== false).length /
                    moments.length) *
                    100
                )
              : 0
          }
          changeLabel="Jan–Des"
          actionLabel="Kalender"
          icon={Sparkles}
          gradient="from-leaf-green to-[#0b7137]"
          onClick={() => navigate('kalender')}
        />
      </section>

      {/* 2. Baris Kartu Ringkasan */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
        {/* Kartu 1: Keluh Kesan */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="bg-secondary text-on-secondary rounded-2xl sm:rounded-[20px] p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col gap-1.5 sm:gap-2">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
                Keluh Kesan
              </span>
              <Megaphone className="w-4 h-4 sm:w-5 sm:h-5 opacity-80 shrink-0" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold mt-0.5 sm:mt-1 tabular-nums leading-tight">
              {canViewRawComplaints
                ? `${generalAspirations.length} Suara Masuk`
                : `${approvedResponses.length} Tanggapan Resmi`}
            </div>
            <p className="text-xs sm:text-sm opacity-85 line-clamp-3">
              {canViewRawComplaints
                ? 'Keluhan umum terbuka untuk Guru & OSIS'
                : 'Keluhan umum dimoderasi · Sensitif ke Guru BK'}
            </p>
          </div>
          <div className="pt-1 sm:pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('keluh-kesan')}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-on-secondary/15 hover:bg-on-secondary/25 text-on-secondary text-xs sm:text-sm font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition-colors"
            >
              <span>Tulis Keluh Kesan</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </motion.button>
          </div>
        </motion.div>

        {/* Kartu 2: Hari Nasional */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="bg-tertiary text-on-tertiary rounded-2xl sm:rounded-[20px] p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col gap-1.5 sm:gap-2">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
                Hari Nasional
              </span>
              <span className="text-[10px] sm:text-xs font-bold opacity-90 whitespace-nowrap">
                Tinggal 2 hari
              </span>
            </div>
            <div className="text-lg sm:text-2xl font-bold mt-0.5 sm:mt-1 leading-tight">
              Hari Guru Nasional
            </div>
            <p className="text-xs sm:text-sm opacity-90 line-clamp-3">
              25 November · Upacara &amp; Apresiasi Guru
            </p>
          </div>
          <div className="pt-1 sm:pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() =>
                navigate('kalender', { momentId: 'mom-nov-25' })
              }
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-on-tertiary/15 hover:bg-on-tertiary/25 text-on-tertiary text-xs sm:text-sm font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition-colors"
            >
              <span>Lihat Detail Momen</span>
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </motion.button>
          </div>
        </motion.div>

        {/* Kartu 3: Ulang Tahun Minggu Ini */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-2 md:col-span-1 bg-primary-fixed text-on-primary-fixed rounded-2xl sm:rounded-[20px] p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Ulang Tahun Minggu Ini
              </span>
              <Cake className="w-5 h-5 text-primary" />
            </div>
            <ul className="flex flex-col gap-2 sm:gap-2.5">
              {upcomingBirthdays.length === 0 ? (
                <li className="text-xs opacity-80 leading-relaxed">
                  Belum ada jadwal ulang tahun siswa yang ditampilkan minggu ini.
                </li>
              ) : (
                upcomingBirthdays.map((b, idx) => (
                  <li key={b.id} className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        idx === 0
                          ? 'bg-primary text-on-primary'
                          : 'bg-on-primary-fixed/15 text-on-primary-fixed'
                      }`}
                    >
                      {b.title.replace('Ultah ', '')[0] || 'U'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          b.studentId &&
                          (b.studentId === currentUser?.id || hasPembinaAccess || hasBkAccess)
                        ) {
                          openFriendProfile(b.studentId);
                        } else {
                          navigate('kalender', { momentId: b.id });
                        }
                      }}
                      className="text-sm truncate hover:underline text-left cursor-pointer"
                    >
                      {b.title.replace('Ultah ', '')} · {b.day} {b.monthName.slice(0, 3)}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className="pt-1 sm:pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                const firstBday = upcomingBirthdays[0];
                if (firstBday) {
                  openWishModal(
                    firstBday.id,
                    firstBday.title.replace('Ultah ', ''),
                    firstBday.subtitle
                  );
                } else {
                  navigate('kalender');
                }
              }}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <PartyPopper className="w-4 h-4" />
              <span>{upcomingBirthdays.length ? 'Kirim Ucapan' : 'Lihat Kalender'}</span>
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* 3. Galeri 'Karya Terbaru' */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <ScrollWordTitle
              as="h2"
              text="Karya Terbaru"
              className="text-3xl font-extrabold text-on-surface"
            />
            <p className="text-sm text-secondary mt-1">
              Karya pilihan minggu ini dari berbagai kelas dan minat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('karya')}
            className="inline-flex items-center gap-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-bold px-4 py-2 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <span>Lihat Semua Karya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['Semua', 'Lukisan', 'Gambar Digital', 'Puisi', 'Foto', 'Kerajinan'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setHomeCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  homeCategory === cat
                    ? 'bg-secondary text-on-secondary shadow-xs'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredArtworks.map((art) => {
            const isMine = Boolean(currentUser && art.authorId === currentUser.id);
            const canOpenProfile = isMine || hasPembinaAccess || hasBkAccess;
            return (
              <motion.article
                key={art.id}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => openDetailModal(art.id)}
                className="bg-tertiary-fixed-dim text-on-tertiary-fixed rounded-2xl sm:rounded-[20px] p-2.5 sm:p-3 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-2 sm:gap-3 relative group cursor-pointer"
              >
                <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-surface-container">
                  {art.category === 'Puisi' && !art.imageUrl ? (
                    <div className="w-full h-full bg-surface-container-low p-3 sm:p-4 flex flex-col justify-between text-on-surface">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-secondary">
                        Puisi Siswa
                      </span>
                      <p className="text-xs sm:text-sm italic text-on-surface-variant line-clamp-4 sm:line-clamp-6 leading-relaxed">
                        “{art.poemExcerpt}”
                      </p>
                      <span className="text-[10px] sm:text-xs text-secondary">Karya Sastra</span>
                    </div>
                  ) : (
                    <ArtworkImage
                      src={art.imageUrl}
                      alt={art.title}
                      fallbackTitle={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  {isMine && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        requestDeleteArtwork(art.id);
                      }}
                      className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 inline-flex items-center gap-1 bg-surface-container-lowest/95 hover:bg-error-container text-error text-[10px] sm:text-xs font-bold px-2 py-1 sm:px-2.5 sm:py-1 rounded-lg shadow-sm transition-colors"
                    >
                      <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-1 px-0.5 sm:px-1 pb-0.5 sm:pb-1 flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs opacity-80">
                      <span className="font-bold truncate">{art.category}</span>
                      <span className="shrink-0">{art.dateLabel.replace(' 2026', '')}</span>
                    </div>
                    <h3 className="text-sm sm:text-lg font-bold line-clamp-2 mt-0.5 sm:mt-1 leading-snug">
                      {art.title}
                    </h3>
                    {canOpenProfile ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openFriendProfile(art.authorId);
                        }}
                        className="text-xs sm:text-sm opacity-85 hover:underline text-left mt-0.5 truncate w-full cursor-pointer"
                      >
                        {isMine ? currentUser?.nickname : art.authorName.split(' ')[0]} ·{' '}
                        {art.authorClass}
                      </button>
                    ) : (
                      <span className="block text-xs sm:text-sm opacity-85 text-left mt-0.5 truncate w-full">
                        {art.authorName.split(' ')[0]} · {art.authorClass}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1.5 sm:pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeArtwork(art.id);
                      }}
                      className="inline-flex items-center gap-1.5 bg-surface-container-lowest/75 hover:bg-surface-container-lowest text-on-tertiary-fixed text-xs sm:text-sm font-bold px-2.5 py-1 sm:px-3 rounded-lg transition-colors tabular-nums"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                          art.likedByMe ? 'text-primary fill-current' : ''
                        }`}
                      />
                      <span>{art.likes}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 4. Seksi 'Tanggapan Keluh Kesan Terbaru' */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <ScrollWordTitle
              as="h2"
              text={
                canViewRawComplaints
                  ? 'Keluh Kesan Terbaru'
                  : 'Tanggapan Keluh Kesan Terbaru'
              }
              className="text-3xl font-extrabold text-on-surface"
            />
            {!canViewRawComplaints && (
              <p className="text-xs text-secondary mt-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary" />
                <span>
                  Isi laporan siswa bersifat rahasia (hanya Guru &amp; OSIS). Siswa melihat tanggapan resmi yang sudah disahkan.
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate('keluh-kesan')}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold px-4 py-2 rounded-lg transition-colors self-start sm:self-auto"
          >
            <PencilLine className="w-4 h-4" />
            <span>Tulis Keluh Kesan</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
          {recentAspirations.map((asp, index) => (
            <motion.div
              key={asp.id}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => navigate('keluh-kesan')}
              className={`bg-secondary-fixed/60 hover:bg-secondary-fixed/80 text-on-secondary-fixed rounded-2xl sm:rounded-[20px] p-3.5 sm:p-6 shadow-sm flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer transition-colors ${
                index === 2 && recentAspirations.length === 3 ? 'col-span-2 md:col-span-1' : ''
              }`}
            >
              <div className="flex flex-col gap-2 sm:gap-3">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-xs font-bold">
                  <span className="text-on-secondary-fixed truncate">
                    {asp.category === 'osis' ? 'OSIS' : 'Pembelajaran'} · {asp.topic}
                  </span>
                  <span
                    className={
                      asp.status === 'selesai'
                        ? 'text-leaf-green'
                        : asp.status === 'diproses'
                        ? 'text-voice-blue'
                        : 'text-tertiary'
                    }
                  >
                    {asp.status === 'selesai'
                      ? 'Selesai'
                      : asp.status === 'diproses'
                      ? 'Diproses'
                      : asp.status === 'diterima'
                      ? 'Diterima'
                      : asp.status === 'menunggu_pengesahan_guru'
                      ? 'Pengesahan Guru'
                      : 'Menunggu'}
                  </span>
                </div>
                {canViewRawComplaints ? (
                  <p className="text-xs sm:text-base leading-relaxed line-clamp-4 sm:line-clamp-none">
                    “{asp.message}”
                  </p>
                ) : (
                  <p className="text-xs sm:text-base leading-relaxed line-clamp-4 sm:line-clamp-none">
                    <span className="font-bold block text-[10px] sm:text-xs uppercase tracking-wider text-primary mb-1">
                      Tanggapan Resmi Sekolah:
                    </span>
                    “{asp.officialResponse?.message}”
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 pt-1.5 sm:pt-2 text-[10px] sm:text-xs font-bold text-on-secondary-fixed-variant">
                {canViewRawComplaints ? (
                  <>
                    {asp.isAnonymous ? (
                      <UserX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-secondary shrink-0" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-secondary shrink-0" />
                    )}
                    <span className="truncate">{asp.authorLabel}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-leaf-green shrink-0" />
                    <span className="truncate">
                      {asp.officialResponse?.responderRole} · Disahkan Guru
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Seksi 'Kalender Momen' */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <ScrollWordTitle
            as="h2"
            text="Kalender Momen"
            className="text-3xl font-extrabold text-on-surface"
          />
          <button
            type="button"
            onClick={() => navigate('kalender')}
            className="inline-flex items-center gap-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-bold px-4 py-2 rounded-lg transition-colors self-start sm:self-auto"
          >
            <span>Lihat Kalender Lengkap</span>
            <CalendarDays className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {timelineMoments.map((m) => {
            const isBday = m.type === 'ulang-tahun';
            return (
              <motion.button
                key={m.id}
                type="button"
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => navigate('kalender', { momentId: m.id })}
                className={`rounded-2xl sm:rounded-[20px] p-3.5 sm:p-6 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3 sm:gap-4 text-left ${
                  isBday
                    ? 'bg-primary-fixed text-on-primary-fixed'
                    : 'bg-tertiary text-on-tertiary'
                }`}
              >
                <div className="flex flex-col items-center justify-center shrink-0">
                  <span className="text-2xl sm:text-4xl font-extrabold leading-none tabular-nums">
                    {m.day}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90 mt-1">
                    {m.monthName.slice(0, 3)}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span
                    className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate ${
                      isBday ? 'text-primary' : 'opacity-80'
                    }`}
                  >
                    {isBday
                      ? 'Ulang Tahun'
                      : m.type === 'islam'
                      ? 'Hari Besar Islam'
                      : m.type === 'festival'
                      ? 'Agenda Sekolah'
                      : 'Hari Nasional'}
                  </span>
                  <h3 className="text-sm sm:text-lg font-bold line-clamp-2 leading-snug mt-0.5">
                    {m.title}
                  </h3>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 6. Pengumuman Mading */}
      <section className="bg-surface-container-lowest rounded-[24px] p-4 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 sm:mb-6 border-b border-surface-container gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-leaf-tint flex items-center justify-center text-leaf-green shrink-0">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <ScrollWordTitle
                as="h2"
                text="Pengumuman Mading"
                className="text-xl font-bold text-on-surface"
              />
              <p className="text-sm text-secondary">
                Informasi resmi dari tim redaksi mading &amp; OSIS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('keluh-kesan')}
            className="inline-flex items-center gap-1 text-sm font-bold text-leaf-green hover:underline self-start sm:self-auto"
          >
            <span>Sampaikan Ide Acara</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-1 gap-3 sm:gap-4">
          {announcements.map((ann) => (
            <motion.div
              key={ann.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="p-3.5 sm:p-5 rounded-2xl bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-bold">
                  <span
                    className={
                      ann.accent === 'green'
                        ? 'text-leaf-green'
                        : 'text-voice-blue'
                    }
                  >
                    {ann.category}
                  </span>
                  <span className="text-secondary">·</span>
                  <span className="text-secondary">{ann.dateBadge}</span>
                </div>
                <h3 className="text-sm sm:text-lg font-bold text-on-surface leading-snug line-clamp-2 md:line-clamp-none">
                  {ann.title}
                </h3>
                <p className="text-xs sm:text-sm text-secondary line-clamp-3 md:line-clamp-none">
                  {ann.description}
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => navigate('unggah-karya')}
                className="shrink-0 self-start md:self-center px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-surface-container-lowest hover:bg-primary hover:text-on-primary text-xs sm:text-sm font-bold text-on-surface shadow-xs transition-colors"
              >
                Ikuti Sekarang
              </motion.button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
