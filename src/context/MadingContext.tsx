import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Announcement,
  AppNotification,
  AppRoute,
  Artwork,
  ArtworkCategory,
  Aspiration,
  AspirationCategory,
  AspirationStatus,
  AuditLogEntry,
  BirthdayWish,
  BkHandlingStatus,
  CalendarMoment,
  NotificationSettings,
  PanelRole,
  PanelStatusMap,
  StudentUser,
  ToastMessage,
  UserRole,
  ViolationReport,
} from '../types/mading';
import {
  SEED_ANNOUNCEMENTS,
  SEED_ARTWORKS,
  SEED_ASPIRATIONS,
  SEED_MOMENTS,
} from '../data/seedData';
import { showLocalSystemNotification } from '../hooks/usePushNotifications';

const DEFAULT_PANEL_STATUS: PanelStatusMap = {
  osis: { configured: false, unlocked: false },
  pembina: { configured: false, unlocked: false },
  bk: { configured: false, unlocked: false },
};

export interface PanelAccessPrompt {
  targetRole: PanelRole;
  targetRoute: AppRoute;
}

interface ScopedStatePayload {
  currentUser: StudentUser | null;
  users: StudentUser[];
  artworks: Artwork[];
  aspirations: Aspiration[];
  moments: CalendarMoment[];
  wishes: BirthdayWish[];
  reports: ViolationReport[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  notifications: AppNotification[];
  dailyUploadLimit: number;
  autoFilterEnabled: boolean;
  panelStatus: PanelStatusMap;
}

interface MadingContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute, options?: { friendId?: string; momentId?: string }) => void;
  authToken: string | null;
  authLoading: boolean;
  googleClientId: string;
  currentUser: StudentUser | null;
  users: StudentUser[];
  artworks: Artwork[];
  aspirations: Aspiration[];
  moments: CalendarMoment[];
  wishes: BirthdayWish[];
  reports: ViolationReport[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  dailyUploadLimit: number;
  autoFilterEnabled: boolean;

  // Panel Access & Password Protection
  panelStatus: PanelStatusMap;
  hasOsisAccess: boolean;
  hasPembinaAccess: boolean;
  hasBkAccess: boolean;
  panelAccessPrompt: PanelAccessPrompt | null;
  requestPanelAccess: (targetRoute: AppRoute, targetRole: PanelRole) => void;
  closePanelAccessModal: () => void;
  claimPanelPassword: (
    role: PanelRole,
    password: string,
    explicitRoute?: AppRoute
  ) => Promise<{ ok: boolean; error?: string }>;
  verifyPanelAccessCode: (
    password: string,
    explicitRole?: PanelRole,
    explicitRoute?: AppRoute
  ) => Promise<{ ok: boolean; error?: string; needsSetup?: boolean }>;
  lockPanels: () => Promise<void>;

  // Auth Actions
  registerWithEmail: (payload: {
    name: string;
    nickname?: string;
    username?: string;
    email: string;
    password: string;
    classGrade: string;
    nis: string;
    birthDay: string;
    birthMonth: string;
    birthdayOptIn: boolean;
    platformMode?: 'Web' | 'APK';
  }) => Promise<{ ok: boolean; error?: string }>;
  loginWithPassword: (
    identifier: string,
    password: string,
    options?: {
      panelRole?: PanelRole;
      panelPassword?: string;
      platformMode?: 'Web' | 'APK';
    }
  ) => Promise<{ ok: boolean; error?: string; targetRoute?: AppRoute }>;
  loginWithGoogle: (
    credential: string,
    options?: { classGrade?: string; nis?: string; platformMode?: 'Web' | 'APK' }
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshState: () => Promise<void>;

  selectedArtworkId: string | null;
  openDetailModal: (artworkId: string) => void;
  closeDetailModal: () => void;

  deleteTargetArtworkId: string | null;
  requestDeleteArtwork: (artworkId: string) => void;
  cancelDeleteArtwork: () => void;
  confirmDeleteArtwork: () => Promise<void>;

  reportTarget: { type: 'karya' | 'keluh-kesan'; id: string; title: string } | null;
  openReportModal: (type: 'karya' | 'keluh-kesan', id: string, title: string) => void;
  closeReportModal: () => void;
  submitReport: (reason: string) => Promise<void>;

  wishModalTarget: { momentId: string; name: string; roleLabel: string } | null;
  openWishModal: (momentId: string, name: string, roleLabel: string) => void;
  closeWishModal: () => void;

  friendProfileId: string;
  openFriendProfile: (userId: string) => void;

  selectedMomentId: string;
  setSelectedMomentId: (id: string) => void;

  toasts: ToastMessage[];
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;

  // Content & Moderation Actions
  toggleLikeArtwork: (artworkId: string) => Promise<void>;
  addArtwork: (payload: {
    title: string;
    category: ArtworkCategory;
    description: string;
    imageUrl?: string;
    poemStanzas?: string;
    fileSize?: string;
    fileFormat?: string;
  }) => Promise<Artwork | null>;
  guruReviewInitialArtwork: (
    artworkId: string,
    decision: 'approve' | 'ditolak',
    reason?: string
  ) => Promise<void>;
  moderateArtwork: (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => Promise<void>;
  guruFinalizeArtworkDecision: (
    artworkId: string,
    approve: boolean,
    reason?: string
  ) => Promise<void>;
  bkModerateArtwork: (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => Promise<void>;

  addAspiration: (payload: {
    category: AspirationCategory;
    topic: string;
    message: string;
    isAnonymous: boolean;
    isSensitive?: boolean;
  }) => Promise<{ ok: boolean; autoDetectedSensitive?: boolean }>;
  deleteAspiration: (aspirationId: string) => Promise<void>;
  toggleSupportAspiration: (aspirationId: string) => Promise<void>;
  respondAspiration: (
    aspirationId: string,
    status: AspirationStatus,
    responseMessage: string
  ) => Promise<void>;
  guruApproveAspirationResponse: (
    aspirationId: string,
    approve: boolean,
    editedMessage?: string,
    nextStatus?: 'diproses' | 'diterima' | 'selesai'
  ) => Promise<void>;
  respondBkAspiration: (
    aspirationId: string,
    payload: {
      bkStatus: BkHandlingStatus;
      responseMessage: string;
      internalNote?: string;
    }
  ) => Promise<void>;

  addBirthdayWish: (momentId: string, message: string) => Promise<void>;
  deleteBirthdayWish: (wishId: string) => Promise<void>;
  addCalendarMoment: (payload: {
    day: number;
    monthIndex: number;
    monthName: string;
    title: string;
    subtitle: string;
    type: 'nasional' | 'islam' | 'festival';
  }) => Promise<void>;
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
  ) => Promise<void>;
  deleteCalendarMoment: (momentId: string) => Promise<void>;
  guruApproveMoment: (momentId: string, approve: boolean) => Promise<void>;

  resolveReport: (
    reportId: string,
    action: 'diabaikan' | 'dihapus' | 'eskalasi'
  ) => Promise<void>;
  guruConfirmReportDecision: (reportId: string, approve: boolean) => Promise<void>;

  updateProfile: (updates: Partial<StudentUser>) => Promise<void>;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => Promise<boolean>;
  markNotificationsRead: (id?: string) => Promise<void>;
  triggerTestPush: () => Promise<void>;

  updateStudentRole: (userId: string, role: UserRole) => Promise<void>;
  toggleStudentActive: (userId: string) => Promise<void>;
  importStudents: (
    rows: Array<{
      name: string;
      nis: string;
      classGrade: string;
      email: string;
      birthDay: string;
      birthMonth: string;
      role?: UserRole;
    }>
  ) => Promise<boolean>;
  addStudentManual: (payload: {
    name: string;
    nis: string;
    classGrade: string;
    email: string;
    role: UserRole;
  }) => Promise<boolean>;
  updatePolicy: (limit: number, autoFilter: boolean) => Promise<void>;
}

const MadingContext = createContext<MadingContextValue | null>(null);

const PRIVATE_STUDENT_ROUTES: AppRoute[] = ['profil', 'karya-saya', 'unggah-karya'];
const AUTH_TOKEN_STORAGE_KEY = 'mading_auth_token';

function isValidGoogleClientId(candidate?: string | null): boolean {
  if (!candidate) return false;
  const trimmed = candidate.trim();
  return (
    Boolean(trimmed) &&
    !trimmed.startsWith('YOUR_') &&
    !trimmed.startsWith('MY_') &&
    trimmed.endsWith('.apps.googleusercontent.com')
  );
}

function detectPlatformMode(): 'Web' | 'APK' {
  if (typeof window === 'undefined') return 'Web';
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.startsWith('android-app://');
  return isStandalone ? 'APK' : 'Web';
}

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function MadingProvider({ children }: { children: React.ReactNode }) {
  const initialTokenRef = useRef<string | null>(readStoredToken());
  const [route, setRoute] = useState<AppRoute>('masuk');
  const [authToken, setAuthToken] = useState<string | null>(initialTokenRef.current);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [googleClientId, setGoogleClientId] = useState<string>(() => {
    const envId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
    return isValidGoogleClientId(envId) ? envId.trim() : '';
  });

  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);
  const [users, setUsers] = useState<StudentUser[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>(SEED_ARTWORKS);
  const [aspirations, setAspirations] = useState<Aspiration[]>(SEED_ASPIRATIONS);
  const [moments, setMoments] = useState<CalendarMoment[]>(SEED_MOMENTS);
  const [wishes, setWishes] = useState<BirthdayWish[]>([]);
  const [reports, setReports] = useState<ViolationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [dailyUploadLimit, setDailyUploadLimit] = useState<number>(10);
  const [autoFilterEnabled, setAutoFilterEnabled] = useState<boolean>(true);
  const [panelStatus, setPanelStatus] = useState<PanelStatusMap>(DEFAULT_PANEL_STATUS);

  const [friendProfileId, setFriendProfileId] = useState<string>('');
  const [selectedMomentId, setSelectedMomentId] = useState<string>('mom-nov-25');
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
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const initialNotifsHydratedRef = useRef<boolean>(false);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const applyServerState = useCallback((payload: ScopedStatePayload) => {
    setCurrentUser(payload.currentUser ?? null);
    setUsers(payload.users || []);
    setArtworks(payload.artworks || []);
    setAspirations(payload.aspirations || []);
    setMoments(payload.moments || []);
    setWishes(payload.wishes || []);
    setReports(payload.reports || []);
    setAuditLogs(payload.auditLogs || []);
    setAnnouncements(payload.announcements || []);
    setDailyUploadLimit(payload.dailyUploadLimit ?? 10);
    setAutoFilterEnabled(payload.autoFilterEnabled ?? true);
    if (payload.panelStatus) {
      setPanelStatus(payload.panelStatus);
    }

    const nextNotes = payload.notifications || [];
    setNotifications(nextNotes);

    if (!initialNotifsHydratedRef.current) {
      nextNotes.forEach((n) => seenNotifIdsRef.current.add(n.id));
      initialNotifsHydratedRef.current = true;
    } else {
      const pushEnabled =
        payload.currentUser?.notificationSettings?.pushEnabled !== false;
      for (const n of nextNotes) {
        if (!seenNotifIdsRef.current.has(n.id)) {
          seenNotifIdsRef.current.add(n.id);
          if (!n.isRead && pushEnabled) {
            void showLocalSystemNotification(n.title, n.body, n.id);
          }
        }
      }
    }
  }, []);

  const apiFetch = useCallback(
    async <T,>(
      url: string,
      options: RequestInit = {},
      tokenOverride?: string | null
    ): Promise<{ ok: boolean; status: number; data?: T; error?: string; needsSetup?: boolean }> => {
      const token = tokenOverride !== undefined ? tokenOverride : authToken;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) || {}),
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      try {
        const resp = await fetch(url, { ...options, headers });
        const json = (await resp.json().catch(() => ({}))) as T & {
          error?: string;
          needsSetup?: boolean;
          state?: ScopedStatePayload;
        };
        if (json && typeof json === 'object' && 'state' in json && json.state) {
          applyServerState(json.state);
        }
        if (!resp.ok) {
          return {
            ok: false,
            status: resp.status,
            error: json?.error || 'Permintaan gagal diproses.',
            needsSetup: Boolean(json?.needsSetup),
          };
        }
        return { ok: true, status: resp.status, data: json };
      } catch {
        return {
          ok: false,
          status: 0,
          error: 'Tidak dapat terhubung ke server mading. Periksa koneksi Anda.',
        };
      }
    },
    [authToken, applyServerState]
  );

  const refreshState = useCallback(async () => {
    const res = await apiFetch<ScopedStatePayload>('/api/mading/state', { method: 'GET' });
    if (res.ok && res.data) {
      applyServerState(res.data);
      if (authToken && !res.data.currentUser) {
        persistStoredToken(null);
        setAuthToken(null);
      } else if (res.data.currentUser) {
        setRoute((prev) => (prev === 'masuk' || prev === 'daftar' ? 'beranda' : prev));
      }
    }
  }, [apiFetch, applyServerState, authToken]);

  useEffect(() => {
    void refreshState();
    fetch('/api/auth/panel-status')
      .then((r) => r.json())
      .then((data: { googleClientId?: string; osis?: PanelStatusMap['osis']; pembina?: PanelStatusMap['pembina']; bk?: PanelStatusMap['bk'] }) => {
        setGoogleClientId(isValidGoogleClientId(data.googleClientId) ? data.googleClientId!.trim() : '');
        if (data.osis && data.pembina && data.bk) {
          setPanelStatus({ osis: data.osis, pembina: data.pembina, bk: data.bk });
        }
      })
      .catch(() => {});
  }, [refreshState]);

  // Listen for Service Worker notification clicks in PWA/APK mode
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'mading:push-click') {
        void refreshState();
        const urlStr = typeof event.data.url === 'string' ? event.data.url : '';
        if (urlStr.includes('keluh-kesan')) setRoute('keluh-kesan');
        else if (urlStr.includes('karya-saya')) setRoute('karya-saya');
        else if (urlStr.includes('bk')) setRoute('bk');
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
  }, [refreshState]);

  // Light polling when logged in so approvals / BK replies reflect automatically
  useEffect(() => {
    if (!authToken) return;
    const timer = setInterval(() => {
      void refreshState();
    }, 12000);
    return () => clearInterval(timer);
  }, [authToken, refreshState]);

  const hasPembinaAccess = panelStatus.pembina.unlocked;
  const hasOsisAccess = panelStatus.osis.unlocked || panelStatus.pembina.unlocked;
  const hasBkAccess = panelStatus.bk.unlocked;

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: { friendId?: string; momentId?: string }) => {
      if (PRIVATE_STUDENT_ROUTES.includes(nextRoute) && !currentUser) {
        showToast('Silakan masuk akun terlebih dahulu untuk membuka halaman pribadi.', 'info');
        setRoute('masuk');
        window.dispatchEvent(new CustomEvent('mading:scroll-top'));
        return;
      }
      if (nextRoute === 'profil-teman') {
        const targetId = options?.friendId || friendProfileId;
        if (!currentUser) {
          showToast('Silakan masuk akun terlebih dahulu.', 'info');
          setRoute('masuk');
          return;
        }
        if (targetId === currentUser.id) {
          setRoute('profil');
          window.dispatchEvent(new CustomEvent('mading:scroll-top'));
          return;
        }
        if (!hasPembinaAccess && !hasBkAccess) {
          showToast(
            'Profil siswa bersifat pribadi & terisolasi. Hanya pemilik akun yang berhak mengaksesnya.',
            'error'
          );
          return;
        }
      }
      if (options?.friendId) {
        setFriendProfileId(options.friendId);
      }
      if (options?.momentId) {
        setSelectedMomentId(options.momentId);
      }
      setRoute(nextRoute);
      window.dispatchEvent(new CustomEvent('mading:scroll-top'));
    },
    [currentUser, friendProfileId, hasPembinaAccess, hasBkAccess, showToast]
  );

  const requestPanelAccess = (targetRoute: AppRoute, targetRole: PanelRole) => {
    if (!currentUser) {
      showToast('Masuk terlebih dahulu dengan akunmu sebelum membuka panel pengelola.', 'info');
      navigate('masuk');
      return;
    }
    if (targetRole === 'pembina' && hasPembinaAccess) {
      navigate(targetRoute);
      return;
    }
    if (targetRole === 'osis' && hasOsisAccess) {
      navigate(targetRoute);
      return;
    }
    if (targetRole === 'bk' && hasBkAccess) {
      navigate(targetRoute);
      return;
    }
    setPanelAccessPrompt({ targetRole, targetRoute });
  };

  const closePanelAccessModal = () => {
    setPanelAccessPrompt(null);
  };

  const claimPanelPassword = async (
    role: PanelRole,
    password: string,
    explicitRoute?: AppRoute
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authToken) {
      return { ok: false, error: 'Silakan masuk akun terlebih dahulu.' };
    }
    const res = await apiFetch('/api/auth/panel-claim', {
      method: 'POST',
      body: JSON.stringify({ role, password }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    setPanelAccessPrompt(null);
    const label =
      role === 'bk' ? 'Dashboard Guru BK' : role === 'pembina' ? 'Dashboard Pembina' : 'Panel Moderasi OSIS';
    showToast(`Kata sandi ${label} berhasil ditetapkan & akses dibuka.`);
    navigate(
      explicitRoute ||
        (role === 'bk' ? 'bk' : role === 'pembina' ? 'pembina' : 'moderasi-osis')
    );
    return { ok: true };
  };

  const verifyPanelAccessCode = async (
    password: string,
    explicitRole?: PanelRole,
    explicitRoute?: AppRoute
  ): Promise<{ ok: boolean; error?: string; needsSetup?: boolean }> => {
    if (!authToken) {
      return { ok: false, error: 'Silakan masuk akun terlebih dahulu sebelum membuka panel pengelola.' };
    }
    const role = explicitRole || panelAccessPrompt?.targetRole || 'osis';
    const targetRoute =
      explicitRoute ||
      panelAccessPrompt?.targetRoute ||
      (role === 'bk' ? 'bk' : role === 'pembina' ? 'pembina' : 'moderasi-osis');

    const res = await apiFetch('/api/auth/panel-unlock', {
      method: 'POST',
      body: JSON.stringify({ role, password }),
    });
    if (!res.ok) {
      return { ok: false, error: res.error, needsSetup: res.needsSetup };
    }
    setPanelAccessPrompt(null);
    const label =
      role === 'bk' ? 'Dashboard Guru BK' : role === 'pembina' ? 'Panel Pembina & Guru' : 'Panel Moderasi OSIS';
    showToast(`Akses ${label} berhasil dibuka.`);
    navigate(targetRoute);
    return { ok: true };
  };

  const lockPanels = async () => {
    if (authToken) {
      await apiFetch('/api/auth/panel-lock', { method: 'POST' });
    }
    if (route === 'moderasi-osis' || route === 'pembina' || route === 'bk') {
      navigate(currentUser ? 'beranda' : 'masuk');
    }
    showToast('Akses panel pengelola dikunci.', 'info');
  };

  const registerWithEmail: MadingContextValue['registerWithEmail'] = async (payload) => {
    setAuthLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: StudentUser; state: ScopedStatePayload }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            platformMode: payload.platformMode || detectPlatformMode(),
          }),
        },
        null
      );
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || 'Gagal mendaftar akun.' };
      }
      initialNotifsHydratedRef.current = false;
      seenNotifIdsRef.current.clear();
      persistStoredToken(res.data.token);
      setAuthToken(res.data.token);
      applyServerState(res.data.state);
      showToast(`Selamat datang, ${res.data.user.nickname}! Akun pribadimu siap digunakan.`);
      setRoute('beranda');
      window.dispatchEvent(new CustomEvent('mading:scroll-top'));
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithPassword: MadingContextValue['loginWithPassword'] = async (
    identifier,
    password,
    options
  ) => {
    setAuthLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: StudentUser; state: ScopedStatePayload }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            identifier,
            password,
            platformMode: options?.platformMode || detectPlatformMode(),
          }),
        },
        null
      );
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || 'Gagal masuk.' };
      }

      const nextToken = res.data.token;
      initialNotifsHydratedRef.current = false;
      seenNotifIdsRef.current.clear();
      persistStoredToken(nextToken);
      setAuthToken(nextToken);
      applyServerState(res.data.state);

      let targetRoute: AppRoute = 'beranda';
      if (options?.panelRole && options?.panelPassword) {
        const unlock = await apiFetch(
          '/api/auth/panel-unlock',
          {
            method: 'POST',
            body: JSON.stringify({
              role: options.panelRole,
              password: options.panelPassword,
            }),
          },
          nextToken
        );
        if (!unlock.ok) {
          return {
            ok: false,
            error: unlock.error || 'Kata sandi akses panel pengelola tidak sesuai.',
          };
        }
        targetRoute =
          options.panelRole === 'bk'
            ? 'bk'
            : options.panelRole === 'pembina'
              ? 'pembina'
              : 'moderasi-osis';
      }

      showToast(`Selamat datang kembali, ${res.data.user.nickname}!`);
      setRoute(targetRoute);
      window.dispatchEvent(new CustomEvent('mading:scroll-top'));
      return { ok: true, targetRoute };
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithGoogle: MadingContextValue['loginWithGoogle'] = async (credential, options) => {
    setAuthLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: StudentUser; state: ScopedStatePayload }>(
        '/api/auth/google',
        {
          method: 'POST',
          body: JSON.stringify({
            credential,
            classGrade: options?.classGrade,
            nis: options?.nis,
            platformMode: options?.platformMode || detectPlatformMode(),
          }),
        },
        null
      );
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || 'Gagal masuk dengan Google.' };
      }
      initialNotifsHydratedRef.current = false;
      seenNotifIdsRef.current.clear();
      persistStoredToken(res.data.token);
      setAuthToken(res.data.token);
      applyServerState(res.data.state);
      showToast(`Masuk sebagai ${res.data.user.nickname} melalui Google!`);
      setRoute('beranda');
      window.dispatchEvent(new CustomEvent('mading:scroll-top'));
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    if (authToken) {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    }
    persistStoredToken(null);
    setAuthToken(null);
    setCurrentUser(null);
    setUsers([]);
    setNotifications([]);
    seenNotifIdsRef.current.clear();
    initialNotifsHydratedRef.current = false;
    setPanelAccessPrompt(null);
    setRoute('masuk');
    window.dispatchEvent(new CustomEvent('mading:scroll-top'));
    await refreshState();
    showToast('Kamu telah keluar dari akun.', 'info');
  };

  const openFriendProfile = (userId: string) => {
    if (!currentUser) {
      showToast('Masuk terlebih dahulu untuk melanjutkan.', 'info');
      navigate('masuk');
      return;
    }
    if (userId === currentUser.id) {
      navigate('profil');
      return;
    }
    if (!hasPembinaAccess && !hasBkAccess) {
      showToast(
        'Privasi siswa dilindungi: profil pribadi siswa lain tidak dapat dibuka.',
        'error'
      );
      return;
    }
    setFriendProfileId(userId);
    setSelectedArtworkId(null);
    setRoute('profil-teman');
    window.dispatchEvent(new CustomEvent('mading:scroll-top'));
  };

  const toggleLikeArtwork = async (artworkId: string) => {
    if (!authToken) {
      showToast('Masuk akun terlebih dahulu untuk memberi apresiasi karya.', 'info');
      navigate('masuk');
      return;
    }
    const res = await apiFetch(`/api/artworks/${artworkId}/like`, { method: 'POST' });
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const addArtwork: MadingContextValue['addArtwork'] = async (payload) => {
    const res = await apiFetch<{ artwork: Artwork }>('/api/artworks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok || !res.data) {
      showToast(res.error || 'Gagal mengunggah karya.', 'error');
      return null;
    }
    showToast('Karyamu dikirim! Menunggu persetujuan sebelum tampil publik di Galeri.');
    return res.data.artwork;
  };

  const confirmDeleteArtwork = async () => {
    if (!deleteTargetArtworkId) return;
    const target = artworks.find((a) => a.id === deleteTargetArtworkId);
    const res = await apiFetch(`/api/artworks/${deleteTargetArtworkId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal menghapus karya.', 'error');
      return;
    }
    if (selectedArtworkId === deleteTargetArtworkId) setSelectedArtworkId(null);
    setDeleteTargetArtworkId(null);
    showToast(`Karya "${target?.title || ''}" berhasil dihapus.`, 'info');
  };

  const guruReviewInitialArtwork = async (
    artworkId: string,
    decision: 'approve' | 'ditolak',
    reason?: string
  ) => {
    const action = decision === 'approve' ? 'guru_initial_approve' : 'reject';
    const res = await apiFetch(`/api/artworks/${artworkId}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses moderasi.', 'error');
      return;
    }
    showToast(
      decision === 'approve'
        ? 'Karya disetujui Guru Pembina & diteruskan ke antrean OSIS!'
        : 'Karya ditolak dengan catatan revisi.',
      decision === 'approve' ? 'success' : 'info'
    );
  };

  const moderateArtwork = async (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => {
    const action = decision === 'ditolak' ? 'reject' : 'osis_approve';
    const res = await apiFetch(`/api/artworks/${artworkId}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses kurasi.', 'error');
      return;
    }
    showToast(
      decision === 'ditolak'
        ? 'Catatan revisi dikirim ke siswa.'
        : hasPembinaAccess
          ? 'Karya disahkan dan langsung tayang publik di Galeri!'
          : 'Karya disetujui OSIS & diteruskan untuk pengesahan Guru.',
      decision === 'ditolak' ? 'info' : 'success'
    );
  };

  const guruFinalizeArtworkDecision = async (
    artworkId: string,
    approve: boolean,
    reason?: string
  ) => {
    const action = approve ? 'guru_final_approve' : 'reject';
    const res = await apiFetch(`/api/artworks/${artworkId}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses pengesahan.', 'error');
      return;
    }
    showToast(
      approve
        ? 'Karya disahkan dan kini tayang publik untuk semua orang!'
        : 'Persetujuan karya dibatalkan dengan catatan.',
      approve ? 'success' : 'info'
    );
  };

  const bkModerateArtwork = async (
    artworkId: string,
    decision: 'tayang' | 'ditolak',
    reason?: string
  ) => {
    const action = decision === 'tayang' ? 'publish_direct' : 'reject';
    const res = await apiFetch(`/api/artworks/${artworkId}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses kurasi Guru BK.', 'error');
      return;
    }
    showToast(
      decision === 'tayang'
        ? 'Karya disetujui Guru BK dan otomatis tayang publik!'
        : 'Karya dikembalikan dengan catatan revisi.',
      decision === 'tayang' ? 'success' : 'info'
    );
  };

  const addAspiration: MadingContextValue['addAspiration'] = async (payload) => {
    const res = await apiFetch<{ autoDetectedSensitive?: boolean }>('/api/aspirations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengirim keluh kesah.', 'error');
      return { ok: false };
    }
    const isSens = payload.isSensitive || payload.category === 'bk' || res.data?.autoDetectedSensitive;
    if (isSens) {
      showToast(
        'Keluhan sensitif/pribadi diterima secara aman dan diteruskan EKSKLUSIF ke Guru BK (tidak tampil publik).'
      );
    } else {
      showToast('Keluh kesah umum dikirim ke antrean moderasi Guru & OSIS.');
    }
    return { ok: true, autoDetectedSensitive: res.data?.autoDetectedSensitive };
  };

  const deleteAspiration = async (aspirationId: string) => {
    const res = await apiFetch(`/api/aspirations/${aspirationId}`, { method: 'DELETE' });
    if (!res.ok) {
      showToast(res.error || 'Gagal menghapus keluh kesah.', 'error');
      return;
    }
    showToast('Keluh kesan berhasil ditarik dan dihapus.', 'info');
  };

  const toggleSupportAspiration = async (aspirationId: string) => {
    if (!authToken) {
      showToast('Masuk akun terlebih dahulu untuk mendukung aspirasi.', 'info');
      navigate('masuk');
      return;
    }
    const res = await apiFetch(`/api/aspirations/${aspirationId}/support`, { method: 'POST' });
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const respondAspiration = async (
    aspirationId: string,
    status: AspirationStatus,
    responseMessage: string
  ) => {
    const res = await apiFetch(`/api/aspirations/${aspirationId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ status, responseMessage }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengirim tanggapan.', 'error');
      return;
    }
    showToast(
      hasPembinaAccess || hasBkAccess
        ? 'Tanggapan resmi disahkan dan tampil publik untuk semua orang!'
        : 'Tanggapan OSIS diajukan ke Guru Pembina untuk pengesahan publik.'
    );
  };

  const guruApproveAspirationResponse = async (
    aspirationId: string,
    approve: boolean,
    editedMessage?: string,
    nextStatus?: 'diproses' | 'diterima' | 'selesai'
  ) => {
    const res = await apiFetch(`/api/aspirations/${aspirationId}/respond`, {
      method: 'POST',
      body: JSON.stringify({
        approvePublish: approve,
        responseMessage: editedMessage,
        status: nextStatus,
      }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses pengesahan tanggapan.', 'error');
      return;
    }
    showToast(
      approve
        ? 'Tanggapan disahkan dan tampil publik di Mading!'
        : 'Tanggapan dikembalikan ke OSIS untuk direvisi.',
      approve ? 'success' : 'info'
    );
  };

  const respondBkAspiration: MadingContextValue['respondBkAspiration'] = async (
    aspirationId,
    payload
  ) => {
    const res = await apiFetch(`/api/aspirations/${aspirationId}/respond-bk`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal menyimpan tindak lanjut BK.', 'error');
      return;
    }
    showToast('Tindak lanjut & balasan privat Guru BK disimpan dan notifikasi dikirim ke siswa.');
  };

  const addBirthdayWish = async (momentId: string, message: string) => {
    if (!authToken) {
      showToast('Masuk akun terlebih dahulu untuk mengirim ucapan.', 'info');
      navigate('masuk');
      return;
    }
    const res = await apiFetch('/api/wishes', {
      method: 'POST',
      body: JSON.stringify({ momentId, message }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengirim ucapan.', 'error');
      return;
    }
    showToast('Ucapan selamatmu sudah tertempel di Kalender Momen!');
  };

  const deleteBirthdayWish = async (wishId: string) => {
    const res = await apiFetch(`/api/wishes/${wishId}`, { method: 'DELETE' });
    if (!res.ok) {
      showToast(res.error || 'Gagal menghapus ucapan.', 'error');
      return;
    }
    showToast('Ucapan dihapus.', 'info');
  };

  const addCalendarMoment: MadingContextValue['addCalendarMoment'] = async (payload) => {
    const res = await apiFetch<{ moment: CalendarMoment }>('/api/moments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal menambah acara kalender.', 'error');
      return;
    }
    if (res.data?.moment) setSelectedMomentId(res.data.moment.id);
    showToast(`Acara "${payload.title}" disimpan ke Kalender.`);
  };

  const updateCalendarMoment: MadingContextValue['updateCalendarMoment'] = async (
    momentId,
    payload
  ) => {
    const res = await apiFetch(`/api/moments/${momentId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memperbarui acara.', 'error');
      return;
    }
    showToast(`Acara "${payload.title}" berhasil diperbarui.`);
  };

  const deleteCalendarMoment = async (momentId: string) => {
    const res = await apiFetch(`/api/moments/${momentId}`, { method: 'DELETE' });
    if (!res.ok) {
      showToast(res.error || 'Gagal menghapus acara.', 'error');
      return;
    }
    showToast('Acara dihapus dari kalender.', 'info');
  };

  const guruApproveMoment = async (momentId: string, approve: boolean) => {
    const res = await apiFetch(`/api/moments/${momentId}/approve-guru`, {
      method: 'POST',
      body: JSON.stringify({ approve }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengesahkan acara kalender.', 'error');
      return;
    }
    showToast(
      approve ? 'Acara kalender disahkan Pembina.' : 'Usulan acara ditolak Pembina.',
      approve ? 'success' : 'info'
    );
  };

  const submitReport = async (reason: string) => {
    if (!reportTarget) return;
    if (!authToken) {
      showToast('Masuk akun terlebih dahulu untuk mengirim laporan.', 'info');
      navigate('masuk');
      return;
    }
    const res = await apiFetch('/api/reports', {
      method: 'POST',
      body: JSON.stringify({
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        targetTitle: reportTarget.title,
        reason,
      }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengirim laporan.', 'error');
      return;
    }
    setReportTarget(null);
    showToast('Laporan diteruskan ke pengawas mading OSIS & Guru Pembina.', 'info');
  };

  const resolveReport = async (
    reportId: string,
    action: 'diabaikan' | 'dihapus' | 'eskalasi'
  ) => {
    const res = await apiFetch(`/api/reports/${reportId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memproses laporan.', 'error');
      return;
    }
    showToast('Tindakan laporan diproses.');
  };

  const guruConfirmReportDecision = async (reportId: string, approve: boolean) => {
    const res = await apiFetch(`/api/reports/${reportId}/confirm-guru`, {
      method: 'POST',
      body: JSON.stringify({ approve }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengonfirmasi keputusan laporan.', 'error');
      return;
    }
    showToast(approve ? 'Keputusan laporan disahkan.' : 'Usulan laporan ditolak.', 'info');
  };

  const updateProfile = async (updates: Partial<StudentUser>) => {
    const res = await apiFetch('/api/account/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memperbarui profil.', 'error');
      return;
    }
    showToast('Perubahan profil & privasi tersimpan.');
  };

  const updateNotificationSettings = async (
    settings: Partial<NotificationSettings>
  ): Promise<boolean> => {
    const res = await apiFetch('/api/account/notification-settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal menyimpan pengaturan notifikasi.', 'error');
      return false;
    }
    showToast('Pengaturan notifikasi diperbarui.');
    return true;
  };

  const markNotificationsRead = async (id?: string) => {
    if (!authToken) return;
    await apiFetch('/api/notifications/read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    });
  };

  const triggerTestPush = async () => {
    if (!authToken) return;
    const res = await apiFetch<{ notification?: AppNotification }>('/api/push/test', {
      method: 'POST',
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengirim uji notifikasi.', 'error');
      return;
    }
    const title = res.data?.notification?.title || 'Uji Notifikasi Mading SMK BM AL IKHLAS';
    const body =
      res.data?.notification?.body ||
      'Notifikasi luar aplikasi aktif untuk akunmu.';
    const shownLocally = await showLocalSystemNotification(title, body);
    showToast(
      shownLocally
        ? 'Uji notifikasi sistem & push terkirim!'
        : 'Uji notifikasi tercatat di kotak masuk aplikasi (aktifkan izin notifikasi browser untuk pop-up luar app).'
    );
  };

  const updateStudentRole = async (userId: string, role: UserRole) => {
    const res = await apiFetch(`/api/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memperbarui peran pengguna.', 'error');
      return;
    }
    showToast('Peran pengguna diperbarui.');
  };

  const toggleStudentActive = async (userId: string) => {
    const res = await apiFetch(`/api/admin/users/${userId}/toggle-active`, {
      method: 'POST',
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memperbarui status akun.', 'error');
      return;
    }
    showToast('Status keaktifan akun diperbarui.', 'info');
  };

  const importStudents: MadingContextValue['importStudents'] = async (rows) => {
    const res = await apiFetch<{ count: number; skipped?: number }>('/api/admin/users/import', {
      method: 'POST',
      body: JSON.stringify({ rows }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal mengimpor data akun.', 'error');
      return false;
    }
    const addedCount = res.data?.count ?? rows.length;
    showToast(
      addedCount > 0
        ? `${addedCount} data akun berhasil ditambahkan.`
        : 'Tidak ada data baru ditambahkan (email/NIS sudah terdaftar).'
    );
    return true;
  };

  const addStudentManual: MadingContextValue['addStudentManual'] = async (payload) => {
    return importStudents([
      {
        name: payload.name,
        nis: payload.nis,
        classGrade: payload.classGrade,
        email: payload.email,
        birthDay: '15',
        birthMonth: 'November',
        role: payload.role,
      },
    ]);
  };

  const updatePolicy = async (limit: number, autoFilter: boolean) => {
    const res = await apiFetch('/api/admin/policy', {
      method: 'PUT',
      body: JSON.stringify({ limit, autoFilter }),
    });
    if (!res.ok) {
      showToast(res.error || 'Gagal memperbarui kebijakan mading.', 'error');
      return;
    }
    showToast('Kebijakan mading diperbarui.');
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  return (
    <MadingContext.Provider
      value={{
        route,
        navigate,
        authToken,
        authLoading,
        googleClientId,
        currentUser,
        users,
        artworks,
        aspirations,
        moments,
        wishes,
        reports,
        auditLogs,
        announcements,
        notifications,
        unreadNotificationCount,
        dailyUploadLimit,
        autoFilterEnabled,
        panelStatus,
        hasOsisAccess,
        hasPembinaAccess,
        hasBkAccess,
        panelAccessPrompt,
        requestPanelAccess,
        closePanelAccessModal,
        claimPanelPassword,
        verifyPanelAccessCode,
        lockPanels,
        registerWithEmail,
        loginWithPassword,
        loginWithGoogle,
        logout,
        refreshState,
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
        bkModerateArtwork,
        addAspiration,
        deleteAspiration,
        toggleSupportAspiration,
        respondAspiration,
        guruApproveAspirationResponse,
        respondBkAspiration,
        addBirthdayWish,
        deleteBirthdayWish,
        addCalendarMoment,
        updateCalendarMoment,
        deleteCalendarMoment,
        guruApproveMoment,
        resolveReport,
        guruConfirmReportDecision,
        updateProfile,
        updateNotificationSettings,
        markNotificationsRead,
        triggerTestPush,
        updateStudentRole,
        toggleStudentActive,
        importStudents,
        addStudentManual,
        updatePolicy,
      }}
    >
      {children}
    </MadingContext.Provider>
  );
}

export function useMading() {
  const ctx = useContext(MadingContext);
  if (!ctx) throw new Error('useMading must be used within MadingProvider');
  return ctx;
}
