import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Announcement,
  AppRoute,
  Artwork,
  ArtworkCategory,
  Aspiration,
  AspirationCategory,
  AspirationStatus,
  AuditLogEntry,
  BirthdayWish,
  CalendarMoment,
  StudentUser,
  ToastMessage,
  UserRole,
  ViolationReport,
} from '../types/mading';
import {
  SEED_ANNOUNCEMENTS,
  SEED_ARTWORKS,
  SEED_ASPIRATIONS,
  SEED_AUDIT_LOGS,
  SEED_MOMENTS,
  SEED_REPORTS,
  SEED_USERS,
  SEED_WISHES,
} from '../data/seedData';

const STORAGE_KEY = 'mading_siswa_state_v3';

export const OSIS_ACCESS_CODE = 'OSIS2026';
export const PEMBINA_ACCESS_CODE = 'GURU2026';

interface PersistedState {
  currentUserId: string;
  users: StudentUser[];
  artworks: Artwork[];
  aspirations: Aspiration[];
  moments: CalendarMoment[];
  wishes: BirthdayWish[];
  reports: ViolationReport[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  dailyUploadLimit: number;
  autoFilterEnabled: boolean;
}

const DEFAULT_STATE: PersistedState = {
  currentUserId: 'rina',
  users: SEED_USERS,
  artworks: SEED_ARTWORKS,
  aspirations: SEED_ASPIRATIONS,
  moments: SEED_MOMENTS,
  wishes: SEED_WISHES,
  reports: SEED_REPORTS,
  auditLogs: SEED_AUDIT_LOGS,
  announcements: SEED_ANNOUNCEMENTS,
  dailyUploadLimit: 10,
  autoFilterEnabled: true,
};

export interface PanelAccessPrompt {
  targetRole: 'osis' | 'pembina';
  targetRoute: AppRoute;
  targetUserId?: string;
}

interface MadingContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute, options?: { friendId?: string; momentId?: string }) => void;
  currentUser: StudentUser;
  users: StudentUser[];
  artworks: Artwork[];
  aspirations: Aspiration[];
  moments: CalendarMoment[];
  wishes: BirthdayWish[];
  reports: ViolationReport[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  dailyUploadLimit: number;
  autoFilterEnabled: boolean;

  // Panel Access & Password Protection
  unlockedPanels: { osis: boolean; pembina: boolean };
  hasOsisAccess: boolean;
  hasPembinaAccess: boolean;
  panelAccessPrompt: PanelAccessPrompt | null;
  requestPanelAccess: (
    targetRoute: AppRoute,
    targetRole: 'osis' | 'pembina',
    targetUserId?: string
  ) => void;
  closePanelAccessModal: () => void;
  verifyPanelAccessCode: (
    code: string,
    explicitRole?: 'osis' | 'pembina',
    explicitRoute?: AppRoute,
    explicitUserId?: string
  ) => { ok: boolean; error?: string };
  lockPanels: () => void;

  selectedArtworkId: string | null;
  openDetailModal: (artworkId: string) => void;
  closeDetailModal: () => void;

  deleteTargetArtworkId: string | null;
  requestDeleteArtwork: (artworkId: string) => void;
  cancelDeleteArtwork: () => void;
  confirmDeleteArtwork: () => void;

  reportTarget: { type: 'karya' | 'keluh-kesan'; id: string; title: string } | null;
  openReportModal: (type: 'karya' | 'keluh-kesan', id: string, title: string) => void;
  closeReportModal: () => void;
  submitReport: (reason: string) => void;

  wishModalTarget: { momentId: string; name: string; roleLabel: string } | null;
  openWishModal: (momentId: string, name: string, roleLabel: string) => void;
  closeWishModal: () => void;

  friendProfileId: string;
  openFriendProfile: (userId: string) => void;

  selectedMomentId: string;
  setSelectedMomentId: (id: string) => void;

  toasts: ToastMessage[];
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;

  // Actions
  toggleLikeArtwork: (artworkId: string) => void;
  addArtwork: (payload: {
    title: string;
    category: ArtworkCategory;
    description: string;
    imageUrl?: string;
    poemStanzas?: string;
    fileSize?: string;
    fileFormat?: string;
  }) => Artwork;
  guruReviewInitialArtwork: (
    artworkId: string,
    decision: 'approve' | 'ditolak',
    reason?: string
  ) => void;
  moderateArtwork: (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => void;
  guruFinalizeArtworkDecision: (
    artworkId: string,
    approve: boolean,
    reason?: string
  ) => void;

  addAspiration: (payload: {
    category: AspirationCategory;
    topic: string;
    message: string;
    isAnonymous: boolean;
  }) => void;
  deleteAspiration: (aspirationId: string) => void;
  toggleSupportAspiration: (aspirationId: string) => void;
  respondAspiration: (
    aspirationId: string,
    status: AspirationStatus,
    responseMessage: string
  ) => void;
  guruApproveAspirationResponse: (
    aspirationId: string,
    approve: boolean,
    editedMessage?: string,
    nextStatus?: 'diproses' | 'diterima' | 'selesai'
  ) => void;

  addBirthdayWish: (momentId: string, message: string) => void;
  deleteBirthdayWish: (wishId: string) => void;
  addCalendarMoment: (payload: {
    day: number;
    monthIndex: number;
    monthName: string;
    title: string;
    subtitle: string;
    type: 'nasional' | 'islam' | 'festival';
  }) => void;
  updateCalendarMoment: (
    momentId: string,
    payload: {
      day: number;
      monthIndex: number;
      monthName: string;
      title: string;
      subtitle: string;
      type: 'nasional' | 'islam' | 'festival';
    }
  ) => void;
  deleteCalendarMoment: (momentId: string) => void;
  guruApproveMoment: (momentId: string, approve: boolean) => void;

  resolveReport: (reportId: string, action: 'diabaikan' | 'dihapus' | 'eskalasi') => void;
  guruConfirmReportDecision: (reportId: string, approve: boolean) => void;

  updateProfile: (updates: Partial<StudentUser>) => void;
  updateStudentRole: (userId: string, role: UserRole) => void;
  toggleStudentActive: (userId: string) => void;
  importStudents: (
    rows: Array<{ name: string; nis: string; classGrade: string; email: string; birthDay: string; birthMonth: string }>
  ) => void;
  addStudentManual: (payload: {
    name: string;
    nis: string;
    classGrade: string;
    email: string;
    role: UserRole;
  }) => void;
  updatePolicy: (limit: number, autoFilter: boolean) => void;

  loginAsUser: (userId: string) => void;
  loginWithCredentials: (
    identifier: string,
    panelAccessCode?: string
  ) => { ok: boolean; error?: string; targetRoute?: AppRoute };
  registerStudentAccount: (payload: {
    name: string;
    classGrade: string;
    nis: string;
    email: string;
    birthDay: string;
    birthMonth: string;
    birthdayOptIn: boolean;
  }) => void;
  resetDemoData: () => void;
}

const MadingContext = createContext<MadingContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    // Ensure initial session starts as student unless unlocked via password
    const userExists = parsed.users?.find((u) => u.id === parsed.currentUserId);
    const safeUserId =
      userExists && userExists.role === 'siswa' ? userExists.id : 'rina';
    return {
      ...DEFAULT_STATE,
      ...parsed,
      currentUserId: safeUserId,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function MadingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>('masuk');
  const [friendProfileId, setFriendProfileId] = useState<string>('dimas');
  const [selectedMomentId, setSelectedMomentId] = useState<string>('mom-nov-27');

  const [unlockedPanels, setUnlockedPanels] = useState<{
    osis: boolean;
    pembina: boolean;
  }>({ osis: false, pembina: false });
  const [panelAccessPrompt, setPanelAccessPrompt] =
    useState<PanelAccessPrompt | null>(null);

  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);
  const [deleteTargetArtworkId, setDeleteTargetArtworkId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    type: 'karya' | 'keluh-kesan';
    id: string;
    title: string;
  } | null>(null);
  const [wishModalTarget, setWishModalTarget] = useState<{
    momentId: string;
    name: string;
    roleLabel: string;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) || state.users[0];

  const hasPembinaAccess = unlockedPanels.pembina;
  const hasOsisAccess = unlockedPanels.osis || unlockedPanels.pembina;

  const navigate = (
    nextRoute: AppRoute,
    options?: { friendId?: string; momentId?: string }
  ) => {
    if (options?.friendId) {
      setFriendProfileId(options.friendId);
    }
    if (options?.momentId) {
      setSelectedMomentId(options.momentId);
    }
    setRoute(nextRoute);
    window.dispatchEvent(new CustomEvent('mading:scroll-top'));
  };

  const requestPanelAccess = (
    targetRoute: AppRoute,
    targetRole: 'osis' | 'pembina',
    targetUserId?: string
  ) => {
    if (targetRole === 'pembina' && hasPembinaAccess) {
      if (targetUserId) {
        setState((prev) => ({ ...prev, currentUserId: targetUserId }));
      }
      navigate(targetRoute);
      return;
    }
    if (targetRole === 'osis' && hasOsisAccess) {
      if (targetUserId) {
        setState((prev) => ({ ...prev, currentUserId: targetUserId }));
      }
      navigate(targetRoute);
      return;
    }
    setPanelAccessPrompt({ targetRole, targetRoute, targetUserId });
  };

  const closePanelAccessModal = () => {
    setPanelAccessPrompt(null);
  };

  const verifyPanelAccessCode = (
    code: string,
    explicitRole?: 'osis' | 'pembina',
    explicitRoute?: AppRoute,
    explicitUserId?: string
  ): { ok: boolean; error?: string } => {
    const normalized = code.trim().toUpperCase();
    const role = explicitRole || panelAccessPrompt?.targetRole || 'osis';
    const targetRoute =
      explicitRoute ||
      panelAccessPrompt?.targetRoute ||
      (role === 'pembina' ? 'pembina' : 'moderasi-osis');
    const targetUserId = explicitUserId || panelAccessPrompt?.targetUserId;

    if (!normalized) {
      return { ok: false, error: 'Masukkan kata sandi akses panel terlebih dahulu.' };
    }

    if (role === 'pembina') {
      if (normalized !== PEMBINA_ACCESS_CODE) {
        return {
          ok: false,
          error: 'Kata sandi akses Pembina / Guru tidak sesuai. Akses ditolak.',
        };
      }
      setUnlockedPanels({ osis: true, pembina: true });
      const pembinaUser =
        state.users.find((u) => u.id === targetUserId) ||
        state.users.find((u) => u.role === 'pembina');
      if (pembinaUser) {
        setState((prev) => ({ ...prev, currentUserId: pembinaUser.id }));
      }
      setPanelAccessPrompt(null);
      showToast('Akses Panel Pembina & Guru berhasil dibuka.');
      navigate(targetRoute);
      return { ok: true };
    }

    // OSIS panel accepts OSIS code or Pembina oversight code
    if (normalized === PEMBINA_ACCESS_CODE) {
      setUnlockedPanels({ osis: true, pembina: true });
      const pembinaUser = state.users.find((u) => u.role === 'pembina');
      if (pembinaUser) {
        setState((prev) => ({ ...prev, currentUserId: pembinaUser.id }));
      }
      setPanelAccessPrompt(null);
      showToast('Akses Pengawasan Pembina pada Panel OSIS dibuka.');
      navigate(targetRoute);
      return { ok: true };
    }

    if (normalized !== OSIS_ACCESS_CODE) {
      return {
        ok: false,
        error: 'Kata sandi akses OSIS tidak valid. Periksa kembali kode panel Anda.',
      };
    }

    setUnlockedPanels((prev) => ({ ...prev, osis: true }));
    const osisUser =
      state.users.find((u) => u.id === targetUserId) ||
      state.users.find((u) => u.role === 'osis');
    if (osisUser) {
      setState((prev) => ({ ...prev, currentUserId: osisUser.id }));
    }
    setPanelAccessPrompt(null);
    showToast('Akses Panel Moderasi OSIS berhasil dibuka.');
    navigate(targetRoute);
    return { ok: true };
  };

  const lockPanels = () => {
    setUnlockedPanels({ osis: false, pembina: false });
    setState((prev) => ({ ...prev, currentUserId: 'rina' }));
    if (route === 'moderasi-osis' || route === 'pembina') {
      navigate('beranda');
    }
    showToast('Akses panel OSIS & Pembina dikunci. Kembali ke tampilan Siswa.', 'info');
  };

  const openFriendProfile = (userId: string) => {
    if (userId === currentUser.id) {
      navigate('profil');
      return;
    }
    const exists = state.users.some((u) => u.id === userId);
    setFriendProfileId(exists ? userId : 'dimas');
    setSelectedArtworkId(null);
    setRoute('profil-teman');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLikeArtwork = (artworkId: string) => {
    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) => {
        if (a.id !== artworkId) return a;
        const liked = !a.likedByMe;
        return {
          ...a,
          likedByMe: liked,
          likes: Math.max(0, a.likes + (liked ? 1 : -1)),
        };
      }),
    }));
  };

  const addArtwork: MadingContextValue['addArtwork'] = (payload) => {
    const newArt: Artwork = {
      id: `art-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorClass: currentUser.classGrade,
      authorNis: currentUser.nis,
      description: payload.description,
      imageUrl: payload.imageUrl,
      poemExcerpt: payload.poemStanzas
        ? payload.poemStanzas.split('\n').slice(0, 4).join('\n')
        : undefined,
      poemStanzas: payload.poemStanzas,
      dateLabel: 'Baru saja',
      createdAt: new Date().toISOString(),
      likes: 0,
      likedByMe: false,
      commentsCount: 0,
      status: 'menunggu_guru',
      resolution: payload.category === 'Puisi' ? 'Teks Sastra' : '2400 x 1800 px',
      fileSize: payload.fileSize || '1.8 MB',
      fileFormat: payload.fileFormat || (payload.category === 'Puisi' ? 'TXT' : 'PNG'),
    };
    setState((prev) => ({
      ...prev,
      artworks: [newArt, ...prev.artworks],
    }));
    showToast('Karyamu dikirim! Menunggu persetujuan awal Guru Pembina sebelum kurasi OSIS.');
    return newArt;
  };

  const confirmDeleteArtwork = () => {
    if (!deleteTargetArtworkId) return;
    const target = state.artworks.find((a) => a.id === deleteTargetArtworkId);
    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.filter((a) => a.id !== deleteTargetArtworkId),
    }));
    if (selectedArtworkId === deleteTargetArtworkId) {
      setSelectedArtworkId(null);
    }
    setDeleteTargetArtworkId(null);
    showToast(`Karya "${target?.title || ''}" berhasil dihapus dari mading.`, 'info');
  };

  const guruReviewInitialArtwork = (
    artworkId: string,
    decision: 'approve' | 'ditolak',
    reason?: string
  ) => {
    const target = state.artworks.find((a) => a.id === artworkId);
    if (!target) return;

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Persetujuan Awal Guru',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: decision === 'approve' ? 'setujui' : 'revisi',
      actionLabel:
        decision === 'approve' ? 'Loloskan ke Kurasi OSIS' : 'Tolak Unggahan Awal',
      objectTitle: `${target.category}: ${target.title}`,
      details:
        decision === 'approve'
          ? `Karya ${target.authorName} lolos pemeriksaan awal guru & diteruskan ke OSIS`
          : `Penulis: ${target.authorName} · Catatan Guru: ${reason || 'Belum memenuhi tata tertib'}`,
    };

    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) =>
        a.id === artworkId
          ? {
              ...a,
              status: decision === 'approve' ? 'menunggu_osis' : 'ditolak',
              guruInitialApprovedAt: decision === 'approve' ? 'Baru saja' : a.guruInitialApprovedAt,
              rejectedBy: decision === 'ditolak' ? 'guru' : undefined,
              rejectionReason: decision === 'ditolak' ? reason : undefined,
            }
          : a
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      decision === 'approve'
        ? `Karya "${target.title}" disetujui Guru & diteruskan ke antrean kurasi OSIS!`
        : `Karya "${target.title}" ditolak oleh Guru Pembina.`,
      decision === 'approve' ? 'success' : 'info'
    );
  };

  const moderateArtwork = (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => {
    const target = state.artworks.find((a) => a.id === artworkId);
    if (!target) return;

    const isPembina = currentUser.role === 'pembina' || hasPembinaAccess;

    const nextStatus =
      decision === 'ditolak'
        ? 'ditolak'
        : isPembina
        ? 'tayang'
        : 'menunggu_pengesahan_guru';

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: isPembina ? 'Pengesahan Pembina' : 'Kurasi OSIS',
      moderatorName: `${currentUser.name} (${isPembina ? 'Pembina' : 'OSIS'})`,
      moderatorInitials: currentUser.avatarInitials,
      actionType: decision === 'tayang' ? 'setujui' : 'revisi',
      actionLabel:
        decision === 'ditolak'
          ? 'Minta Revisi Karya'
          : isPembina
          ? 'Sahkan & Tayangkan Karya'
          : 'Setujui Kurasi OSIS',
      objectTitle: `${target.category}: ${target.title}`,
      details:
        decision === 'ditolak'
          ? `Penulis: ${target.authorName} · Catatan: ${reason || 'Perlu revisi redaksi'}`
          : isPembina
          ? `Karya ${target.authorName} · Disahkan Pembina & tayang di Galeri`
          : `Karya ${target.authorName} · Disetujui OSIS, menunggu pengesahan akhir Guru Pembina`,
    };

    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) =>
        a.id === artworkId
          ? {
              ...a,
              status: nextStatus,
              osisApprovedAt: decision === 'tayang' ? 'Baru saja' : a.osisApprovedAt,
              guruFinalApprovedAt:
                decision === 'tayang' && isPembina ? 'Baru saja' : a.guruFinalApprovedAt,
              rejectedBy: decision === 'ditolak' ? (isPembina ? 'guru' : 'osis') : undefined,
              rejectionReason: decision === 'ditolak' ? reason : undefined,
              filterWarning: undefined,
            }
          : a
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      decision === 'ditolak'
        ? `Catatan revisi dikirim ke ${target.authorName}.`
        : isPembina
        ? `Karya "${target.title}" disahkan dan tayang di Galeri!`
        : `Karya "${target.title}" disetujui OSIS! Menunggu pengesahan akhir Guru Pembina.`,
      decision === 'ditolak' ? 'info' : 'success'
    );
  };

  const guruFinalizeArtworkDecision = (
    artworkId: string,
    approve: boolean,
    reason?: string
  ) => {
    const target = state.artworks.find((a) => a.id === artworkId);
    if (!target) return;

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Pengesahan Keputusan OSIS',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: approve ? 'setujui' : 'revisi',
      actionLabel: approve ? 'Sahkan Keputusan OSIS' : 'Batalkan Persetujuan OSIS',
      objectTitle: `${target.category}: ${target.title}`,
      details: approve
        ? `Keputusan OSIS disahkan Guru Pembina · Karya tayang ke Galeri`
        : `Ditolak Pembina: ${reason || 'Keputusan OSIS perlu ditinjau ulang'}`,
    };

    setState((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) =>
        a.id === artworkId
          ? {
              ...a,
              status: approve ? 'tayang' : 'ditolak',
              guruFinalApprovedAt: approve ? 'Baru saja' : undefined,
              rejectedBy: approve ? undefined : 'guru',
              rejectionReason: approve
                ? undefined
                : reason || 'Tidak disahkan oleh Guru Pembina. Harap perbaiki karya.',
            }
          : a
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      approve
        ? `Keputusan OSIS disahkan! "${target.title}" kini tayang di Galeri.`
        : `Keputusan OSIS untuk "${target.title}" ditolak Pembina.`,
      approve ? 'success' : 'info'
    );
  };

  const addAspiration: MadingContextValue['addAspiration'] = (payload) => {
    const newAsp: Aspiration = {
      id: `asp-${Date.now()}`,
      category: payload.category,
      topic: payload.topic.trim() || (payload.category === 'osis' ? 'Program OSIS' : 'Pembelajaran'),
      message: payload.message.trim(),
      authorId: currentUser.id,
      authorLabel: payload.isAnonymous
        ? `Anonim (Siswa ${currentUser.classGrade})`
        : `${currentUser.name} · ${currentUser.classGrade}`,
      isAnonymous: payload.isAnonymous,
      timestampLabel: 'Baru saja',
      createdAt: new Date().toISOString(),
      status: 'menunggu',
      supportsCount: 1,
      supportedByMe: true,
    };
    setState((prev) => ({
      ...prev,
      aspirations: [newAsp, ...prev.aspirations],
    }));
    showToast('Keluh kesahmu dikirim secara rahasia ke Guru Pembina & OSIS.');
  };

  const deleteAspiration = (aspirationId: string) => {
    setState((prev) => ({
      ...prev,
      aspirations: prev.aspirations.filter((a) => a.id !== aspirationId),
    }));
    showToast('Keluh kesan berhasil ditarik dan dihapus.', 'info');
  };

  const toggleSupportAspiration = (aspirationId: string) => {
    setState((prev) => ({
      ...prev,
      aspirations: prev.aspirations.map((a) => {
        if (a.id !== aspirationId) return a;
        const supported = !a.supportedByMe;
        return {
          ...a,
          supportedByMe: supported,
          supportsCount: Math.max(0, a.supportsCount + (supported ? 1 : -1)),
        };
      }),
    }));
  };

  const respondAspiration = (
    aspirationId: string,
    status: AspirationStatus,
    responseMessage: string
  ) => {
    const target = state.aspirations.find((a) => a.id === aspirationId);
    if (!target) return;

    const isPembina = currentUser.role === 'pembina' || hasPembinaAccess;
    const cleanTargetStatus: 'diproses' | 'diterima' | 'selesai' =
      status === 'diterima' || status === 'selesai' ? status : 'diproses';

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Advokasi Aspirasi',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'tanggapi',
      actionLabel: isPembina
        ? 'Sahkan Tanggapan Keluh Kesan'
        : 'Ajukan Tanggapan OSIS',
      objectTitle: `Aspirasi: ${target.topic}`,
      details: isPembina
        ? `Tanggapan disahkan Guru & dipublikasikan ke papan siswa`
        : `Tanggapan OSIS diajukan dengan status "${cleanTargetStatus}" · Menunggu persetujuan Guru`,
    };

    setState((prev) => ({
      ...prev,
      aspirations: prev.aspirations.map((a) =>
        a.id === aspirationId
          ? {
              ...a,
              status: isPembina ? cleanTargetStatus : 'menunggu_pengesahan_guru',
              officialResponse: {
                responderName: currentUser.name,
                responderRole: isPembina
                  ? 'Guru Pembina OSIS'
                  : 'Divisi Advokasi & Sarpras OSIS',
                message: responseMessage,
                respondedAt: 'Baru saja',
                targetStatus: cleanTargetStatus,
                approvedByGuru: isPembina,
                guruApprovedAt: isPembina ? 'Baru saja' : undefined,
              },
            }
          : a
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      isPembina
        ? 'Tanggapan resmi disahkan Guru Pembina dan tampil untuk siswa!'
        : 'Tanggapan OSIS dikirim ke Guru Pembina untuk disahkan sebelum tampil ke siswa.'
    );
  };

  const guruApproveAspirationResponse = (
    aspirationId: string,
    approve: boolean,
    editedMessage?: string,
    nextStatus?: 'diproses' | 'diterima' | 'selesai'
  ) => {
    const target = state.aspirations.find((a) => a.id === aspirationId);
    if (!target || !target.officialResponse) return;

    const finalStatus = nextStatus || target.officialResponse.targetStatus || 'diterima';

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Pengesahan Tanggapan OSIS',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: approve ? 'tanggapi' : 'revisi',
      actionLabel: approve ? 'Sahkan Tanggapan OSIS' : 'Kembalikan Tanggapan OSIS',
      objectTitle: `Keluh Kesan: ${target.topic}`,
      details: approve
        ? 'Tanggapan OSIS disahkan Guru Pembina & kini dapat dilihat seluruh siswa'
        : 'Tanggapan dikembalikan ke OSIS untuk direvisi ulang',
    };

    setState((prev) => ({
      ...prev,
      aspirations: prev.aspirations.map((a) => {
        if (a.id !== aspirationId || !a.officialResponse) return a;
        if (!approve) {
          return {
            ...a,
            status: 'menunggu',
            officialResponse: {
              ...a.officialResponse,
              approvedByGuru: false,
              guruNote: 'Mohon perbaiki redaksi tanggapan sebelum diterbitkan ke siswa.',
            },
          };
        }
        return {
          ...a,
          status: finalStatus,
          officialResponse: {
            ...a.officialResponse,
            message: editedMessage?.trim() || a.officialResponse.message,
            targetStatus: finalStatus,
            approvedByGuru: true,
            guruApprovedAt: 'Baru saja',
            guruNote: undefined,
          },
        };
      }),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      approve
        ? `Tanggapan untuk "${target.topic}" disahkan dan kini terlihat oleh siswa!`
        : `Tanggapan dikembalikan ke OSIS untuk direvisi.`,
      approve ? 'success' : 'info'
    );
  };

  const addBirthdayWish = (momentId: string, message: string) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    const wish: BirthdayWish = {
      id: `wish-${Date.now()}`,
      momentId,
      senderId: currentUser.id,
      senderName: `${currentUser.name} (Saya)`,
      senderClass: currentUser.classGrade,
      isTeacher: currentUser.role === 'pembina',
      message: trimmed,
      timeLabel: 'Baru saja',
    };
    setState((prev) => ({
      ...prev,
      wishes: [wish, ...prev.wishes],
    }));
    showToast('Ucapan selamatmu sudah tertempel di Kalender Momen!');
  };

  const deleteBirthdayWish = (wishId: string) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wishId),
    }));
    showToast('Ucapan dihapus.', 'info');
  };

  const addCalendarMoment: MadingContextValue['addCalendarMoment'] = (payload) => {
    if (!hasOsisAccess && !hasPembinaAccess) {
      showToast('Hanya OSIS dan Guru Pembina yang berhak menambah acara kalender.', 'error');
      return;
    }
    const isPembina = currentUser.role === 'pembina' || hasPembinaAccess;
    const newMomentId = `mom-${Date.now()}`;
    const newMoment: CalendarMoment = {
      id: newMomentId,
      day: payload.day,
      monthIndex: payload.monthIndex,
      monthName: payload.monthName,
      year: 2026,
      type: payload.type,
      title: payload.title,
      subtitle: payload.subtitle,
      featuredCount: 0,
      statusLabel: isPembina ? 'Akan Datang' : 'Menunggu Pengesahan Guru',
      approvedByGuru: isPembina,
      proposedBy: currentUser.name,
      updatedBy: currentUser.name,
      editedByRole: isPembina ? 'pembina' : 'osis',
    };
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Kalender Sekolah',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'setujui',
      actionLabel: isPembina ? 'Tambah Acara Kalender' : 'Ajukan Acara Kalender',
      objectTitle: `${payload.title} (${payload.day} ${payload.monthName})`,
      details: isPembina
        ? 'Acara kalender ditambahkan & disahkan Guru Pembina'
        : 'Acara kalender diajukan OSIS · Menunggu pengesahan Guru Pembina',
    };
    setState((prev) => ({
      ...prev,
      moments: [...prev.moments, newMoment],
      auditLogs: [newLog, ...prev.auditLogs],
    }));
    setSelectedMomentId(newMomentId);
    showToast(
      isPembina
        ? `Acara "${payload.title}" ditambahkan & disahkan ke Kalender.`
        : `Acara "${payload.title}" diajukan OSIS untuk disahkan Guru Pembina.`
    );
  };

  const updateCalendarMoment: MadingContextValue['updateCalendarMoment'] = (
    momentId,
    payload
  ) => {
    if (!hasOsisAccess && !hasPembinaAccess) {
      showToast('Hanya OSIS dan Guru Pembina yang berhak mengedit acara kalender.', 'error');
      return;
    }
    const target = state.moments.find((m) => m.id === momentId);
    if (!target) return;
    if (target.type === 'ulang-tahun') {
      showToast('Acara ulang tahun siswa mengikuti pengaturan privasi profil siswa.', 'info');
      return;
    }

    const isPembina = currentUser.role === 'pembina' || hasPembinaAccess;
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Edit Acara Kalender',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'revisi',
      actionLabel: isPembina ? 'Perbarui Acara Kalender' : 'Usul Edit Acara (OSIS)',
      objectTitle: `${payload.title} (${payload.day} ${payload.monthName})`,
      details: isPembina
        ? `Acara kalender diperbarui langsung oleh Guru Pembina`
        : `Edit acara oleh OSIS · Menunggu pengesahan Guru Pembina`,
    };

    setState((prev) => ({
      ...prev,
      moments: prev.moments.map((m) =>
        m.id === momentId
          ? {
              ...m,
              day: payload.day,
              monthIndex: payload.monthIndex,
              monthName: payload.monthName,
              type: payload.type,
              title: payload.title,
              subtitle: payload.subtitle,
              approvedByGuru: isPembina ? true : false,
              statusLabel: isPembina ? m.statusLabel || 'Terjadwal' : 'Menunggu Pengesahan Guru',
              proposedBy: isPembina ? m.proposedBy : currentUser.name,
              updatedBy: currentUser.name,
              editedByRole: isPembina ? 'pembina' : 'osis',
            }
          : m
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(
      isPembina
        ? `Acara "${payload.title}" berhasil diperbarui di Kalender.`
        : `Edit acara "${payload.title}" disimpan OSIS & menunggu pengesahan Guru Pembina.`
    );
  };

  const deleteCalendarMoment: MadingContextValue['deleteCalendarMoment'] = (momentId) => {
    if (!hasOsisAccess && !hasPembinaAccess) {
      showToast('Hanya OSIS dan Guru Pembina yang berhak menghapus acara kalender.', 'error');
      return;
    }
    const target = state.moments.find((m) => m.id === momentId);
    if (!target || target.type === 'ulang-tahun') return;
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Kalender Sekolah',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'tegur',
      actionLabel: 'Hapus Acara Kalender',
      objectTitle: `${target.title} (${target.day} ${target.monthName})`,
      details: `Acara kalender dihapus oleh ${currentUser.name}`,
    };
    setState((prev) => ({
      ...prev,
      moments: prev.moments.filter((m) => m.id !== momentId),
      auditLogs: [newLog, ...prev.auditLogs],
    }));
    showToast(`Acara "${target.title}" dihapus dari kalender.`, 'info');
  };

  const guruApproveMoment = (momentId: string, approve: boolean) => {
    const mom = state.moments.find((m) => m.id === momentId);
    if (!mom) return;
    setState((prev) => ({
      ...prev,
      moments: approve
        ? prev.moments.map((m) =>
            m.id === momentId
              ? { ...m, approvedByGuru: true, statusLabel: 'Akan Datang' }
              : m
          )
        : prev.moments.filter((m) => m.id !== momentId),
    }));
    showToast(
      approve
        ? `Acara "${mom.title}" disahkan dan tampil di Kalender Sekolah.`
        : `Usulan acara "${mom.title}" ditolak oleh Guru Pembina.`,
      approve ? 'success' : 'info'
    );
  };

  const submitReport = (reason: string) => {
    if (!reportTarget) return;
    const newReport: ViolationReport = {
      id: `rep-${Date.now()}`,
      code: `#LP-2026-${Math.floor(10 + Math.random() * 89)}`,
      targetType: reportTarget.type,
      targetId: reportTarget.id,
      targetTitle: reportTarget.title,
      reason: reason.trim(),
      reporterCount: 1,
      status: 'terbuka',
      createdAt: 'Baru saja',
    };
    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));
    setReportTarget(null);
    showToast('Laporan Anda diteruskan ke tim pengawas mading OSIS & Guru Pembina.', 'info');
  };

  const resolveReport = (
    reportId: string,
    action: 'diabaikan' | 'dihapus' | 'eskalasi'
  ) => {
    const rep = state.reports.find((r) => r.id === reportId);
    if (!rep) return;

    const isPembina = currentUser.role === 'pembina' || hasPembinaAccess;

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Laporan Komunitas',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'tegur',
      actionLabel: isPembina
        ? action === 'dihapus'
          ? 'Hapus Konten & Tegur'
          : action === 'eskalasi'
          ? 'Eskalasi Pembina'
          : 'Abaikan Laporan'
        : `Ajukan Keputusan OSIS (${action})`,
      objectTitle: `${rep.code} · ${rep.targetTitle}`,
      details: isPembina
        ? `Keputusan final Pembina: ${action}`
        : `Usulan tindakan OSIS (${action}) menunggu persetujuan Guru Pembina`,
    };

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? isPembina
            ? { ...r, status: action, guruConfirmed: true }
            : {
                ...r,
                proposedAction: action,
                proposedBy: currentUser.name,
                guruConfirmed: false,
              }
          : r
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));
    showToast(
      isPembina
        ? `Laporan ${rep.code} diselesaikan oleh Pembina.`
        : `Usulan tindakan OSIS untuk ${rep.code} dikirim ke Pembina untuk disahkan.`
    );
  };

  const guruConfirmReportDecision = (reportId: string, approve: boolean) => {
    const rep = state.reports.find((r) => r.id === reportId);
    if (!rep) return;
    const actionToApply = rep.proposedAction || 'diabaikan';
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Pengesahan Laporan',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'tegur',
      actionLabel: approve ? 'Sahkan Keputusan Laporan OSIS' : 'Tolak Usulan Laporan OSIS',
      objectTitle: `${rep.code} · ${rep.targetTitle}`,
      details: approve
        ? `Pembina mengesahkan tindakan "${actionToApply}" dari OSIS`
        : 'Pembina membuka kembali laporan untuk peninjauan ulang',
    };

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? approve
            ? { ...r, status: actionToApply, guruConfirmed: true }
            : { ...r, status: 'terbuka', proposedAction: undefined, guruConfirmed: false }
          : r
      ),
      auditLogs: [newLog, ...prev.auditLogs],
    }));
    showToast(
      approve
        ? `Keputusan OSIS untuk ${rep.code} disahkan Pembina.`
        : `Usulan OSIS untuk ${rep.code} ditolak Pembina.`,
      approve ? 'success' : 'info'
    );
  };

  const updateProfile = (updates: Partial<StudentUser>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      ),
    }));
    showToast('Perubahan profil & privasi kalender tersimpan.');
  };

  const updateStudentRole = (userId: string, role: UserRole) => {
    const user = state.users.find((u) => u.id === userId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
    }));
    if (user) {
      showToast(
        `Peran ${user.name} diperbarui menjadi ${
          role === 'osis' ? 'Moderator OSIS' : role === 'pembina' ? 'Pembina' : 'Siswa'
        }.`
      );
    }
  };

  const toggleStudentActive = (userId: string) => {
    const user = state.users.find((u) => u.id === userId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, isActive: !u.isActive } : u
      ),
    }));
    if (user) {
      showToast(
        user.isActive
          ? `Akun ${user.name} dinonaktifkan sementara.`
          : `Akun ${user.name} diaktifkan kembali.`,
        'info'
      );
    }
  };

  const importStudents: MadingContextValue['importStudents'] = (rows) => {
    const importedUsers: StudentUser[] = rows.map((row, idx) => {
      const parts = row.name.trim().split(' ');
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : row.name.slice(0, 2).toUpperCase();
      return {
        id: `imp-${Date.now()}-${idx}`,
        name: row.name,
        nickname: parts[0] || row.name,
        nis: row.nis,
        email: row.email,
        classGrade: row.classGrade,
        role: 'siswa',
        roleTitle: 'Siswa Terdaftar (Impor CSV)',
        bio: 'Siswa aktif SMK BM AL IKHLAS.',
        birthDay: row.birthDay,
        birthMonth: row.birthMonth,
        birthdayOptIn: true,
        isActive: true,
        isNewStudent: true,
        avatarInitials: initials,
      };
    });

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Sinkronisasi CSV',
      moderatorName: currentUser.name,
      moderatorInitials: currentUser.avatarInitials,
      actionType: 'impor',
      actionLabel: 'Impor Data Siswa',
      objectTitle: `${importedUsers.length} Akun Siswa Baru`,
      details: 'Sinkronisasi CSV belajar.id · Tahun kelahiran dirahasiakan otomatis',
    };

    setState((prev) => ({
      ...prev,
      users: [...importedUsers, ...prev.users],
      auditLogs: [newLog, ...prev.auditLogs],
    }));

    showToast(`${importedUsers.length} data siswa berhasil diimpor ke direktori sekolah!`);
  };

  const addStudentManual: MadingContextValue['addStudentManual'] = (payload) => {
    const parts = payload.name.trim().split(' ');
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : payload.name.slice(0, 2).toUpperCase();
    const newUser: StudentUser = {
      id: `usr-${Date.now()}`,
      name: payload.name,
      nickname: parts[0] || payload.name,
      nis: payload.nis,
      email: payload.email,
      classGrade: payload.classGrade,
      role: payload.role,
      roleTitle:
        payload.role === 'osis' ? 'Pengurus Mading OSIS' : 'Siswa Aktif',
      bio: 'Anggota baru komunitas Mading SMK BM AL IKHLAS.',
      birthDay: '15',
      birthMonth: 'November',
      birthdayOptIn: true,
      isActive: true,
      isNewStudent: true,
      avatarInitials: initials,
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
    }));
    showToast(`Akun ${payload.name} berhasil ditambahkan.`);
  };

  const updatePolicy = (limit: number, autoFilter: boolean) => {
    setState((prev) => ({
      ...prev,
      dailyUploadLimit: limit,
      autoFilterEnabled: autoFilter,
    }));
    showToast('Kebijakan batas unggahan & filter bahasa diperbarui.');
  };

  const loginAsUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    if (target.role === 'osis') {
      requestPanelAccess('moderasi-osis', 'osis', userId);
      return;
    }
    if (target.role === 'pembina') {
      requestPanelAccess('pembina', 'pembina', userId);
      return;
    }
    setUnlockedPanels({ osis: false, pembina: false });
    setState((prev) => ({ ...prev, currentUserId: userId }));
    showToast(`Masuk sebagai ${target.name} (Siswa)`);
    navigate('beranda');
  };

  const loginWithCredentials = (
    identifier: string,
    panelAccessCode?: string
  ): { ok: boolean; error?: string; targetRoute?: AppRoute } => {
    const norm = identifier.trim().toLowerCase();
    const match = state.users.find(
      (u) =>
        u.email.toLowerCase() === norm ||
        u.nis.toLowerCase() === norm ||
        u.nickname.toLowerCase() === norm ||
        u.name.toLowerCase() === norm
    );

    if (match && match.role === 'pembina') {
      const code = (panelAccessCode || '').trim().toUpperCase();
      if (code !== PEMBINA_ACCESS_CODE) {
        return {
          ok: false,
          error:
            'Akun Guru Pembina wajib memasukkan Kata Sandi Akses Panel Pembina yang valid.',
        };
      }
      setUnlockedPanels({ osis: true, pembina: true });
      setState((prev) => ({ ...prev, currentUserId: match.id }));
      showToast(`Selamat datang, ${match.name}! Akses Panel Pembina aktif.`);
      return { ok: true, targetRoute: 'pembina' };
    }

    if (match && match.role === 'osis') {
      const code = (panelAccessCode || '').trim().toUpperCase();
      if (code !== OSIS_ACCESS_CODE && code !== PEMBINA_ACCESS_CODE) {
        return {
          ok: false,
          error:
            'Akun Pengurus OSIS wajib memasukkan Kata Sandi Akses Panel OSIS yang valid.',
        };
      }
      setUnlockedPanels((prev) => ({
        osis: true,
        pembina: code === PEMBINA_ACCESS_CODE ? true : prev.pembina,
      }));
      setState((prev) => ({ ...prev, currentUserId: match.id }));
      showToast(`Selamat datang, ${match.nickname}! Akses Panel OSIS aktif.`);
      return { ok: true, targetRoute: 'moderasi-osis' };
    }

    setUnlockedPanels({ osis: false, pembina: false });
    if (match) {
      setState((prev) => ({ ...prev, currentUserId: match.id }));
      showToast(`Selamat datang kembali, ${match.nickname}!`);
      return { ok: true, targetRoute: 'beranda' };
    }
    // Fallback to Rina if student enters custom email
    setState((prev) => ({ ...prev, currentUserId: 'rina' }));
    showToast('Selamat datang di Mading SMK BM AL IKHLAS!');
    return { ok: true, targetRoute: 'beranda' };
  };

  const registerStudentAccount: MadingContextValue['registerStudentAccount'] = (
    payload
  ) => {
    const parts = payload.name.trim().split(' ');
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : payload.name.slice(0, 2).toUpperCase();
    const newId = `stu-${Date.now()}`;
    const newStudent: StudentUser = {
      id: newId,
      name: payload.name,
      nickname: parts[0] || payload.name,
      nis: payload.nis,
      email: payload.email,
      classGrade: payload.classGrade,
      role: 'siswa',
      roleTitle: 'Siswa Terdaftar',
      bio: 'Anggota baru Mading SMK BM AL IKHLAS.',
      birthDay: payload.birthDay,
      birthMonth: payload.birthMonth,
      birthdayOptIn: payload.birthdayOptIn,
      isActive: true,
      isNewStudent: true,
      avatarInitials: initials,
    };

    setUnlockedPanels({ osis: false, pembina: false });
    setState((prev) => ({
      ...prev,
      users: [newStudent, ...prev.users],
      currentUserId: newId,
    }));
    showToast(`Akun ${payload.name} terverifikasi! Selamat datang di Mading SMK BM AL IKHLAS.`);
    navigate('beranda');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    showToast('Data demo Mading SMK BM AL IKHLAS dikembalikan ke awal.', 'info');
  };

  return (
    <MadingContext.Provider
      value={{
        route,
        navigate,
        currentUser,
        users: state.users,
        artworks: state.artworks,
        aspirations: state.aspirations,
        moments: state.moments,
        wishes: state.wishes,
        reports: state.reports,
        auditLogs: state.auditLogs,
        announcements: state.announcements,
        dailyUploadLimit: state.dailyUploadLimit,
        autoFilterEnabled: state.autoFilterEnabled,
        unlockedPanels,
        hasOsisAccess,
        hasPembinaAccess,
        panelAccessPrompt,
        requestPanelAccess,
        closePanelAccessModal,
        verifyPanelAccessCode,
        lockPanels,
        selectedArtworkId,
        openDetailModal: (id) => setSelectedArtworkId(id),
        closeDetailModal: () => setSelectedArtworkId(null),
        deleteTargetArtworkId,
        requestDeleteArtwork: (id) => setDeleteTargetArtworkId(id),
        cancelDeleteArtwork: () => setDeleteTargetArtworkId(null),
        confirmDeleteArtwork,
        reportTarget,
        openReportModal: (type, id, title) => setReportTarget({ type, id, title }),
        closeReportModal: () => setReportTarget(null),
        submitReport,
        wishModalTarget,
        openWishModal: (momentId, name, roleLabel) =>
          setWishModalTarget({ momentId, name, roleLabel }),
        closeWishModal: () => setWishModalTarget(null),
        friendProfileId,
        openFriendProfile,
        selectedMomentId,
        setSelectedMomentId,
        toasts,
        showToast,
        toggleLikeArtwork,
        addArtwork,
        guruReviewInitialArtwork,
        moderateArtwork,
        guruFinalizeArtworkDecision,
        addAspiration,
        deleteAspiration,
        toggleSupportAspiration,
        respondAspiration,
        guruApproveAspirationResponse,
        addBirthdayWish,
        deleteBirthdayWish,
        addCalendarMoment,
        updateCalendarMoment,
        deleteCalendarMoment,
        guruApproveMoment,
        resolveReport,
        guruConfirmReportDecision,
        updateProfile,
        updateStudentRole,
        toggleStudentActive,
        importStudents,
        addStudentManual,
        updatePolicy,
        loginAsUser,
        loginWithCredentials,
        registerStudentAccount,
        resetDemoData,
      }}
    >
      {children}
    </MadingContext.Provider>
  );
}

export function useMading() {
  const ctx = useContext(MadingContext);
  if (!ctx) {
    throw new Error('useMading must be used within MadingProvider');
  }
  return ctx;
}
