import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Heart,
  HeartHandshake,
  KeyRound,
  Lock,
  PartyPopper,
  Pin,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from './ArtworkImage';
import { ArtworkStatus } from '../types/mading';

function artworkStatusText(status: ArtworkStatus): string {
  switch (status) {
    case 'tayang':
      return 'Karya Terverifikasi';
    case 'menunggu_guru':
      return 'Menunggu Persetujuan Guru';
    case 'menunggu_osis':
      return 'Menunggu Kurasi OSIS';
    case 'menunggu_pengesahan_guru':
      return 'Menunggu Pengesahan Akhir Guru';
    case 'ditolak':
      return 'Perlu Revisi';
  }
}

export function GlobalModals() {
  const {
    artworks,
    currentUser,
    hasPembinaAccess,
    hasBkAccess,
    panelStatus,
    selectedArtworkId,
    closeDetailModal,
    toggleLikeArtwork,
    requestDeleteArtwork,
    deleteTargetArtworkId,
    cancelDeleteArtwork,
    confirmDeleteArtwork,
    reportTarget,
    openReportModal,
    closeReportModal,
    submitReport,
    wishModalTarget,
    closeWishModal,
    addBirthdayWish,
    openFriendProfile,
    panelAccessPrompt,
    closePanelAccessModal,
    claimPanelPassword,
    verifyPanelAccessCode,
    toasts,
  } = useMading();

  const [reportReason, setReportReason] = useState('');
  const [wishText, setWishText] = useState('');

  const [accessInput, setAccessInput] = useState('');
  const [confirmAccessInput, setConfirmAccessInput] = useState('');
  const [showAccessInput, setShowAccessInput] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [accessBusy, setAccessBusy] = useState(false);

  const selectedArtwork = artworks.find((a) => a.id === selectedArtworkId) || null;
  const deleteTarget = artworks.find((a) => a.id === deleteTargetArtworkId) || null;

  useEffect(() => {
    setAccessInput('');
    setConfirmAccessInput('');
    setAccessError(null);
    setShowAccessInput(false);
    setAccessBusy(false);
  }, [panelAccessPrompt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDetailModal();
        cancelDeleteArtwork();
        closeReportModal();
        closeWishModal();
        closePanelAccessModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    closeDetailModal,
    cancelDeleteArtwork,
    closeReportModal,
    closeWishModal,
    closePanelAccessModal,
  ]);

  const targetRole = panelAccessPrompt?.targetRole || 'osis';
  const isTargetConfigured = panelStatus[targetRole]?.configured;

  const handlePanelAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelAccessPrompt) return;
    setAccessError(null);

    if (!isTargetConfigured) {
      if (accessInput.trim().length < 6) {
        setAccessError('Kata sandi panel minimal 6 karakter.');
        return;
      }
      if (accessInput !== confirmAccessInput) {
        setAccessError('Konfirmasi kata sandi tidak sama.');
        return;
      }
      setAccessBusy(true);
      const res = await claimPanelPassword(
        panelAccessPrompt.targetRole,
        accessInput,
        panelAccessPrompt.targetRoute
      );
      setAccessBusy(false);
      if (!res.ok) {
        setAccessError(res.error || 'Gagal menetapkan kata sandi awal panel.');
      }
      return;
    }

    if (!accessInput.trim()) {
      setAccessError('Masukkan kata sandi akses panel.');
      return;
    }

    setAccessBusy(true);
    const res = await verifyPanelAccessCode(
      accessInput,
      panelAccessPrompt.targetRole,
      panelAccessPrompt.targetRoute
    );
    setAccessBusy(false);
    if (!res.ok) {
      setAccessError(res.error || 'Kata sandi akses tidak valid.');
    }
  };

  const canOpenSelectedCreatorProfile = Boolean(
    selectedArtwork &&
      currentUser &&
      (selectedArtwork.authorId === currentUser.id || hasPembinaAccess || hasBkAccess)
  );

  return (
    <>
      {/* 0. PANEL ACCESS PASSWORD MODAL (Tanpa menampilkan kode/hint) */}
      {panelAccessPrompt && (
        <div
          aria-modal="true"
          role="dialog"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm"
          onClick={closePanelAccessModal}
        >
          <div
            className="w-full max-w-[440px] bg-surface-container-lowest rounded-[24px] p-5 sm:p-7 shadow-2xl flex flex-col gap-4 border border-surface-container"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    targetRole === 'bk'
                      ? 'bg-emerald-50 text-leaf-green'
                      : targetRole === 'pembina'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : 'bg-primary-fixed text-on-primary-fixed'
                  }`}
                >
                  {targetRole === 'bk' ? (
                    <HeartHandshake className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container">
                    {isTargetConfigured ? 'Autentikasi Panel Pengelola' : 'Aktivasi Awal Kata Sandi Panel'}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-on-surface leading-tight">
                    {targetRole === 'bk'
                      ? 'Masuk Dashboard Guru BK'
                      : targetRole === 'pembina'
                      ? 'Masuk Panel Pembina / Guru'
                      : 'Masuk Panel Moderasi OSIS'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup modal akses"
                onClick={closePanelAccessModal}
                className="min-w-[36px] min-h-[36px] rounded-full hover:bg-surface-container text-secondary hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-secondary leading-relaxed">
              {targetRole === 'bk'
                ? 'Dashboard Guru BK melindungi data konseling dan keluh kesah sensitif siswa secara terisolasi. Masukkan kata sandi Guru BK untuk membuka.'
                : targetRole === 'pembina'
                ? 'Panel Guru Pembina memiliki otoritas menyetujui unggahan karya, mengesahkan kurasi OSIS, dan membaca keluh kesah umum siswa.'
                : 'Panel OSIS digunakan oleh pengurus resmi untuk mengkurasi karya siswa serta menyiapkan tanggapan keluh kesah umum.'}
            </p>

            {!isTargetConfigured && (
              <div className="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs leading-relaxed">
                Kata sandi panel ini belum dikonfigurasi. Tetapkan kata sandi baru minimal 6 karakter yang hanya diketahui oleh petugas resmi.
              </div>
            )}

            <form onSubmit={handlePanelAccessSubmit} className="flex flex-col gap-3">
              <div>
                <label
                  htmlFor="panel-access-code"
                  className="text-xs font-bold text-on-surface block mb-1.5"
                >
                  {isTargetConfigured ? 'Kata Sandi Akses' : 'Tetapkan Kata Sandi Baru'}{' '}
                  {targetRole === 'bk'
                    ? 'Guru BK'
                    : targetRole === 'pembina'
                    ? 'Pembina / Guru'
                    : 'Pengurus OSIS'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="panel-access-code"
                    type={showAccessInput ? 'text' : 'password'}
                    autoFocus
                    required
                    value={accessInput}
                    onChange={(e) => {
                      setAccessInput(e.target.value);
                      if (accessError) setAccessError(null);
                    }}
                    placeholder="Masukkan kata sandi..."
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAccessInput((v) => !v)}
                    aria-label="Lihat atau sembunyikan kata sandi"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface p-1 cursor-pointer"
                  >
                    {showAccessInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {!isTargetConfigured && (
                <div>
                  <label
                    htmlFor="panel-access-confirm"
                    className="text-xs font-bold text-on-surface block mb-1.5"
                  >
                    Konfirmasi Kata Sandi Panel
                  </label>
                  <input
                    id="panel-access-confirm"
                    type={showAccessInput ? 'text' : 'password'}
                    required
                    value={confirmAccessInput}
                    onChange={(e) => {
                      setConfirmAccessInput(e.target.value);
                      if (accessError) setAccessError(null);
                    }}
                    placeholder="Ulangi kata sandi baru..."
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              )}

              {accessError && (
                <p className="text-xs font-bold text-error flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{accessError}</span>
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closePanelAccessModal}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-sm font-bold text-secondary cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={accessBusy}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-sm font-bold shadow-xs cursor-pointer"
                >
                  {accessBusy
                    ? 'Memverifikasi...'
                    : isTargetConfigured
                    ? 'Buka Akses Panel'
                    : 'Simpan & Buka Panel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1. DETAIL KARYA MODAL */}
      {selectedArtwork && (
        <div
          aria-modal="true"
          role="dialog"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-on-surface/45 backdrop-blur-sm"
          onClick={closeDetailModal}
        >
          <div
            className="relative w-full max-w-[880px] bg-surface-container-lowest rounded-[24px] sm:rounded-[28px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup Modal"
              onClick={closeDetailModal}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-10 h-10 rounded-full bg-surface-container-lowest/90 hover:bg-surface-container text-on-surface flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Column: Image or Poem Showcase */}
            <div className="md:w-1/2 bg-surface-container-low p-4 sm:p-6 flex flex-col justify-between items-center">
              <div className="w-full flex items-center justify-between mb-3 text-secondary text-xs font-bold pr-10 md:pr-0">
                <span className="flex items-center gap-1.5">
                  <Pin className="w-4 h-4 text-tertiary" />
                  Mading SMK BM AL IKHLAS
                </span>
                <span className="text-secondary">
                  {artworkStatusText(selectedArtwork.status)}
                </span>
              </div>

              <div className="relative w-full aspect-[4/3] md:h-[360px] bg-surface-container-lowest rounded-2xl p-2.5 shadow-md flex items-center justify-center overflow-hidden">
                {selectedArtwork.category === 'Puisi' && !selectedArtwork.imageUrl ? (
                  <div className="w-full h-full rounded-xl bg-surface-container-low p-5 flex flex-col justify-center overflow-y-auto">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-3">
                      Naskah Puisi Siswa
                    </p>
                    <p className="text-sm sm:text-base italic text-on-surface leading-relaxed whitespace-pre-line">
                      {selectedArtwork.poemStanzas || selectedArtwork.poemExcerpt}
                    </p>
                  </div>
                ) : (
                  <ArtworkImage
                    src={selectedArtwork.imageUrl}
                    alt={selectedArtwork.title}
                    fallbackTitle={selectedArtwork.title}
                    className="w-full h-full object-cover rounded-xl"
                  />
                )}
              </div>

              <div className="w-full mt-3 sm:mt-4 bg-surface-container px-3.5 py-2.5 rounded-xl flex items-center justify-between text-secondary text-xs">
                <span>
                  {selectedArtwork.resolution || '2400 x 1800 px'} ·{' '}
                  {selectedArtwork.fileSize || '2.4 MB'}
                </span>
                <span className="font-bold text-primary flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Kurasi Guru &amp; OSIS
                </span>
              </div>
            </div>

            {/* Right Column: Info & Actions */}
            <div className="md:w-1/2 p-5 sm:p-8 flex flex-col justify-between overflow-y-auto">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-tertiary mb-2">
                  {selectedArtwork.category} · {selectedArtwork.dateLabel}
                </span>

                <h2 className="text-xl sm:text-2xl font-bold text-on-surface mb-4 leading-snug">
                  {selectedArtwork.title}
                </h2>

                {/* Creator Info Box (isolated: only owner or Pembina/BK can open profile) */}
                {canOpenSelectedCreatorProfile ? (
                  <button
                    type="button"
                    onClick={() => openFriendProfile(selectedArtwork.authorId)}
                    className="flex items-center justify-between bg-surface-container-low hover:bg-surface-container p-3 rounded-2xl mb-4 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {selectedArtwork.authorName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-on-surface truncate">
                            {selectedArtwork.authorName}
                          </span>
                          {selectedArtwork.authorId === currentUser?.id && (
                            <Sparkles className="w-4 h-4 text-primary shrink-0" />
                          )}
                        </div>
                        <span className="text-xs text-secondary block">
                          Kelas {selectedArtwork.authorClass} · Lihat Profil
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-leaf-green shrink-0">
                      {selectedArtwork.status === 'tayang'
                        ? 'Disahkan Guru & OSIS'
                        : artworkStatusText(selectedArtwork.status)}
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-2xl mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {selectedArtwork.authorName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-on-surface truncate block">
                          {selectedArtwork.authorName}
                        </span>
                        <span className="text-xs text-secondary block">
                          Kelas {selectedArtwork.authorClass}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-leaf-green shrink-0">
                      {selectedArtwork.status === 'tayang'
                        ? 'Disahkan Guru & OSIS'
                        : artworkStatusText(selectedArtwork.status)}
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h4 className="text-xs font-bold text-secondary uppercase tracking-wider mb-1.5">
                    Deskripsi Karya
                  </h4>
                  <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                    {selectedArtwork.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => {
                    void toggleLikeArtwork(selectedArtwork.id);
                  }}
                  className={`w-full min-h-[44px] py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all shadow-sm cursor-pointer ${
                    selectedArtwork.likedByMe
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-primary-fixed text-primary-container hover:bg-primary-fixed-dim/50'
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 ${
                      selectedArtwork.likedByMe ? 'fill-current' : ''
                    }`}
                  />
                  <span className="tabular-nums">
                    {selectedArtwork.likes} Disukai Siswa &amp; Guru
                  </span>
                </button>

                {currentUser &&
                  (selectedArtwork.authorId === currentUser.id || hasPembinaAccess) && (
                    <button
                      type="button"
                      onClick={() => requestDeleteArtwork(selectedArtwork.id)}
                      className="w-full min-h-[44px] bg-error-container/40 hover:bg-error-container text-error font-bold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus Karya Ini (Pemilik)</span>
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => {
                    closeDetailModal();
                    openReportModal(
                      'karya',
                      selectedArtwork.id,
                      selectedArtwork.title
                    );
                  }}
                  className="min-h-[40px] flex items-center justify-center gap-1.5 text-secondary hover:text-on-surface text-xs font-medium py-1.5 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Laporkan Konten / Pelanggaran Tata Tertib</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={cancelDeleteArtwork}
        >
          <div
            aria-modal="true"
            role="dialog"
            className="relative w-full max-w-[440px] bg-surface-container-lowest rounded-[20px] p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={cancelDeleteArtwork}
              className="absolute top-4 right-4 text-secondary hover:text-on-surface p-1 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-on-surface">Hapus karya ini?</h3>
              <p className="text-sm text-secondary mt-1 leading-relaxed">
                Karya “{deleteTarget.title}” akan hilang dari mading dan tidak bisa
                dikembalikan. Seluruh apresiasi yang telah terkumpul juga akan terhapus.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-container flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                <ArtworkImage
                  src={deleteTarget.imageUrl}
                  alt={deleteTarget.title}
                  fallbackTitle={deleteTarget.title}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate">
                  {deleteTarget.title}
                </p>
                <p className="text-xs text-secondary">
                  {deleteTarget.category} · {artworkStatusText(deleteTarget.status)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={cancelDeleteArtwork}
                className="h-11 px-4 rounded-[10px] bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  void confirmDeleteArtwork();
                }}
                className="h-11 px-5 rounded-[10px] bg-error hover:bg-on-error-container text-white text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REPORT CONTENT MODAL */}
      {reportTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={closeReportModal}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-[20px] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-error-container text-error flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-on-surface">
                    Laporkan Konten
                  </h3>
                  <p className="text-xs text-secondary truncate max-w-[240px]">
                    {reportTarget.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeReportModal}
                className="p-1 text-secondary hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reportReason.trim()) return;
                void submitReport(reportReason);
                setReportReason('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-bold text-on-surface mb-1.5">
                  Alasan Pelaporan Tata Tertib
                </label>
                <textarea
                  required
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Jelaskan dugaan pelanggaran (SARA, plagiasi, atau kalimat kurang santun)..."
                  className="w-full p-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeReportModal}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-low text-sm font-bold text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-error text-white text-sm font-bold hover:opacity-95 cursor-pointer"
                >
                  Kirim ke Tim Pengawas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. BIRTHDAY WISH MODAL */}
      {wishModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/40 backdrop-blur-sm"
          onClick={closeWishModal}
        >
          <div
            className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeWishModal}
              className="absolute top-4 right-4 text-secondary hover:text-on-surface p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-tertiary-fixed-dim/30 flex items-center justify-center text-on-surface">
                <PartyPopper className="w-5 h-5 text-tertiary" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-on-surface">
                  Kirim Ucapan Hangat
                </h4>
                <p className="text-xs text-secondary">
                  Untuk {wishModalTarget.name} ({wishModalTarget.roleLabel})
                </p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!wishText.trim()) return;
                void addBirthdayWish(wishModalTarget.momentId, wishText);
                setWishText('');
                closeWishModal();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">
                  Pesan Ucapan
                </label>
                <textarea
                  required
                  maxLength={200}
                  rows={4}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Tuliskan harapan dan doa terbaikmu..."
                  className="w-full p-3 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest border border-surface-container-high focus:outline-none focus:ring-2 focus:ring-primary-container text-sm text-on-surface resize-none"
                />
                <div className="flex justify-between text-xs text-secondary mt-1">
                  <span>Maksimal 200 karakter</span>
                  <span className="tabular-nums">{wishText.length}/200</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closeWishModal}
                  className="flex-1 h-11 rounded-[10px] bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-[10px] bg-primary-container hover:bg-primary text-on-primary text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Sekarang</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. TOAST NOTIFICATIONS */}
      <div className="fixed bottom-20 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-50 flex flex-col items-end gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto w-full sm:w-auto px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-sm font-medium sm:max-w-sm ${
                t.tone === 'error'
                  ? 'bg-error text-white'
                  : 'bg-inverse-surface text-inverse-on-surface'
              }`}
            >
              {t.tone === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-tertiary-fixed-dim shrink-0" />
              )}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
