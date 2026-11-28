import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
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

export function KeluhKesanPage() {
  const {
    aspirations,
    currentUser,
    hasOsisAccess,
    hasPembinaAccess,
    navigate,
    addAspiration,
    deleteAspiration,
    toggleSupportAspiration,
    openReportModal,
    showToast,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const canViewRawComplaints = hasOsisAccess || hasPembinaAccess;

  const [category, setCategory] = useState<AspirationCategory>('pembelajaran');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);

  const [feedFilter, setFeedFilter] = useState<'all' | 'pembelajaran' | 'osis' | 'mine'>('all');
  const [sortBy, setSortBy] = useState<'terbaru' | 'dukungan'>('terbaru');

  useGsapScrollContainers(pageRef, [feedFilter, sortBy]);

  const [confirmDeleteAspId, setConfirmDeleteAspId] = useState<string | null>(null);
  const [bkModalOpen, setBkModalOpen] = useState(false);
  const [bkTopic, setBkTopic] = useState('Konsultasi Pribadi & Belajar');
  const [bkMessage, setBkMessage] = useState('');

  // Publicly visible items for students: ONLY items whose official response has been approved by Guru
  const visiblePool = useMemo(() => {
    if (canViewRawComplaints) return aspirations;
    return aspirations.filter((a) => a.officialResponse?.approvedByGuru === true);
  }, [aspirations, canViewRawComplaints]);

  const counts = useMemo(() => {
    return {
      all: visiblePool.length,
      pembelajaran: visiblePool.filter((a) => a.category === 'pembelajaran').length,
      osis: visiblePool.filter((a) => a.category === 'osis').length,
      mine: aspirations.filter((a) => a.authorId === currentUser.id).length,
    };
  }, [visiblePool, aspirations, currentUser.id]);

  const filteredAspirations = useMemo(() => {
    const base =
      feedFilter === 'mine'
        ? aspirations.filter((a) => a.authorId === currentUser.id)
        : visiblePool.filter((item) => {
            if (feedFilter === 'all') return true;
            return item.category === feedFilter;
          });

    if (sortBy === 'dukungan') {
      return [...base].sort((a, b) => b.supportsCount - a.supportsCount);
    }
    return base;
  }, [aspirations, visiblePool, feedFilter, sortBy, currentUser.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      showToast('Mohon isi pesan keluh kesan terlebih dahulu.', 'error');
      return;
    }
    addAspiration({
      category,
      topic,
      message,
      isAnonymous,
    });
    setTopic('');
    setMessage('');
  };

  const handleSendBk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bkMessage.trim()) return;
    setBkModalOpen(false);
    setBkMessage('');
    showToast('Pesan rahasia Anda diteruskan ke Ruang Konseling Guru BK. Balasan akan dikirim via email sekolah.');
  };

  const statusBadge = (status: string) => {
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
        return { label: 'Terkirim ke Guru & OSIS', cls: 'bg-surface-container text-secondary' };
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
              <p className="text-base sm:text-lg text-secondary leading-relaxed">
                Sampaikan masukan untuk pembelajaran atau OSIS dengan aman. Keluh kesah hanya dapat dibaca oleh Guru &amp;
                OSIS, sedangkan tanggapan resminya dapat dilihat seluruh siswa.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start lg:self-auto bg-surface-container-low px-4 py-2.5 rounded-xl shadow-xs text-secondary text-xs">
              <Lock className="w-4 h-4 text-primary-container shrink-0" />
              <span>
                <strong className="text-on-surface">
                  {canViewRawComplaints ? 'Akses Guru / OSIS Aktif' : 'Kerahasiaan Terjaga'}
                </strong>{' '}
                · {canViewRawComplaints ? 'Isi laporan penuh terlihat' : 'Hanya tanggapan resmi yang tampil publik'}
              </span>
            </div>
          </div>
        </header>
      </MotionCover>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Form (5 cols) */}
        <aside className="lg:col-span-5 w-full lg:sticky lg:top-20">
          <div className="bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] p-6 shadow-sm flex flex-col gap-4 relative overflow-hidden border border-surface-container">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary-container" />
            <div>
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-primary-container" />
                <h2 className="font-display text-2xl font-bold text-on-surface tracking-tight">Kirimkan Suaramu</h2>
              </div>
              <p className="text-sm text-secondary mt-1">
                Aspirasi kamu hanya dapat dibaca oleh Pengurus OSIS dan Guru Pembina. Setelah disahkan Guru, tanggapannya
                akan dipajang untuk seluruh siswa.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Category Segmented Buttons */}
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-on-surface">
                  Pilih Kategori <span className="text-primary-container">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container-low rounded-xl">
                  <button
                    type="button"
                    onClick={() => setCategory('pembelajaran')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                      category === 'pembelajaran'
                        ? 'bg-surface-container-lowest text-on-primary-container shadow-sm'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <BookOpen
                      className={`w-4 h-4 ${
                        category === 'pembelajaran' ? 'text-primary-container' : 'text-secondary'
                      }`}
                    />
                    Pembelajaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('osis')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                      category === 'osis'
                        ? 'bg-surface-container-lowest text-on-primary-container shadow-sm'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <Users
                      className={`w-4 h-4 ${category === 'osis' ? 'text-primary-container' : 'text-secondary'}`}
                    />
                    OSIS
                  </button>
                </div>
              </div>

              {/* Optional Topic */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-bold text-on-surface" htmlFor="topic-input">
                  Mata Pelajaran atau Program OSIS{' '}
                  <span className="font-normal text-secondary text-xs">(Opsional)</span>
                </label>
                <input
                  id="topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Matematika Wajib, Classmeeting, Sarpras Lab..."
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
                  placeholder="Tuliskan aspirasi atau keluhan secara jujur dan santun..."
                  className="w-full p-3.5 bg-surface-container-low focus:bg-surface-container-lowest rounded-xl text-sm text-on-surface placeholder:text-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary-container transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Anonymous Toggle */}
              <div className="p-3.5 bg-surface-container-low rounded-xl flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <EyeOff className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-bold text-on-surface">Sembunyikan Nama (Anonim)</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-surface-variant rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-container" />
                  </label>
                </div>
                <p className="text-xs text-secondary leading-snug">
                  Semua isi keluh kesah siswa tidak ditampilkan ke siswa lain. Mengaktifkan anonim juga menyembunyikan
                  namamu dari daftar pengirim di panel OSIS &amp; Guru.
                </p>
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-lg text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim ke Guru &amp; OSIS</span>
              </motion.button>

              <div className="flex items-start gap-2 pt-1">
                <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <p className="text-xs text-secondary leading-tight">
                  Harap perhatikan etika berbahasa, tidak mencemarkan nama baik, dan tidak mengandung unsur SARA maupun
                  perundungan.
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
              {canViewRawComplaints ? (
                <span>
                  <strong className="text-on-surface">Mode Pembina / OSIS Aktif:</strong> Anda dapat melihat seluruh isi
                  keluh kesah siswa di bawah ini. Untuk menyusun tanggapan atau mengesahkannya ke publik, buka{' '}
                  <button
                    type="button"
                    onClick={() => navigate(hasPembinaAccess ? 'pembina' : 'moderasi-osis')}
                    className="text-primary font-bold hover:underline"
                  >
                    {hasPembinaAccess ? 'Panel Pembina & Guru' : 'Dashboard Moderasi OSIS'}
                  </button>
                  .
                </span>
              ) : (
                <span>
                  <strong className="text-on-surface">Papan Tanggapan Resmi:</strong> Demi privasi siswa, isi keluh kesah
                  hanya dapat dibaca oleh <strong>Guru &amp; OSIS</strong>. Siswa dapat melihat{' '}
                  <strong>tanggapan resmi yang telah disahkan</strong> di bawah ini, atau memantau kiriman sendiri pada
                  tab <strong>Keluh Kesan Saya</strong>.
                </span>
              )}
            </div>
          </div>

          {/* Feed Control Bar */}
          <div className="bg-surface-container-lowest p-2 rounded-xl shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border border-surface-container">
            <div className="flex items-center gap-1 overflow-x-auto p-1">
              {[
                {
                  key: 'all' as const,
                  label: canViewRawComplaints
                    ? `Semua (${counts.all})`
                    : `Tanggapan Resmi (${counts.all})`,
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer tabular-nums ${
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
                className="bg-transparent text-xs font-bold text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option value="terbaru">Terbaru</option>
                <option value="dukungan">Paling Banyak Didukung</option>
              </select>
            </div>
          </div>

          {/* Feed Cards */}
          <div className="flex flex-col gap-4">
            {filteredAspirations.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-10 text-center border border-surface-container">
                <p className="font-display text-lg font-bold text-on-surface">
                  {feedFilter === 'mine'
                    ? 'Kamu belum mengirim keluh kesah'
                    : 'Belum ada tanggapan resmi pada kategori ini'}
                </p>
                <p className="text-sm text-secondary mt-1">
                  Tulis aspirasimu di panel sebelah kiri. Keluhan akan ditinjau oleh Guru &amp; OSIS.
                </p>
              </div>
            ) : (
              filteredAspirations.map((item) => {
                const isMine = item.authorId === currentUser.id;
                const canReadRawItem = canViewRawComplaints || isMine;
                const badge = statusBadge(item.status);
                const hasApprovedResponse = item.officialResponse?.approvedByGuru === true;

                return (
                  <article
                    key={item.id}
                    className="bg-[#f0f4ff] rounded-[20px] p-6 shadow-sm flex flex-col gap-3.5 transition-all hover:shadow-md"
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
                        <span className="bg-[#ebf1ff] text-[#2f6bff] text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide">
                          {item.category === 'pembelajaran' ? 'Pembelajaran' : 'OSIS'}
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
                        <button
                          type="button"
                          aria-label="Laporkan tanggapan"
                          onClick={() => openReportModal('keluh-kesan', item.id, `Aspirasi: ${item.topic}`)}
                          className="text-secondary hover:text-primary-container transition-colors p-1.5 rounded-lg hover:bg-white/70 cursor-pointer"
                          title="Laporkan konten"
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Author & Raw Message: ONLY visible to Guru, OSIS, or the author in "Keluh Kesan Saya" */}
                    {canReadRawItem ? (
                      <>
                        <div className="flex items-center gap-2 text-secondary text-xs">
                          {item.isAnonymous ? (
                            <EyeOff className="w-4 h-4 text-secondary shrink-0" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-primary-container shrink-0" />
                          )}
                          <span className="font-semibold text-on-surface">{item.authorLabel}</span>
                          <span>·</span>
                          <time>{item.timestampLabel}</time>
                          {!canViewRawComplaints && (
                            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-secondary">
                              <Lock className="w-3 h-3" /> Hanya terlihat olehmu, Guru &amp; OSIS
                            </span>
                          )}
                        </div>
                        <p className="text-base text-on-surface leading-relaxed">“{item.message}”</p>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-secondary bg-white/70 px-3 py-2 rounded-lg">
                        <Lock className="w-3.5 h-3.5 text-primary-container shrink-0" />
                        <span>
                          Isi keluh kesah siswa dirahasiakan (hanya dapat dibaca oleh Guru &amp; OSIS).
                        </span>
                      </div>
                    )}

                    {/* Footer Action Row */}
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSupportAspiration(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                          item.supportedByMe
                            ? 'bg-[#2f6bff] text-white'
                            : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Dukung ({item.supportsCount})</span>
                      </button>
                      {(!item.officialResponse || (!canViewRawComplaints && !hasApprovedResponse)) && (
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${badge.cls}`}>
                          {badge.label}
                        </span>
                      )}
                    </div>

                    {/* Official Response Box: visible to students ONLY if approvedByGuru === true, or visible as draft to Guru/OSIS */}
                    {item.officialResponse && (hasApprovedResponse || canViewRawComplaints) && (
                      <div className="bg-surface-container-lowest rounded-xl p-4 mt-1 shadow-xs flex flex-col gap-2 border border-[#dce6ff]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <span className="text-xs font-bold text-on-surface">
                              {item.officialResponse.responderRole} ({item.officialResponse.responderName})
                            </span>
                            {hasApprovedResponse ? (
                              <span className="text-[11px] font-bold text-leaf-green bg-[#e7f6ec] px-2 py-0.5 rounded-md">
                                Disahkan Guru Pembina
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold text-[#986d00] bg-[#fff7e6] px-2 py-0.5 rounded-md">
                                Draf OSIS · Belum Tayang ke Siswa
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-secondary">{item.officialResponse.respondedAt}</span>
                        </div>
                        <p className="text-sm text-on-surface leading-normal">{item.officialResponse.message}</p>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Sensitif / Ruang Curhat BK Banner */}
          <div className="bg-surface-container-low rounded-[20px] p-5 flex flex-col sm:flex-row items-center justify-between gap-4 mt-1">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0 text-primary-container shadow-xs">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">
                  Punya keluhan yang bersifat sensitif atau pribadi?
                </h4>
                <p className="text-xs text-secondary mt-0.5">
                  Layanan konseling Guru BK tersedia secara privat melalui Ruang Curhat Siswa.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBkModalOpen(true)}
              className="shrink-0 bg-surface-container-lowest hover:bg-surface-container-high text-on-surface text-xs font-bold px-4 py-2.5 rounded-lg transition-all shadow-xs cursor-pointer"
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
              <h3 className="font-display text-lg font-bold text-on-surface">Tarik &amp; Hapus Keluh Kesan?</h3>
              <button
                type="button"
                onClick={() => setConfirmDeleteAspId(null)}
                className="p-1.5 rounded-full hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <p className="text-sm text-secondary">
              Aspirasi yang sudah dihapus tidak dapat dikembalikan dan akan hilang dari antrean Guru &amp; OSIS.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteAspId(null)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-secondary hover:bg-surface-container cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteAspiration(confirmDeleteAspId);
                  setConfirmDeleteAspId(null);
                }}
                className="px-4 py-2 rounded-lg text-sm font-bold bg-error text-white hover:bg-error/90 cursor-pointer"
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
                <h3 className="font-display text-lg font-bold text-on-surface">Ruang Curhat Privat Guru BK</h3>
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
              Pesan ini hanya dapat dibaca oleh Guru Bimbingan Konseling (Bu Sari Wulandari, S.Pd.) dan tidak muncul di
              mading publik.
            </p>
            <form onSubmit={handleSendBk} className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Topik Konseling</label>
                <select
                  value={bkTopic}
                  onChange={(e) => setBkTopic(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                >
                  <option>Konsultasi Pribadi &amp; Belajar</option>
                  <option>Laporan Perundungan / Kenyamanan Kelas</option>
                  <option>Jadwal Tatap Muka Ruang BK</option>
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
                  className="w-full p-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBkModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-secondary hover:bg-surface-container cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-primary-container text-white hover:bg-primary cursor-pointer"
                >
                  Kirim Privat ke BK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
