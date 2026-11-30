import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Ban,
  BookOpen,
  Cake,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Flag,
  Gauge,
  History,
  KeyRound,
  Lock,
  Megaphone,
  MoonStar,
  Palette,
  Plus,
  Search,
  Send,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Table2,
  Trash2,
  Upload,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useMading } from '../context/MadingContext';
import { ArtworkImage } from '../components/ArtworkImage';
import { CalendarEventModal } from '../components/CalendarEventModal';
import { StatsCard } from '../components/StatsCard';
import { MONTHS_2026 } from '../data/calendarMonths';
import { AspirationStatus, CalendarMoment, UserRole } from '../types/mading';
import {
  MotionCover,
  ScrollWordTitle,
  useGsapScrollContainers,
} from '../components/MotionPrimitives';

const CSV_TEMPLATE_ROWS = [
  {
    name: 'Nama Siswa Contoh',
    nis: '2501001',
    classGrade: 'TJKT',
    email: 'nama.siswa@smkbm.sch.id',
    birthDay: '14',
    birthMonth: 'Mei',
  },
];

const SCHOOL_CLASSES = ['TJKT', 'MPLB', 'BD', 'AKL', 'Pembina Guru', 'OSIS'];

type GuruOversightTab = 'awal-karya' | 'keputusan-osis' | 'semua-keluh-kesan';

