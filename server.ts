import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { generateVAPIDKeys, sendNotification, setVapidDetails } from 'web-push';
import {
  Announcement,
  AppNotification,
  AppRoute,
  Artwork,
  Aspiration,
  AuditLogEntry,
  BirthdayWish,
  BkHandlingStatus,
  CalendarMoment,
  NotificationSettings,
  PanelRole,
  StudentUser,
  UserRole,
  ViolationReport,
} from './src/types/mading';
import {
  SEED_ANNOUNCEMENTS,
  SEED_ARTWORKS,
  SEED_ASPIRATIONS,
  SEED_AUDIT_LOGS,
  SEED_MOMENTS,
  SEED_REPORTS,
  SEED_WISHES,
} from './src/data/seedData';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR =
  process.env.DATA_DIR ||
  (process.env.VERCEL ? path.join(os.tmpdir(), 'mading-smk-data') : path.resolve(process.cwd(), '.data'));
const DB_PATH = path.join(DATA_DIR, 'mading-db.json');
const KV_KEY = 'mading_smk_db_v1';

interface StoredUser extends StudentUser {
  passwordHash?: string;
  passwordSalt?: string;
  oauthId?: string;
}

interface StoredPushSubscription {
  id: string;
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  createdAt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  panels: Record<PanelRole, boolean>;
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  artworks: Artwork[];
  aspirations: Aspiration[];
  moments: CalendarMoment[];
  wishes: BirthdayWish[];
  reports: ViolationReport[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  notifications: AppNotification[];
  pushSubscriptions: StoredPushSubscription[];
  sessions: Record<string, SessionRecord>;
  panelHashes: Partial<Record<PanelRole, { hash: string; salt: string }>>;
  vapidKeys?: { publicKey: string; privateKey: string };
  dailyUploadLimit: number;
  autoFilterEnabled: boolean;
}

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  pushEnabled: true,
  emailAlertEnabled: false,
  webhookEnabled: false,
  externalWebhookUrl: '',
  alertOnArtwork: true,
  alertOnAspiration: true,
  alertOnBk: true,
};

function createInitialDb(): DatabaseSchema {
  const keys = generateVAPIDKeys();
  return {
    users: [],
    artworks: SEED_ARTWORKS,
    aspirations: SEED_ASPIRATIONS,
    moments: SEED_MOMENTS,
    wishes: SEED_WISHES,
    reports: SEED_REPORTS,
    auditLogs: SEED_AUDIT_LOGS,
    announcements: SEED_ANNOUNCEMENTS,
    notifications: [],
    pushSubscriptions: [],
    sessions: {},
    panelHashes: {},
    vapidKeys: keys,
    dailyUploadLimit: 10,
    autoFilterEnabled: true,
  };
}

function normalizeLoadedDb(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  const initial = createInitialDb();
  return {
    ...initial,
    ...parsed,
    users: Array.isArray(parsed.users) ? parsed.users : [],
    artworks: Array.isArray(parsed.artworks) ? parsed.artworks : initial.artworks,
    aspirations: Array.isArray(parsed.aspirations) ? parsed.aspirations : initial.aspirations,
    moments: Array.isArray(parsed.moments) ? parsed.moments : initial.moments,
    wishes: Array.isArray(parsed.wishes) ? parsed.wishes : initial.wishes,
    reports: Array.isArray(parsed.reports) ? parsed.reports : [],
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    announcements: Array.isArray(parsed.announcements) ? parsed.announcements : initial.announcements,
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    pushSubscriptions: Array.isArray(parsed.pushSubscriptions) ? parsed.pushSubscriptions : [],
    sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
    panelHashes: parsed.panelHashes && typeof parsed.panelHashes === 'object' ? parsed.panelHashes : {},
    vapidKeys: parsed.vapidKeys || initial.vapidKeys,
  };
}

function loadDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const initial = createInitialDb();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return normalizeLoadedDb(parsed);
  } catch (err) {
    console.error('Failed to read DB file, initializing fresh store:', err);
    return createInitialDb();
  }
}

let db = loadDb();
let remoteHydrated = false;

function isValidHttpUrl(candidate: string): string {
  const cleaned = candidate.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!cleaned || cleaned.includes('YOUR_') || cleaned.includes('MY_')) {
    return '';
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return cleaned;
    }
  } catch {
    return '';
  }
  return '';
}

