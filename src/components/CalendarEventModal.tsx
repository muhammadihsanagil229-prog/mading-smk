import React, { useEffect, useState } from 'react';
import { CalendarDays, MoonStar, Sparkles, X } from 'lucide-react';
import { MONTHS_2026 } from '../data/calendarMonths';
import { CalendarMoment } from '../types/mading';

interface CalendarEventModalProps {
  open: boolean;
  editingMoment?: CalendarMoment | null;
  defaultMonthIndex?: number;
  isPembina: boolean;
  onClose: () => void;
  onSave: (payload: {
    day: number;
    monthIndex: number;
    monthName: string;
    title: string;
    subtitle: string;
    type: 'nasional' | 'islam' | 'festival';
  }) => void;
}

export function CalendarEventModal({
  open,
  editingMoment,
  defaultMonthIndex = 10,
  isPembina,
  onClose,
  onSave,
}: CalendarEventModalProps) {
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('15');
  const [monthIndex, setMonthIndex] = useState(defaultMonthIndex);
  const [type, setType] = useState<'nasional' | 'islam' | 'festival'>('nasional');
  const [subtitle, setSubtitle] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingMoment) {
      setTitle(editingMoment.title);
      setDay(String(editingMoment.day));
      setMonthIndex(editingMoment.monthIndex);
      setType(
        editingMoment.type === 'islam' || editingMoment.type === 'festival'
          ? editingMoment.type
          : 'nasional'
      );
      setSubtitle(editingMoment.subtitle);
    } else {
      setTitle('');
      setDay('15');
      setMonthIndex(defaultMonthIndex);
      setType('nasional');
      setSubtitle('');
    }
  }, [open, editingMoment, defaultMonthIndex]);

  if (!open) return null;

  const selectedMonth = MONTHS_2026[monthIndex] || MONTHS_2026[0];
  const maxDays = selectedMonth.daysInMonth;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const clampedDay = Math.min(maxDays, Math.max(1, parseInt(day, 10) || 1));
    onSave({
      day: clampedDay,
      monthIndex: selectedMonth.monthIndex,
      monthName: selectedMonth.name,
      title: title.trim(),
      subtitle:
        subtitle.trim() ||
        `${clampedDay} ${selectedMonth.name} 2026 · ${
          type === 'islam'
            ? 'Peringatan Hari Besar Islam'
            : type === 'nasional'
            ? 'Hari Besar Nasional'
            : 'Agenda Sekolah'
        }`,
      type,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-xl flex flex-col gap-4 border border-surface-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container">
              {isPembina ? 'Otoritas Langsung Guru Pembina' : 'Editor OSIS · Disahkan Guru'}
            </span>
            <h3 className="font-display text-lg font-extrabold text-on-surface">
              {editingMoment ? 'Edit Acara Kalender 2026' : 'Tambah Acara Kalender 2026'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container cursor-pointer"
          >
            <X className="w-4 h-4 text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-bold text-on-surface block mb-1">
              Nama Acara / Peringatan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pesantren Kilat & Lomba Kaligrafi"
              className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-on-surface block mb-1">
                Bulan (Jan–Des 2026)
              </label>
              <select
                value={monthIndex}
                onChange={(e) => setMonthIndex(Number(e.target.value))}
                className="w-full h-10 px-2.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none cursor-pointer"
              >
                {MONTHS_2026.map((m) => (
                  <option key={m.monthIndex} value={m.monthIndex}>
                    {m.name} 2026
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-on-surface block mb-1">
                Tanggal (1–{maxDays})
              </label>
              <input
                type="number"
                min={1}
                max={maxDays}
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-on-surface block mb-1.5">
              Kategori Acara
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'nasional' as const, label: 'Nasional', icon: CalendarDays },
                { key: 'islam' as const, label: 'Acara Islam', icon: MoonStar },
                { key: 'festival' as const, label: 'Sekolah', icon: Sparkles },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = type === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setType(opt.key)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? opt.key === 'islam'
                          ? 'bg-[#0f766e] text-white shadow-xs'
                          : opt.key === 'nasional'
                          ? 'bg-leaf-green text-white shadow-xs'
                          : 'bg-primary-container text-white shadow-xs'
                        : 'bg-surface-container-low text-secondary hover:bg-surface-container'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-on-surface block mb-1">
              Keterangan / Rangkaian Kegiatan
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Tanggal Hijriah, lokasi, dan catatan agenda..."
              className="w-full p-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
            />
          </div>

          {!isPembina && (
            <p className="text-[11px] text-secondary bg-surface-container-low p-2.5 rounded-lg">
              Perubahan acara oleh OSIS akan diteruskan ke Pembina/Guru untuk pengesahan sebelum tayang ke seluruh siswa.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-secondary hover:bg-surface-container rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold bg-primary-container text-white rounded-lg hover:bg-primary cursor-pointer shadow-xs"
            >
              {editingMoment
                ? isPembina
                  ? 'Simpan Perubahan'
                  : 'Simpan & Ajukan ke Guru'
                : isPembina
                ? 'Tambah & Sahkan'
                : 'Ajukan Acara ke Guru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