export function PembinaDashboardPage() {
  const {
    users,
    artworks,
    aspirations,
    reports,
    moments,
    auditLogs,
    dailyUploadLimit,
    autoFilterEnabled,
    hasPembinaAccess,
    panelStatus,
    claimPanelPassword,
    verifyPanelAccessCode,
    updatePanelPassword,
    lockPanels,
    openDetailModal,
    guruReviewInitialArtwork,
    guruFinalizeArtworkDecision,
    respondAspiration,
    guruApproveAspirationResponse,
    guruConfirmReportDecision,
    guruApproveMoment,
    addCalendarMoment,
    updateCalendarMoment,
    deleteCalendarMoment,
    updateStudentRole,
    toggleStudentActive,
    importStudents,
    addStudentManual,
    updatePolicy,
    navigate,
    showToast,
  } = useMading();

  const pageRef = useRef<HTMLDivElement>(null);
  const [gateCode, setGateCode] = useState('');
  const [gateConfirm, setGateConfirm] = useState('');
  const [showGateCode, setShowGateCode] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  // Kelola kode akses panel (OSIS, Pembina, Guru BK)
  const [managePanelRole, setManagePanelRole] = useState<'osis' | 'pembina' | 'bk'>('osis');
  const [managePanelCode, setManagePanelCode] = useState('');
  const [showManagePanelCode, setShowManagePanelCode] = useState(false);
  const [managePanelBusy, setManagePanelBusy] = useState(false);
  const [managePanelFeedback, setManagePanelFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [oversightTab, setOversightTab] = useState<GuruOversightTab>('awal-karya');
  useGsapScrollContainers(pageRef, [oversightTab, hasPembinaAccess]);
  const [guruRejectDrafts, setGuruRejectDrafts] = useState<Record<string, string>>({});
  const [openGuruRejectId, setOpenGuruRejectId] = useState<string | null>(null);

  const [aspEditMessages, setAspEditMessages] = useState<Record<string, string>>({});
  const [aspEditStatuses, setAspEditStatuses] = useState<
    Record<string, 'diproses' | 'diterima' | 'selesai'>
  >({});

  const [showCsvBanner, setShowCsvBanner] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [classFilter, setClassFilter] = useState('Semua Tingkat/Kelas');
  const [optInFilter, setOptInFilter] = useState<'all' | 'aktif' | 'nonaktif'>('all');

  const [auditFilter, setAuditFilter] = useState('Semua Tindakan');

  // Modals
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvFileName, setCsvFileName] = useState('Belum ada berkas .csv dipilih');
  const [parsedCsvRows, setParsedCsvRows] = useState<
    Array<{
      name: string;
      nis: string;
      classGrade: string;
      email: string;
      birthDay: string;
      birthMonth: string;
    }>
  >([]);
  const [sendSsoActivation, setSendSsoActivation] = useState(true);

  const [addAccountModalOpen, setAddAccountModalOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccNis, setNewAccNis] = useState('');
  const [newAccClass, setNewAccClass] = useState('TJKT');
  const [newAccEmail, setNewAccEmail] = useState('');
  const [newAccRole, setNewAccRole] = useState<UserRole>('siswa');

  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyLimitDraft, setPolicyLimitDraft] = useState(dailyUploadLimit);
  const [policyAutoFilterDraft, setPolicyAutoFilterDraft] = useState(autoFilterEnabled);

  // Guru Calendar Management
  const [guruCalModalOpen, setGuruCalModalOpen] = useState(false);
  const [guruEditingMoment, setGuruEditingMoment] = useState<CalendarMoment | null>(null);
  const [guruCalMonthFilter, setGuruCalMonthFilter] = useState<number | 'all'>('all');
  const [guruCalTypeFilter, setGuruCalTypeFilter] = useState<'all' | 'nasional' | 'islam' | 'festival'>('all');

  // Oversight queues
  const initialPendingArtworks = useMemo(
    () => artworks.filter((a) => a.status === 'menunggu_guru'),
    [artworks]
  );
  const osisApprovedArtworks = useMemo(
    () => artworks.filter((a) => a.status === 'menunggu_pengesahan_guru'),
    [artworks]
  );
  const generalAspirations = useMemo(
    () => aspirations.filter((a) => !a.isSensitive && a.category !== 'bk'),
    [aspirations]
  );

  const osisPendingAspirations = useMemo(
    () => generalAspirations.filter((a) => a.officialResponse && !a.officialResponse.approvedByGuru),
    [generalAspirations]
  );
  const osisPendingReports = useMemo(
    () => reports.filter((r) => Boolean(r.proposedAction) && !r.guruConfirmed),
    [reports]
  );
  const osisPendingMoments = useMemo(
    () => moments.filter((m) => m.approvedByGuru === false),
    [moments]
  );

  const osisDecisionsCount =
    osisApprovedArtworks.length +
    osisPendingAspirations.length +
    osisPendingReports.length +
    osisPendingMoments.length;

  const guruCalendarEvents = useMemo(() => {
    return moments
      .filter((m) => m.type !== 'ulang-tahun')
      .filter((m) => guruCalMonthFilter === 'all' || m.monthIndex === guruCalMonthFilter)
      .filter((m) => guruCalTypeFilter === 'all' || m.type === guruCalTypeFilter)
      .sort((a, b) => a.monthIndex - b.monthIndex || a.day - b.day);
  }, [moments, guruCalMonthFilter, guruCalTypeFilter]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (classFilter !== 'Semua Tingkat/Kelas' && u.classGrade !== classFilter) return false;
      if (optInFilter === 'aktif' && !u.birthdayOptIn) return false;
      if (optInFilter === 'nonaktif' && u.birthdayOptIn) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.nis.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.classGrade.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, classFilter, optInFilter, searchQuery]);

  const filteredAuditLogs = useMemo(() => {
    if (auditFilter === 'Semua Tindakan') return auditLogs;
    if (auditFilter === 'Persetujuan Karya') return auditLogs.filter((l) => l.actionType === 'setujui');
    if (auditFilter === 'Permintaan Revisi') return auditLogs.filter((l) => l.actionType === 'revisi');
    if (auditFilter === 'Peneguran Konten') return auditLogs.filter((l) => l.actionType === 'tegur');
    return auditLogs;
  }, [auditLogs, auditFilter]);

  const isPembinaConfigured = panelStatus.pembina.configured;

  if (!hasPembinaAccess) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-12 sm:py-16">
        <div className="bg-surface-container-lowest rounded-[24px] p-6 sm:p-8 shadow-xl border border-surface-container flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                Otoritas Guru Pembina Terproteksi
              </span>
              <h1 className="font-display text-2xl font-extrabold text-on-surface">
                Dashboard Pembina &amp; Guru
              </h1>
            </div>
          </div>

          <p className="text-sm text-secondary leading-relaxed">
            Dashboard Pembina berfungsi untuk menyetujui karya awal siswa sebelum masuk kurasi OSIS,
            mengesahkan seluruh keputusan OSIS, membaca keluh kesah umum siswa, serta mengelola akun &amp; audit.
          </p>

          {!isPembinaConfigured && (
            <div className="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-xs leading-relaxed">
              Kata sandi Guru Pembina belum ditetapkan. Buat kata sandi awal minimal 6 karakter yang hanya diketahui Guru Pembina resmi.
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setGateError(null);
              if (!isPembinaConfigured) {
                if (gateCode.trim().length < 6) {
                  setGateError('Kata sandi Pembina minimal 6 karakter.');
                  return;
                }
                if (gateCode !== gateConfirm) {
                  setGateError('Konfirmasi kata sandi tidak sama.');
                  return;
                }
                setGateBusy(true);
                const res = await claimPanelPassword('pembina', gateCode, 'pembina');
                setGateBusy(false);
                if (!res.ok) setGateError(res.error || 'Gagal menetapkan kata sandi Pembina.');
                return;
              }
              if (!gateCode.trim()) {
                setGateError('Masukkan kata sandi Pembina / Guru.');
                return;
              }
              setGateBusy(true);
              const res = await verifyPanelAccessCode(gateCode, 'pembina', 'pembina');
              setGateBusy(false);
              if (!res.ok) setGateError(res.error || 'Kata sandi akses tidak sesuai.');
            }}
            className="flex flex-col gap-3"
          >
            <div>
              <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="pembina-gate-code">
                {isPembinaConfigured ? 'Kata Sandi Akses Pembina / Guru' : 'Buat Kata Sandi Pembina / Guru'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="pembina-gate-code"
                  type={showGateCode ? 'text' : 'password'}
                  required
                  value={gateCode}
                  onChange={(e) => {
                    setGateCode(e.target.value);
                    if (gateError) setGateError(null);
                  }}
                  placeholder="Masukkan kata sandi Pembina / Guru..."
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <button
                  type="button"
                  onClick={() => setShowGateCode((v) => !v)}
                  aria-label="Lihat atau sembunyikan kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary hover:text-on-surface cursor-pointer"
                >
                  {showGateCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isPembinaConfigured && (
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1.5" htmlFor="pembina-gate-confirm">
                  Konfirmasi Kata Sandi Pembina
                </label>
                <input
                  id="pembina-gate-confirm"
                  type={showGateCode ? 'text' : 'password'}
                  required
                  value={gateConfirm}
                  onChange={(e) => {
                    setGateConfirm(e.target.value);
                    if (gateError) setGateError(null);
                  }}
                  placeholder="Ketik ulang kata sandi..."
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low focus:bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            )}

            {gateError && (
              <p className="text-xs font-bold text-error flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{gateError}</span>
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('beranda')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-sm font-bold text-secondary cursor-pointer"
              >
                Kembali ke Beranda
              </button>
              <button
                type="submit"
                disabled={gateBusy}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-sm font-bold shadow-xs cursor-pointer"
              >
                {gateBusy
                  ? 'Memeriksa...'
                  : isPembinaConfigured
                  ? 'Buka Panel Pembina'
                  : 'Simpan Sandi & Buka'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const osisCount = users.filter((u) => u.role === 'osis').length;
  const optInCount = users.filter((u) => u.birthdayOptIn).length;
  const optInPercent = users.length ? Math.round((optInCount / users.length) * 100) : 0;
  const uniqueClasses = ['Semua Tingkat/Kelas', ...Array.from(new Set(users.map((u) => u.classGrade)))];

  const downloadCsvFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSampleCsv = () => {
    const header = 'Nama,NIS,Kelas,Email,Tanggal_Lahir_DDMM\n';
    const body = CSV_TEMPLATE_ROWS.map(
      (r) => `${r.name},${r.nis},${r.classGrade},${r.email},${r.birthDay}-${r.birthMonth}`
    ).join('\n');
    downloadCsvFile('contoh_templat_siswa_smkbm.csv', header + body);
    showToast('Contoh templat CSV siswa berhasil diunduh.');
  };

  const handleExportUsersCsv = () => {
    const header = 'Nama,NIS,Kelas,Email,Peran,Status,OptIn_Ultah\n';
    const body = users
      .map(
        (u) =>
          `"${u.name}",${u.nis},"${u.classGrade}",${u.email},${u.role},${u.isActive ? 'Aktif' : 'Nonaktif'},${
            u.birthdayOptIn ? 'Ya' : 'Tidak'
          }`
      )
      .join('\n');
    downloadCsvFile('direktori_pengguna_mading_2026.csv', header + body);
    showToast('Data direktori siswa berhasil diekspor ke CSV.');
  };

  const handleExportAuditCsv = () => {
    const header = 'Waktu,Moderator,Tindakan,Objek,Rincian\n';
    const body = auditLogs
      .map(
        (l) =>
          `"${l.timeLabel}","${l.moderatorName}","${l.actionLabel}","${l.objectTitle}","${l.details}"`
      )
      .join('\n');
    downloadCsvFile('audit_log_moderasi_mading_2026.csv', header + body);
    showToast('Laporan Audit Log berhasil diunduh.');
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length > 1) {
        const parsed = lines.slice(1).map((line, i) => {
          const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
          const [bDay = '12', bMonth = 'November'] = (cols[4] || '12-November').split('-');
          return {
            name: cols[0] || `Siswa Impor ${i + 1}`,
            nis: cols[1] || `${2502000 + i}`,
            classGrade: cols[2] || 'X IPA 1',
            email: cols[3] || `siswa${i + 1}@siswa.belajar.id`,
            birthDay: bDay,
            birthMonth: bMonth,
          };
        });
        setParsedCsvRows(parsed);
        showToast(`${parsed.length} baris berhasil dibaca dari ${file.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedCsvRows.length === 0) {
      showToast('Pilih berkas .CSV terlebih dahulu sebelum mengimpor.', 'error');
      return;
    }
    void importStudents(parsedCsvRows);
    setImportModalOpen(false);
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim() || !newAccNis.trim()) return;
    addStudentManual({
      name: newAccName.trim(),
      nis: newAccNis.trim(),
      classGrade: newAccClass,
      email: newAccEmail.trim() || `${newAccName.toLowerCase().replace(/\s+/g, '.')}@siswa.belajar.id`,
      role: newAccRole,
    });
    setNewAccName('');
    setNewAccNis('');
    setNewAccEmail('');
    setAddAccountModalOpen(false);
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicy(policyLimitDraft, policyAutoFilterDraft);
    setPolicyModalOpen(false);
  };

  return (
    <div ref={pageRef} className="max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Header Section */}
      <MotionCover delay={0.04}>
      <section className="flex flex-col gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-bold text-secondary">
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Beranda
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Panel Pembina</span>
          <span className="text-surface-dim">/</span>
          <span className="text-on-surface">Pengesahan, Keluh Kesan &amp; Audit</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Otoritas Utama Guru Pembina &amp; Kesiswaan</span>
            </div>
            <ScrollWordTitle
              as="h1"
              immediate
              stagger={0.06}
              className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight"
              segments={[
                { text: 'Dashboard' },
                { text: 'Pembina', className: 'text-primary-container' },
                { text: '&' },
                { text: 'Persetujuan' },
              ]}
            />
            <p className="text-sm sm:text-base text-secondary mt-1">
              Menyetujui karya unggahan awal sebelum dikurasi OSIS, mengesahkan seluruh keputusan OSIS, membaca keluh
              kesah siswa, dan mengelola akun sekolah.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container text-white text-sm font-bold shadow-xs hover:bg-primary transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Impor Siswa (CSV)</span>
              </button>
              <button
                type="button"
                onClick={() => setAddAccountModalOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface text-sm font-bold shadow-xs border border-surface-container hover:bg-surface-container transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Akun</span>
              </button>
            </div>
            <button
              type="button"
              onClick={lockPanels}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-surface-container-lowest border border-surface-container text-error text-xs font-bold hover:bg-error-container/30 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci Panel</span>
            </button>
          </div>
        </div>

        {/* CSV Format Banner */}
        {showCsvBanner && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary-container shrink-0 shadow-xs">
                <Table2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-on-surface">Format Standar Sinkronisasi Berkas CSV Siswa</p>
                <p className="text-xs text-secondary">
                  Gunakan susunan kolom header:{' '}
                  <code className="px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface font-mono text-[11px] font-semibold">
                    [Nama, NIS, Kelas, Email, Tanggal_Lahir_DDMM]
                  </code>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container-lowest text-primary text-xs font-bold hover:bg-surface-container transition-colors shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Contoh .CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCsvBanner(false)}
                className="text-secondary hover:text-on-surface p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
      </MotionCover>

      {/* KPI Metric Cards */}
      <section data-gsap-stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          index={0}
          title="Karya Baru Masuk"
          value={`${initialPendingArtworks.length} Menunggu`}
          change={
            artworks.length
              ? Math.round(
                  (artworks.filter(
                    (a) => a.status !== 'menunggu_guru' && a.status !== 'ditolak'
                  ).length /
                    artworks.length) *
                    100
                )
              : 0
          }
          changeLabel="Lolos Awal"
          subtitle="Wajib disetujui guru sebelum ke OSIS"
          actionLabel="Tinjau"
          icon={Palette}
          gradient="from-tertiary to-tertiary-container"
          onClick={() => setOversightTab('awal-karya')}
        />

        <StatsCard
          index={1}
          title="Keputusan OSIS"
          value={`${osisDecisionsCount} Antrean`}
          change={
            artworks.length
              ? Math.round(
                  (artworks.filter((a) => a.status === 'tayang').length /
                    artworks.length) *
                    100
                )
              : 0
          }
          changeLabel="Disahkan"
          subtitle="Karya, tanggapan suara, laporan & momen"
          actionLabel="Sahkan"
          icon={ShieldCheck}
          gradient="from-primary to-primary-container"
          onClick={() => setOversightTab('keputusan-osis')}
        />

        <StatsCard
          index={2}
          title="Keluh Kesan Umum"
          value={`${generalAspirations.length} Suara`}
          change={
            generalAspirations.length
              ? Math.round(
                  (generalAspirations.filter((a) => a.officialResponse?.approvedByGuru)
                    .length /
                    generalAspirations.length) *
                    100
                )
              : 0
          }
          changeLabel="Resmi Tayang"
          subtitle="Keluhan sensitif otomatis ke Guru BK"
          actionLabel="Buka"
          icon={Megaphone}
          gradient="from-voice-blue to-[#1d4ed8]"
          onClick={() => setOversightTab('semua-keluh-kesan')}
        />

        <StatsCard
          index={3}
          title="Akun & Opt-In"
          value={`${users.length} Akun`}
          change={optInPercent}
          changeLabel="Opt-In Ultah"
          subtitle={`${osisCount} OSIS · ${auditLogs.length} catatan audit`}
          icon={Users}
          gradient="from-leaf-green to-[#0b7137]"
        />
      </section>

      {/* NEW: Pusat Persetujuan Guru & Pengesahan Keputusan OSIS */}
      <section className="bg-surface-container-lowest rounded-[20px] p-5 sm:p-6 shadow-sm border border-surface-container flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-surface-container pb-4">
          <div>
            <ScrollWordTitle
              as="h2"
              text="Pusat Persetujuan Guru & Pengesahan Keputusan OSIS"
              className="font-display text-xl font-extrabold text-on-surface"
            />
            <p className="text-xs sm:text-sm text-secondary mt-0.5">
              Semua karya baru harus disetujui guru sebelum dikurasi OSIS, dan setiap keputusan OSIS disahkan di sini.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setOversightTab('awal-karya')}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
                oversightTab === 'awal-karya'
                  ? 'bg-primary-container text-white shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              1. Persetujuan Awal Karya ({initialPendingArtworks.length})
            </button>
            <button
              type="button"
              onClick={() => setOversightTab('keputusan-osis')}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
                oversightTab === 'keputusan-osis'
                  ? 'bg-primary-container text-white shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              2. Sahkan Keputusan OSIS ({osisDecisionsCount})
            </button>
            <button
              type="button"
              onClick={() => setOversightTab('semua-keluh-kesan')}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
                oversightTab === 'semua-keluh-kesan'
                  ? 'bg-primary-container text-white shadow-xs'
                  : 'text-secondary hover:text-on-surface'
              }`}
            >
              3. Keluh Kesan Umum ({generalAspirations.length})
            </button>
          </div>
        </div>

        {/* Sub-tab 1: Initial Artwork Approval by Guru */}
        {oversightTab === 'awal-karya' && (
          <div className="flex flex-col gap-4">
            {initialPendingArtworks.length === 0 ? (
              <div className="p-8 rounded-xl bg-surface-container-low text-center">
                <CheckCircle2 className="w-8 h-8 text-leaf-green mx-auto mb-2" />
                <p className="font-bold text-on-surface">Tidak ada unggahan karya baru yang menunggu persetujuan awal guru</p>
                <p className="text-xs text-secondary mt-1">
                  Karya yang sudah disetujui guru telah diteruskan ke antrean kurasi OSIS.
                </p>
              </div>
            ) : (
              initialPendingArtworks.map((art) => {
                const isRejectOpen = openGuruRejectId === `init-${art.id}`;
                return (
                  <div
                    key={art.id}
                    className="p-4 sm:p-5 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col gap-3"
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="w-full md:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-surface-container shrink-0">
                        {art.imageUrl ? (
                          <ArtworkImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
                            <BookOpen className="w-7 h-7 text-secondary" />
                            <span className="text-xs font-bold text-secondary mt-1">{art.category}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded bg-[#fff7e6] text-[#986d00] text-xs font-bold">
                              Tahap 1: Menunggu Persetujuan Awal Guru
                            </span>
                            <span className="text-xs text-secondary">{art.category} · {art.dateLabel}</span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-on-surface">{art.title}</h3>
                          <p className="text-xs text-secondary flex items-center gap-1.5 mt-0.5">
                            <User className="w-3.5 h-3.5" />
                            <strong className="text-on-surface">{art.authorName}</strong> · {art.authorClass}
                          </p>
                          <p className="text-sm text-on-surface-variant mt-2 line-clamp-2">
                            {art.poemExcerpt || art.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-surface-container">
                          <button
                            type="button"
                            onClick={() => openDetailModal(art.id)}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-xs font-bold text-on-surface hover:bg-surface-container inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenGuruRejectId((prev) =>
                                prev === `init-${art.id}` ? null : `init-${art.id}`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-error-container/40 text-error text-xs font-bold hover:bg-error-container inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Tolak Karya
                          </button>
                          <button
                            type="button"
                            onClick={() => guruReviewInitialArtwork(art.id, 'approve')}
                            className="px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Setujui &amp; Teruskan ke OSIS
                          </button>
                        </div>
                      </div>
                    </div>

                    {isRejectOpen && (
                      <div className="p-3 rounded-lg bg-surface-container-lowest flex flex-col gap-2">
                        <textarea
                          rows={2}
                          value={
                            guruRejectDrafts[art.id] ??
                            'Karya belum memenuhi kelayakan awal tata tertib sekolah. Mohon perbaiki sebelum diunggah kembali.'
                          }
                          onChange={(e) =>
                            setGuruRejectDrafts((prev) => ({ ...prev, [art.id]: e.target.value }))
                          }
                          className="w-full p-2.5 rounded-lg bg-surface-container-low text-xs focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenGuruRejectId(null)}
                            className="px-3 py-1 text-xs font-bold text-secondary cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              guruReviewInitialArtwork(
                                art.id,
                                'ditolak',
                                guruRejectDrafts[art.id] ||
                                  'Karya belum memenuhi kelayakan awal tata tertib sekolah.'
                              );
                              setOpenGuruRejectId(null);
                            }}
                            className="px-3 py-1 rounded-md bg-error text-white text-xs font-bold cursor-pointer"
                          >
                            Konfirmasi Tolak
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Sub-tab 2: Ratifying OSIS Decisions */}
        {oversightTab === 'keputusan-osis' && (
          <div className="flex flex-col gap-4">
            {osisDecisionsCount === 0 ? (
              <div className="p-8 rounded-xl bg-surface-container-low text-center">
                <CheckCircle2 className="w-8 h-8 text-leaf-green mx-auto mb-2" />
                <p className="font-bold text-on-surface">Semua keputusan OSIS telah disahkan</p>
                <p className="text-xs text-secondary mt-1">
                  Tidak ada kurasi karya, tanggapan keluh kesah, laporan, atau momen yang menunggu persetujuan Pembina.
                </p>
              </div>
            ) : (
              <>
                {/* OSIS-approved Artworks awaiting Guru final approval */}
                {osisApprovedArtworks.map((art) => (
                  <div
                    key={art.id}
                    className="p-4 sm:p-5 rounded-xl bg-surface-container-low border border-primary-fixed flex flex-col md:flex-row gap-4"
                  >
                    <div className="w-full md:w-40 aspect-[4/3] rounded-lg overflow-hidden bg-surface-container shrink-0">
                      {art.imageUrl ? (
                        <ArtworkImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-7 h-7 text-secondary" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-xs font-bold">
                            Keputusan Karya OSIS · Menunggu Pengesahan Akhir
                          </span>
                          <span className="text-xs text-secondary">
                            Disetujui OSIS: {art.osisApprovedAt || 'Baru saja'}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-on-surface">{art.title}</h3>
                        <p className="text-xs text-secondary">
                          Karya {art.authorName} ({art.authorClass}) · {art.category}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-surface-container">
                        <button
                          type="button"
                          onClick={() => openDetailModal(art.id)}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-xs font-bold text-on-surface cursor-pointer"
                        >
                          Pratinjau
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            guruFinalizeArtworkDecision(
                              art.id,
                              false,
                              'Keputusan kurasi OSIS dibatalkan oleh Guru Pembina.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-error-container/40 text-error text-xs font-bold hover:bg-error-container cursor-pointer"
                        >
                          Tolak Keputusan OSIS
                        </button>
                        <button
                          type="button"
                          onClick={() => guruFinalizeArtworkDecision(art.id, true)}
                          className="px-4 py-1.5 rounded-lg bg-leaf-green text-white text-xs font-bold hover:opacity-95 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Sahkan &amp; Tayangkan ke Galeri
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* OSIS-drafted Keluh Kesan Responses awaiting Guru approval */}
                {osisPendingAspirations.map((asp) => {
                  const editedMsg =
                    aspEditMessages[asp.id] ?? (asp.officialResponse?.message || '');
                  const nextStatus =
                    aspEditStatuses[asp.id] || asp.officialResponse?.targetStatus || 'diterima';
                  return (
                    <div
                      key={asp.id}
                      className="p-4 sm:p-5 rounded-xl bg-[#f0f4ff] border border-[#dce6ff] flex flex-col gap-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-xs font-bold">
                          Tanggapan Keluh Kesan OSIS · Menunggu Pengesahan Guru
                        </span>
                        <span className="text-xs text-secondary">
                          {asp.topic} · Pengirim: {asp.authorLabel}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-white/80 text-sm text-on-surface">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-secondary block mb-1">
                          Isi Keluh Kesah Siswa (Privat):
                        </span>
                        “{asp.message}”
                      </div>
                      <div className="p-3 rounded-lg bg-surface-container-lowest flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-on-surface">
                            Draf Tanggapan dari {asp.officialResponse?.responderName} ({asp.officialResponse?.responderRole}):
                          </span>
                          <select
                            value={nextStatus}
                            onChange={(e) =>
                              setAspEditStatuses((prev) => ({
                                ...prev,
                                [asp.id]: e.target.value as 'diproses' | 'diterima' | 'selesai',
                              }))
                            }
                            className="px-2.5 py-1 rounded-lg bg-surface-container-low text-xs font-bold focus:outline-none"
                          >
                            <option value="diproses">Diproses</option>
                            <option value="diterima">Diterima</option>
                            <option value="selesai">Selesai</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          value={editedMsg}
                          onChange={(e) =>
                            setAspEditMessages((prev) => ({ ...prev, [asp.id]: e.target.value }))
                          }
                          className="w-full p-2.5 rounded-lg bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                        />
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => guruApproveAspirationResponse(asp.id, false)}
                            className="px-3 py-1.5 rounded-lg bg-error-container/40 text-error text-xs font-bold hover:bg-error-container cursor-pointer"
                          >
                            Kembalikan ke OSIS
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              guruApproveAspirationResponse(asp.id, true, editedMsg, nextStatus)
                            }
                            className="px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Sahkan &amp; Tampilkan ke Siswa
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* OSIS Report Decisions awaiting Guru Confirmation */}
                {osisPendingReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl bg-error-container/20 border border-[#ffdad6] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded bg-[#fff7e6] text-[#986d00] text-xs font-bold">
                        Usulan Keputusan Laporan OSIS ({rep.proposedAction})
                      </span>
                      <p className="text-sm font-bold text-on-surface mt-1">
                        {rep.code} · {rep.targetTitle}
                      </p>
                      <p className="text-xs text-secondary">{rep.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => guruConfirmReportDecision(rep.id, false)}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-error text-xs font-bold cursor-pointer"
                      >
                        Tolak Usulan
                      </button>
                      <button
                        type="button"
                        onClick={() => guruConfirmReportDecision(rep.id, true)}
                        className="px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold cursor-pointer"
                      >
                        Sahkan Keputusan OSIS
                      </button>
                    </div>
                  </div>
                ))}

                {/* OSIS Proposed Calendar Moments */}
                {osisPendingMoments.map((mom) => (
                  <div
                    key={mom.id}
                    className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarPlus className="w-5 h-5 text-primary shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-[#986d00]">
                          Usulan Momen OSIS ({mom.proposedBy || 'OSIS'})
                        </span>
                        <h4 className="text-sm font-bold text-on-surface">
                          {mom.title} · {mom.day} {mom.monthName} {mom.year}
                        </h4>
                        <p className="text-xs text-secondary">{mom.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => guruApproveMoment(mom.id, false)}
                        className="px-3 py-1.5 rounded-lg bg-error-container/40 text-error text-xs font-bold cursor-pointer"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() => guruApproveMoment(mom.id, true)}
                        className="px-4 py-1.5 rounded-lg bg-primary-container text-white text-xs font-bold cursor-pointer"
                      >
                        Sahkan ke Kalender
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* Sub-tab 3: All General Keluh Kesan visible to Guru */}
        {oversightTab === 'semua-keluh-kesan' && (
          <div className="flex flex-col gap-4">
            <div className="p-3.5 rounded-xl bg-surface-container-low text-xs text-secondary flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary-container shrink-0" />
              <span>
                <strong className="text-on-surface">Keluh Kesan Umum:</strong> Laporan sensitif/pribadi secara otomatis terisolasi khusus untuk Guru BK. Tanggapan umum yang disahkan akan tampil publik.
              </span>
            </div>
            {generalAspirations.length === 0 ? (
              <div className="p-8 rounded-xl bg-surface-container-low text-center">
                <CheckCircle2 className="w-8 h-8 text-leaf-green mx-auto mb-2" />
                <p className="font-bold text-on-surface">Belum ada keluh kesah umum siswa</p>
              </div>
            ) : (
            generalAspirations.map((asp) => {
              const draftMsg =
                aspEditMessages[asp.id] ??
                (asp.officialResponse?.message ||
                  'Terima kasih atas laporannya. Pihak sekolah dan Pembina OSIS sedang menindaklanjuti hal ini.');
              const draftSt: AspirationStatus =
                aspEditStatuses[asp.id] ||
                asp.officialResponse?.targetStatus ||
                (asp.status === 'menunggu' || asp.status === 'menunggu_pengesahan_guru'
                  ? 'diterima'
                  : asp.status);

              return (
                <div
                  key={asp.id}
                  className="p-4 sm:p-5 rounded-xl bg-[#f0f4ff] border border-[#dce6ff] flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-[#ebf1ff] text-[#2f6bff] text-xs font-bold">
                        {asp.category === 'osis' ? 'OSIS' : 'Pembelajaran'} · {asp.topic}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-surface-container-lowest text-xs font-bold text-secondary">
                        Pengirim: {asp.authorLabel}
                      </span>
                      {asp.officialResponse?.approvedByGuru ? (
                        <span className="px-2.5 py-0.5 rounded bg-[#e7f6ec] text-leaf-green text-xs font-bold">
                          Tanggapan Disahkan &amp; Tayang ke Siswa
                        </span>
                      ) : asp.officialResponse ? (
                        <span className="px-2.5 py-0.5 rounded bg-[#fff7e6] text-[#986d00] text-xs font-bold">
                          Draf OSIS Menunggu Pengesahan
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded bg-surface-container text-secondary text-xs font-bold">
                          Belum Ada Tanggapan
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-secondary">{asp.timestampLabel}</span>
                  </div>

                  <p className="text-sm sm:text-base text-on-surface bg-white/80 p-3 rounded-lg">
                    “{asp.message}”
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={draftMsg}
                      onChange={(e) =>
                        setAspEditMessages((prev) => ({ ...prev, [asp.id]: e.target.value }))
                      }
                      className="flex-1 h-10 px-3 rounded-lg bg-surface-container-lowest text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <select
                      value={draftSt}
                      onChange={(e) =>
                        setAspEditStatuses((prev) => ({
                          ...prev,
                          [asp.id]: e.target.value as 'diproses' | 'diterima' | 'selesai',
                        }))
                      }
                      className="h-10 px-3 rounded-lg bg-surface-container-lowest text-xs font-bold focus:outline-none"
                    >
                      <option value="diproses">Diproses</option>
                      <option value="diterima">Diterima</option>
                      <option value="selesai">Selesai</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => respondAspiration(asp.id, draftSt, draftMsg)}
                      className="h-10 px-4 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {asp.officialResponse?.approvedByGuru
                          ? 'Perbarui Tanggapan'
                          : 'Sahkan & Terbitkan'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
            )}
          </div>
        )}
      </section>

      {/* Directory Table */}
      <section className="bg-surface-container-lowest rounded-[20px] p-5 sm:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ScrollWordTitle
                as="h2"
                text="Daftar Siswa & Hak Akses Moderator"
                className="font-display text-xl font-extrabold text-on-surface"
              />
              <span className="px-2.5 py-0.5 rounded-md bg-surface-container-high text-on-surface-variant text-xs font-bold tabular-nums">
                {users.length} akun
              </span>
            </div>
            <p className="text-sm text-secondary mt-0.5">
              Tentukan delegasi peninjauan karya dan kelola privasi identitas siswa.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportUsersCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors self-start cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Data (.CSV)</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface-container-low p-3 rounded-xl">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIS, atau email..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-surface-container-highest p-0.5 text-xs font-bold">
              {[
                { key: 'all' as const, label: 'Semua' },
                { key: 'siswa' as const, label: 'Siswa' },
                { key: 'osis' as const, label: 'Moderator OSIS' },
                { key: 'pembina' as const, label: 'Pembina' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setRoleFilter(t.key)}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    roleFilter === t.key
                      ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                      : 'text-secondary hover:text-on-surface'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-bold shadow-xs focus:outline-none cursor-pointer"
            >
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <select
              value={optInFilter}
              onChange={(e) => setOptInFilter(e.target.value as 'all' | 'aktif' | 'nonaktif')}
              className="h-10 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-bold shadow-xs focus:outline-none cursor-pointer"
            >
              <option value="all">Opt-in Ultah: Semua</option>
              <option value="aktif">Opt-in Aktif</option>
              <option value="nonaktif">Dirahasiakan</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto rounded-xl border border-surface-container">
          <table className="w-full text-left text-sm tabular-nums">
            <thead>
              <tr className="bg-surface-container text-secondary text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">NIS &amp; Akun SSO</th>
                <th className="py-3 px-4">Privasi Ultah</th>
                <th className="py-3 px-4">Hak Akses / Peran</th>
                <th className="py-3 px-4 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high bg-surface-container-lowest">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                          u.role === 'osis'
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : u.role === 'pembina'
                            ? 'bg-primary-container text-white'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {u.avatarInitials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-on-surface">{u.name}</span>
                          {u.role === 'osis' && (
                            <span className="px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container text-[10px] font-bold uppercase">
                              OSIS
                            </span>
                          )}
                          {u.isNewStudent && (
                            <span className="px-1.5 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold uppercase">
                              Baru
                            </span>
                          )}
                          {!u.isActive && (
                            <span className="px-1.5 py-0.5 rounded bg-error-container text-error text-[10px] font-bold uppercase">
                              Nonaktif
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-secondary">{u.roleTitle || u.interest || 'Siswa Aktif'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-md bg-surface-container text-on-surface text-xs font-bold">
                      {u.classGrade}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-on-surface font-mono text-xs font-semibold">{u.nis}</div>
                    <div className="text-secondary text-xs">{u.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    {u.birthdayOptIn ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-surface-container-low text-on-surface text-xs font-semibold">
                        <Cake className="w-3.5 h-3.5 text-tertiary" />
                        Opt-in ({u.birthDay} {u.birthMonth.slice(0, 3)})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-surface-container text-secondary text-xs">
                        <EyeOff className="w-3.5 h-3.5" />
                        Dirahasiakan
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateStudentRole(u.id, e.target.value as UserRole)}
                      className={`h-8 px-2.5 rounded-md text-xs font-bold shadow-xs focus:outline-none cursor-pointer ${
                        u.role === 'osis'
                          ? 'bg-primary-fixed text-on-primary-fixed-variant'
                          : u.role === 'pembina'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                          : 'bg-surface-container text-on-surface'
                      }`}
                    >
                      <option value="siswa">Siswa</option>
                      <option value="osis">Moderator OSIS</option>
                      <option value="pembina">Pembina</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          showToast(`Tautan atur ulang kata sandi dikirim ke ${u.email}.`, 'info')
                        }
                        className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                        title="Atur Ulang Sandi"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStudentActive(u.id)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          u.isActive
                            ? 'text-secondary hover:text-error hover:bg-surface-container'
                            : 'text-leaf-green hover:bg-surface-container'
                        }`}
                        title={u.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Log & Policy Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Audit Log (8 cols) */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-[20px] p-6 shadow-sm border border-surface-container flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-on-surface">
                  Audit Log Tindakan Moderasi
                </h3>
                <p className="text-xs text-secondary mt-0.5">
                  Transparansi seluruh riwayat persetujuan Guru, kurasi OSIS, dan tanggapan resmi.
                </p>
              </div>
              <select
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                className="h-9 px-3 rounded-lg bg-surface-container text-on-surface text-xs font-bold focus:outline-none cursor-pointer self-start sm:self-auto"
              >
                <option>Semua Tindakan</option>
                <option>Persetujuan Karya</option>
                <option>Permintaan Revisi</option>
                <option>Peneguran Konten</option>
              </select>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm tabular-nums">
                <thead>
                  <tr className="bg-surface-container text-secondary text-xs font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Waktu</th>
                    <th className="py-2.5 px-3">Moderator</th>
                    <th className="py-2.5 px-3">Tindakan</th>
                    <th className="py-2.5 px-3">Objek Konten &amp; Rincian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-container-low/60 transition-colors">
                      <td className="py-3 px-3 text-secondary text-xs whitespace-nowrap">
                        <span className="font-semibold text-on-surface block">{log.timeLabel}</span>
                        <span className="text-[11px]">{log.sessionLabel}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-bold flex items-center justify-center">
                            {log.moderatorInitials}
                          </div>
                          <span className="text-xs font-bold text-on-surface">{log.moderatorName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold ${
                            log.actionType === 'tegur'
                              ? 'bg-error-container text-on-error-container'
                              : log.actionType === 'revisi'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                              : 'bg-surface-container text-on-surface'
                          }`}
                        >
                          {log.actionType === 'tegur' ? (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          ) : log.actionType === 'revisi' ? (
                            <Edit3 className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-tertiary" />
                          )}
                          {log.actionLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <p
                          className={`text-xs font-bold ${
                            log.actionType === 'tegur' ? 'text-error' : 'text-on-surface'
                          }`}
                        >
                          {log.objectTitle}
                        </p>
                        <p className="text-secondary text-[11px]">{log.details}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-4 pt-3 border-t border-surface-container">
            <div className="flex items-center gap-2 text-secondary text-xs">
              <ShieldCheck className="w-4 h-4 text-leaf-green" />
              <span>Semua tindakan tercatat permanen untuk akuntabilitas kesiswaan.</span>
            </div>
            <button
              type="button"
              onClick={handleExportAuditCsv}
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Laporan Audit (.CSV)</span>
            </button>
          </div>
        </div>

        {/* Kebijakan & Keamanan (4 cols) */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-[20px] p-6 shadow-sm border border-surface-container flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-on-surface leading-tight">
                  Pedoman Keamanan &amp; Privasi Data
                </h3>
                <span className="text-xs text-secondary">Konfigurasi batasan platform aktif</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-tertiary" /> Batas Unggah Harian
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-mono text-[11px] font-bold tabular-nums">
                  {dailyUploadLimit} Karya/Hari
                </span>
              </div>
              <p className="text-xs text-secondary">
                Maksimal {dailyUploadLimit} karya/hari per akun untuk menjaga kualitas kurasi Guru &amp; OSIS.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary-container" /> Perlindungan Identitas
                </span>
                <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed-variant font-mono text-[11px] font-bold">
                  DD-MM Saja
                </span>
              </div>
              <p className="text-xs text-secondary">
                Tahun kelahiran &amp; isi keluh kesah siswa dirahasiakan dari tampilan publik.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-error" /> Filter Bahasa Otomatis
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                    autoFilterEnabled ? 'bg-[#e7f6ec] text-leaf-green' : 'bg-surface-container-highest text-secondary'
                  }`}
                >
                  {autoFilterEnabled ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <p className="text-xs text-secondary">
                Laporan perundungan atau pelanggaran norma berat otomatis dieskalasi ke Pembina dan Guru BK.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-surface-container">
            <div className="p-3.5 rounded-xl bg-surface-container-low space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-primary-container" />
                  Kelola Kode Akses Panel
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    panelStatus[managePanelRole]?.configured
                      ? 'bg-[#e7f6ec] text-leaf-green'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {panelStatus[managePanelRole]?.configured ? 'Sudah Diatur' : 'Belum Diatur'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'osis' as const, label: 'OSIS' },
                  { id: 'pembina' as const, label: 'Pembina' },
                  { id: 'bk' as const, label: 'Guru BK' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setManagePanelRole(opt.id);
                      setManagePanelFeedback(null);
                    }}
                    className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      managePanelRole === opt.id
                        ? 'bg-primary-container text-white'
                        : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setManagePanelFeedback(null);
                  if (managePanelCode.trim().length < 6) {
                    setManagePanelFeedback({
                      type: 'err',
                      text: 'Kode akses panel minimal 6 karakter.',
                    });
                    return;
                  }
                  setManagePanelBusy(true);
                  const res = await updatePanelPassword(managePanelRole, managePanelCode.trim());
                  setManagePanelBusy(false);
                  if (!res.ok) {
                    setManagePanelFeedback({
                      type: 'err',
                      text: res.error || 'Gagal menyimpan kode panel.',
                    });
                    return;
                  }
                  setManagePanelCode('');
                  setManagePanelFeedback({
                    type: 'ok',
                    text: 'Kode akses baru berhasil disimpan & langsung aktif.',
                  });
                }}
                className="space-y-2"
              >
                <div className="relative">
                  <input
                    type={showManagePanelCode ? 'text' : 'password'}
                    minLength={6}
                    value={managePanelCode}
                    onChange={(e) => {
                      setManagePanelCode(e.target.value);
                      if (managePanelFeedback) setManagePanelFeedback(null);
                    }}
                    placeholder={`Kata sandi baru panel ${
                      managePanelRole === 'bk'
                        ? 'Guru BK'
                        : managePanelRole === 'pembina'
                        ? 'Pembina'
                        : 'OSIS'
                    } (min. 6)`}
                    className="w-full h-10 px-3 pr-9 rounded-lg bg-surface-container-lowest text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                  <button
                    type="button"
                    onClick={() => setShowManagePanelCode((v) => !v)}
                    aria-label="Lihat atau sembunyikan kata sandi panel"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface cursor-pointer"
                  >
                    {showManagePanelCode ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {managePanelFeedback && (
                  <p
                    className={`text-[11px] font-bold ${
                      managePanelFeedback.type === 'ok' ? 'text-leaf-green' : 'text-error'
                    }`}
                  >
                    {managePanelFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={managePanelBusy}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-primary-container hover:bg-primary disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {managePanelBusy ? 'Menyimpan...' : 'Simpan Kode Panel'}
                </button>
              </form>
            </div>

            <button
              type="button"
              onClick={() => {
                setPolicyLimitDraft(dailyUploadLimit);
                setPolicyAutoFilterDraft(autoFilterEnabled);
                setPolicyModalOpen(true);
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-surface-container-low text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
              <span>Perbarui Kebijakan Mading</span>
            </button>
          </div>
        </div>
      </section>

      {/* KELOLA KALENDER NASIONAL, ISLAM & SEKOLAH (JANUARI - DESEMBER 2026) */}
      <section className="bg-surface-container-lowest rounded-[20px] p-5 sm:p-6 shadow-sm border border-surface-container flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CalendarPlus className="w-5 h-5 text-primary-container" />
              <ScrollWordTitle
                as="h2"
                text="Kelola Kalender Nasional & Islam (Jan–Des 2026)"
                className="font-display text-xl font-extrabold text-on-surface"
              />
            </div>
            <p className="text-xs sm:text-sm text-secondary mt-0.5">
              Guru Pembina dapat langsung menambah, mengedit, atau menghapus acara nasional, hari besar Islam, dan agenda sekolah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setGuruEditingMoment(null);
                setGuruCalModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-bold hover:bg-primary transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Acara Baru</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('kalender')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span>Lihat Kalender Penuh</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low p-3 rounded-xl">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'all' as const, label: 'Semua Acara' },
              { key: 'nasional' as const, label: 'Hari Nasional' },
              { key: 'islam' as const, label: 'Acara Islam' },
              { key: 'festival' as const, label: 'Agenda Sekolah' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setGuruCalTypeFilter(t.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  guruCalTypeFilter === t.key
                    ? 'bg-on-surface text-surface-container-lowest'
                    : 'bg-surface-container-lowest text-secondary hover:text-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <select
            value={guruCalMonthFilter}
            onChange={(e) =>
              setGuruCalMonthFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="h-9 px-3 rounded-lg bg-surface-container-lowest text-xs font-bold text-on-surface shadow-xs focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Bulan (Jan–Des)</option>
            {MONTHS_2026.map((m) => (
              <option key={m.monthIndex} value={m.monthIndex}>
                {m.name} 2026
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 max-h-[420px] overflow-y-auto pr-1">
          {guruCalendarEvents.map((mom) => (
            <motion.div
              key={mom.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="p-2.5 sm:p-3.5 rounded-xl bg-surface-container-low border border-surface-container flex flex-col justify-between gap-2 sm:gap-2.5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <span
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold inline-flex items-center gap-1 ${
                      mom.type === 'islam'
                        ? 'bg-[#ccfbf1] text-[#0f766e]'
                        : mom.type === 'nasional'
                        ? 'bg-[#e7f6ec] text-leaf-green'
                        : 'bg-[#fff7e6] text-[#986d00]'
                    }`}
                  >
                    {mom.type === 'islam' && <MoonStar className="w-3 h-3" />}
                    {mom.type === 'islam'
                      ? 'Acara Islam'
                      : mom.type === 'nasional'
                      ? 'Hari Nasional'
                      : 'Sekolah'}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold text-secondary tabular-nums">
                    {mom.day} {mom.monthName.slice(0, 3)}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-on-surface line-clamp-2 leading-snug">
                  {mom.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-secondary line-clamp-2 mt-0.5">{mom.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 pt-2 border-t border-surface-container-high">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setGuruEditingMoment(mom);
                      setGuruCalModalOpen(true);
                    }}
                    className="px-2 py-1 sm:px-2.5 rounded-md bg-surface-container-lowest text-primary text-[11px] sm:text-xs font-bold hover:bg-primary-fixed inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCalendarMoment(mom.id)}
                    className="px-2 py-1 sm:px-2.5 rounded-md bg-surface-container-lowest text-error text-[11px] sm:text-xs font-bold hover:bg-error-container/40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Hapus</span>
                  </button>
                </div>
                {mom.approvedByGuru === false && (
                  <button
                    type="button"
                    onClick={() => guruApproveMoment(mom.id, true)}
                    className="text-[10px] sm:text-[11px] font-bold text-leaf-green hover:underline cursor-pointer"
                  >
                    Sahkan
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* MODAL IMPOR SISWA (CSV) */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-2xl w-full rounded-[24px] p-6 shadow-xl flex flex-col gap-4 my-auto border border-outline-variant/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
                  <Table2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-extrabold text-on-surface">
                      Impor Data Siswa (.CSV / Spreadsheet)
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-primary-fixed text-on-primary-fixed-variant text-[11px] font-bold uppercase">
                      Sinkronisasi
                    </span>
                  </div>
                  <p className="text-xs text-secondary mt-1">
                    Unggah berkas data siswa untuk sinkronisasi akun sekolah, delegasi hak akses, dan pengaturan
                    tanggal lahir perayaan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-secondary hover:text-on-surface cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* File Summary Row */}
            <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-container text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-on-surface">{csvFileName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold text-tertiary">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Berkas siap diverifikasi &amp; diproses</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-bold hover:bg-surface-container transition-colors shadow-xs cursor-pointer">
                  <span>Pilih Berkas .CSV</span>
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="inline-flex items-center gap-1 text-primary text-xs hover:underline font-bold px-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Contoh</span>
                </button>
              </div>
            </div>

            {/* Preview Table */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface">
                  Pratinjau Hasil Parsing Berkas ({parsedCsvRows.length} Baris)
                </span>
                <span className="text-xs font-bold text-leaf-green">
                  {parsedCsvRows.length} baris valid, 0 duplikat
                </span>
              </div>
              <div className="w-full overflow-x-auto rounded-xl border border-surface-container-high">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-surface-container text-secondary font-bold uppercase">
                    <tr>
                      <th className="py-2 px-3">NIS</th>
                      <th className="py-2 px-3">Nama Siswa</th>
                      <th className="py-2 px-3">Kelas</th>
                      <th className="py-2 px-3">Email Belajar.id</th>
                      <th className="py-2 px-3">Tgl Lahir</th>
                      <th className="py-2 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-high bg-surface-container-lowest">
                    {parsedCsvRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-mono font-semibold text-on-surface">{row.nis}</td>
                        <td className="py-2.5 px-3 font-bold text-on-surface">{row.name}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-semibold">
                            {row.classGrade}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-secondary">{row.email}</td>
                        <td className="py-2.5 px-3 font-semibold text-on-surface">
                          {row.birthDay} {row.birthMonth}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-md bg-primary-fixed text-on-primary-fixed-variant font-bold">
                            Valid
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-col gap-2 p-3 rounded-xl bg-surface-container-low border border-surface-container-high">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendSsoActivation}
                  onChange={(e) => setSendSsoActivation(e.target.checked)}
                  className="mt-0.5 rounded accent-primary-container h-4 w-4"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-on-surface">
                    Kirimkan surel aktivasi akun &amp; tautan SSO otomatis ke siswa
                  </span>
                  <span className="text-secondary text-[11px]">
                    Siswa akan menerima pemberitahuan via akun @siswa.belajar.id masing-masing.
                  </span>
                </div>
              </label>
              <div className="flex items-start gap-2 pt-1.5 border-t border-surface-container-high text-[11px] text-secondary">
                <ShieldCheck className="w-4 h-4 text-tertiary shrink-0" />
                <span>
                  <strong className="text-on-surface">Jaminan Privasi:</strong> Tahun kelahiran pada berkas diabaikan
                  secara permanen demi melindungi usia siswa di ruang publik mading.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-surface-container-high">
              <span className="text-xs text-secondary hidden sm:inline-block tabular-nums">
                Total data siap impor: <strong className="text-on-surface">{parsedCsvRows.length} siswa baru</strong>
              </span>
              <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-bold hover:bg-surface-container-high cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={parsedCsvRows.length === 0}
                  onClick={handleConfirmImport}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container disabled:opacity-50 text-white text-xs font-bold shadow-xs hover:bg-primary cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Mulai Impor {parsedCsvRows.length} Siswa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH AKUN MANUAL */}
      {addAccountModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddAccountModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-on-surface">Tambah Akun Pengguna Baru</h3>
              <button
                type="button"
                onClick={() => setAddAccountModalOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <form onSubmit={handleAddManual} className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder="Contoh: Arif Rahman"
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-on-surface block mb-1">NIS / NIP</label>
                  <input
                    type="text"
                    required
                    value={newAccNis}
                    onChange={(e) => setNewAccNis(e.target.value)}
                    placeholder="2501999"
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-on-surface block mb-1">Kelas</label>
                  <select
                    value={newAccClass}
                    onChange={(e) => setNewAccClass(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none"
                  >
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Email Belajar.id</label>
                <input
                  type="email"
                  value={newAccEmail}
                  onChange={(e) => setNewAccEmail(e.target.value)}
                  placeholder="nama@siswa.belajar.id"
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">Peran</label>
                <select
                  value={newAccRole}
                  onChange={(e) => setNewAccRole(e.target.value as UserRole)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none"
                >
                  <option value="siswa">Siswa</option>
                  <option value="osis">Moderator OSIS</option>
                  <option value="pembina">Pembina</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddAccountModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-secondary hover:bg-surface-container rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-primary-container text-white rounded-lg hover:bg-primary cursor-pointer"
                >
                  Tambahkan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KEBIJAKAN MADING */}
      {policyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPolicyModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-on-surface">Perbarui Kebijakan Mading</h3>
              <button
                type="button"
                onClick={() => setPolicyModalOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <form onSubmit={handleSavePolicy} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-on-surface block mb-1">
                  Batas Unggahan Harian per Siswa
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={policyLimitDraft}
                  onChange={(e) => setPolicyLimitDraft(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm focus:outline-none"
                />
              </div>
              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low cursor-pointer">
                <span className="text-xs font-bold text-on-surface">Aktifkan Filter Bahasa Otomatis</span>
                <input
                  type="checkbox"
                  checked={policyAutoFilterDraft}
                  onChange={(e) => setPolicyAutoFilterDraft(e.target.checked)}
                  className="w-4 h-4 accent-primary-container"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPolicyModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-secondary hover:bg-surface-container rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-primary-container text-white rounded-lg hover:bg-primary cursor-pointer"
                >
                  Simpan Kebijakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <CalendarEventModal
        open={guruCalModalOpen}
        editingMoment={guruEditingMoment}
        defaultMonthIndex={guruCalMonthFilter === 'all' ? 10 : guruCalMonthFilter}
        isPembina={true}
        onClose={() => {
          setGuruCalModalOpen(false);
          setGuruEditingMoment(null);
        }}
        onSave={(payload) => {
          if (guruEditingMoment) {
            updateCalendarMoment(guruEditingMoment.id, payload);
          } else {
            addCalendarMoment(payload);
          }
        }}
      />
    </div>
  );
}