function cleanEnvSecret(raw?: string): string {
  const cleaned = (raw || '').trim().replace(/^["']|["']$/g, '');
  if (!cleaned || cleaned.includes('YOUR_') || cleaned.includes('MY_')) {
    return '';
  }
  return cleaned;
}

function getRemoteKvConfig() {
  const candidates: Array<{ url?: string; token?: string }> = [
    { url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN },
  ];

  // Auto-detect Vercel Marketplace / Upstash custom-prefixed variables
  // e.g. REDIS_ANON_KEY_KV_REST_API_URL + REDIS_ANON_KEY_KV_REST_API_TOKEN
  for (const [envKey, envVal] of Object.entries(process.env)) {
    if (envKey.endsWith('_KV_REST_API_URL') && envVal) {
      const prefix = envKey.slice(0, -'_KV_REST_API_URL'.length);
      candidates.push({
        url: envVal,
        token: process.env[`${prefix}_KV_REST_API_TOKEN`],
      });
    } else if (envKey.endsWith('_UPSTASH_REDIS_REST_URL') && envVal) {
      const prefix = envKey.slice(0, -'_UPSTASH_REDIS_REST_URL'.length);
      candidates.push({
        url: envVal,
        token: process.env[`${prefix}_UPSTASH_REDIS_REST_TOKEN`],
      });
    }
  }

  candidates.push({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  for (const pair of candidates) {
    const validUrl = isValidHttpUrl(pair.url || '');
    const validToken = cleanEnvSecret(pair.token);
    if (validUrl && validToken) {
      return { url: validUrl, token: validToken };
    }
  }
  return null;
}

let pendingKvWrite: Promise<void> = Promise.resolve();

export async function ensureDbHydrated(force = false): Promise<void> {
  const kv = getRemoteKvConfig();
  if (!kv || (remoteHydrated && !force)) return;
  try {
    const resp = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (resp.ok) {
      const body = (await resp.json()) as { result?: string | null };
      if (typeof body.result === 'string' && body.result.trim()) {
        let parsed: unknown = JSON.parse(body.result);
        if (typeof parsed === 'string') {
          parsed = JSON.parse(parsed);
        }
        if (parsed && typeof parsed === 'object') {
          db = normalizeLoadedDb(parsed as Partial<DatabaseSchema>);
          initVapidDetails();
        }
      }
    }
  } catch (err) {
    console.warn('Remote KV hydration skipped:', err);
  } finally {
    remoteHydrated = true;
  }
}

export async function flushPendingKvSave(): Promise<void> {
  await pendingKvWrite;
}

function saveDb() {
  const serialized = JSON.stringify(db, null, 2);
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, serialized, 'utf-8');
  } catch (err) {
    console.error('Failed to persist DB locally:', err);
  }
  const kv = getRemoteKvConfig();
  if (kv) {
    pendingKvWrite = pendingKvWrite
      .then(() =>
        fetch(kv.url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${kv.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(['SET', KV_KEY, serialized]),
          signal: AbortSignal.timeout(4000),
        })
      )
      .then(() => undefined)
      .catch((err) => {
        console.warn('Failed to persist DB to remote KV:', err);
      });
  }
}

const DEFAULT_VAPID_SUBJECT = 'mailto:admin@smkbm-alikhlas.sch.id';

function normalizeVapidSubject(raw?: string): string {
  const trimmed = (raw || '').trim().replace(/^["']|["']$/g, '');
  if (!trimmed || trimmed.startsWith('YOUR_') || trimmed.startsWith('MY_')) {
    return DEFAULT_VAPID_SUBJECT;
  }
  const candidate =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? `mailto:${trimmed}` : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'mailto:' || parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return candidate;
    }
  } catch {
    // Fall through to safe default
  }
  return DEFAULT_VAPID_SUBJECT;
}

function normalizeVapidKey(raw?: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  if (!cleaned || cleaned.includes('YOUR_') || cleaned.includes('MY_')) {
    return '';
  }
  if (!/^[A-Za-z0-9_-]+$/.test(cleaned)) {
    return '';
  }
  return cleaned;
}

let activeVapidConfig = {
  publicKey: '',
  privateKey: '',
  subject: DEFAULT_VAPID_SUBJECT,
};

function getVapidConfig() {
  return activeVapidConfig;
}

function initVapidDetails() {
  const envPub = normalizeVapidKey(process.env.VAPID_PUBLIC_KEY);
  const envPriv = normalizeVapidKey(process.env.VAPID_PRIVATE_KEY);
  const dbPub = normalizeVapidKey(db.vapidKeys?.publicKey);
  const dbPriv = normalizeVapidKey(db.vapidKeys?.privateKey);

  const candidatePub = envPub && envPriv ? envPub : dbPub;
  const candidatePriv = envPub && envPriv ? envPriv : dbPriv;
  const subject = normalizeVapidSubject(process.env.VAPID_SUBJECT);

  if (
    candidatePub.length >= 80 &&
    candidatePub.length <= 92 &&
    candidatePriv.length >= 40 &&
    candidatePriv.length <= 48
  ) {
    try {
      setVapidDetails(subject, candidatePub, candidatePriv);
      activeVapidConfig = { publicKey: candidatePub, privateKey: candidatePriv, subject };
      return;
    } catch {
      // Fall through to regenerate fresh valid VAPID keys cleanly
    }
  }

  try {
    const freshKeys = generateVAPIDKeys();
    db.vapidKeys = freshKeys;
    saveDb();
    setVapidDetails(subject, freshKeys.publicKey, freshKeys.privateKey);
    activeVapidConfig = {
      publicKey: freshKeys.publicKey,
      privateKey: freshKeys.privateKey,
      subject,
    };
  } catch {
    // Web Push stays disabled safely if runtime crypto is unavailable
  }
}

initVapidDetails();

function hashSecret(secret: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, usedSalt, 64).toString('hex');
  return { hash: derived, salt: usedSalt };
}

function verifySecret(secret: string, storedHash: string, storedSalt: string): boolean {
  const { hash } = hashSecret(secret, storedSalt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(storedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function constantTimeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function sanitizeUser(u: StoredUser): StudentUser {
  const { passwordHash: _ph, passwordSalt: _ps, oauthId: _oid, ...rest } = u;
  return {
    ...rest,
    notificationSettings: {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...(rest.notificationSettings || {}),
    },
  };
}

function getEnvPanelPassword(role: PanelRole): string | undefined {
  if (role === 'osis') return process.env.OSIS_ACCESS_PASSWORD?.trim() || undefined;
  if (role === 'pembina') return process.env.PEMBINA_ACCESS_PASSWORD?.trim() || undefined;
  return process.env.BK_ACCESS_PASSWORD?.trim() || undefined;
}

function isPanelConfigured(role: PanelRole): boolean {
  return Boolean(getEnvPanelPassword(role) || db.panelHashes[role]?.hash);
}

function verifyPanelPassword(role: PanelRole, candidate: string): boolean {
  const stored = db.panelHashes[role];
  if (stored?.hash && stored?.salt) {
    return verifySecret(candidate, stored.hash, stored.salt);
  }
  const envPass = getEnvPanelPassword(role);
  if (envPass) {
    return constantTimeCompare(candidate, envPass);
  }
  return false;
}

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (net.isIPv4(lower)) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }
  if (net.isIPv6(lower)) {
    if (lower === '::1' || lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

function isSafeExternalWebhookUrl(raw?: string): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (isPrivateOrLocalHost(parsed.hostname)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

const SENSITIVE_KEYWORDS = [
  'bully',
  'perundung',
  'pelecehan',
  'kekerasan',
  'depresi',
  'bunuh diri',
  'ancaman',
  'intimidasi',
  'trauma',
  'stres berat',
  'konseling',
  'guru bk',
  'bimbingan konseling',
  'masalah keluarga',
  'pribadi',
  'tertekan',
  'menyakiti diri',
  'pemalakan',
];

function detectSensitiveComplaint(topic: string, message: string): string | null {
  const combined = `${topic} ${message}`.toLowerCase();
  for (const kw of SENSITIVE_KEYWORDS) {
    if (combined.includes(kw)) {
      return `Terdeteksi topik sensitif/privasi ("${kw}") — diarahkan khusus ke Guru BK.`;
    }
  }
  return null;
}

const MONTH_NAME_TO_INDEX: Record<string, number> = {
  Januari: 0,
  Februari: 1,
  Maret: 2,
  April: 3,
  Mei: 4,
  Juni: 5,
  Juli: 6,
  Agustus: 7,
  September: 8,
  Oktober: 9,
  November: 10,
  Desember: 11,
};

async function notifyUser(
  userId: string,
  payload: {
    title: string;
    body: string;
    category: 'karya' | 'keluh-kesan' | 'bk' | 'sistem';
    targetRoute?: AppRoute;
  }
): Promise<AppNotification | null> {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;

  const settings = {
    ...DEFAULT_NOTIFICATION_SETTINGS,
    ...(user.notificationSettings || {}),
  };

  if (payload.category === 'karya' && !settings.alertOnArtwork) return null;
  if (payload.category === 'keluh-kesan' && !settings.alertOnAspiration) return null;
  if (payload.category === 'bk' && !settings.alertOnBk) return null;

  let deliveredPush = false;
  let deliveredExternal = false;

  const vapid = getVapidConfig();
  if (settings.pushEnabled && vapid.publicKey && vapid.privateKey) {
    const subs = db.pushSubscriptions.filter((s) => s.userId === userId);
    const staleIds = new Set<string>();
    for (const sub of subs) {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          JSON.stringify({
            title: payload.title,
            body: payload.body,
            url: '/',
            tag: `mading-${payload.category}-${Date.now()}`,
          })
        );
        deliveredPush = true;
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          staleIds.add(sub.id);
        }
      }
    }
    if (staleIds.size > 0) {
      db.pushSubscriptions = db.pushSubscriptions.filter((s) => !staleIds.has(s.id));
    }
  }

  const webhookCandidate =
    (settings.webhookEnabled ? settings.externalWebhookUrl : undefined) ||
    process.env.EXTERNAL_WEBHOOK_URL;
  const safeWebhook = isSafeExternalWebhookUrl(webhookCandidate);
  if ((settings.webhookEnabled || settings.emailAlertEnabled) && safeWebhook) {
    try {
      const resp = await fetch(safeWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: 'Mading SMK BM AL IKHLAS',
          recipientEmail: settings.emailAlertEnabled ? user.email : undefined,
          recipientName: user.name,
          category: payload.category,
          title: payload.title,
          body: payload.body,
          createdAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (resp.ok) {
        deliveredExternal = true;
      }
    } catch {
      // Safe fallback: failure to reach optional webhook does not break core flow
    }
  }

  const note: AppNotification = {
    id: `notif-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId,
    title: payload.title,
    body: payload.body,
    category: payload.category,
    targetRoute: payload.targetRoute,
    isRead: false,
    createdAt: new Date().toISOString(),
    deliveredPush,
    deliveredExternal,
  };

  db.notifications = [note, ...db.notifications].slice(0, 250);
  saveDb();
  return note;
}

interface AuthedRequest extends Request {
  session?: SessionRecord;
  sessionUser?: StoredUser;
}

function attachSession(req: AuthedRequest, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    const session = db.sessions[token];
    if (session) {
      const user = db.users.find((u) => u.id === session.userId);
      if (user && user.isActive) {
        req.session = session;
        req.sessionUser = user;
      }
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.session || !req.sessionUser) {
    res.status(401).json({ error: 'Sesi login tidak valid atau telah berakhir. Silakan masuk terlebih dahulu.' });
    return;
  }
  next();
}

function buildScopedState(session?: SessionRecord, sessionUser?: StoredUser) {
  const isOsis = Boolean(session?.panels.osis || session?.panels.pembina);
  const isPembina = Boolean(session?.panels.pembina);
  const isBk = Boolean(session?.panels.bk);

  // Birthday moments only expose safe opt-in calendar display (no email/NIS/IP)
  const optInBirthdays: CalendarMoment[] = db.users
    .filter((u) => u.isActive && u.birthdayOptIn && MONTH_NAME_TO_INDEX[u.birthMonth] !== undefined)
    .map((u) => ({
      id: `mom-usr-${u.id}`,
      day: parseInt(u.birthDay, 10) || 1,
      monthIndex: MONTH_NAME_TO_INDEX[u.birthMonth],
      monthName: u.birthMonth,
      year: 2026,
      type: 'ulang-tahun',
      title: `Ultah ${u.nickname}`,
      subtitle: `Kelas ${u.classGrade} · Siswa Aktif`,
      approvedByGuru: true,
    }));

  const moments = [
    ...db.moments.filter((m) => isOsis || isPembina || m.approvedByGuru !== false),
    ...optInBirthdays,
  ];

  // Strict user isolation: students only ever see their OWN user object
  const visibleUsers: StudentUser[] = isPembina
    ? db.users.map(sanitizeUser)
    : sessionUser
      ? [sanitizeUser(sessionUser)]
      : [];

  // Artworks: public 'tayang' artworks + caller's own drafts/pending/rejected + moderation queues for staff
  const visibleArtworks = db.artworks.filter((art) => {
    if (art.status === 'tayang') return true;
    if (sessionUser && art.authorId === sessionUser.id) return true;
    if (isOsis || isPembina || isBk) return true;
    return false;
  });

  // Aspirations:
  // - Sensitive complaints: ONLY visible to the submitting student AND Guru BK (NEVER OSIS, NEVER public, NEVER other students!)
  // - General complaints: visible to submitting student, OSIS/Pembina/BK, OR publicly to everyone ONLY after approval (approvedByGuru === true)
  const visibleAspirations = db.aspirations
    .filter((asp) => {
      if (asp.isSensitive) {
        if (isBk) return true;
        if (sessionUser && asp.authorId === sessionUser.id) return true;
        return false;
      }
      if (asp.officialResponse?.approvedByGuru === true) return true;
      if (sessionUser && asp.authorId === sessionUser.id) return true;
      if (isOsis || isPembina || isBk) return true;
      return false;
    })
    .map((asp) => {
      // Never leak confidential BK internal counselor notes to students or OSIS
      if (!isBk) {
        const { bkInternalNote: _hidden, ...rest } = asp;
        // If public approved aspiration viewed by non-author & non-staff, respect anonymity
        if (
          rest.isAnonymous &&
          (!sessionUser || rest.authorId !== sessionUser.id) &&
          !isOsis &&
          !isPembina
        ) {
          return { ...rest, authorId: 'anon-protected' };
        }
        return rest;
      }
      return asp;
    });

  const visibleNotifications = sessionUser
    ? db.notifications.filter((n) => n.userId === sessionUser.id)
    : [];

  return {
    currentUser: sessionUser ? sanitizeUser(sessionUser) : null,
    users: visibleUsers,
    artworks: visibleArtworks,
    aspirations: visibleAspirations,
    moments,
    wishes: db.wishes,
    reports: isOsis || isPembina ? db.reports : [],
    auditLogs: isOsis || isPembina || isBk ? db.auditLogs : [],
    announcements: db.announcements,
    notifications: visibleNotifications,
    dailyUploadLimit: db.dailyUploadLimit,
    autoFilterEnabled: db.autoFilterEnabled,
    panelStatus: {
      osis: { configured: isPanelConfigured('osis'), unlocked: Boolean(session?.panels.osis) },
      pembina: { configured: isPanelConfigured('pembina'), unlocked: Boolean(session?.panels.pembina) },
      bk: { configured: isPanelConfigured('bk'), unlocked: Boolean(session?.panels.bk) },
    },
  };
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || '127.0.0.1';
}

export async function createApp() {
  await ensureDbHydrated();
  const app = express();
  app.use(express.json({ limit: '12mb' }));
  app.use(attachSession);

  // Health & Config
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, app: 'Mading SMK BM AL IKHLAS' });
  });

function getValidSupabaseConfig(): { url: string; anonKey: string } {
  const projectRef = cleanEnvSecret(process.env.SUPABASE_PROJECT_REF);
  const urlCandidate =
    isValidHttpUrl(process.env.VITE_SUPABASE_URL || '') ||
    isValidHttpUrl(process.env.SUPABASE_URL || '') ||
    isValidHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL || '') ||
    (projectRef ? isValidHttpUrl(`https://${projectRef}.supabase.co`) : '');

  const keyCandidate =
    cleanEnvSecret(process.env.VITE_SUPABASE_ANON_KEY) ||
    cleanEnvSecret(process.env.SUPABASE_ANON_KEY) ||
    cleanEnvSecret(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnvSecret(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnvSecret(process.env.SUPABASE_PUBLISHABLE_KEY);

  if (!urlCandidate || !keyCandidate) {
    return { url: '', anonKey: '' };
  }

  return { url: urlCandidate, anonKey: keyCandidate };
}

  app.get('/api/auth/panel-status', (req: AuthedRequest, res) => {
    const sb = getValidSupabaseConfig();
    res.json({
      osis: { configured: isPanelConfigured('osis'), unlocked: Boolean(req.session?.panels.osis) },
      pembina: { configured: isPanelConfigured('pembina'), unlocked: Boolean(req.session?.panels.pembina) },
      bk: { configured: isPanelConfigured('bk'), unlocked: Boolean(req.session?.panels.bk) },
      supabaseUrl: sb.url,
      supabaseAnonKey: sb.anonKey,
      supabaseAuthEnabled: Boolean(sb.url && sb.anonKey),
    });
  });

  // Student self-registration (no template accounts)
  app.post('/api/auth/register', async (req: AuthedRequest, res) => {
    const {
      name,
      nickname,
      username,
      email,
      password,
      classGrade,
      nis,
      birthDay,
      birthMonth,
      birthdayOptIn,
      platformMode,
      deviceLabel,
      bio,
    } = req.body || {};

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanUsername = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const cleanPassword = String(password || '');
    const cleanClass = String(classGrade || 'TJKT').trim();
    const cleanNis = String(nis || '').trim() || '-';

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Nama lengkap minimal 2 karakter.' });
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Format alamat email tidak valid.' });
      return;
    }
    if (cleanPassword.length < 8) {
      res.status(400).json({ error: 'Kata sandi akun minimal 8 karakter.' });
      return;
    }
    if (
      db.users.some(
        (u) =>
          u.email.toLowerCase() === cleanEmail ||
          (cleanUsername && u.username?.toLowerCase() === cleanUsername)
      )
    ) {
      res.status(409).json({ error: 'Email atau username sudah terdaftar. Silakan masuk.' });
      return;
    }

    const { hash, salt } = hashSecret(cleanPassword);
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    const newUser: StoredUser = {
      id: `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name: cleanName,
      nickname: String(nickname || parts[0] || cleanName).trim(),
      username: cleanUsername || cleanEmail.split('@')[0],
      nis: cleanNis,
      email: cleanEmail,
      authProvider: 'local',
      ipAddress: getClientIp(req),
      platformMode: platformMode === 'APK' ? 'APK' : 'Web',
      deviceLabel: String(deviceLabel || 'Perangkat Siswa').slice(0, 80),
      registeredAt: new Date().toISOString(),
      classGrade: cleanClass,
      role: 'siswa',
      roleTitle: `Siswa ${cleanClass}`,
      bio: String(bio || 'Siswa aktif komunitas Mading SMK BM AL IKHLAS.').trim(),
      birthDay: String(birthDay || '15'),
      birthMonth: String(birthMonth || 'November'),
      birthdayOptIn: Boolean(birthdayOptIn),
      isActive: true,
      isNewStudent: true,
      avatarInitials: initials,
      passwordHash: hash,
      passwordSalt: salt,
      notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
    };

    db.users.unshift(newUser);
    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = {
      token,
      userId: newUser.id,
      panels: { osis: false, pembina: false, bk: false },
      createdAt: new Date().toISOString(),
    };
    saveDb();
    await flushPendingKvSave();

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
      state: buildScopedState(db.sessions[token], newUser),
    });
  });

  // Student Sign-In
  app.post('/api/auth/login', (req: AuthedRequest, res) => {
    const { identifier, password, platformMode } = req.body || {};
    const norm = String(identifier || '').trim().toLowerCase();
    const pass = String(password || '');

    if (!norm || !pass) {
      res.status(400).json({ error: 'Masukkan email/username/NIS dan kata sandi.' });
      return;
    }

    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === norm ||
        (u.username && u.username.toLowerCase() === norm) ||
        (norm !== '-' && u.nis && u.nis !== '-' && u.nis.toLowerCase() === norm)
    );

    if (!user) {
      const missingKvHint =
        process.env.VERCEL && !getRemoteKvConfig() && db.users.length === 0
          ? ' (Server Vercel belum terhubung ke Redis sehingga akun sebelumnya belum tersimpan permanen. Silakan daftar akun dulu atau hubungkan Upstash Redis di Vercel.)'
          : '';
      res.status(401).json({
        error: `Akun tidak ditemukan. Silakan daftar akun siswa terlebih dahulu.${missingKvHint}`,
      });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({ error: 'Akun ini sedang dinonaktifkan sementara oleh Pembina.' });
      return;
    }
    if (!user.passwordHash || !user.passwordSalt) {
      res.status(401).json({
        error:
          'Akun ini terdaftar melalui Google / Facebook / Twitter (Supabase). Gunakan tombol masuk yang sesuai.',
      });
      return;
    }
    if (!verifySecret(pass, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Kata sandi tidak sesuai.' });
      return;
    }

    user.ipAddress = getClientIp(req);
    if (platformMode === 'APK' || platformMode === 'Web') {
      user.platformMode = platformMode;
    }

    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = {
      token,
      userId: user.id,
      panels: { osis: false, pembina: false, bk: false },
      createdAt: new Date().toISOString(),
    };
    saveDb();

    res.json({
      token,
      user: sanitizeUser(user),
      state: buildScopedState(db.sessions[token], user),
    });
  });

  // Google, Facebook & Twitter Sign-In Verification via Supabase Auth Access Token + Upstash Redis Sync
  app.post('/api/auth/supabase', async (req: AuthedRequest, res) => {
    const { accessToken, name, avatarUrl, provider, classGrade, nis, platformMode } = req.body || {};
    const tokenStr = String(accessToken || '').trim();
    const sb = getValidSupabaseConfig();

    if (!sb.url || !sb.anonKey) {
      res.status(503).json({
        error:
          'Login Google / Facebook / Twitter via Supabase belum dikonfigurasi di server (SUPABASE_URL / SUPABASE_ANON_KEY belum diisi). Gunakan pendaftaran akun mandiri dengan email & kata sandi.',
      });
      return;
    }
    if (!tokenStr) {
      res.status(400).json({ error: 'Token sesi Supabase tidak ditemukan.' });
      return;
    }

    try {
      const userResp = await fetch(`${sb.url}/auth/v1/user`, {
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${tokenStr}`,
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!userResp.ok) {
        res.status(401).json({ error: 'Sesi Supabase tidak valid atau kedaluwarsa.' });
        return;
      }

      const sbUser = (await userResp.json()) as {
        id?: string;
        email?: string;
        email_confirmed_at?: string | null;
        confirmed_at?: string | null;
        app_metadata?: { provider?: string; providers?: string[] };
        user_metadata?: {
          full_name?: string;
          name?: string;
          given_name?: string;
          user_name?: string;
          preferred_username?: string;
          avatar_url?: string;
          picture?: string;
          email_verified?: boolean;
        };
      };

      const rawMetaProvider = String(
        sbUser.app_metadata?.provider ||
          sbUser.app_metadata?.providers?.[0] ||
          provider ||
          'google'
      ).toLowerCase();

      const detectedProvider: 'google' | 'facebook' | 'twitter' =
        rawMetaProvider === 'facebook' ||
        sbUser.app_metadata?.providers?.includes('facebook')
          ? 'facebook'
          : rawMetaProvider === 'twitter' ||
            rawMetaProvider === 'x' ||
            sbUser.app_metadata?.providers?.includes('twitter') ||
            sbUser.app_metadata?.providers?.includes('x')
          ? 'twitter'
          : 'google';

      const isOAuthProvider =
        ['google', 'facebook', 'twitter', 'x'].includes(String(sbUser.app_metadata?.provider || '').toLowerCase()) ||
        Boolean(
          sbUser.app_metadata?.providers?.some((p) =>
            ['google', 'facebook', 'twitter', 'x'].includes(String(p).toLowerCase())
          )
        );

      const isEmailVerified = Boolean(
        sbUser.email_confirmed_at ||
          sbUser.confirmed_at ||
          sbUser.user_metadata?.email_verified === true ||
          isOAuthProvider
      );

      const rawEmail = String(sbUser.email || '').trim().toLowerCase();
      const sbUserId = String(sbUser.id || '').trim();
      const hasVerifiedIdentity = Boolean(isEmailVerified && (rawEmail || (isOAuthProvider && sbUserId)));

      if (!hasVerifiedIdentity) {
        res.status(401).json({ error: 'Identitas atau email akun pada Supabase belum terverifikasi.' });
        return;
      }

      const cleanEmail =
        rawEmail ||
        `${detectedProvider}-${sbUserId.replace(/[^a-zA-Z0-9_-]/g, '')}@oauth.mading.local`;

      let safeClientAvatar: string | undefined;
      if (typeof avatarUrl === 'string' && avatarUrl.trim().startsWith('https://')) {
        safeClientAvatar = avatarUrl.trim().slice(0, 500);
      }
      const avatarPic =
        sbUser.user_metadata?.avatar_url ||
        sbUser.user_metadata?.picture ||
        safeClientAvatar;

      const socialHandle =
        sbUser.user_metadata?.user_name ||
        sbUser.user_metadata?.preferred_username ||
        '';
      const fallbackClientName =
        typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : '';
      const metaName =
        sbUser.user_metadata?.full_name ||
        sbUser.user_metadata?.name ||
        socialHandle ||
        fallbackClientName ||
        cleanEmail.split('@')[0];

      let user = db.users.find(
        (u) =>
          (sbUserId && u.oauthId === sbUserId) ||
          u.email.toLowerCase() === cleanEmail ||
          u.googleEmail?.toLowerCase() === cleanEmail
      );

      if (!user) {
        const cleanName = metaName;
        const parts = cleanName.split(/\s+/).filter(Boolean);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : cleanName.slice(0, 2).toUpperCase();
        user = {
          id: `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          oauthId: sbUserId || undefined,
          name: cleanName,
          nickname: sbUser.user_metadata?.given_name || parts[0] || cleanName,
          username: socialHandle || cleanEmail.split('@')[0],
          nis: String(nis || '').trim() || '-',
          email: cleanEmail,
          googleEmail: rawEmail || undefined,
          authProvider: detectedProvider,
          ipAddress: getClientIp(req),
          platformMode: platformMode === 'APK' ? 'APK' : 'Web',
          registeredAt: new Date().toISOString(),
          classGrade: String(classGrade || 'TJKT'),
          role: 'siswa',
          roleTitle: `Siswa ${String(classGrade || 'TJKT')}`,
          bio: 'Siswa aktif komunitas Mading SMK BM AL IKHLAS.',
          birthDay: '15',
          birthMonth: 'November',
          birthdayOptIn: false,
          isActive: true,
          isNewStudent: true,
          avatarInitials: initials,
          avatarUrl: avatarPic,
          notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
        };
        db.users.unshift(user);
      } else {
        if (!user.isActive) {
          res.status(403).json({ error: 'Akun ini sedang dinonaktifkan sementara oleh Pembina.' });
          return;
        }
        if (sbUserId) user.oauthId = sbUserId;
        if (rawEmail) {
          user.googleEmail = rawEmail;
          if (user.email.endsWith('@oauth.mading.local')) {
            user.email = rawEmail;
          }
        }
        user.authProvider = detectedProvider;
        user.ipAddress = getClientIp(req);
        if (metaName && (!user.name || user.name === cleanEmail.split('@')[0])) {
          user.name = metaName;
        }
        if (avatarPic && !user.avatarUrl) user.avatarUrl = avatarPic;
      }

      const token = crypto.randomBytes(32).toString('hex');
      db.sessions[token] = {
        token,
        userId: user.id,
        panels: { osis: false, pembina: false, bk: false },
        createdAt: new Date().toISOString(),
      };
      saveDb();
      await flushPendingKvSave();

      res.json({
        token,
        user: sanitizeUser(user),
        state: buildScopedState(db.sessions[token], user),
      });
    } catch {
      res.status(502).json({ error: 'Gagal memverifikasi sesi Supabase. Periksa koneksi server.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      user: sanitizeUser(req.sessionUser!),
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  app.post('/api/auth/logout', (req: AuthedRequest, res) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.slice(7).trim();
      delete db.sessions[token];
      saveDb();
    }
    res.json({ ok: true });
  });

  // First-run panel password claim (ONLY allowed when role is not yet configured in env or DB)
  app.post('/api/auth/panel-claim', requireAuth, (req: AuthedRequest, res) => {
    const { role, password } = req.body || {};
    const panelRole = role as PanelRole;
    if (panelRole !== 'osis' && panelRole !== 'pembina' && panelRole !== 'bk') {
      res.status(400).json({ error: 'Role panel tidak valid.' });
      return;
    }
    if (isPanelConfigured(panelRole)) {
      res.status(409).json({ error: 'Kata sandi panel ini sudah dikonfigurasi. Gunakan form masuk panel.' });
      return;
    }
    const cleanPass = String(password || '');
    if (cleanPass.length < 6) {
      res.status(400).json({ error: 'Kata sandi akses panel minimal 6 karakter.' });
      return;
    }

    db.panelHashes[panelRole] = hashSecret(cleanPass);
    req.session!.panels[panelRole] = true;
    if (panelRole === 'pembina') {
      req.session!.panels.osis = true;
    }
    saveDb();

    res.json({
      ok: true,
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  // Pembina can create or rotate access passwords for OSIS, Pembina, and Guru BK
  app.post('/api/auth/panel-update', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({
        error: 'Hanya Dashboard Pembina yang berhak mengatur kata sandi panel OSIS, Pembina, dan Guru BK.',
      });
      return;
    }
    const { role, password } = req.body || {};
    const panelRole = role as PanelRole;
    if (panelRole !== 'osis' && panelRole !== 'pembina' && panelRole !== 'bk') {
      res.status(400).json({ error: 'Role panel tidak valid.' });
      return;
    }
    const cleanPass = String(password || '').trim();
    if (cleanPass.length < 6) {
      res.status(400).json({ error: 'Kata sandi panel minimal 6 karakter.' });
      return;
    }
    db.panelHashes[panelRole] = hashSecret(cleanPass);
    saveDb();
    res.json({
      ok: true,
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  // Panel password unlock (no hints or leaked codes)
  app.post('/api/auth/panel-unlock', requireAuth, (req: AuthedRequest, res) => {
    const { role, password } = req.body || {};
    const panelRole = role as PanelRole;
    const candidate = String(password || '');
    if (panelRole !== 'osis' && panelRole !== 'pembina' && panelRole !== 'bk') {
      res.status(400).json({ error: 'Role panel tidak valid.' });
      return;
    }
    if (!candidate) {
      res.status(400).json({ error: 'Masukkan kata sandi akses terlebih dahulu.' });
      return;
    }
    if (!isPanelConfigured(panelRole)) {
      res.status(412).json({
        error: 'Kata sandi panel belum diatur oleh pengelola. Tetapkan kata sandi awal terlebih dahulu.',
        needsSetup: true,
      });
      return;
    }

    if (panelRole === 'osis') {
      const okOsis = verifyPanelPassword('osis', candidate);
      const okPembina = isPanelConfigured('pembina') && verifyPanelPassword('pembina', candidate);
      if (!okOsis && !okPembina) {
        res.status(401).json({ error: 'Kata sandi akses tidak sesuai.' });
        return;
      }
      req.session!.panels.osis = true;
      if (okPembina) req.session!.panels.pembina = true;
    } else if (panelRole === 'pembina') {
      if (!verifyPanelPassword('pembina', candidate)) {
        res.status(401).json({ error: 'Kata sandi akses Pembina / Guru tidak sesuai.' });
        return;
      }
      req.session!.panels.pembina = true;
      req.session!.panels.osis = true;
    } else if (panelRole === 'bk') {
      if (!verifyPanelPassword('bk', candidate)) {
        res.status(401).json({ error: 'Kata sandi akses Guru BK tidak sesuai.' });
        return;
      }
      req.session!.panels.bk = true;
    }

    saveDb();
    res.json({
      ok: true,
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  app.post('/api/auth/panel-lock', requireAuth, (req: AuthedRequest, res) => {
    req.session!.panels = { osis: false, pembina: false, bk: false };
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Scoped state endpoint
  app.get('/api/mading/state', (req: AuthedRequest, res) => {
    res.json(buildScopedState(req.session, req.sessionUser));
  });

  // Strict student profile isolation check
  app.get('/api/student/:id', requireAuth, (req: AuthedRequest, res) => {
    const targetId = req.params.id;
    const isOwner = req.sessionUser!.id === targetId;
    const isStaff = Boolean(req.session!.panels.pembina || req.session!.panels.bk);
    if (!isOwner && !isStaff) {
      res.status(403).json({
        error: 'Akses ditolak: Profil dan data pribadi siswa bersifat privat dan hanya dapat dibuka oleh pemilik akun.',
      });
      return;
    }
    const target = db.users.find((u) => u.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'Akun siswa tidak ditemukan.' });
      return;
    }
    res.json({ user: sanitizeUser(target) });
  });

  // Profile update (strict owner only)
  app.put('/api/account/profile', requireAuth, (req: AuthedRequest, res) => {
    const { name, nickname, classGrade, birthDay, birthMonth, birthdayOptIn, avatarUrl, bio, interest } =
      req.body || {};
    const user = req.sessionUser!;
    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim();
      const parts = user.name.split(/\s+/).filter(Boolean);
      user.avatarInitials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : user.name.slice(0, 2).toUpperCase();
    }
    if (typeof nickname === 'string' && nickname.trim()) user.nickname = nickname.trim();
    if (typeof classGrade === 'string' && classGrade.trim()) user.classGrade = classGrade.trim();
    if (typeof birthDay === 'string') user.birthDay = birthDay;
    if (typeof birthMonth === 'string') user.birthMonth = birthMonth;
    if (typeof birthdayOptIn === 'boolean') user.birthdayOptIn = birthdayOptIn;
    if (typeof avatarUrl === 'string' || avatarUrl === undefined) user.avatarUrl = avatarUrl;
    if (typeof bio === 'string') user.bio = bio;
    if (typeof interest === 'string') user.interest = interest;
    saveDb();
    res.json({ user: sanitizeUser(user), state: buildScopedState(req.session, user) });
  });

  // Notification preferences (strict owner only)
  app.put('/api/account/notification-settings', requireAuth, (req: AuthedRequest, res) => {
    const incoming = (req.body || {}) as Partial<NotificationSettings>;
    if (incoming.webhookEnabled && incoming.externalWebhookUrl) {
      if (!isSafeExternalWebhookUrl(incoming.externalWebhookUrl)) {
        res.status(400).json({
          error: 'URL webhook eksternal harus menggunakan HTTPS/HTTP publik yang valid (bukan alamat lokal/privat).',
        });
        return;
      }
    }
    req.sessionUser!.notificationSettings = {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...(req.sessionUser!.notificationSettings || {}),
      ...incoming,
      externalWebhookUrl: incoming.externalWebhookUrl
        ? incoming.externalWebhookUrl.trim()
        : req.sessionUser!.notificationSettings?.externalWebhookUrl || '',
    };
    saveDb();
    res.json({
      user: sanitizeUser(req.sessionUser!),
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  // Push subscription endpoints
  app.get('/api/push/vapid-public-key', (_req, res) => {
    const { publicKey } = getVapidConfig();
    res.json({ publicKey });
  });

  app.post('/api/push/subscribe', requireAuth, (req: AuthedRequest, res) => {
    const sub = req.body?.subscription as { endpoint?: string; keys?: { p256dh?: string; auth?: string } } | undefined;
    if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
      res.status(400).json({ error: 'Data langganan push tidak lengkap.' });
      return;
    }
    const existing = db.pushSubscriptions.find(
      (s) => s.userId === req.sessionUser!.id && s.endpoint === sub.endpoint
    );
    if (!existing) {
      db.pushSubscriptions.push({
        id: `push-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        userId: req.sessionUser!.id,
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        createdAt: new Date().toISOString(),
      });
    }
    req.sessionUser!.notificationSettings = {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...(req.sessionUser!.notificationSettings || {}),
      pushEnabled: true,
    };
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/push/unsubscribe', requireAuth, (req: AuthedRequest, res) => {
    const endpoint = String(req.body?.endpoint || '');
    if (endpoint) {
      db.pushSubscriptions = db.pushSubscriptions.filter(
        (s) => !(s.userId === req.sessionUser!.id && s.endpoint === endpoint)
      );
    } else {
      db.pushSubscriptions = db.pushSubscriptions.filter((s) => s.userId !== req.sessionUser!.id);
    }
    req.sessionUser!.notificationSettings = {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...(req.sessionUser!.notificationSettings || {}),
      pushEnabled: false,
    };
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/push/test', requireAuth, async (req: AuthedRequest, res) => {
    const note = await notifyUser(req.sessionUser!.id, {
      title: 'Uji Notifikasi Mading SMK BM AL IKHLAS',
      body: `Halo ${req.sessionUser!.nickname}, notifikasi luar aplikasi & pembaruan status mading siap aktif!`,
      category: 'sistem',
      targetRoute: 'profil',
    });
    res.json({
      ok: true,
      notification: note,
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  app.post('/api/notifications/read', requireAuth, (req: AuthedRequest, res) => {
    const id = req.body?.id as string | undefined;
    db.notifications = db.notifications.map((n) => {
      if (n.userId !== req.sessionUser!.id) return n;
      if (!id || n.id === id) return { ...n, isRead: true };
      return n;
    });
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Artworks CRUD & Moderation
  app.post('/api/artworks', requireAuth, (req: AuthedRequest, res) => {
    const { title, category, description, imageUrl, poemStanzas, fileSize, fileFormat } = req.body || {};
    if (!String(title || '').trim()) {
      res.status(400).json({ error: 'Judul karya wajib diisi.' });
      return;
    }
    const newArt: Artwork = {
      id: `art-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      title: String(title).trim(),
      category: category || 'Lukisan',
      authorId: req.sessionUser!.id,
      authorName: req.sessionUser!.name,
      authorClass: req.sessionUser!.classGrade,
      authorNis: req.sessionUser!.nis,
      description: String(description || '').trim(),
      imageUrl: category === 'Puisi' ? undefined : imageUrl,
      poemExcerpt: poemStanzas ? String(poemStanzas).split('\n').slice(0, 4).join('\n') : undefined,
      poemStanzas: poemStanzas ? String(poemStanzas) : undefined,
      dateLabel: 'Baru saja',
      createdAt: new Date().toISOString(),
      likes: 0,
      likedByMe: false,
      commentsCount: 0,
      status: 'menunggu_guru',
      resolution: category === 'Puisi' ? 'Teks Sastra' : '2400 x 1800 px',
      fileSize: fileSize || '1.8 MB',
      fileFormat: fileFormat || (category === 'Puisi' ? 'TXT' : 'PNG'),
    };
    db.artworks.unshift(newArt);
    saveDb();
    res.status(201).json({ artwork: newArt, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.delete('/api/artworks/:id', requireAuth, (req: AuthedRequest, res) => {
    const art = db.artworks.find((a) => a.id === req.params.id);
    if (!art) {
      res.status(404).json({ error: 'Karya tidak ditemukan.' });
      return;
    }
    if (art.authorId !== req.sessionUser!.id && !req.session!.panels.pembina) {
      res.status(403).json({ error: 'Anda tidak memiliki izin menghapus karya ini.' });
      return;
    }
    db.artworks = db.artworks.filter((a) => a.id !== req.params.id);
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/artworks/:id/like', requireAuth, (req: AuthedRequest, res) => {
    const art = db.artworks.find((a) => a.id === req.params.id);
    if (!art) {
      res.status(404).json({ error: 'Karya tidak ditemukan.' });
      return;
    }
    art.likedByMe = !art.likedByMe;
    art.likes = Math.max(0, art.likes + (art.likedByMe ? 1 : -1));
    saveDb();
    res.json({ artwork: art, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Unified & staged artwork moderation (Pembina, OSIS, Guru BK)
  app.post('/api/artworks/:id/moderate', requireAuth, async (req: AuthedRequest, res) => {
    const { action, reason } = req.body || {};
    const art = db.artworks.find((a) => a.id === req.params.id);
    if (!art) {
      res.status(404).json({ error: 'Karya tidak ditemukan.' });
      return;
    }
    const isPembina = Boolean(req.session!.panels.pembina);
    const isOsis = Boolean(req.session!.panels.osis);
    const isBk = Boolean(req.session!.panels.bk);

    if (!isPembina && !isOsis && !isBk) {
      res.status(403).json({ error: 'Memerlukan akses panel Pembina, OSIS, atau Guru BK.' });
      return;
    }

    let actorLabel = isBk ? 'Guru BK' : isPembina ? 'Guru Pembina' : 'OSIS';

    if (action === 'guru_initial_approve') {
      if (!isPembina && !isBk) {
        res.status(403).json({ error: 'Hanya Guru Pembina atau Guru BK yang dapat melakukan persetujuan awal.' });
        return;
      }
      art.status = 'menunggu_osis';
      art.guruInitialApprovedAt = 'Baru saja';
      art.rejectionReason = undefined;
      art.rejectedBy = undefined;
    } else if (action === 'osis_approve') {
      art.status = isPembina || isBk ? 'tayang' : 'menunggu_pengesahan_guru';
      art.osisApprovedAt = 'Baru saja';
      if (isPembina || isBk) {
        art.guruFinalApprovedAt = 'Baru saja';
      }
      art.rejectionReason = undefined;
      art.rejectedBy = undefined;
    } else if (action === 'publish_direct' || action === 'guru_final_approve') {
      if (!isPembina && !isBk) {
        res.status(403).json({ error: 'Hanya Guru Pembina atau Guru BK yang dapat mengesahkan tayang publik.' });
        return;
      }
      art.status = 'tayang';
      art.guruFinalApprovedAt = 'Baru saja';
      art.rejectionReason = undefined;
      art.rejectedBy = undefined;
    } else if (action === 'reject') {
      art.status = 'ditolak';
      art.rejectedBy = isBk ? 'bk' : isPembina ? 'guru' : 'osis';
      art.rejectionReason = String(reason || 'Perlu perbaikan sesuai tata tertib mading.');
    } else {
      res.status(400).json({ error: 'Aksi moderasi tidak dikenal.' });
      return;
    }

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: `Kurasi ${actorLabel}`,
      moderatorName: `${req.sessionUser!.name} (${actorLabel})`,
      moderatorInitials: req.sessionUser!.avatarInitials,
      actionType: action === 'reject' ? 'revisi' : 'setujui',
      actionLabel: action === 'reject' ? 'Tolak / Revisi Karya' : 'Setujui Karya',
      objectTitle: `${art.category}: ${art.title}`,
      details:
        action === 'reject'
          ? `Catatan ${actorLabel}: ${art.rejectionReason}`
          : `Status diperbarui ke "${art.status}" oleh ${actorLabel}`,
    });

    saveDb();

    if (art.status === 'tayang') {
      await notifyUser(art.authorId, {
        title: 'Karyamu Disetujui & Tayang Publik!',
        body: `Karya "${art.title}" telah disahkan dan kini tampil di Galeri Mading SMK BM AL IKHLAS.`,
        category: 'karya',
        targetRoute: 'karya-saya',
      });
    } else if (art.status === 'ditolak') {
      await notifyUser(art.authorId, {
        title: 'Karyamu Memerlukan Revisi',
        body: `Karya "${art.title}" ditolak sementara (${actorLabel}): ${art.rejectionReason}`,
        category: 'karya',
        targetRoute: 'karya-saya',
      });
    } else if (art.status === 'menunggu_osis') {
      await notifyUser(art.authorId, {
        title: 'Karya Lolos Pemeriksaan Awal Guru',
        body: `Karya "${art.title}" diteruskan ke tahap kurasi OSIS.`,
        category: 'karya',
        targetRoute: 'karya-saya',
      });
    }

    res.json({ artwork: art, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Aspirations & Sensitive Guru BK Routing
  app.post('/api/aspirations', requireAuth, (req: AuthedRequest, res) => {
    const { category, topic, message, isAnonymous, isSensitive } = req.body || {};
    const cleanMsg = String(message || '').trim();
    const cleanTopic = String(topic || '').trim();
    if (!cleanMsg) {
      res.status(400).json({ error: 'Isi keluh kesah wajib diisi.' });
      return;
    }

    const autoReason = detectSensitiveComplaint(cleanTopic, cleanMsg);
    const sensitiveFlag = Boolean(isSensitive) || category === 'bk' || Boolean(autoReason);

    const newAsp: Aspiration = {
      id: `asp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      category: sensitiveFlag ? 'bk' : category === 'osis' ? 'osis' : 'pembelajaran',
      topic:
        cleanTopic ||
        (sensitiveFlag
          ? 'Konseling Privat Guru BK'
          : category === 'osis'
            ? 'Program OSIS'
            : 'Pembelajaran'),
      message: cleanMsg,
      authorId: req.sessionUser!.id,
      authorLabel: isAnonymous
        ? `Anonim (Siswa ${req.sessionUser!.classGrade})`
        : `${req.sessionUser!.name} · ${req.sessionUser!.classGrade}`,
      isAnonymous: Boolean(isAnonymous),
      isSensitive: sensitiveFlag,
      sensitivityReason: autoReason || (sensitiveFlag ? 'Ditandai privat/sensitif oleh pengirim.' : undefined),
      timestampLabel: 'Baru saja',
      createdAt: new Date().toISOString(),
      status: sensitiveFlag ? 'privat_bk' : 'menunggu',
      bkStatus: sensitiveFlag ? 'baru' : undefined,
      supportsCount: sensitiveFlag ? 0 : 1,
      supportedByMe: !sensitiveFlag,
    };

    db.aspirations.unshift(newAsp);
    saveDb();

    res.status(201).json({
      aspiration: newAsp,
      autoDetectedSensitive: Boolean(autoReason),
      state: buildScopedState(req.session, req.sessionUser),
    });
  });

  app.delete('/api/aspirations/:id', requireAuth, (req: AuthedRequest, res) => {
    const asp = db.aspirations.find((a) => a.id === req.params.id);
    if (!asp) {
      res.status(404).json({ error: 'Keluh kesah tidak ditemukan.' });
      return;
    }
    const canDelete =
      asp.authorId === req.sessionUser!.id ||
      Boolean(req.session!.panels.pembina) ||
      Boolean(req.session!.panels.bk && asp.isSensitive);
    if (!canDelete) {
      res.status(403).json({ error: 'Anda tidak memiliki izin menghapus kiriman ini.' });
      return;
    }
    db.aspirations = db.aspirations.filter((a) => a.id !== req.params.id);
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/aspirations/:id/support', requireAuth, (req: AuthedRequest, res) => {
    const asp = db.aspirations.find((a) => a.id === req.params.id);
    if (!asp || asp.isSensitive) {
      res.status(404).json({ error: 'Aspirasi publik tidak ditemukan.' });
      return;
    }
    asp.supportedByMe = !asp.supportedByMe;
    asp.supportsCount = Math.max(0, asp.supportsCount + (asp.supportedByMe ? 1 : -1));
    saveDb();
    res.json({ aspiration: asp, state: buildScopedState(req.session, req.sessionUser) });
  });

  // General aspiration moderation (OSIS / Pembina / BK) - blocks sensitive items from OSIS
  app.post('/api/aspirations/:id/respond', requireAuth, async (req: AuthedRequest, res) => {
    const { status, responseMessage, approvePublish } = req.body || {};
    const asp = db.aspirations.find((a) => a.id === req.params.id);
    if (!asp) {
      res.status(404).json({ error: 'Keluh kesah tidak ditemukan.' });
      return;
    }
    if (asp.isSensitive) {
      res.status(403).json({
        error: 'Keluh kesah sensitif bersifat privat dan hanya dapat ditindaklanjuti melalui Dashboard Guru BK.',
      });
      return;
    }

    const isPembina = Boolean(req.session!.panels.pembina);
    const isBk = Boolean(req.session!.panels.bk);
    const isOsis = Boolean(req.session!.panels.osis);
    if (!isPembina && !isBk && !isOsis) {
      res.status(403).json({ error: 'Akses moderasi dibutuhkan.' });
      return;
    }

    if (approvePublish === false && (isPembina || isBk)) {
      if (asp.officialResponse) {
        asp.status = 'menunggu';
        asp.officialResponse.approvedByGuru = false;
        asp.officialResponse.guruNote = 'Mohon perbaiki redaksi tanggapan sebelum diterbitkan ke publik.';
      }
      saveDb();
      res.json({ aspiration: asp, state: buildScopedState(req.session, req.sessionUser) });
      return;
    }

    const canDirectPublish = isPembina || isBk;
    const cleanTargetStatus: 'diproses' | 'diterima' | 'selesai' =
      status === 'diterima' || status === 'selesai' ? status : 'diproses';
    const messageText = String(responseMessage || asp.officialResponse?.message || '').trim();

    asp.status = canDirectPublish ? cleanTargetStatus : 'menunggu_pengesahan_guru';
    asp.officialResponse = {
      responderName: req.sessionUser!.name,
      responderRole: isBk
        ? 'Guru Bimbingan Konseling (BK)'
        : isPembina
          ? 'Guru Pembina OSIS'
          : 'Divisi Advokasi & Sarpras OSIS',
      message: messageText,
      respondedAt: 'Baru saja',
      targetStatus: cleanTargetStatus,
      approvedByGuru: canDirectPublish,
      guruApprovedAt: canDirectPublish ? 'Baru saja' : undefined,
    };

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Advokasi Aspirasi',
      moderatorName: req.sessionUser!.name,
      moderatorInitials: req.sessionUser!.avatarInitials,
      actionType: 'tanggapi',
      actionLabel: canDirectPublish ? 'Sahkan & Publikasikan Keluh Kesan' : 'Ajukan Tanggapan OSIS',
      objectTitle: `Aspirasi: ${asp.topic}`,
      details: canDirectPublish
        ? 'Keluh kesah umum disahkan dan tampil publik di Mading'
        : 'Tanggapan OSIS menunggu pengesahan Guru Pembina/BK',
    });

    saveDb();

    if (canDirectPublish) {
      await notifyUser(asp.authorId, {
        title: 'Keluh Kesanmu Disetujui & Ditanggapi',
        body: `Aspirasi "${asp.topic}" telah disahkan dengan status ${cleanTargetStatus} dan tampil di papan publik.`,
        category: 'keluh-kesan',
        targetRoute: 'keluh-kesan',
      });
    }

    res.json({ aspiration: asp, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Guru BK dedicated follow-up for sensitive/private complaints
  app.post('/api/aspirations/:id/respond-bk', requireAuth, async (req: AuthedRequest, res) => {
    if (!req.session!.panels.bk) {
      res.status(403).json({ error: 'Hanya Dashboard Guru BK yang berhak menindaklanjuti keluhan sensitif siswa.' });
      return;
    }
    const asp = db.aspirations.find((a) => a.id === req.params.id);
    if (!asp) {
      res.status(404).json({ error: 'Keluhan tidak ditemukan.' });
      return;
    }

    const { bkStatus, responseMessage, internalNote, counselorName } = req.body || {};
    const validStatus: BkHandlingStatus =
      bkStatus === 'dijadwalkan' || bkStatus === 'konseling' || bkStatus === 'selesai'
        ? bkStatus
        : 'baru';

    asp.isSensitive = true;
    asp.status = 'privat_bk';
    asp.bkStatus = validStatus;
    if (typeof internalNote === 'string') {
      asp.bkInternalNote = internalNote.trim();
    }
    if (typeof responseMessage === 'string' && responseMessage.trim()) {
      asp.bkResponse = {
        counselorName: String(counselorName || `Guru BK (${req.sessionUser!.name})`),
        message: responseMessage.trim(),
        respondedAt: 'Baru saja',
      };
    }

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timeLabel: 'Baru saja',
      sessionLabel: 'Layanan Privat Guru BK',
      moderatorName: req.sessionUser!.name,
      moderatorInitials: req.sessionUser!.avatarInitials,
      actionType: 'bk',
      actionLabel: `Tindak Lanjut BK (${validStatus})`,
      objectTitle: `Konseling Privat #${asp.id.slice(-4)}`,
      details: 'Ditangani secara rahasia oleh Guru BK (isi keluhan terproteksi)',
    });

    saveDb();

    await notifyUser(asp.authorId, {
      title: 'Balasan Privat dari Guru BK',
      body: `Guru BK memperbarui status konselingmu menjadi "${validStatus}". Buka tab Keluh Kesan Saya untuk melihat balasan privat.`,
      category: 'bk',
      targetRoute: 'keluh-kesan',
    });

    res.json({ aspiration: asp, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Calendar Moments & Wishes
  app.post('/api/wishes', requireAuth, (req: AuthedRequest, res) => {
    const { momentId, message } = req.body || {};
    const trimmed = String(message || '').trim();
    if (!momentId || !trimmed) {
      res.status(400).json({ error: 'Pesan ucapan wajib diisi.' });
      return;
    }
    const wish: BirthdayWish = {
      id: `wish-${Date.now()}`,
      momentId: String(momentId),
      senderId: req.sessionUser!.id,
      senderName: req.sessionUser!.name,
      senderClass: req.sessionUser!.classGrade,
      isTeacher: Boolean(req.session!.panels.pembina || req.session!.panels.bk),
      message: trimmed,
      timeLabel: 'Baru saja',
    };
    db.wishes.unshift(wish);
    saveDb();
    res.status(201).json({ wish, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.delete('/api/wishes/:id', requireAuth, (req: AuthedRequest, res) => {
    const wish = db.wishes.find((w) => w.id === req.params.id);
    if (!wish) {
      res.status(404).json({ error: 'Ucapan tidak ditemukan.' });
      return;
    }
    if (wish.senderId !== req.sessionUser!.id && !req.session!.panels.pembina) {
      res.status(403).json({ error: 'Tidak memiliki izin menghapus ucapan ini.' });
      return;
    }
    db.wishes = db.wishes.filter((w) => w.id !== req.params.id);
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/moments', requireAuth, (req: AuthedRequest, res) => {
    const isPembina = Boolean(req.session!.panels.pembina);
    const isOsis = Boolean(req.session!.panels.osis);
    if (!isPembina && !isOsis) {
      res.status(403).json({ error: 'Hanya OSIS dan Guru Pembina yang berhak menambah acara.' });
      return;
    }
    const { day, monthIndex, monthName, title, subtitle, type } = req.body || {};
    const newMoment: CalendarMoment = {
      id: `mom-${Date.now()}`,
      day: Number(day) || 1,
      monthIndex: Number(monthIndex) || 0,
      monthName: String(monthName || 'Januari'),
      year: 2026,
      type: type || 'festival',
      title: String(title || 'Acara Sekolah'),
      subtitle: String(subtitle || ''),
      featuredCount: 0,
      statusLabel: isPembina ? 'Akan Datang' : 'Menunggu Pengesahan Guru',
      approvedByGuru: isPembina,
      proposedBy: req.sessionUser!.name,
      updatedBy: req.sessionUser!.name,
      editedByRole: isPembina ? 'pembina' : 'osis',
    };
    db.moments.push(newMoment);
    saveDb();
    res.status(201).json({ moment: newMoment, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.put('/api/moments/:id', requireAuth, (req: AuthedRequest, res) => {
    const isPembina = Boolean(req.session!.panels.pembina);
    const isOsis = Boolean(req.session!.panels.osis);
    if (!isPembina && !isOsis) {
      res.status(403).json({ error: 'Hanya OSIS dan Guru Pembina yang berhak mengubah acara.' });
      return;
    }
    const mom = db.moments.find((m) => m.id === req.params.id);
    if (!mom) {
      res.status(404).json({ error: 'Acara tidak ditemukan.' });
      return;
    }
    const { day, monthIndex, monthName, title, subtitle, type } = req.body || {};
    mom.day = Number(day) || mom.day;
    mom.monthIndex = Number(monthIndex ?? mom.monthIndex);
    mom.monthName = String(monthName || mom.monthName);
    mom.title = String(title || mom.title);
    mom.subtitle = String(subtitle || mom.subtitle);
    mom.type = type || mom.type;
    mom.approvedByGuru = isPembina;
    mom.statusLabel = isPembina ? 'Terjadwal' : 'Menunggu Pengesahan Guru';
    mom.updatedBy = req.sessionUser!.name;
    mom.editedByRole = isPembina ? 'pembina' : 'osis';
    saveDb();
    res.json({ moment: mom, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.delete('/api/moments/:id', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.osis && !req.session!.panels.pembina) {
      res.status(403).json({ error: 'Tidak memiliki izin.' });
      return;
    }
    db.moments = db.moments.filter((m) => m.id !== req.params.id);
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/moments/:id/approve-guru', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina yang berhak mengesahkan.' });
      return;
    }
    const approve = Boolean(req.body?.approve);
    if (approve) {
      db.moments = db.moments.map((m) =>
        m.id === req.params.id ? { ...m, approvedByGuru: true, statusLabel: 'Akan Datang' } : m
      );
    } else {
      db.moments = db.moments.filter((m) => m.id !== req.params.id);
    }
    saveDb();
    res.json({ ok: true, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Violation Reports
  app.post('/api/reports', requireAuth, (req: AuthedRequest, res) => {
    const { targetType, targetId, targetTitle, reason } = req.body || {};
    const rep: ViolationReport = {
      id: `rep-${Date.now()}`,
      code: `#LP-2026-${Math.floor(10 + Math.random() * 89)}`,
      targetType: targetType || 'karya',
      targetId,
      targetTitle: String(targetTitle || 'Konten Mading'),
      reason: String(reason || '').trim(),
      reporterCount: 1,
      status: 'terbuka',
      createdAt: 'Baru saja',
    };
    db.reports.unshift(rep);
    saveDb();
    res.status(201).json({ report: rep, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/reports/:id/resolve', requireAuth, (req: AuthedRequest, res) => {
    const isPembina = Boolean(req.session!.panels.pembina);
    const isOsis = Boolean(req.session!.panels.osis);
    if (!isPembina && !isOsis) {
      res.status(403).json({ error: 'Akses moderasi dibutuhkan.' });
      return;
    }
    const rep = db.reports.find((r) => r.id === req.params.id);
    if (!rep) {
      res.status(404).json({ error: 'Laporan tidak ditemukan.' });
      return;
    }
    const action = req.body?.action as 'diabaikan' | 'dihapus' | 'eskalasi';
    if (isPembina) {
      rep.status = action;
      rep.guruConfirmed = true;
    } else {
      rep.proposedAction = action;
      rep.proposedBy = req.sessionUser!.name;
      rep.guruConfirmed = false;
    }
    saveDb();
    res.json({ report: rep, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/reports/:id/confirm-guru', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina.' });
      return;
    }
    const rep = db.reports.find((r) => r.id === req.params.id);
    if (!rep) {
      res.status(404).json({ error: 'Laporan tidak ditemukan.' });
      return;
    }
    if (req.body?.approve) {
      rep.status = rep.proposedAction || 'diabaikan';
      rep.guruConfirmed = true;
    } else {
      rep.status = 'terbuka';
      rep.proposedAction = undefined;
      rep.guruConfirmed = false;
    }
    saveDb();
    res.json({ report: rep, state: buildScopedState(req.session, req.sessionUser) });
  });

  // Pembina Account Administration
  app.put('/api/admin/users/:id/role', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina.' });
      return;
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    user.role = req.body?.role as UserRole;
    saveDb();
    res.json({ state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/admin/users/:id/toggle-active', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina.' });
      return;
    }
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    user.isActive = !user.isActive;
    saveDb();
    res.json({ state: buildScopedState(req.session, req.sessionUser) });
  });

  app.post('/api/admin/users/import', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina.' });
      return;
    }
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    const imported: StoredUser[] = rows.map(
      (
        row: { name: string; nis: string; classGrade: string; email: string; birthDay: string; birthMonth: string },
        idx: number
      ) => {
        const cleanName = String(row.name || `Siswa ${idx + 1}`).trim();
        const parts = cleanName.split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : cleanName.slice(0, 2).toUpperCase();
        return {
          id: `imp-${Date.now()}-${idx}`,
          name: cleanName,
          nickname: parts[0] || cleanName,
          nis: String(row.nis || ''),
          email: String(row.email || '').toLowerCase(),
          classGrade: String(row.classGrade || 'TJKT'),
          role: 'siswa',
          roleTitle: 'Siswa Terdaftar (Impor CSV)',
          bio: 'Siswa aktif SMK BM AL IKHLAS.',
          birthDay: String(row.birthDay || '15'),
          birthMonth: String(row.birthMonth || 'November'),
          birthdayOptIn: true,
          isActive: true,
          isNewStudent: true,
          avatarInitials: initials,
          notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
        };
      }
    );
    db.users.unshift(...imported);
    saveDb();
    res.json({ count: imported.length, state: buildScopedState(req.session, req.sessionUser) });
  });

  app.put('/api/admin/policy', requireAuth, (req: AuthedRequest, res) => {
    if (!req.session!.panels.pembina) {
      res.status(403).json({ error: 'Hanya Guru Pembina.' });
      return;
    }
    db.dailyUploadLimit = Number(req.body?.limit) || 10;
    db.autoFilterEnabled = Boolean(req.body?.autoFilter);
    saveDb();
    res.json({ state: buildScopedState(req.session, req.sessionUser) });
  });

  return app;
}

async function startServer() {
  const app = await createApp();
  const httpServer = http.createServer(app);

  // Vite integration in dev / static dist in prod
  if (process.env.NODE_ENV !== 'production') {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const parsed = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (parsed.search ? '&' + parsed.search.slice(1) : '') + (parsed.hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }

    const viteModuleId = 'vite';
    const { createServer: createViteServer } = await import(viteModuleId);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Mading SMK BM AL IKHLAS server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
