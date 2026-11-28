import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Info, Mail, ShieldCheck, X } from 'lucide-react';
import { useMading } from '../context/MadingContext';

type FooterDialog = 'tentang' | 'tata-tertib' | 'hubungi' | null;

export function Footer() {
  const { navigate, route } = useMading();
  const [activeDialog, setActiveDialog] = useState<FooterDialog>(null);

  if (route === 'masuk') return null;

  return (
    <>
      <footer className="w-full bg-surface-container-low py-10 mt-auto border-t border-surface-container">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setActiveDialog('tentang')}
              className="text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Tentang Mading
            </button>
            <button
              type="button"
              onClick={() => setActiveDialog('tata-tertib')}
              className="text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Tata Tertib Unggahan
            </button>
            <button
              type="button"
              onClick={() => setActiveDialog('hubungi')}
              className="text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Hubungi OSIS
            </button>
          </div>
          <p className="text-sm text-on-surface-variant">
            © 2026 Mading SMK BM AL IKHLAS
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {activeDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
            onClick={() => setActiveDialog(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-lg bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setActiveDialog(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-secondary hover:text-on-surface transition-colors"
                aria-label="Tutup dialog"
              >
                <X className="w-5 h-5" />
              </motion.button>

            {activeDialog === 'tentang' && (
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-on-surface">
                  Tentang Mading SMK BM AL IKHLAS
                </h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Mading SMK BM AL IKHLAS adalah majalah dinding digital resmi SMK BM AL IKHLAS untuk memajang karya seni rupa, fotografi, puisi, dan kerajinan siswa, sekaligus menjadi saluran aspirasi serta perayaan momen sekolah yang aman dan terkurasi.
                </p>
                <div className="p-4 rounded-xl bg-surface-container-low text-xs text-secondary space-y-1">
                  <p className="font-bold text-on-surface">Redaksi &amp; Pengelola</p>
                  <p>Divisi Mading &amp; Jurnalistik OSIS · Didampingi Pembina Kesiswaan</p>
                </div>
              </div>
            )}

            {activeDialog === 'tata-tertib' && (
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-on-surface">
                  Tata Tertib Unggahan Mading
                </h3>
                <ol className="space-y-2.5 text-sm text-on-surface">
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low">
                    <span className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>Karya orisinal milik sendiri dan tidak melanggar hak cipta pihak lain.</span>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low">
                    <span className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>Tidak mengandung unsur SARA, ujaran kebencian, atau perundungan.</span>
                  </li>
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low">
                    <span className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>
                      Setiap unggahan disetujui Pembina/Guru terlebih dahulu lalu dikurasi OSIS dan disahkan sebelum tayang.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            {activeDialog === 'hubungi' && (
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-on-surface">
                  Hubungi Tim Redaksi OSIS
                </h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Punya pertanyaan seputar kurasi karya, lomba mading antarkelas, atau koreksi data siswa? Hubungi kami melalui kanal resmi sekolah:
                </p>
                <div className="space-y-2 text-sm">
                  <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                    <span className="text-secondary">Sekretariat OSIS</span>
                    <span className="font-bold text-on-surface">Gedung A, Lantai 2</span>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                    <span className="text-secondary">Surel Resmi</span>
                    <span className="font-bold text-primary">osis@smkbmalikhlas.sch.id</span>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setActiveDialog(null);
                    navigate('keluh-kesan');
                  }}
                  className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sampaikan Lewat Keluh Kesan</span>
                </motion.button>
              </div>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
