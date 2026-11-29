import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Cake,
  Heart,
  Image as ImageIcon,
  Mail,
  Palette,
  PenTool,
  Share2,
  X,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

export function ProfilTemanPage() {
  const {
    users,
    artworks,
    moments,
    friendProfileId,
    currentUser,
    hasPembinaAccess,
    hasBkAccess,
    navigate,
    openDetailModal,
    toggleLikeArtwork,
    addBirthdayWish,
    showToast,
  } = useMading();

  const friend = useMemo(() => {
    if (!friendProfileId) return null;
    return (
      users.find((u) => u.id === friendProfileId) ||
      (currentUser && friendProfileId === currentUser.id ? currentUser : null)
    );
  }, [users, friendProfileId, currentUser]);

  const canViewTarget = Boolean(
    currentUser &&
      friend &&
      (friend.id === currentUser.id || hasPembinaAccess || hasBkAccess)
  );

  const friendArtworks = useMemo(() => {
    if (!friend) return [];
    return artworks.filter((a) => a.authorId === friend.id && a.status === 'tayang');
  }, [artworks, friend]);

  const pageRef = useRef<HTMLDivElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [senderLabel, setSenderLabel] = useState(
    currentUser ? `${currentUser.nickname} (${currentUser.classGrade})` : ''
  );
  const [warmMessage, setWarmMessage] = useState('');
  useGsapScrollContainers(pageRef, [categoryFilter, friend?.id || 'none', canViewTarget]);

  if (!canViewTarget || !friend) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-lg border border-surface-container text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-error-container text-error flex items-center justify-center">
            <X className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-on-surface">
            Profil Siswa Bersifat Pribadi
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Sesuai kebijakan privasi SMK BM AL IKHLAS, akun dan profil siswa terisolasi per pemilik dan tidak dapat dibuka atau diintip oleh pengguna lain.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container text-white text-sm font-bold cursor-pointer"
            >
              Kembali ke Beranda
            </button>
            <button
              type="button"
              onClick={() => navigate('karya')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm font-bold cursor-pointer"
            >
              Jelajahi Galeri Karya
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredArtworks = useMemo(() => {
    if (categoryFilter === 'all') return friendArtworks;
    return friendArtworks.filter((a) => a.category === categoryFilter);
  }, [friendArtworks, categoryFilter]);

  const totalLikes = friendArtworks.reduce((sum, a) => sum + a.likes, 0);

  const categoriesAvailable = useMemo(() => {
    const counts = new Map<string, number>();
    friendArtworks.forEach((a) => {
      counts.set(a.category, (counts.get(a.category) || 0) + 1);
    });
    return Array.from(counts.entries());
  }, [friendArtworks]);

  const handleCopyProfile = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showToast(`Tautan profil ${friend.name} berhasil disalin!`);
  };

  const handleCopyArtwork = (title: string) => {
    navigator.clipboard?.writeText(`${window.location.href}#${encodeURIComponent(title)}`).catch(() => {});
    showToast(`Tautan karya "${title}" berhasil disalin!`);
  };

  const handleSendWarmMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warmMessage.trim()) return;
    const friendMoment = moments.find((m) => m.studentId === friend.id);
    if (friendMoment) {
      addBirthdayWish(friendMoment.id, warmMessage);
    } else {
      showToast(`Pesan hangat berhasil dikirim untuk ${friend.nickname}!`);
    }
    setWarmMessage('');
    setMessageModalOpen(false);
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-bold text-secondary">
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="hover:text-primary transition-colors cursor-pointer"
        >
          Beranda
        </button>
        <span className="text-secondary/40">/</span>
        <button
          type="button"
          onClick={() => navigate('karya')}
          className="hover:text-primary transition-colors cursor-pointer"
        >
          Karya Siswa
        </button>
        <span className="text-secondary/40">/</span>
        <span className="text-on-surface">Profil {friend.name}</span>
      </nav>

      {/* Public Profile Editorial Header Card */}
      <MotionCover delay={0.05}>
      <section className="w-full bg-surface-container-lowest rounded-2xl rounded-tr-[48px] p-6 lg:p-8 shadow-sm relative overflow-hidden border border-surface-container">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-container via-tertiary-fixed-dim to-secondary-container" />

        <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
          {/* Left Side */}
          <div className="flex flex-col sm:flex-row items-start gap-5 max-w-2xl">
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-full bg-tertiary-fixed flex items-center justify-center shadow-inner overflow-hidden">
                {friend.avatarUrl ? (
                  <img src={friend.avatarUrl} alt={friend.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-2xl font-extrabold text-tertiary">{friend.avatarInitials}</span>
                )}
              </div>
              <div
                className="absolute -bottom-1 -right-1 bg-surface-container-lowest rounded-full p-0.5 shadow-sm"
                title="Siswa Aktif Terverifikasi OSIS"
              >
                <BadgeCheck className="w-5 h-5 text-primary-container" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <ScrollWordTitle
                  as="h1"
                  immediate
                  stagger={0.055}
                  text={friend.name}
                  className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface"
                />
                <span className="px-2.5 py-0.5 rounded-md bg-surface-container text-secondary text-xs font-bold">
                  {friend.isActive ? 'Siswa Aktif' : 'Nonaktif'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-fixed text-xs font-bold">
                  {friend.classGrade}
                </span>
                {friend.interest && (
                  <span className="px-2.5 py-1 rounded-md bg-surface-container-low text-secondary text-xs font-semibold">
                    {friend.interest}
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base text-secondary mt-0.5 leading-relaxed">{friend.bio}</p>

              {friend.birthdayOptIn && (
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary-fixed text-primary text-xs font-bold">
                    <Cake className="w-4 h-4" />
                    <span>
                      Ulang tahun: {friend.birthDay} {friend.birthMonth}
                    </span>
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMessageModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg text-sm font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Heart className="w-4 h-4 text-primary-container" />
                  <span>Titip Pesan Hangat</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyProfile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-surface-container-lowest hover:bg-surface-container-low text-secondary rounded-lg text-xs font-bold shadow-xs border border-surface-container transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Bagikan Profil</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Side Stats */}
          <div className="flex sm:flex-row lg:flex-col gap-3 w-full lg:w-56 shrink-0 tabular-nums">
            <div className="flex-1 bg-surface-container-low rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-xs font-bold">Karya Tayang</span>
                <Palette className="w-4 h-4 text-tertiary" />
              </div>
              <div className="mt-2">
                <span className="font-display text-4xl font-extrabold text-on-surface leading-none">
                  {friendArtworks.length}
                </span>
                <p className="text-xs text-secondary mt-1">Disetujui Redaksi OSIS</p>
              </div>
            </div>

            <div className="flex-1 bg-surface-container-low rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-xs font-bold">Apresiasi Teman</span>
                <Heart className="w-4 h-4 text-primary-container fill-primary-container" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold text-on-surface leading-none">{totalLikes}</span>
                  <span className="text-xs text-secondary">suka</span>
                </div>
                <p className="text-xs text-secondary mt-1">Dari seluruh karya mading</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      </MotionCover>

      {/* Portfolio Section */}
      <section className="flex flex-col gap-4 mt-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-primary-container text-xs font-bold uppercase tracking-wider mb-1">
              <ImageIcon className="w-4 h-4" />
              <span>Portofolio Siswa</span>
            </div>
            <ScrollWordTitle
              as="h2"
              className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight"
              segments={[
                { text: 'Karya' },
                { text: 'oleh' },
                { text: friend.nickname, className: 'text-primary-container' },
              ]}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                categoryFilter === 'all'
                  ? 'bg-primary-container text-white'
                  : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
              }`}
            >
              Semua Karya ({friendArtworks.length})
            </button>
            {categoriesAvailable.map(([cat, count]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                  categoryFilter === cat
                    ? 'bg-primary-container text-white'
                    : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                }`}
              >
                {cat} ({count})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredArtworks.map((art) => (
            <motion.article
              key={art.id}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col bg-surface-container-lowest rounded-xl sm:rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group border border-surface-container"
            >
              <div
                onClick={() => openDetailModal(art.id)}
                className="relative w-full aspect-[4/5] bg-surface-container overflow-hidden cursor-pointer"
              >
                {art.imageUrl ? (
                  <ArtworkImage
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full p-3 sm:p-5 flex flex-col justify-center bg-surface-container-low">
                    <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-tertiary mb-1.5 sm:mb-2">
                      {art.category}
                    </p>
                    <p className="text-xs sm:text-sm italic text-on-surface leading-relaxed line-clamp-4 sm:line-clamp-5">
                      “{art.poemExcerpt || art.description}”
                    </p>
                  </div>
                )}
                <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                  <span className="px-1.5 sm:px-2.5 py-0.5 rounded-md bg-tertiary-fixed text-tertiary text-[10px] sm:text-xs font-bold shadow-xs">
                    {art.category}
                  </span>
                </div>
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
                  <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-surface-container-lowest/90 backdrop-blur text-leaf-green text-[10px] sm:text-[11px] font-bold shadow-xs">
                    Tayang
                  </span>
                </div>
              </div>

              <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2 sm:gap-3">
                <div onClick={() => openDetailModal(art.id)} className="cursor-pointer">
                  <p className="text-[11px] sm:text-xs text-secondary">{art.dateLabel}</p>
                  <h3 className="font-display text-sm sm:text-base font-bold text-on-surface mt-0.5 group-hover:text-primary transition-colors line-clamp-1">
                    {art.title}
                  </h3>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-surface-container-low">
                  <button
                    type="button"
                    onClick={() => toggleLikeArtwork(art.id)}
                    className={`flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      art.likedByMe ? 'text-primary-container' : 'text-secondary hover:text-primary-container'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${art.likedByMe ? 'fill-primary-container' : ''}`} />
                    <span>{art.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyArtwork(art.title)}
                    className="text-secondary hover:text-on-surface transition-colors cursor-pointer"
                    title="Bagikan Karya"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}

          {/* Collaboration CTA Slot */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between bg-surface-container-low rounded-2xl p-5 shadow-xs"
          >
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary mb-1">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-on-surface">Tertarik Berkolaborasi?</h3>
              <p className="text-sm text-secondary">
                {friend.nickname} membuka kesempatan kolaborasi komik strip &amp; zine mingguan edisi OSIS mendatang.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setMessageModalOpen(true)}
              className="mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-surface-container-lowest hover:bg-primary-container hover:text-white text-on-surface rounded-lg text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              <span>Ajak Kolaborasi Karya</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Modal Titip Pesan Hangat */}
      {messageModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setMessageModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary-container" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Titip Pesan untuk {friend.nickname}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMessageModalOpen(false)}
                className="text-secondary hover:text-on-surface p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-secondary mt-1">
              Kirim kata-kata apresiasi santun untuk karya seni {friend.name}. Pesan akan tampil di papan momen atau
              notifikasi teman.
            </p>
            <form onSubmit={handleSendWarmMessage} className="flex flex-col gap-3 mt-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Nama / Inisial Pengirim</label>
                <input
                  type="text"
                  required
                  value={senderLabel}
                  onChange={(e) => setSenderLabel(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Pesan Apresiasi</label>
                <textarea
                  rows={3}
                  required
                  value={warmMessage}
                  onChange={(e) => setWarmMessage(e.target.value)}
                  placeholder={`Karya gambarmu keren banget ${friend.nickname}! Yuk kolaborasi edisi mading bulan depan...`}
                  className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMessageModalOpen(false)}
                  className="px-4 py-2 text-secondary text-xs font-bold hover:text-on-surface cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-container hover:bg-primary text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  Kirim Apresiasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
