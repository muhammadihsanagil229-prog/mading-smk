import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flag,
  Lock,
  MoonStar,
  Pin,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCircle,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import { CalendarEventModal } from '../components/CalendarEventModal';
import { MONTHS_2026, MONTH_NAME_TO_INDEX } from '../data/calendarMonths';
import { LOCAL_IMAGES } from '../data/seedData';
import { CalendarMoment, MomentType } from '../types/mading';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

type TypeFilter = 'semua' | MomentType;

export function KalenderMomenPage() {
  const {
    moments,
    wishes,
    users,
    currentUser,
    hasOsisAccess,
    hasPembinaAccess,
    hasBkAccess,
    requestPanelAccess,
    selectedMomentId,
    setSelectedMomentId,
    addBirthdayWish,
    deleteBirthdayWish,
    addCalendarMoment,
    updateCalendarMoment,
    deleteCalendarMoment,
    navigate,
    openFriendProfile,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const canEditCalendar = hasOsisAccess || hasPembinaAccess;

  const [monthCursor, setMonthCursor] = useState(10); // Default November 2026
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('semua');
  const [wishText, setWishText] = useState('');
  useGsapScrollContainers(pageRef, [monthCursor, typeFilter]);

  // Add/Edit Modal state (OSIS & Guru only)
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingMoment, setEditingMoment] = useState<CalendarMoment | null>(null);

  const activeMonth = MONTHS_2026[monthCursor] || MONTHS_2026[10];

  const visibleMoments = useMemo(() => {
    const base = canEditCalendar
      ? moments
      : moments.filter((m) => m.approvedByGuru !== false);
    if (typeFilter === 'semua') return base;
    return base.filter((m) => m.type === typeFilter);
  }, [moments, canEditCalendar, typeFilter]);

  // Sync monthCursor if navigated directly to a specific momentId from another page
  useEffect(() => {
    const target = moments.find((m) => m.id === selectedMomentId);
    if (target && (canEditCalendar || target.approvedByGuru !== false)) {
      setMonthCursor(target.monthIndex);
    }
  }, [selectedMomentId]);

  const activeMoment = useMemo(() => {
    return (
      visibleMoments.find((m) => m.id === selectedMomentId) ||
      visibleMoments.find((m) => m.monthIndex === activeMonth.monthIndex) ||
      visibleMoments.find((m) => m.id === 'mom-nov-25') ||
      visibleMoments[0]
    );
  }, [visibleMoments, selectedMomentId, activeMonth.monthIndex]);

  const activeWishes = useMemo(() => {
    return wishes.filter((w) => w.momentId === activeMoment?.id);
  }, [wishes, activeMoment]);

  const calendarCells = useMemo(() => {
    const cells: Array<{
      key: string;
      day: number;
      monthIndex: number;
      isCurrentMonth: boolean;
      label: string;
    }> = [];

    // Leading days from previous month
    for (let i = activeMonth.startOffset - 1; i >= 0; i--) {
      const d = activeMonth.prevMonthDays - i;
      cells.push({
        key: `prev-${d}`,
        day: d,
        monthIndex: activeMonth.monthIndex - 1,
        isCurrentMonth: false,
        label: String(d),
      });
    }

    // Current month days
    for (let d = 1; d <= activeMonth.daysInMonth; d++) {
      cells.push({
        key: `cur-${activeMonth.monthIndex}-${d}`,
        day: d,
        monthIndex: activeMonth.monthIndex,
        isCurrentMonth: true,
        label: String(d),
      });
    }

    // Trailing days to complete grid rows (multiple of 7)
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      cells.push({
        key: `next-${nextDay}`,
        day: nextDay,
        monthIndex: activeMonth.monthIndex + 1,
        isCurrentMonth: false,
        label: `${nextDay} ${activeMonth.nextMonthShort}`,
      });
      nextDay++;
    }

    return cells;
  }, [activeMonth]);

  // Include opt-in user birthdays across ALL 12 months
  const allDisplayMoments = useMemo(() => {
    if (typeFilter !== 'semua' && typeFilter !== 'ulang-tahun') {
      return visibleMoments;
    }
    const extraMoments: CalendarMoment[] = users
      .filter((u) => u.birthdayOptIn && MONTH_NAME_TO_INDEX[u.birthMonth] !== undefined)
      .filter((u) => !moments.some((m) => m.studentId === u.id))
      .map((u) => ({
        id: `mom-usr-${u.id}`,
        day: parseInt(u.birthDay, 10) || 1,
        monthIndex: MONTH_NAME_TO_INDEX[u.birthMonth],
        monthName: u.birthMonth,
        year: 2026,
        type: 'ulang-tahun' as const,
        title: `Ultah ${u.nickname}`,
        subtitle: `Kelas ${u.classGrade} · Siswa Aktif`,
        studentId: u.id,
        approvedByGuru: true,
      }));
    return [...visibleMoments, ...extraMoments];
  }, [visibleMoments, users, moments, typeFilter]);

  const monthMomentsList = useMemo(() => {
    return allDisplayMoments
      .filter((m) => m.monthIndex === activeMonth.monthIndex)
      .sort((a, b) => a.day - b.day);
  }, [allDisplayMoments, activeMonth.monthIndex]);

  const countsByMonth = useMemo(() => {
    const map: Record<number, { total: number; islam: number; nasional: number }> = {};
    for (let i = 0; i < 12; i++) {
      map[i] = { total: 0, islam: 0, nasional: 0 };
    }
    allDisplayMoments.forEach((m) => {
      if (map[m.monthIndex]) {
        map[m.monthIndex].total += 1;
        if (m.type === 'islam') map[m.monthIndex].islam += 1;
        if (m.type === 'nasional') map[m.monthIndex].nasional += 1;
      }
    });
    return map;
  }, [allDisplayMoments]);

  const handleSendWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMoment || !wishText.trim()) return;
    addBirthdayWish(activeMoment.id, wishText);
    setWishText('');
  };

  const handleOpenAddModal = () => {
    if (!canEditCalendar) return;
    setEditingMoment(null);
    setEventModalOpen(true);
  };

  const handleOpenEditModal = (mom: CalendarMoment) => {
    if (!canEditCalendar || mom.type === 'ulang-tahun') return;
    setEditingMoment(mom);
    setEventModalOpen(true);
  };

  const handleSaveModal = (payload: {
    day: number;
    monthIndex: number;
    monthName: string;
    title: string;
    subtitle: string;
    type: 'nasional' | 'islam' | 'festival';
  }) => {
    if (editingMoment) {
      updateCalendarMoment(editingMoment.id, payload);
      setMonthCursor(payload.monthIndex);
      setSelectedMomentId(editingMoment.id);
    } else {
      addCalendarMoment(payload);
      setMonthCursor(payload.monthIndex);
    }
  };

  const featuredMoment =
    visibleMoments.find((m) => m.id === 'mom-nov-25') || visibleMoments[0];

  const getMomentBadgeStyle = (type: MomentType, isSelected: boolean) => {
    if (type === 'ulang-tahun') {
      return isSelected
        ? 'bg-primary-fixed text-primary shadow-xs'
        : 'bg-primary-fixed/85 text-on-primary-fixed-variant hover:bg-primary-fixed';
    }
    if (type === 'islam') {
      return isSelected
        ? 'bg-[#0b5c55] text-white ring-1 ring-white/50 shadow-xs'
        : 'bg-[#0f766e] text-white hover:bg-[#0b5c55]';
    }
    if (type === 'festival') {
      return isSelected
        ? 'bg-[#92400e] text-white shadow-xs'
        : 'bg-[#b45309] text-white hover:bg-[#92400e]';
    }
    return isSelected
      ? 'bg-[#0b6e35] text-white shadow-xs'
      : 'bg-leaf-green text-white hover:bg-[#0b6e35]';
  };

  const getTypeLabel = (type: MomentType) => {
    if (type === 'ulang-tahun') return 'Ulang Tahun (Opt-in)';
    if (type === 'islam') return 'Hari Besar Islam';
    if (type === 'festival') return 'Agenda Sekolah';
    return 'Hari Nasional';
  };

  const getTypeChipStyle = (type: MomentType) => {
    if (type === 'ulang-tahun') return 'bg-primary-fixed text-primary';
    if (type === 'islam') return 'bg-[#ccfbf1] text-[#0f766e]';
    if (type === 'festival') return 'bg-[#fef3c7] text-[#b45309]';
    return 'bg-[#e7f6ec] text-[#0e8a43]';
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Header Section */}
      <MotionCover delay={0.04}>
        <header className="flex flex-col gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-bold text-secondary"
          >
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-on-surface">Kalender Momen 2026</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
            <div>
              <ScrollWordTitle
                as="h1"
                immediate
                stagger={0.06}
                className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
                segments={[
                  { text: 'Kalender' },
                  { text: 'Nasional', className: 'text-primary-container' },
                  { text: '&' },
                  { text: 'Islam', className: 'text-primary-container' },
                  { text: '2026' },
                ]}
              />
              <p className="text-base text-secondary mt-1">
                Jadwal lengkap Januari–Desember berisi peringatan nasional, hari besar Islam, agenda sekolah, dan ulang tahun siswa.
              </p>
            </div>

          {canEditCalendar ? (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#e7f6ec] text-[#0e8a43] text-xs font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Mode Editor ({hasPembinaAccess ? 'Guru Pembina' : 'OSIS'})
                </span>
              </span>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-container hover:bg-primary text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Acara Baru</span>
              </button>
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2.5 bg-surface-container-low rounded-xl border border-surface-container text-xs text-secondary">
              <Lock className="w-4 h-4 text-primary shrink-0" />
              <span>Hanya OSIS &amp; Guru yang dapat mengedit acara.</span>
              <button
                type="button"
                onClick={() => requestPanelAccess('kalender', 'osis')}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Masuk OSIS
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => requestPanelAccess('kalender', 'pembina')}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Masuk Guru
              </button>
            </div>
          )}
        </div>
      </header>
      </MotionCover>

      {/* 12-Month Quick Navigation Bar (Januari - Desember 2026) */}
      <section className="bg-surface-container-lowest rounded-2xl p-3 shadow-xs border border-surface-container flex flex-col gap-3">
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5 tabular-nums">
          {MONTHS_2026.map((m) => {
            const isCurrent = m.monthIndex === monthCursor;
            const info = countsByMonth[m.monthIndex] || { total: 0, islam: 0, nasional: 0 };
            return (
              <button
                key={m.monthIndex}
                type="button"
                onClick={() => setMonthCursor(m.monthIndex)}
                className={`px-2 py-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                  isCurrent
                    ? 'bg-primary-container text-white shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>{m.shortName}</span>
                <span
                  className={`text-[10px] font-semibold ${
                    isCurrent ? 'text-white/90' : 'text-secondary'
                  }`}
                >
                  {info.total} acara
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-surface-container-low">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'semua' as const, label: 'Semua Acara' },
              { key: 'nasional' as const, label: 'Hari Nasional' },
              { key: 'islam' as const, label: 'Acara Islam' },
              { key: 'festival' as const, label: 'Agenda Sekolah' },
              { key: 'ulang-tahun' as const, label: 'Ulang Tahun' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setTypeFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  typeFilter === f.key
                    ? 'bg-on-surface text-surface-container-lowest'
                    : 'bg-surface-container-low text-secondary hover:text-on-surface'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-secondary font-medium">
            Menampilkan <strong className="text-on-surface tabular-nums">{monthMomentsList.length}</strong> acara pada {activeMonth.label}
          </span>
        </div>
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Monthly Calendar & Featured Moment Banner (8 cols) */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col gap-4 border border-surface-container">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <div className="flex items-center gap-3">
                <CalendarDays className="w-5 h-5 text-primary-container" />
                <span className="font-display text-xl font-bold text-on-surface">
                  {activeMonth.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Bulan Sebelumnya"
                    disabled={monthCursor === 0}
                    onClick={() => setMonthCursor((c) => Math.max(0, c - 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-surface-container hover:bg-surface-container-high disabled:opacity-40 transition-colors text-on-surface cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bulan Selanjutnya"
                    disabled={monthCursor === MONTHS_2026.length - 1}
                    onClick={() =>
                      setMonthCursor((c) => Math.min(MONTHS_2026.length - 1, c + 1))
                    }
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-surface-container hover:bg-surface-container-high disabled:opacity-40 transition-colors text-on-surface cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-secondary">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-leaf-green" />
                  <span>Nasional</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0f766e]" />
                  <span>Islam</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#b45309]" />
                  <span>Sekolah</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary-fixed border border-primary/30" />
                  <span>Ultah</span>
                </div>
              </div>
            </div>

            {/* Days of Week */}
            <div className="grid grid-cols-7 gap-1 text-center bg-surface-container-low rounded-lg py-2">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                <span key={d} className="text-xs font-bold text-secondary">
                  {d}
                </span>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 tabular-nums">
              {calendarCells.map((cell) => {
                const cellMoments = allDisplayMoments.filter(
                  (m) => m.day === cell.day && m.monthIndex === cell.monthIndex
                );
                const firstMoment = cellMoments[0];
                const isSelected = Boolean(
                  cellMoments.some((m) => activeMoment && m.id === activeMoment.id)
                );

                return (
                  <div
                    key={cell.key}
                    onClick={() => {
                      if (firstMoment) {
                        setSelectedMomentId(firstMoment.id);
                      }
                    }}
                    className={`min-h-[82px] sm:min-h-[96px] p-1.5 rounded-lg transition-all flex flex-col ${
                      !cell.isCurrentMonth
                        ? 'bg-surface-container-low/40 opacity-50'
                        : isSelected
                        ? 'bg-surface-container-lowest ring-2 ring-primary-container shadow-md cursor-pointer'
                        : firstMoment
                        ? 'bg-surface-container-low hover:bg-surface-container cursor-pointer'
                        : 'bg-surface-container-lowest border border-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          isSelected
                            ? 'text-primary font-extrabold'
                            : cell.isCurrentMonth
                            ? 'text-on-surface'
                            : 'text-secondary'
                        }`}
                      >
                        {cell.label}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 mt-1">
                      {cellMoments.map((mom) => {
                        const isItemSelected = Boolean(
                          activeMoment && mom.id === activeMoment.id
                        );
                        return (
                          <button
                            key={mom.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMomentId(mom.id);
                            }}
                            title={mom.title}
                            className={`text-left text-[10px] sm:text-[11px] font-bold px-1.5 py-1 rounded truncate transition-colors cursor-pointer ${getMomentBadgeStyle(
                              mom.type,
                              isItemSelected
                            )}`}
                          >
                            {mom.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Featured Moment Artwork Banner */}
          {featuredMoment && (
            <article className="bg-tertiary-fixed/35 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-xs border border-tertiary-fixed">
              <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                <ArtworkImage
                  src={featuredMoment.featuredArtworkImage || LOCAL_IMAGES.citraWarisan}
                  alt={featuredMoment.featuredArtworkTitle || featuredMoment.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide">
                    Sorotan Momen Sekolah
                  </span>
                  <Pin className="w-4 h-4 text-tertiary" />
                </div>
                <h3 className="font-display text-xl font-bold text-on-surface">
                  {featuredMoment.featuredArtworkTitle || 'Guruku, Pelita Pengetahuanku'}
                </h3>
                <p className="text-sm text-secondary">
                  Karya kurasi siswa terpilih untuk memeriahkan kalender peringatan nasional dan hari besar Islam di mading sekolah.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('karya')}
                    className="inline-flex items-center gap-1 text-sm text-primary font-bold hover:underline cursor-pointer"
                  >
                    <span>Lihat Galeri Karya Momen</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}
        </section>

        {/* RIGHT COLUMN: Selected Moment & Wishes Panel (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-4">
          {activeMoment ? (
            <div className="bg-surface-container-lowest rounded-[20px] rounded-tr-[48px] p-6 shadow-sm flex flex-col gap-4 border border-surface-container">
              {/* Header */}
              <div className="flex flex-col gap-2 bg-surface-container-low/70 -mx-6 -mt-6 p-6 rounded-tl-[20px] rounded-tr-[48px]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-5xl font-black text-on-surface leading-none">
                      {activeMoment.day}
                    </span>
                    <span className="text-sm font-black text-primary-container tracking-widest uppercase">
                      {activeMoment.monthName}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${getTypeChipStyle(
                      activeMoment.type
                    )}`}
                  >
                    {activeMoment.type === 'islam' && <MoonStar className="w-3 h-3" />}
                    {activeMoment.type === 'festival' && <Sparkles className="w-3 h-3" />}
                    <span>{getTypeLabel(activeMoment.type)}</span>
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-bold text-on-surface">
                    {activeMoment.title}
                  </h2>
                  <p className="text-sm text-secondary mt-0.5">{activeMoment.subtitle}</p>

                  {activeMoment.approvedByGuru === false && (
                    <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#fff7e6] text-[#986d00] text-[11px] font-bold">
                      Menunggu Pengesahan Guru Pembina
                    </span>
                  )}

                  {activeMoment.studentId &&
                    (activeMoment.studentId === currentUser?.id ||
                      hasPembinaAccess ||
                      hasBkAccess) && (
                      <button
                        type="button"
                        onClick={() => openFriendProfile(activeMoment.studentId!)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-primary-container hover:underline cursor-pointer"
                      >
                        <UserCircle className="w-4 h-4" />
                        <span>Lihat Profil &amp; Karya Siswa</span>
                      </button>
                    )}

                  {/* Edit / Delete Controls for OSIS & Guru ONLY */}
                  {canEditCalendar && activeMoment.type !== 'ulang-tahun' && (
                    <div className="flex flex-wrap items-center gap-2 pt-3 mt-2 border-t border-surface-container">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(activeMoment)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-primary-fixed text-xs font-bold text-primary shadow-xs transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Acara</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCalendarMoment(activeMoment.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-error-container/40 text-xs font-bold text-error shadow-xs transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Kirim Ucapan */}
              <form onSubmit={handleSendWish} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-on-surface" htmlFor="input-ucapan">
                    {activeMoment.type === 'ulang-tahun'
                      ? 'Tulis Ucapan Selamat'
                      : 'Tulis Apresiasi & Doa Momen'}
                  </label>
                  <span className="text-xs font-bold text-secondary tabular-nums">
                    {wishText.length}/140
                  </span>
                </div>
                <textarea
                  id="input-ucapan"
                  rows={3}
                  maxLength={140}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder={`Kirim pesan hangat untuk ${activeMoment.title}...`}
                  className="w-full bg-surface-container-low rounded-xl p-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container transition resize-none"
                />
                <div className="flex items-center justify-between pt-1 gap-2">
                  <p className="text-[11px] text-secondary leading-snug">
                    Ucapanmu akan langsung tampil di etalase mading momen ini.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-primary-container hover:bg-primary text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors shadow-xs shrink-0 cursor-pointer"
                  >
                    <span>Kirim</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>

              {/* Ucapan Masuk */}
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                    <span>Ucapan Masuk</span>
                    <span className="bg-surface-container-high text-on-surface px-2 py-0.5 rounded-md text-xs tabular-nums">
                      {activeWishes.length}
                    </span>
                  </h3>
                  <span className="text-xs font-bold text-secondary">Terbaru</span>
                </div>

                <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {activeWishes.length === 0 ? (
                    <div className="bg-surface-container-low rounded-xl p-4 text-center text-xs text-secondary">
                      Belum ada ucapan untuk momen ini. Jadilah teman pertama yang mengirim pesan!
                    </div>
                  ) : (
                    activeWishes.map((wish) => {
                      const isMine = Boolean(currentUser && wish.senderId === currentUser.id);
                      const initial = wish.senderName.charAt(0).toUpperCase();
                      return (
                        <div
                          key={wish.id}
                          className={`p-3 rounded-xl flex flex-col gap-1 ${
                            isMine
                              ? 'bg-primary-fixed/30'
                              : wish.isTeacher
                              ? 'bg-surface-container'
                              : 'bg-surface-container-low'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                                  wish.isTeacher
                                    ? 'bg-leaf-green text-white'
                                    : isMine
                                    ? 'bg-primary text-white'
                                    : 'bg-secondary-container text-on-secondary-container'
                                }`}
                              >
                                {initial}
                              </span>
                              <span className="text-xs font-bold text-on-surface truncate">
                                {wish.senderName}
                                {wish.senderClass && !isMine ? ` (${wish.senderClass})` : ''}
                              </span>
                              {wish.isTeacher && (
                                <span className="bg-[#0e8a43]/15 text-[#0e8a43] text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                                  Guru
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[11px] text-secondary">{wish.timeLabel}</span>
                              {isMine && (
                                <button
                                  type="button"
                                  title="Hapus Ucapan"
                                  onClick={() => deleteBirthdayWish(wish.id)}
                                  className="text-secondary hover:text-primary transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-on-surface leading-snug">{wish.message}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-[20px] p-6 shadow-sm border border-surface-container text-center text-sm text-secondary">
              Tidak ada acara pada kategori yang dipilih di bulan {activeMonth.label}.
            </div>
          )}

          {/* Quick Jump to All Events in Active Month */}
          <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                <Flag className="w-3.5 h-3.5 text-primary-container" />
                <span>Daftar Acara {activeMonth.label}</span>
              </div>
              {canEditCalendar && (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                >
                  + Tambah
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              {monthMomentsList.length === 0 ? (
                <p className="text-xs text-secondary py-2">
                  Belum ada acara terdaftar pada filter ini.
                </p>
              ) : (
                monthMomentsList.map((m) => (
                  <div
                    key={m.id}
                    className={`w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                      activeMoment?.id === m.id
                        ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                        : 'hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedMomentId(m.id)}
                      className="flex-1 text-left flex items-center gap-2 min-w-0 cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          m.type === 'islam'
                            ? 'bg-[#0f766e]'
                            : m.type === 'nasional'
                            ? 'bg-leaf-green'
                            : m.type === 'festival'
                            ? 'bg-[#b45309]'
                            : 'bg-primary-container'
                        }`}
                      />
                      <span className="truncate">{m.title}</span>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-secondary tabular-nums">
                        {m.day} {m.monthName.slice(0, 3)}
                      </span>
                      {canEditCalendar && m.type !== 'ulang-tahun' && (
                        <button
                          type="button"
                          title="Edit Acara"
                          onClick={() => handleOpenEditModal(m)}
                          className="p-1 rounded hover:bg-primary-fixed text-secondary hover:text-primary cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Add / Edit Modal (OSIS & Guru Only) */}
      <CalendarEventModal
        open={eventModalOpen}
        editingMoment={editingMoment}
        defaultMonthIndex={activeMonth.monthIndex}
        isPembina={hasPembinaAccess}
        onClose={() => {
          setEventModalOpen(false);
          setEditingMoment(null);
        }}
        onSave={handleSaveModal}
      />
    </div>
  );
}
