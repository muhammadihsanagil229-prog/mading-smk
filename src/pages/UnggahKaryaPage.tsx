import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  Heart,
  ImagePlus,
  Lightbulb,
  Palette,
  Pin,
  Upload,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { LOCAL_IMAGES } from '../data/seedData';
import { ArtworkCategory } from '../types/mading';
import { ArtworkImage } from '../components/ArtworkImage';
import {
  MotionCard,
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const SAMPLE_PRESETS = [
  { label: 'Lukisan Gerbang Joglo', url: LOCAL_IMAGES.citraWarisan },
  { label: 'Sketsa Halaman Sekolah', url: LOCAL_IMAGES.halamanSekolah },
  { label: 'Ilustrasi Bangku Kelas', url: LOCAL_IMAGES.bangkuBelakang },
  { label: 'Foto Lapangan Basket', url: LOCAL_IMAGES.lapanganSore },
];

export function UnggahKaryaPage() {
  const { currentUser, addArtwork, navigate, showToast } = useMading();
  const pageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  useGsapScrollContainers(pageRef, []);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArtworkCategory>('Lukisan');
  const [description, setDescription] = useState('');
  const [poemText, setPoemText] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(LOCAL_IMAGES.halamanSekolah);
  const [fileName, setFileName] = useState('halaman_sekolah.jpg');
  const [fileSize, setFileSize] = useState('2,4 MB');
  const [copyrightChecked, setCopyrightChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-lg border border-surface-container text-center flex flex-col items-center gap-4">
          <h1 className="font-display text-2xl font-extrabold text-on-surface">
            Unggah Karya ke Mading
          </h1>
          <p className="text-sm text-secondary">
            Silakan masuk akun terlebih dahulu agar karyamu terhubung aman dengan identitas pribadimu.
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Ukuran berkas melebihi batas maksimal 10 MB.', 'error');
      return;
    }
    setFileName(file.name);
    setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Mohon isi judul karya terlebih dahulu.', 'error');
      return;
    }
    if (!copyrightChecked) {
      showToast('Mohon centang pernyataan keaslian karya.', 'error');
      return;
    }

    setSubmitting(true);
    const created = await addArtwork({
      title: title.trim(),
      category,
      description:
        description.trim() ||
        'Karya kreatif siswa yang diajukan untuk kurasi mading sekolah.',
      imageUrl: category === 'Puisi' ? undefined : imageUrl,
      poemStanzas: category === 'Puisi' ? poemText || description : undefined,
      fileSize,
      fileFormat: fileName.split('.').pop()?.toUpperCase() || 'PNG',
    });
    setSubmitting(false);

    if (created) {
      navigate('karya-saya');
    }
  };

  return (
    <div ref={pageRef} className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 py-8 lg:py-10">
      {/* Header & Breadcrumb */}
      <MotionCover delay={0.04} className="mb-8">
        <nav className="flex items-center gap-2 text-on-surface-variant text-xs font-bold mb-2">
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="hover:text-primary transition-colors"
          >
            Beranda
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-on-surface">Unggah Karya</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <ScrollWordTitle
              as="h1"
              immediate
              stagger={0.06}
              className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
              segments={[
                { text: 'Tempel' },
                { text: 'Karyamu' },
                { text: 'di' },
                { text: 'Mading', className: 'text-primary-container' },
              ]}
            />
            <p className="text-base text-on-surface-variant mt-1">
              Karya akan diperiksa Guru Pembina terlebih dahulu sebelum dikurasi
              tim OSIS untuk tayang di papan mading utama.
            </p>
          </div>
          <span className="text-xs font-bold text-on-surface-variant">
            Sesi Kurasi: Periode November 2026
          </span>
        </div>
      </MotionCover>

      {/* Main Asymmetrical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form */}
        <MotionCard
          interactive={false}
          className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 lg:p-8 shadow-sm"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {category !== 'Puisi' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-on-surface">
                    Berkas Karya Visual <span className="text-primary">*</span>
                  </label>
                  <span className="text-xs text-on-surface-variant">
                    Maks. 10 MB
                  </span>
                </div>

                <div className="bg-surface-container-low rounded-xl p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-inner">
                      <ArtworkImage
                        src={imageUrl}
                        alt="Pratinjau Berkas"
                        fallbackTitle={title}
                      />
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-on-surface truncate">
                          {fileName}
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-xs font-bold text-primary-container hover:underline shrink-0"
                        >
                          Ganti File
                        </button>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {fileSize} · Siap dikirim
                      </p>
                      <div className="w-full bg-surface-container-highest rounded-full h-1.5 mt-3 overflow-hidden">
                        <div className="bg-primary-container h-full rounded-full w-full" />
                      </div>
                      <div className="flex items-center gap-1 mt-1.5 text-xs font-medium text-tertiary">
                        <CheckCircle2 className="w-3.5 h-3.5 text-tertiary-container" />
                        <span>100% Siap Unggah</span>
                      </div>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-container">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-xs font-bold text-on-surface hover:bg-surface-container shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5 text-primary" />
                      <span>Pilih dari Perangkat</span>
                    </button>
                    {SAMPLE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setImageUrl(preset.url);
                          setFileName(
                            `${preset.label.toLowerCase().replace(/\s+/g, '_')}.jpg`
                          );
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          imageUrl === preset.url
                            ? 'bg-primary-fixed text-on-primary-fixed font-bold'
                            : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-on-surface">
                  Naskah Puisi Lengkap <span className="text-primary">*</span>
                </label>
                <textarea
                  rows={6}
                  value={poemText}
                  onChange={(e) => setPoemText(e.target.value)}
                  placeholder="Tuliskan bait-bait puisimu di sini..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary-container/40 resize-none"
                />
              </div>
            )}

            {/* Judul Karya */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="input-judul"
                  className="text-sm font-bold text-on-surface"
                >
                  Judul Karya <span className="text-primary">*</span>
                </label>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {title.length}/80
                </span>
              </div>
              <input
                id="input-judul"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tulis judul karya yang memikat..."
                className="w-full h-12 px-4 rounded-lg bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-base focus:outline-none focus:ring-2 focus:ring-primary-container/40"
              />
            </div>

            {/* Jenis Karya */}
            <div className="space-y-1.5">
              <label
                htmlFor="select-kategori"
                className="text-sm font-bold text-on-surface"
              >
                Jenis Karya <span className="text-primary">*</span>
              </label>
              <select
                id="select-kategori"
                value={category}
                onChange={(e) => setCategory(e.target.value as ArtworkCategory)}
                className="w-full h-12 px-4 rounded-lg bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-base focus:outline-none focus:ring-2 focus:ring-primary-container/40"
              >
                <option value="Lukisan">Lukisan Tradisional &amp; Cat Air</option>
                <option value="Gambar Digital">Ilustrasi &amp; Gambar Digital</option>
                <option value="Foto">Fotografi Sekolah</option>
                <option value="Puisi">Puisi &amp; Sastra</option>
                <option value="Kerajinan">Kriya &amp; Kerajinan Tangan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            {/* Deskripsi Singkat */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="input-deskripsi"
                  className="text-sm font-bold text-on-surface"
                >
                  Deskripsi Singkat{' '}
                  <span className="text-on-surface-variant font-normal">
                    (Opsional)
                  </span>
                </label>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {description.length}/200
                </span>
              </div>
              <textarea
                id="input-deskripsi"
                rows={3}
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan makna, media, atau pesan di balik karyamu..."
                className="w-full p-3.5 rounded-lg bg-surface-container-low focus:bg-surface-container-lowest text-on-surface text-base focus:outline-none focus:ring-2 focus:ring-primary-container/40 resize-none"
              />
            </div>

            {/* Copyright Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer select-none">
              <input
                type="checkbox"
                checked={copyrightChecked}
                onChange={(e) => setCopyrightChecked(e.target.checked)}
                className="mt-1 w-5 h-5 rounded accent-primary-container cursor-pointer shrink-0"
              />
              <span className="text-sm text-on-surface leading-snug">
                Saya menyatakan karya ini adalah{' '}
                <strong className="font-bold">karya asli buatan saya sendiri</strong>,
                menghormati norma sekolah, dan tidak melanggar hak cipta pihak mana
                pun.
              </span>
            </label>

            {/* Buttons */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('karya')}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-sm font-bold transition-colors"
              >
                Batal &amp; Kembali
              </button>
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="w-full sm:w-auto min-h-[44px] px-8 py-3 rounded-lg bg-primary-container hover:bg-primary disabled:opacity-60 text-on-primary text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Pin className="w-4 h-4" />
                <span>{submitting ? 'Mengirim...' : 'Tempel di Mading'}</span>
              </motion.button>
            </div>
          </form>
        </MotionCard>

        {/* Right Column: Live Sticky Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary-container" />
              <span className="text-sm font-bold text-on-surface uppercase tracking-wider">
                Pratinjau Kartu di Mading
              </span>
            </div>
            <span className="text-xs font-bold text-secondary">
              Pratinjau Langsung
            </span>
          </div>

          <MotionCover delay={0.1} className="relative bg-tertiary-fixed rounded-2xl rounded-tr-[48px] p-4 sm:p-5 shadow-md">
            {/* Pushpin Graphic */}
            <div className="absolute -top-3 left-8 w-6 h-6 rounded-full bg-primary-container shadow-md flex items-center justify-center z-10">
              <div className="w-2 h-2 rounded-full bg-on-primary" />
            </div>

            <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm p-4 flex flex-col">
              <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-high shadow-inner">
                {category === 'Puisi' ? (
                  <div className="w-full h-full bg-surface-container-low p-4 flex flex-col justify-center">
                    <p className="text-sm italic text-on-surface-variant line-clamp-5 leading-relaxed">
                      “{poemText || description || 'Tuliskan bait puisimu di formulir...'}”
                    </p>
                  </div>
                ) : (
                  <ArtworkImage
                    src={imageUrl}
                    alt={title}
                    fallbackTitle={title}
                  />
                )}
              </div>

              <div className="pt-4 flex flex-col">
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-tertiary flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5" />
                    {category}
                  </span>
                  <span className="text-secondary">Menunggu Persetujuan Guru</span>
                </div>
                <h2 className="text-xl font-bold text-on-surface line-clamp-1">
                  {title.trim() || 'Judul Karya'}
                </h2>
                <p className="text-sm text-on-surface-variant mt-1.5 line-clamp-2">
                  {description.trim() || 'Belum ada deskripsi singkat untuk karya ini.'}
                </p>

                <div className="w-full h-px bg-surface-container-high my-3.5" />

                <div className="flex items-center justify-between text-on-surface-variant text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold shrink-0">
                      {currentUser.avatarInitials}
                    </div>
                    <div className="truncate">
                      <span className="text-sm font-bold text-on-surface block truncate">
                        {currentUser.name}
                      </span>
                      <span className="text-xs text-on-surface-variant block">
                        {currentUser.classGrade} · Hari ini
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 font-bold tabular-nums">
                    <Heart className="w-4 h-4" />
                    <span>0 apresiasi</span>
                  </div>
                </div>
              </div>
            </div>
          </MotionCover>

          <div className="bg-surface-container rounded-xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0 text-primary-container">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-on-surface">
                Tips Kurasi OSIS
              </p>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Pastikan orientasi gambar tegak dan pencahayaan jelas. Karya yang
                lolos kurasi akan dipajang pada etalase utama mading minggu ini!
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
