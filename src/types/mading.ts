export type UserRole = 'siswa' | 'osis' | 'pembina' | 'bk';

export type PanelRole = 'osis' | 'pembina' | 'bk';

export type AppRoute =
  | 'beranda'
  | 'karya'
  | 'karya-saya'
  | 'unggah-karya'
  | 'keluh-kesan'
  | 'kalender'
  | 'profil'
  | 'profil-teman'
  | 'moderasi-osis'
  | 'pembina'
  | 'bk'
  | 'masuk'
  | 'daftar';

export type ArtworkCategory =
  | 'Lukisan'
  | 'Gambar Digital'
  | 'Foto'
  | 'Puisi'
  | 'Kerajinan'
  | 'Lainnya';

export type ArtworkStatus =
  | 'tayang'
  | 'menunggu_guru'
  | 'menunggu_osis'
  | 'menunggu_pengesahan_guru'
  | 'ditolak';

export interface NotificationSettings {
  pushEnabled: boolean;
  emailAlertEnabled: boolean;
  webhookEnabled: boolean;
  externalWebhookUrl?: string;
  alertOnArtwork: boolean;
  alertOnAspiration: boolean;
  alertOnBk: boolean;
}

export interface IdentityRegistrationRecord {
  fullName: string;
  nickname: string;
  googleEmail: string;
  ipAddress: string;
  ipProvider: string;
  platformMode: 'Web' | 'APK';
  deviceLabel: string;
  timezone: string;
  screenInfo: string;
  deviceFingerprint: string;
  role: UserRole;
  classGrade: string;
  nis: string;
  bio: string;
  birthDay: string;
  birthMonth: string;
  birthdayOptIn: boolean;
  registeredAt: string;
}

export interface StudentUser {
  id: string;
  name: string;
  nickname: string;
  username?: string;
  nis: string;
  email: string;
  googleEmail?: string;
  authProvider?: 'local' | 'google' | 'facebook' | 'twitter';
  ipAddress?: string;
  platformMode?: 'Web' | 'APK';
  deviceLabel?: string;
  registeredAt?: string;
  classGrade: string;
  role: UserRole;
  roleTitle?: string;
  interest?: string;
  bio: string;
  birthDay: string;
  birthMonth: string;
  birthdayOptIn: boolean;
  isActive: boolean;
  isNewStudent?: boolean;
  avatarInitials: string;
  avatarColor?: string;
  avatarUrl?: string;
  notificationSettings?: NotificationSettings;
}

export interface Artwork {
  id: string;
  title: string;
  category: ArtworkCategory;
  authorId: string;
  authorName: string;
  authorClass: string;
  authorNis?: string;
  description: string;
  poemExcerpt?: string;
  poemStanzas?: string;
  imageUrl?: string;
  dateLabel: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  commentsCount: number;
  status: ArtworkStatus;
  rejectionReason?: string;
  rejectedBy?: 'guru' | 'osis' | 'bk';
  guruInitialApprovedAt?: string;
  osisApprovedAt?: string;
  guruFinalApprovedAt?: string;
  filterWarning?: string;
  resolution?: string;
  fileSize?: string;
  fileFormat?: string;
  isFeatured?: boolean;
}

export type AspirationCategory = 'pembelajaran' | 'osis' | 'bk';
export type AspirationStatus =
  | 'menunggu'
  | 'menunggu_pengesahan_guru'
  | 'diproses'
  | 'diterima'
  | 'selesai'
  | 'ditolak'
  | 'privat_bk';

export type BkHandlingStatus = 'baru' | 'dijadwalkan' | 'konseling' | 'selesai';

export interface Aspiration {
  id: string;
  category: AspirationCategory;
  topic: string;
  message: string;
  authorId: string;
  authorLabel: string;
  isAnonymous: boolean;
  isSensitive?: boolean;
  sensitivityReason?: string;
  timestampLabel: string;
  createdAt: string;
  status: AspirationStatus;
  supportsCount: number;
  supportedByMe: boolean;
  bkStatus?: BkHandlingStatus;
  bkResponse?: {
    counselorName: string;
    message: string;
    respondedAt: string;
  };
  bkInternalNote?: string;
  officialResponse?: {
    responderName: string;
    responderRole: string;
    message: string;
    respondedAt: string;
    targetStatus?: 'diproses' | 'diterima' | 'selesai';
    approvedByGuru: boolean;
    guruApprovedAt?: string;
    guruNote?: string;
  };
}

export type MomentType = 'nasional' | 'islam' | 'ulang-tahun' | 'festival';

export interface CalendarMoment {
  id: string;
  day: number;
  monthIndex: number; // 0-indexed (0 = Jan ... 11 = Dec)
  monthName: string;
  year: number;
  type: MomentType;
  title: string;
  subtitle: string;
  studentId?: string;
  featuredArtworkTitle?: string;
  featuredArtworkImage?: string;
  featuredCount?: number;
  statusLabel?: string;
  approvedByGuru?: boolean;
  proposedBy?: string;
  updatedBy?: string;
  editedByRole?: 'osis' | 'pembina';
}

export interface BirthdayWish {
  id: string;
  momentId: string;
  senderId: string;
  senderName: string;
  senderClass?: string;
  isTeacher?: boolean;
  message: string;
  timeLabel: string;
}

export interface ViolationReport {
  id: string;
  code: string;
  targetType: 'karya' | 'keluh-kesan' | 'komentar';
  targetId?: string;
  targetTitle: string;
  reason: string;
  reporterCount: number;
  status: 'terbuka' | 'diabaikan' | 'dihapus' | 'eskalasi';
  createdAt: string;
  proposedAction?: 'diabaikan' | 'dihapus' | 'eskalasi';
  proposedBy?: string;
  guruConfirmed?: boolean;
}

export interface AuditLogEntry {
  id: string;
  timeLabel: string;
  sessionLabel: string;
  moderatorName: string;
  moderatorInitials: string;
  actionType: 'setujui' | 'revisi' | 'tanggapi' | 'tegur' | 'impor' | 'bk';
  actionLabel: string;
  objectTitle: string;
  details: string;
}

export interface Announcement {
  id: string;
  category: 'Kompetisi' | 'Pameran' | 'Info OSIS';
  title: string;
  description: string;
  dateBadge: string;
  accent: 'green' | 'blue';
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'karya' | 'keluh-kesan' | 'bk' | 'sistem';
  targetRoute?: AppRoute;
  isRead: boolean;
  createdAt: string;
  deliveredPush?: boolean;
  deliveredExternal?: boolean;
}

export interface PanelStatusInfo {
  configured: boolean;
  unlocked: boolean;
}

export type PanelStatusMap = Record<PanelRole, PanelStatusInfo>;

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'error';
}
