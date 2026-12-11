import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_CATEGORIES,
  INITIAL_CONVERSATIONS,
  INITIAL_DEMO_USERS,
  INITIAL_DEPARTMENTS,
  INITIAL_FACULTY,
  INITIAL_FAQS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REQUESTS,
  INITIAL_SENIOR_MENTORS,
  INITIAL_SERVICES,
  INITIAL_SUBJECTS,
} from './src/data/campusSeed.ts';
import type {
  ActivityLog,
  Announcement,
  Appointment,
  ChatMessage,
  Conversation,
  Department,
  FacultyProfile,
  FaqItem,
  NotificationItem,
  SeniorMentor,
  SupportCategory,
  SupportRequest,
  SupportService,
  UserProfile,
  UserRole,
} from './src/types.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'campus-store.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Firebase Admin SDK (verifyIdToken requires no IAM and works on all projects)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

// Gemini Server-Side Client
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

interface StoredAccount extends UserProfile {
  passwordHash: string;
}

interface CampusStore {
  accounts: StoredAccount[];
  departments: Department[];
  subjects: { id: string; code: string; name: string; department: string; facultyUid: string }[];
  categories: SupportCategory[];
  services: SupportService[];
  faculty: FacultyProfile[];
  mentors: SeniorMentor[];
  requests: SupportRequest[];
  appointments: Appointment[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  announcements: Announcement[];
  faqs: FaqItem[];
  activityLogs: ActivityLog[];
}

function hashPassword(password: string, existingSalt?: string): string {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function createInitialStore(): CampusStore {
  // Demo password hashes using scrypt (documented in UI demo sign-in panel for evaluation)
  const demoPasswords: Record<string, string> = {
    'student-aarav': 'CmrtcStudent@2026',
    'faculty-dbms': 'CmrtcFaculty@2026',
    'staff-support': 'CmrtcStaff@2026',
    'admin-campus': 'CmrtcAdmin@2026',
  };

  const accounts: StoredAccount[] = INITIAL_DEMO_USERS.map((u) => ({
    ...u,
    authMode: 'campus',
    passwordHash: hashPassword(demoPasswords[u.uid] || 'CmrtcPortal@2026'),
  }));

  return {
    accounts,
    departments: INITIAL_DEPARTMENTS,
    subjects: INITIAL_SUBJECTS,
    categories: INITIAL_CATEGORIES,
    services: INITIAL_SERVICES,
    faculty: INITIAL_FACULTY,
    mentors: INITIAL_SENIOR_MENTORS,
    requests: INITIAL_REQUESTS,
    appointments: INITIAL_APPOINTMENTS,
    conversations: INITIAL_CONVERSATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    announcements: INITIAL_ANNOUNCEMENTS,
    faqs: INITIAL_FAQS,
    activityLogs: INITIAL_ACTIVITY_LOGS,
  };
}

function resolveDepartmentOfficer(
  departments: Department[],
  categories: SupportCategory[],
  departmentName: string,
  categoryId?: string,
) {
  const normalized = departmentName.trim().toLowerCase();
  const dept =
    departments.find((d) => d.name.toLowerCase() === normalized) ||
    departments.find(
      (d) =>
        normalized.includes(d.code.toLowerCase()) ||
        d.name.toLowerCase().includes(normalized),
    );
  const cat = categoryId ? categories.find((c) => c.id === categoryId) : undefined;
  return {
    managementOfficerUid: 'admin-campus',
    managementOfficerName: dept?.headName || 'Dr. Prasad Kulkarni (Dean of Student Services)',
    managementOfficerEmail: dept?.contactEmail || cat?.contactEmail || 'academics@cmrtc.ac.in',
    managementOfficeRoom: dept?.officeLocation || 'Administrative Block, Room AD-101',
  };
}

function hydrateRequestsManagementInfo(data: CampusStore): CampusStore {
  // Ensure newly added Admissions & Prospective Student catalog items exist on older persisted stores
  for (const cat of INITIAL_CATEGORIES) {
    if (!data.categories.some((c) => c.id === cat.id)) {
      data.categories.push(cat);
    }
  }
  for (const srv of INITIAL_SERVICES) {
    if (!data.services.some((s) => s.id === srv.id)) {
      data.services.push(srv);
    }
  }
  for (const faq of INITIAL_FAQS) {
    if (!data.faqs.some((f) => f.id === faq.id)) {
      data.faqs.push(faq);
    }
  }
  const guestSeed = INITIAL_DEMO_USERS.find((u) => u.role === 'guest');
  if (guestSeed && !data.accounts.some((a) => a.uid === guestSeed.uid)) {
    data.accounts.push({
      ...guestSeed,
      authMode: 'campus',
      passwordHash: hashPassword('CmrtcGuest@2026'),
    });
  }

  const hasPendingSeed = data.requests.some((r) => r.id === 'req-1043');
  if (!hasPendingSeed) {
    const seedPending = INITIAL_REQUESTS.find((r) => r.id === 'req-1043');
    if (seedPending && !data.requests.some((r) => r.status === 'Pending')) {
      data.requests.unshift(seedPending);
    }
  }
  data.requests = data.requests.map((req) => {
    if (req.managementOfficerName && req.managementOfficeRoom) return req;
    const owner = resolveDepartmentOfficer(
      data.departments,
      data.categories,
      req.assignedDepartment,
      req.categoryId,
    );
    return {
      ...req,
      managementOfficerUid: req.managementOfficerUid || owner.managementOfficerUid,
      managementOfficerName: req.managementOfficerName || owner.managementOfficerName,
      managementOfficerEmail: req.managementOfficerEmail || owner.managementOfficerEmail,
      managementOfficeRoom: req.managementOfficeRoom || owner.managementOfficeRoom,
    };
  });
  return data;
}

function loadStore(): CampusStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      return hydrateRequestsManagementInfo(JSON.parse(raw) as CampusStore);
    }
  } catch (err) {
    console.error('Failed to read store, initializing defaults:', err);
  }
  const initial = hydrateRequestsManagementInfo(createInitialStore());
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
  return initial;
}

const store: CampusStore = loadStore();

function saveStore(): void {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
  } catch (err) {
    console.error('Failed to save store:', err);
  }
}

function sanitizeUser(acc: StoredAccount): UserProfile {
  const { passwordHash: _omit, ...rest } = acc;
  return rest;
}

function signToken(payload: { uid: string; role: UserRole; email: string; fullName: string }): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24; // 24h
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): { uid: string; role: UserRole; email: string; fullName: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthRequest extends Request {
  user?: UserProfile;
}

async function resolveBearerUser(token: string): Promise<UserProfile | null> {
  // 1. Check Campus HMAC Session Token
  const local = verifySessionToken(token);
  if (local) {
    const found = store.accounts.find((a) => a.uid === local.uid);
    if (found) return sanitizeUser(found);
  }
  // 2. Check Firebase ID Token
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const existing = store.accounts.find((a) => a.uid === decoded.uid);
    if (existing) return sanitizeUser(existing);
    const isRootAdmin = decoded.email === 'niicckkyy2929@gmail.com' && decoded.email_verified;
    return {
      uid: decoded.uid,
      email: decoded.email || '',
      fullName: decoded.name || decoded.email?.split('@')[0] || 'CMRTC Member',
      role: isRootAdmin ? 'admin' : 'student',
      department: isRootAdmin ? 'Academic Administration' : 'CSE',
      authMode: 'firebase',
    };
  } catch {
    return null;
  }
}

async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const user = await resolveBearerUser(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  req.user = user;
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action' });
      return;
    }
    next();
  };
}

function logActivity(actorUid: string, actorName: string, action: string, targetType: string, targetId: string) {
  const entry: ActivityLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorUid,
    actorName,
    action,
    targetType,
    targetId,
    createdAt: new Date().toISOString(),
  };
  store.activityLogs.unshift(entry);
  if (store.activityLogs.length > 200) store.activityLogs.length = 200;
}

// Track WebSocket connections by UID for real-time private chat and notifications
const wsClients = new Map<string, Set<WebSocket>>();

function pushWsEvent(recipientUids: string[], event: string, payload: unknown) {
  const message = JSON.stringify({ event, payload });
  for (const uid of recipientUids) {
    const sockets = wsClients.get(uid);
    if (!sockets) continue;
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    }
  }
}

function createNotification(
  recipientUid: string,
  title: string,
  message: string,
  category: NotificationItem['category'],
  linkPage?: string,
) {
  const notif: NotificationItem = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    recipientUid,
    title,
    message,
    category,
    linkPage,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  store.notifications.unshift(notif);
  saveStore();
  pushWsEvent([recipientUid], 'notification:created', notif);
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const token = reqUrl.searchParams.get('token');
    if (!token) {
      ws.close(1008, 'Authentication required');
      return;
    }
    const user = await resolveBearerUser(token);
    if (!user) {
      ws.close(1008, 'Invalid token');
      return;
    }
    const set = wsClients.get(user.uid) || new Set<WebSocket>();
    set.add(ws);
    wsClients.set(user.uid, set);

    ws.send(JSON.stringify({ event: 'connected', payload: { uid: user.uid } }));

    ws.on('close', () => {
      const clients = wsClients.get(user.uid);
      if (clients) {
        clients.delete(ws);
        if (clients.size === 0) wsClients.delete(user.uid);
      }
    });
  });

  app.use(express.json({ limit: '6mb' }));

  // Serve strictly confined uploaded attachments via safe filename lookup
  app.get('/api/uploads/:filename', (req, res) => {
    const safeName = path.basename(String(req.params.filename || ''));
    const resolved = path.resolve(UPLOAD_DIR, safeName);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.sendFile(resolved);
  });

  // Public Catalog Endpoint (non-PII verified campus data)
  app.get('/api/catalog', (_req, res) => {
    res.json({
      departments: store.departments,
      subjects: store.subjects,
      categories: store.categories,
      services: store.services,
      faculty: store.faculty,
      mentors: store.mentors,
      announcements: store.announcements,
      faqs: store.faqs,
    });
  });

  // Auth Routes
  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const expectedRole = req.body?.role ? String(req.body.role) : undefined;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const account = store.accounts.find((a) => a.email.toLowerCase() === email);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid campus credentials' });
      return;
    }
    if (expectedRole && account.role !== expectedRole && account.role !== 'admin') {
      res.status(403).json({ error: `This portal is restricted to ${expectedRole} accounts.` });
      return;
    }
    const user = sanitizeUser(account);
    const token = signToken({ uid: user.uid, role: user.role, email: user.email, fullName: user.fullName });
    res.json({ user, token });
  });

  app.post('/api/auth/demo-login', (req, res) => {
    const role = String(req.body?.role || 'student') as UserRole;
    const account = store.accounts.find((a) => a.role === role);
    if (!account) {
      res.status(404).json({ error: 'Demo profile unavailable' });
      return;
    }
    const user = sanitizeUser(account);
    const token = signToken({ uid: user.uid, role: user.role, email: user.email, fullName: user.fullName });
    res.json({ user, token });
  });

  app.post('/api/auth/guest-login', (req, res) => {
    const fullName = String(req.body?.fullName || '').trim().slice(0, 120);
    const visitorEmail = String(req.body?.email || '').trim().toLowerCase().slice(0, 140);
    const interestedBranch = String(req.body?.interestedBranch || 'General').trim().slice(0, 60);

    // Quick 1-click anonymous Guest Explorer session vs personalized prospective student check-in
    if (!fullName && !visitorEmail) {
      let guestAcc = store.accounts.find((a) => a.uid === 'guest-visitor');
      if (!guestAcc) {
        guestAcc = {
          uid: 'guest-visitor',
          email: 'guest.explorer@cmrtc.ac.in',
          fullName: 'Prospective Student Visitor',
          role: 'guest',
          collegeId: 'GUEST-VISITOR',
          department: `Prospective · ${interestedBranch}`,
          designation: 'Future Student / Parent Explorer',
          authorizedContact: 'admissions@cmrtc.ac.in',
          authMode: 'campus',
          passwordHash: hashPassword('CmrtcGuest@2026'),
        };
        store.accounts.push(guestAcc);
      } else if (interestedBranch && interestedBranch !== 'General') {
        guestAcc.department = `Prospective · ${interestedBranch}`;
      }
      saveStore();
      const user = sanitizeUser(guestAcc);
      const token = signToken({ uid: user.uid, role: user.role, email: user.email, fullName: user.fullName });
      res.json({ user, token });
      return;
    }

    const uid = `guest-${Date.now()}`;
    const displayName = fullName || visitorEmail.split('@')[0] || 'Prospective Visitor';
    const guestAccount: StoredAccount = {
      uid,
      email: visitorEmail || `visitor.${Date.now()}@guest.cmrtc.ac.in`,
      fullName: displayName,
      role: 'guest',
      collegeId: `GUEST-${Math.floor(1000 + Math.random() * 9000)}`,
      department: `Prospective · ${interestedBranch || 'General'}`,
      designation: 'Prospective Student / Parent',
      authorizedContact: visitorEmail || 'admissions@cmrtc.ac.in',
      authMode: 'campus',
      passwordHash: hashPassword(crypto.randomBytes(12).toString('hex')),
    };
    store.accounts.push(guestAccount);
    createNotification(
      uid,
      'Welcome to CMR Technical Campus Guest Mode',
      'Explore B.Tech/M.Tech departments, hostel & scholarship details, book a campus tour, or ask ServEase AI.',
      'system',
      'guest-programs',
    );
    logActivity(uid, displayName, `Started Guest Mode session (${interestedBranch})`, 'User', uid);
    saveStore();

    const user = sanitizeUser(guestAccount);
    const token = signToken({ uid: user.uid, role: user.role, email: user.email, fullName: user.fullName });
    res.status(201).json({ user, token });
  });

  app.post('/api/auth/register', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.fullName || '').trim();
    const collegeId = String(req.body?.collegeId || '').trim();
    const rollNumber = String(req.body?.rollNumber || '').trim();
    const department = String(req.body?.department || 'CSE').trim();
    const academicYear = String(req.body?.academicYear || '2nd Year').trim();
    const semester = String(req.body?.semester || 'Semester 4').trim();

    if (!email || password.length < 6 || fullName.length < 2) {
      res.status(400).json({ error: 'Valid name, email, and password (min 6 chars) are required.' });
      return;
    }
    if (store.accounts.some((a) => a.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const uid = `student-${Date.now()}`;
    const newAccount: StoredAccount = {
      uid,
      email,
      fullName,
      role: 'student',
      collegeId: collegeId || `CMRTC-${Math.floor(10000 + Math.random() * 90000)}`,
      rollNumber: rollNumber || `24R01A${Math.floor(1000 + Math.random() * 9000)}`,
      department,
      academicYear,
      semester,
      authorizedContact: email,
      authMode: 'campus',
      passwordHash: hashPassword(password),
    };
    store.accounts.push(newAccount);
    logActivity(uid, fullName, 'Registered new student portal account', 'User', uid);
    saveStore();

    const user = sanitizeUser(newAccount);
    const token = signToken({ uid: user.uid, role: user.role, email: user.email, fullName: user.fullName });
    res.status(201).json({ user, token });
  });

  app.post('/api/auth/firebase-sync', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const existingIdx = store.accounts.findIndex((a) => a.uid === user.uid);
    const payload: Partial<UserProfile> = req.body || {};
    if (existingIdx === -1) {
      const isRootAdmin = user.email === 'niicckkyy2929@gmail.com';
      const created: StoredAccount = {
        uid: user.uid,
        email: user.email,
        fullName: String(payload.fullName || user.fullName),
        role: isRootAdmin ? 'admin' : 'student',
        collegeId: String(payload.collegeId || (isRootAdmin ? 'ADM-CMRTC' : 'CMRTC-NEW')),
        rollNumber: String(payload.rollNumber || ''),
        department: String(payload.department || (isRootAdmin ? 'Academic Administration' : 'CSE')),
        academicYear: String(payload.academicYear || '2nd Year'),
        semester: String(payload.semester || 'Semester 4'),
        authMode: 'firebase',
        passwordHash: '',
      };
      store.accounts.push(created);
      saveStore();
      res.json({ user: sanitizeUser(created) });
      return;
    }
    res.json({ user: sanitizeUser(store.accounts[existingIdx]) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  app.patch('/api/profile', requireAuth, (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    const idx = store.accounts.findIndex((a) => a.uid === uid);
    if (idx === -1) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const allowed = ['fullName', 'collegeId', 'rollNumber', 'department', 'academicYear', 'semester', 'designation', 'authorizedContact'];
    for (const key of allowed) {
      if (typeof req.body?.[key] === 'string') {
        (store.accounts[idx] as unknown as Record<string, unknown>)[key] = req.body[key].trim().slice(0, 120);
      }
    }
    saveStore();
    res.json({ user: sanitizeUser(store.accounts[idx]) });
  });

  // File Upload Endpoint (PDF, PNG, JPG, DOCX up to 5MB)
  app.post('/api/upload', requireAuth, (req: AuthRequest, res) => {
    const fileName = String(req.body?.fileName || '').trim();
    const base64Data = String(req.body?.base64Data || '');
    const ext = path.extname(fileName).toLowerCase();
    const allowedExts = ['.pdf', '.png', '.jpg', '.jpeg', '.doc', '.docx', '.txt'];

    if (!fileName || !allowedExts.includes(ext)) {
      res.status(400).json({ error: 'Unsupported file type. Allowed: PDF, PNG, JPG, DOC, DOCX, TXT.' });
      return;
    }
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buf = Buffer.from(cleanBase64, 'base64');
    if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File size must be between 1 byte and 5 MB.' });
      return;
    }
    const safeDiskName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    const dest = path.resolve(UPLOAD_DIR, safeDiskName);
    if (!dest.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid path' });
      return;
    }
    fs.writeFileSync(dest, buf);
    res.status(201).json({
      attachmentName: path.basename(fileName).slice(0, 120),
      attachmentUrl: `/api/uploads/${safeDiskName}`,
    });
  });

  // Support Requests Endpoints
  app.get('/api/requests', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    if (user.role === 'student' || user.role === 'guest') {
      res.json({ requests: store.requests.filter((r) => r.studentUid === user.uid) });
      return;
    }
    res.json({ requests: store.requests });
  });

  app.post('/api/requests', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const categoryId = String(req.body?.categoryId || '').trim();
    const serviceId = req.body?.serviceId ? String(req.body.serviceId).trim() : undefined;
    const subject = String(req.body?.subject || '').trim();
    const description = String(req.body?.description || '').trim();
    const priority = (['Low', 'Medium', 'High', 'Urgent'].includes(req.body?.priority) ? req.body.priority : 'Medium') as SupportRequest['priority'];

    const cat = store.categories.find((c) => c.id === categoryId);
    if (!cat || subject.length < 3 || description.length < 5) {
      res.status(400).json({ error: 'Valid category, subject, and problem description are required.' });
      return;
    }
    const srv = serviceId ? store.services.find((s) => s.id === serviceId) : undefined;
    const now = new Date().toISOString();
    const requestCode = `SR-2026-${1044 + store.requests.length}`;
    const assignedDepartment = srv?.department || cat.department;
    const owner = resolveDepartmentOfficer(store.departments, store.categories, assignedDepartment, cat.id);

    const newReq: SupportRequest = {
      id: `req-${Date.now()}`,
      requestCode,
      studentUid: user.uid,
      studentName: user.fullName,
      studentCollegeId: user.collegeId,
      categoryId: cat.id,
      categoryName: cat.name,
      serviceId: srv?.id,
      serviceName: srv?.title,
      subject: subject.slice(0, 200),
      description: description.slice(0, 3000),
      priority,
      status: 'Pending',
      assignedDepartment,
      assignedStaffUid: 'staff-support',
      assignedStaffName: 'Mr. Arjun Reddy',
      managementOfficerUid: owner.managementOfficerUid,
      managementOfficerName: owner.managementOfficerName,
      managementOfficerEmail: owner.managementOfficerEmail,
      managementOfficeRoom: owner.managementOfficeRoom,
      escalatedToManagement: priority === 'Urgent',
      escalatedAt: priority === 'Urgent' ? now : undefined,
      escalatedReason: priority === 'Urgent' ? 'Marked Urgent upon submission' : undefined,
      attachmentName: req.body?.attachmentName ? String(req.body.attachmentName).slice(0, 200) : undefined,
      attachmentUrl: req.body?.attachmentUrl ? String(req.body.attachmentUrl).slice(0, 300) : undefined,
      createdAt: now,
      updatedAt: now,
      updates: [
        {
          id: `upd-${Date.now()}`,
          authorUid: user.uid,
          authorName: user.fullName,
          authorRole: user.role,
          message:
            user.role === 'guest'
              ? 'Prospective student enquiry submitted via Guest Mode and routed to Admissions & Department Queue.'
              : 'Support request submitted by student and routed to College Management & Department Queue.',
          newStatus: 'Pending',
          isInternalNote: false,
          createdAt: now,
        },
      ],
    };

    store.requests.unshift(newReq);
    createNotification(
      user.uid,
      `Request ${requestCode} Submitted`,
      `Your request "${newReq.subject}" has been routed to ${newReq.assignedDepartment} (${owner.managementOfficerName}).`,
      'request',
      'my-requests',
    );
    createNotification(
      'staff-support',
      `New Support Request ${requestCode}`,
      `${user.fullName} submitted "${newReq.subject}" (${newReq.priority} priority).`,
      'request',
      'staff-dashboard',
    );
    createNotification(
      'admin-campus',
      `Pending Query ${requestCode} — Management Review`,
      `${user.fullName} submitted "${newReq.subject}" under ${newReq.assignedDepartment}.`,
      'request',
      'admin-dashboard',
    );
    logActivity(user.uid, user.fullName, `Submitted support request ${requestCode}`, 'SupportRequest', newReq.id);
    saveStore();
    pushWsEvent(['staff-support', 'admin-campus', user.uid], 'request:updated', { request: newReq });
    res.status(201).json({ request: newReq });
  });

  app.post('/api/requests/:id/updates', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const target = store.requests.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Support request not found' });
      return;
    }
    if ((user.role === 'student' || user.role === 'guest') && target.studentUid !== user.uid) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const isRequester = user.role === 'student' || user.role === 'guest';
    const message = String(req.body?.message || '').trim();
    const newStatus = req.body?.newStatus ? String(req.body.newStatus) : undefined;
    const isInternalNote = !isRequester && Boolean(req.body?.isInternalNote);
    const assignedStaffName = req.body?.assignedStaffName ? String(req.body.assignedStaffName).trim() : undefined;

    if (!message && !newStatus) {
      res.status(400).json({ error: 'Message or status update is required' });
      return;
    }

    const validStatuses = ['Pending', 'Assigned', 'In Progress', 'Awaiting Student Response', 'Resolved', 'Closed'];
    if (newStatus && !isRequester && validStatuses.includes(newStatus)) {
      target.status = newStatus as SupportRequest['status'];
    }
    if (assignedStaffName && !isRequester) {
      target.assignedStaffName = assignedStaffName.slice(0, 120);
    }
    if (req.body?.assignedDepartment && (user.role === 'admin' || user.role === 'staff')) {
      const nextDept = String(req.body.assignedDepartment).trim();
      if (nextDept) {
        target.assignedDepartment = nextDept.slice(0, 120);
        const owner = resolveDepartmentOfficer(store.departments, store.categories, target.assignedDepartment, target.categoryId);
        target.managementOfficerName = owner.managementOfficerName;
        target.managementOfficerEmail = owner.managementOfficerEmail;
        target.managementOfficeRoom = owner.managementOfficeRoom;
      }
    }

    const now = new Date().toISOString();
    const isManagementResponse = user.role === 'admin';
    target.updatedAt = now;
    target.updates.push({
      id: `upd-${Date.now()}`,
      authorUid: user.uid,
      authorName: user.fullName,
      authorRole: user.role,
      message: message || `Status changed to ${target.status}`,
      newStatus: newStatus || target.status,
      isInternalNote,
      isManagementResponse,
      createdAt: now,
    });

    if (!isInternalNote && user.uid !== target.studentUid) {
      createNotification(
        target.studentUid,
        isManagementResponse
          ? `College Management Responded (${target.requestCode})`
          : `Request ${target.requestCode} Updated`,
        `${user.fullName} (${target.status}): ${message.slice(0, 120)}`,
        'request',
        'my-requests',
      );
    } else if (user.uid === target.studentUid) {
      if (target.assignedStaffUid) {
        createNotification(
          target.assignedStaffUid,
          `Student Reply on ${target.requestCode}`,
          `${user.fullName} replied: ${message.slice(0, 120)}`,
          'request',
          'staff-dashboard',
        );
      }
      if (target.escalatedToManagement || target.status === 'Pending') {
        createNotification(
          'admin-campus',
          `Student Follow-up on ${target.requestCode}`,
          `${user.fullName} replied: ${message.slice(0, 120)}`,
          'request',
          'admin-dashboard',
        );
      }
    }

    logActivity(
      user.uid,
      user.fullName,
      `${isManagementResponse ? 'Management response on' : 'Updated'} ${target.requestCode} (${target.status})`,
      'SupportRequest',
      target.id,
    );
    saveStore();
    pushWsEvent(
      Array.from(
        new Set(
          [target.studentUid, 'staff-support', 'admin-campus', target.assignedStaffUid].filter(
            (v): v is string => Boolean(v),
          ),
        ),
      ),
      'request:updated',
      { request: target },
    );
    res.json({ request: target });
  });

  // Escalate Pending Query directly to College Management (Dean / Dept Head)
  app.post('/api/requests/:id/escalate', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const target = store.requests.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Support request not found' });
      return;
    }
    if ((user.role === 'student' || user.role === 'guest') && target.studentUid !== user.uid) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const reason =
      String(req.body?.reason || '').trim().slice(0, 400) ||
      'Student requested urgent response from College Management while ticket is pending.';
    const now = new Date().toISOString();
    const owner = resolveDepartmentOfficer(
      store.departments,
      store.categories,
      target.assignedDepartment,
      target.categoryId,
    );

    target.escalatedToManagement = true;
    target.escalatedAt = now;
    target.escalatedReason = reason;
    if (target.priority === 'Low' || target.priority === 'Medium') {
      target.priority = 'High';
    }
    target.managementOfficerUid = target.managementOfficerUid || owner.managementOfficerUid;
    target.managementOfficerName = target.managementOfficerName || owner.managementOfficerName;
    target.managementOfficerEmail = target.managementOfficerEmail || owner.managementOfficerEmail;
    target.managementOfficeRoom = target.managementOfficeRoom || owner.managementOfficeRoom;
    target.updatedAt = now;

    target.updates.push({
      id: `upd-${Date.now()}`,
      authorUid: user.uid,
      authorName: user.fullName,
      authorRole: user.role,
      message: `Escalated to College Management (${target.managementOfficerName}): ${reason}`,
      newStatus: target.status,
      isInternalNote: false,
      createdAt: now,
    });

    createNotification(
      'admin-campus',
      `Escalated Pending Query ${target.requestCode}`,
      `${user.fullName} requested College Management attention on "${target.subject}": ${reason.slice(0, 110)}`,
      'request',
      'admin-dashboard',
    );
    createNotification(
      'staff-support',
      `Management Escalation: ${target.requestCode}`,
      `${target.requestCode} escalated to ${target.managementOfficerName}.`,
      'request',
      'staff-dashboard',
    );
    logActivity(
      user.uid,
      user.fullName,
      `Escalated ${target.requestCode} to College Management`,
      'SupportRequest',
      target.id,
    );
    saveStore();
    pushWsEvent(
      Array.from(new Set([target.studentUid, 'staff-support', 'admin-campus'])),
      'request:updated',
      { request: target },
    );
    res.json({ request: target });
  });

  // Instant College Management Desk Triage (Grounded Gemini guidance + routing to Dept Head)
  app.post('/api/requests/:id/management-triage', requireAuth, async (req: AuthRequest, res) => {
    const user = req.user!;
    const target = store.requests.find((r) => r.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Support request not found' });
      return;
    }
    if ((user.role === 'student' || user.role === 'guest') && target.studentUid !== user.uid) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const owner = resolveDepartmentOfficer(
      store.departments,
      store.categories,
      target.assignedDepartment,
      target.categoryId,
    );
    const matchingService = target.serviceId
      ? store.services.find((s) => s.id === target.serviceId)
      : store.services.find((s) => s.categoryId === target.categoryId);
    const matchingCategory = store.categories.find((c) => c.id === target.categoryId);

    const fallbackMessage = [
      `Preliminary Management Desk Triage — Your query (${target.requestCode}) is assigned to ${owner.managementOfficerName} at ${target.assignedDepartment} (${owner.managementOfficeRoom}, ${owner.managementOfficerEmail}).`,
      matchingService?.requiredDocuments
        ? `Please keep ready: ${matchingService.requiredDocuments}.`
        : 'Please keep your CMRTC Student ID card ready for verification.',
      matchingService?.instructions
        ? `Standard campus procedure: ${matchingService.instructions}`
        : `A human administrator from ${target.assignedDepartment} has been notified to follow up directly here.`,
      matchingService?.turnaroundTime ? `Expected turnaround: ${matchingService.turnaroundTime}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    let triageMessage = fallbackMessage;

    if (ai) {
      try {
        const triagePrompt = `You are drafting a brief, helpful preliminary College Management Support Desk response for a student at CMR Technical Campus while human management reviews their ticket.
STRICT GROUNDING RULES:
- Use ONLY the verified campus details provided below. Do NOT invent phone numbers, room numbers, emails, fees, or policy claims.
- Keep the response concise (3-4 clear sentences): acknowledge the query, name the exact responsible officer/office room/email, mention required documents/procedure if listed, and confirm human College Management review has been queued.

TICKET:
Code: ${target.requestCode}
Student: ${target.studentName}
Category: ${target.categoryName}
Department: ${target.assignedDepartment}
Subject: ${target.subject}
Description: ${target.description}

VERIFIED MANAGEMENT CONTACT:
Officer: ${owner.managementOfficerName}
Office: ${owner.managementOfficeRoom}
Email: ${owner.managementOfficerEmail}
Category Contact: ${matchingCategory?.contactEmail || owner.managementOfficerEmail}
Service Details: ${matchingService ? JSON.stringify({
          title: matchingService.title,
          instructions: matchingService.instructions,
          requiredDocuments: matchingService.requiredDocuments,
          turnaroundTime: matchingService.turnaroundTime,
        }) : 'General departmental query'}`;

        const aiResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: triagePrompt,
        });
        const generated = (aiResp.text || '').trim();
        if (generated.length >= 20) {
          triageMessage = generated.slice(0, 1200);
        }
      } catch (err) {
        console.error('Management desk AI triage fallback triggered:', err);
      }
    }

    const now = new Date().toISOString();
    if (target.status === 'Pending') {
      target.status = 'Assigned';
    }
    target.managementOfficerUid = target.managementOfficerUid || owner.managementOfficerUid;
    target.managementOfficerName = target.managementOfficerName || owner.managementOfficerName;
    target.managementOfficerEmail = target.managementOfficerEmail || owner.managementOfficerEmail;
    target.managementOfficeRoom = target.managementOfficeRoom || owner.managementOfficeRoom;
    target.assignedStaffName = owner.managementOfficerName;
    target.updatedAt = now;

    target.updates.push({
      id: `upd-${Date.now()}`,
      authorUid: 'admin-campus',
      authorName: 'College Management Desk (Automated Triage)',
      authorRole: 'admin',
      message: triageMessage,
      newStatus: target.status,
      isInternalNote: false,
      isManagementResponse: true,
      isAutomatedTriage: true,
      createdAt: now,
    });

    createNotification(
      'admin-campus',
      `Human Follow-up Needed: ${target.requestCode}`,
      `Automated Management Triage routed ${target.requestCode} to ${target.managementOfficerName}. Please post final official confirmation.`,
      'request',
      'admin-dashboard',
    );
    logActivity(
      user.uid,
      user.fullName,
      `Generated Management Desk triage for ${target.requestCode}`,
      'SupportRequest',
      target.id,
    );
    saveStore();
    pushWsEvent(
      Array.from(new Set([target.studentUid, 'staff-support', 'admin-campus'])),
      'request:updated',
      { request: target },
    );
    res.json({ request: target });
  });

  // Appointments Endpoints
  app.get('/api/appointments', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    if (user.role === 'student' || user.role === 'guest') {
      res.json({
        appointments: store.appointments.filter((a) => a.studentUid === user.uid),
        bookedSlots: store.appointments
          .filter((a) => a.status !== 'Cancelled')
          .map((a) => a.slotKey),
      });
      return;
    }
    res.json({
      appointments: store.appointments,
      bookedSlots: store.appointments.filter((a) => a.status !== 'Cancelled').map((a) => a.slotKey),
    });
  });

  app.post('/api/appointments', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const staffUid = String(req.body?.staffUid || '').trim();
    const staffName = String(req.body?.staffName || '').trim();
    const department = String(req.body?.department || '').trim();
    const serviceType = String(req.body?.serviceType || '').trim();
    const slotDate = String(req.body?.slotDate || '').trim();
    const slotTime = String(req.body?.slotTime || '').trim();
    const reason = String(req.body?.reason || '').trim();

    if (!staffUid || !staffName || !slotDate || !slotTime || reason.length < 3) {
      res.status(400).json({ error: 'All appointment fields and a brief reason are required.' });
      return;
    }

    const slotKey = `${staffUid}_${slotDate}_${slotTime}`;
    const conflict = store.appointments.some((a) => a.slotKey === slotKey && a.status !== 'Cancelled');
    if (conflict) {
      res.status(409).json({ error: 'This time slot is already booked. Please choose another available slot.' });
      return;
    }

    const now = new Date().toISOString();
    const appointmentCode = `APT-2026-${202 + store.appointments.length}`;
    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      appointmentCode,
      studentUid: user.uid,
      studentName: user.fullName,
      staffUid,
      staffName,
      department: department || 'Student Welfare & Counselling',
      serviceType: serviceType || 'Support Consultation',
      slotDate,
      slotTime,
      slotKey,
      reason: reason.slice(0, 1000),
      status: 'Requested',
      createdAt: now,
      updatedAt: now,
    };

    store.appointments.unshift(newApt);
    createNotification(
      user.uid,
      `Appointment ${appointmentCode} Requested`,
      `Requested slot with ${staffName} on ${slotDate} at ${slotTime}.`,
      'appointment',
      'my-appointments',
    );
    createNotification(
      staffUid,
      `New Appointment Request ${appointmentCode}`,
      `${user.fullName} requested ${slotDate} at ${slotTime} for ${serviceType}.`,
      'appointment',
      user.role === 'faculty' ? 'faculty-dashboard' : 'staff-dashboard',
    );
    logActivity(user.uid, user.fullName, `Booked appointment ${appointmentCode}`, 'Appointment', newApt.id);
    saveStore();
    res.status(201).json({ appointment: newApt });
  });

  app.patch('/api/appointments/:id', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const apt = store.appointments.find((a) => a.id === req.params.id);
    if (!apt) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }
    const isRequester = user.role === 'student' || user.role === 'guest';
    if (isRequester && apt.studentUid !== user.uid) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const nextStatus = req.body?.status ? String(req.body.status) : apt.status;
    const nextDate = req.body?.slotDate ? String(req.body.slotDate) : apt.slotDate;
    const nextTime = req.body?.slotTime ? String(req.body.slotTime) : apt.slotTime;
    const nextSlotKey = `${apt.staffUid}_${nextDate}_${nextTime}`;

    if (nextSlotKey !== apt.slotKey && nextStatus !== 'Cancelled') {
      const conflict = store.appointments.some((a) => a.id !== apt.id && a.slotKey === nextSlotKey && a.status !== 'Cancelled');
      if (conflict) {
        res.status(409).json({ error: 'Requested reschedule slot is already occupied.' });
        return;
      }
    }

    if (isRequester && !['Cancelled', 'Rescheduled'].includes(nextStatus)) {
      res.status(403).json({ error: 'Students and guests may only cancel or reschedule appointments.' });
      return;
    }

    apt.status = nextStatus as Appointment['status'];
    apt.slotDate = nextDate;
    apt.slotTime = nextTime;
    apt.slotKey = nextSlotKey;
    if (typeof req.body?.notes === 'string' && !isRequester) {
      apt.notes = req.body.notes.slice(0, 600);
    }
    apt.updatedAt = new Date().toISOString();

    createNotification(
      apt.studentUid,
      `Appointment ${apt.appointmentCode} ${apt.status}`,
      `Your appointment with ${apt.staffName} (${apt.slotDate} ${apt.slotTime}) is now ${apt.status}.`,
      'appointment',
      'my-appointments',
    );
    logActivity(user.uid, user.fullName, `Updated appointment ${apt.appointmentCode} to ${apt.status}`, 'Appointment', apt.id);
    saveStore();
    res.json({ appointment: apt });
  });

  // Real-Time Academic Connect & Senior Mentor Messaging
  app.get('/api/conversations', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    if (user.role === 'guest') {
      res.json({ conversations: [] });
      return;
    }
    const filtered = user.role === 'admin'
      ? store.conversations
      : store.conversations.filter((c) => c.studentUid === user.uid || c.mentorUid === user.uid);
    res.json({ conversations: filtered });
  });

  app.post('/api/conversations', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    if (user.role === 'guest') {
      res.status(403).json({ error: 'Guest visitors can send enquiries via Submit Support Request or Book a Campus Visit.' });
      return;
    }
    const mentorUid = String(req.body?.mentorUid || '').trim();
    const mentorName = String(req.body?.mentorName || '').trim();
    const mentorRole = String(req.body?.mentorRole || 'Faculty').trim();
    const subject = String(req.body?.subject || 'Academic Query').trim();

    if (!mentorUid || !mentorName) {
      res.status(400).json({ error: 'Faculty or mentor selection is required.' });
      return;
    }

    const existing = store.conversations.find(
      (c) => c.studentUid === user.uid && c.mentorUid === mentorUid,
    );
    if (existing) {
      res.json({ conversation: existing });
      return;
    }

    const now = new Date().toISOString();
    const conv: Conversation = {
      id: `conv-${Date.now()}`,
      studentUid: user.uid,
      studentName: user.fullName,
      mentorUid,
      mentorName,
      mentorRole,
      subject: subject.slice(0, 160),
      lastMessage: '',
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    store.conversations.unshift(conv);
    saveStore();
    res.status(201).json({ conversation: conv });
  });

  app.post('/api/conversations/:id/messages', requireAuth, (req: AuthRequest, res) => {
    const user = req.user!;
    const conv = store.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }
    if (user.role !== 'admin' && conv.studentUid !== user.uid && conv.mentorUid !== user.uid) {
      res.status(403).json({ error: 'Private conversation access denied' });
      return;
    }

    const body = String(req.body?.body || '').trim();
    if (!body) {
      res.status(400).json({ error: 'Message text is required' });
      return;
    }

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderUid: user.uid,
      senderName: user.fullName,
      senderRole: user.role,
      body: body.slice(0, 2000),
      attachmentName: req.body?.attachmentName ? String(req.body.attachmentName).slice(0, 200) : undefined,
      attachmentUrl: req.body?.attachmentUrl ? String(req.body.attachmentUrl).slice(0, 300) : undefined,
      createdAt: new Date().toISOString(),
    };

    conv.messages.push(msg);
    conv.lastMessage = msg.body.slice(0, 160);
    conv.updatedAt = msg.createdAt;
    saveStore();

    const recipientUid = user.uid === conv.studentUid ? conv.mentorUid : conv.studentUid;
    pushWsEvent([conv.studentUid, conv.mentorUid], 'chat:message', {
      conversationId: conv.id,
      message: msg,
    });
    createNotification(
      recipientUid,
      `New message from ${user.fullName}`,
      msg.body.slice(0, 140),
      'message',
      user.role === 'student' ? 'faculty-dashboard' : 'academic-connect',
    );

    res.status(201).json({ message: msg, conversation: conv });
  });

  // Notifications
  app.get('/api/notifications', requireAuth, (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    res.json({
      notifications: store.notifications.filter((n) => n.recipientUid === uid),
    });
  });

  app.patch('/api/notifications/:id/read', requireAuth, (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    const item = store.notifications.find((n) => n.id === req.params.id && n.recipientUid === uid);
    if (!item) {
      res.status(404).json({ error: 'Notification not found' });
      return;
    }
    item.isRead = true;
    saveStore();
    res.json({ notification: item });
  });

  app.post('/api/notifications/read-all', requireAuth, (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    for (const n of store.notifications) {
      if (n.recipientUid === uid) n.isRead = true;
    }
    saveStore();
    res.json({ ok: true });
  });

  // Faculty Profile Self-Update (Office Hours & Availability)
  app.patch('/api/faculty/availability', requireAuth, requireRoles('faculty', 'admin'), (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    const facId = req.body?.facultyId;
    const fac = store.faculty.find((f) => (facId ? f.id === facId : f.uid === uid));
    if (!fac) {
      res.status(404).json({ error: 'Faculty profile not found' });
      return;
    }
    if (req.user!.role !== 'admin' && fac.uid !== uid) {
      res.status(403).json({ error: 'Cannot edit another faculty profile' });
      return;
    }
    if (typeof req.body?.officeHours === 'string') fac.officeHours = req.body.officeHours.slice(0, 120);
    if (typeof req.body?.availabilityStatus === 'string') {
      fac.availabilityStatus = req.body.availabilityStatus as FacultyProfile['availabilityStatus'];
    }
    if (typeof req.body?.bio === 'string') fac.bio = req.body.bio.slice(0, 600);
    if (typeof req.body?.showAuthorizedContact === 'boolean') fac.showAuthorizedContact = req.body.showAuthorizedContact;
    saveStore();
    res.json({ faculty: fac });
  });

  // Announcements (Admin or Faculty)
  app.post('/api/announcements', requireAuth, requireRoles('admin', 'faculty'), (req: AuthRequest, res) => {
    const user = req.user!;
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || 'Academic Notice').trim();
    const department = String(req.body?.department || user.department).trim();
    const summary = String(req.body?.summary || '').trim();
    const body = String(req.body?.body || '').trim();

    if (title.length < 3 || summary.length < 4 || body.length < 5) {
      res.status(400).json({ error: 'Title, summary, and announcement body are required.' });
      return;
    }

    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: title.slice(0, 180),
      category: category.slice(0, 80),
      department: department.slice(0, 100),
      summary: summary.slice(0, 400),
      body: body.slice(0, 3000),
      authorUid: user.uid,
      authorName: user.fullName,
      createdAt: new Date().toISOString(),
    };
    store.announcements.unshift(ann);
    for (const acc of store.accounts) {
      if (acc.role === 'student') {
        createNotification(acc.uid, `Announcement: ${ann.title}`, ann.summary, 'announcement', 'announcements');
      }
    }
    logActivity(user.uid, user.fullName, `Published announcement "${ann.title}"`, 'Announcement', ann.id);
    saveStore();
    res.status(201).json({ announcement: ann });
  });

  // Admin Management Endpoints
  app.get('/api/admin/overview', requireAuth, requireRoles('admin'), (_req, res) => {
    const accounts = store.accounts.map(sanitizeUser);
    const totalStudents = accounts.filter((a) => a.role === 'student').length;
    const totalFaculty = store.faculty.length;
    const totalStaff = accounts.filter((a) => a.role === 'staff').length;
    const totalRequests = store.requests.length;
    const pendingRequests = store.requests.filter((r) => r.status === 'Pending').length;
    const assignedRequests = store.requests.filter((r) => r.status === 'Assigned').length;
    const inProgressRequests = store.requests.filter((r) => r.status === 'In Progress' || r.status === 'Awaiting Student Response').length;
    const resolvedRequests = store.requests.filter((r) => r.status === 'Resolved' || r.status === 'Closed').length;

    const resolvedList = store.requests.filter((r) => r.status === 'Resolved' || r.status === 'Closed');
    const avgResolutionHours = resolvedList.length
      ? Math.round(
          resolvedList.reduce((acc, r) => {
            const diff = new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime();
            return acc + Math.max(1, diff / (1000 * 60 * 60));
          }, 0) / resolvedList.length,
        )
      : 0;

    res.json({
      stats: {
        totalStudents,
        totalFaculty,
        totalStaff,
        totalRequests,
        pendingRequests,
        assignedRequests,
        inProgressRequests,
        resolvedRequests,
        totalAppointments: store.appointments.length,
        avgResolutionHours,
      },
      users: accounts,
      activityLogs: store.activityLogs.slice(0, 40),
    });
  });

  app.post('/api/admin/departments', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const name = String(req.body?.name || '').trim();
    const headName = String(req.body?.headName || '').trim();
    const officeLocation = String(req.body?.officeLocation || '').trim();
    const contactEmail = String(req.body?.contactEmail || '').trim();
    if (!code || !name || !officeLocation || !contactEmail) {
      res.status(400).json({ error: 'All department fields are required.' });
      return;
    }
    const dept: Department = {
      id: `dept-${Date.now()}`,
      code,
      name,
      headName,
      officeLocation,
      contactEmail,
    };
    store.departments.push(dept);
    logActivity(req.user!.uid, req.user!.fullName, `Added department ${name}`, 'Department', dept.id);
    saveStore();
    res.status(201).json({ department: dept });
  });

  app.post('/api/admin/subjects', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const name = String(req.body?.name || '').trim();
    const department = String(req.body?.department || 'CSE').trim();
    const facultyUid = String(req.body?.facultyUid || 'faculty-dbms').trim();
    if (!code || !name) {
      res.status(400).json({ error: 'Subject code and name are required.' });
      return;
    }
    const subj = { id: `subj-${Date.now()}`, code, name, department, facultyUid };
    store.subjects.push(subj);
    logActivity(req.user!.uid, req.user!.fullName, `Added subject ${code} ${name}`, 'Subject', subj.id);
    saveStore();
    res.status(201).json({ subject: subj });
  });

  app.post('/api/admin/categories', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const department = String(req.body?.department || '').trim();
    const contactEmail = String(req.body?.contactEmail || '').trim();
    if (!name || !description || !department || !contactEmail) {
      res.status(400).json({ error: 'Category name, description, department, and email are required.' });
      return;
    }
    const category: SupportCategory = {
      id: `cat-${Date.now()}`,
      name,
      description,
      department,
      contactEmail,
      iconName: String(req.body?.iconName || 'HelpCircle'),
      appointmentAvailable: Boolean(req.body?.appointmentAvailable),
    };
    store.categories.push(category);
    logActivity(req.user!.uid, req.user!.fullName, `Added support category ${name}`, 'SupportCategory', category.id);
    saveStore();
    res.status(201).json({ category });
  });

  app.post('/api/admin/services', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const categoryId = String(req.body?.categoryId || '').trim();
    const title = String(req.body?.title || '').trim();
    const summary = String(req.body?.summary || '').trim();
    const instructions = String(req.body?.instructions || '').trim();
    const department = String(req.body?.department || '').trim();
    const contactEmail = String(req.body?.contactEmail || '').trim();
    if (!categoryId || !title || !summary || !instructions) {
      res.status(400).json({ error: 'Category, title, summary, and instructions are required.' });
      return;
    }
    const srv: SupportService = {
      id: `srv-${Date.now()}`,
      categoryId,
      title,
      summary,
      instructions,
      eligibility: String(req.body?.eligibility || ''),
      requiredDocuments: String(req.body?.requiredDocuments || ''),
      department: department || 'Student Support Center',
      contactEmail: contactEmail || 'helpdesk@cmrtc.ac.in',
      turnaroundTime: String(req.body?.turnaroundTime || '2 working days'),
      appointmentAvailable: Boolean(req.body?.appointmentAvailable),
    };
    store.services.push(srv);
    logActivity(req.user!.uid, req.user!.fullName, `Created service ${title}`, 'SupportService', srv.id);
    saveStore();
    res.status(201).json({ service: srv });
  });

  app.post('/api/admin/faqs', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const category = String(req.body?.category || 'General College Enquiries').trim();
    const question = String(req.body?.question || '').trim();
    const answer = String(req.body?.answer || '').trim();
    const department = String(req.body?.department || 'Student Support Center').trim();
    const contactEmail = String(req.body?.contactEmail || 'helpdesk@cmrtc.ac.in').trim();
    if (!question || !answer) {
      res.status(400).json({ error: 'Question and answer are required.' });
      return;
    }
    const faq: FaqItem = {
      id: `faq-${Date.now()}`,
      category,
      question,
      answer,
      department,
      contactEmail,
      updatedAt: new Date().toISOString(),
    };
    store.faqs.unshift(faq);
    logActivity(req.user!.uid, req.user!.fullName, `Added FAQ "${question.slice(0, 60)}"`, 'FAQ', faq.id);
    saveStore();
    res.status(201).json({ faq });
  });

  app.delete('/api/admin/faqs/:id', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const idx = store.faqs.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'FAQ not found' });
      return;
    }
    const [removed] = store.faqs.splice(idx, 1);
    logActivity(req.user!.uid, req.user!.fullName, `Deleted FAQ "${removed.question.slice(0, 60)}"`, 'FAQ', removed.id);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/mentors', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const department = String(req.body?.department || 'CSE').trim();
    const batchYear = String(req.body?.batchYear || '2025 Batch').trim();
    const company = String(req.body?.company || '').trim();
    const roleTitle = String(req.body?.roleTitle || '').trim();
    const packageLpa = String(req.body?.packageLpa || '').trim();
    const linkedinUrl = String(req.body?.linkedinUrl || '').trim();
    const roadmapFocus = String(req.body?.roadmapFocus || '').trim();
    if (!fullName || !company || !packageLpa || !linkedinUrl) {
      res.status(400).json({ error: 'Name, company, LPA package, and LinkedIn profile URL are required.' });
      return;
    }
    let parsedLinkedin: URL;
    try {
      parsedLinkedin = new URL(linkedinUrl);
      if (!['https:', 'http:'].includes(parsedLinkedin.protocol)) {
        res.status(400).json({ error: 'LinkedIn URL must start with https:// or http://' });
        return;
      }
    } catch {
      res.status(400).json({ error: 'Please enter a valid LinkedIn URL.' });
      return;
    }
    const mentor: SeniorMentor = {
      id: `mentor-${Date.now()}`,
      uid: `mentor-${Date.now()}`,
      fullName,
      department,
      batchYear,
      company,
      roleTitle: roleTitle || 'Software Engineer',
      packageLpa,
      linkedinUrl,
      roadmapFocus: roadmapFocus || 'Core CS & Roadmap Guidance',
      bio: String(req.body?.bio || ''),
    };
    store.mentors.unshift(mentor);
    logActivity(req.user!.uid, req.user!.fullName, `Added Senior Mentor ${fullName} (${company})`, 'SeniorMentor', mentor.id);
    saveStore();
    res.status(201).json({ mentor });
  });

  app.post('/api/admin/users', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const role = String(req.body?.role || 'staff') as UserRole;
    const department = String(req.body?.department || 'Academic Administration').trim();
    const designation = String(req.body?.designation || '').trim();
    const collegeId = String(req.body?.collegeId || '').trim();
    const subjects = String(req.body?.subjects || '').trim();
    const officeRoom = String(req.body?.officeRoom || '').trim();

    if (!fullName || !email || password.length < 6 || !['student', 'faculty', 'staff', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Name, campus email, password (min 6 chars), and valid role are required.' });
      return;
    }
    if (store.accounts.some((a) => a.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const uid = `${role}-${Date.now()}`;
    const newAccount: StoredAccount = {
      uid,
      email,
      fullName: fullName.slice(0, 120),
      role,
      collegeId: collegeId || `${role.toUpperCase()}-CMRTC-${Math.floor(100 + Math.random() * 900)}`,
      department: department.slice(0, 100),
      designation: designation || (role === 'faculty' ? 'Assistant Professor' : role === 'staff' ? 'Support Desk Officer' : 'Campus Administrator'),
      authorizedContact: email,
      authMode: 'campus',
      passwordHash: hashPassword(password),
    };
    store.accounts.push(newAccount);

    if (role === 'faculty') {
      store.faculty.unshift({
        id: `fac-${Date.now()}`,
        uid,
        fullName: newAccount.fullName,
        department: newAccount.department,
        designation: newAccount.designation || 'Faculty Member',
        subjects: subjects || 'Department Courses & Academic Advising',
        bio: `${newAccount.fullName} — ${newAccount.designation || 'Faculty'} in ${newAccount.department}.`,
        officeRoom: officeRoom || 'Faculty Block',
        officeHours: 'Mon–Fri · 2:00 PM – 4:00 PM',
        availabilityStatus: 'Office Hours',
        institutionalEmail: email,
        showAuthorizedContact: false,
      });
    }

    logActivity(req.user!.uid, req.user!.fullName, `Created ${role} account for ${newAccount.fullName}`, 'User', uid);
    saveStore();
    res.status(201).json({ user: sanitizeUser(newAccount) });
  });

  app.patch('/api/admin/users/:uid/role', requireAuth, requireRoles('admin'), (req: AuthRequest, res) => {
    const role = String(req.body?.role || '') as UserRole;
    if (!['student', 'faculty', 'staff', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    const acc = store.accounts.find((a) => a.uid === req.params.uid);
    if (!acc) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    acc.role = role;
    logActivity(req.user!.uid, req.user!.fullName, `Updated ${acc.fullName} role to ${role}`, 'User', acc.uid);
    saveStore();
    res.json({ user: sanitizeUser(acc) });
  });

  // ServEase AI Assistant (Verified Knowledge Base + @google/genai gemini-4-hydrogen)
  app.post('/api/ai/chat', async (req, res) => {
    const message = String(req.body?.message || '').trim();
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    if (!message) {
      res.status(400).json({ error: 'Question cannot be empty' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: 'ServEase AI service requires a Gemini API key in Settings > Secrets.',
      });
      return;
    }

    const isGuest = Boolean(req.body?.isGuest);
    const knowledgeContext = {
      campusLocation: 'CMR Technical Campus, Kandlakoya, Medchal Road, Hyderabad',
      departments: store.departments.map((d) => ({
        code: d.code,
        name: d.name,
        headName: d.headName,
        officeLocation: d.officeLocation,
        contactEmail: d.contactEmail,
      })),
      subjects: store.subjects.map((sb) => ({ code: sb.code, name: sb.name, department: sb.department })),
      categories: store.categories.map((c) => ({ id: c.id, name: c.name, department: c.department, contactEmail: c.contactEmail })),
      services: store.services.map((s) => ({
        id: s.id,
        categoryId: s.categoryId,
        title: s.title,
        department: s.department,
        eligibility: s.eligibility,
        requiredDocuments: s.requiredDocuments,
        instructions: s.instructions,
        turnaroundTime: s.turnaroundTime,
        appointmentAvailable: s.appointmentAvailable,
      })),
      faculty: store.faculty.map((f) => ({
        id: f.id,
        uid: f.uid,
        fullName: f.fullName,
        department: f.department,
        designation: f.designation,
        subjects: f.subjects,
        officeRoom: f.officeRoom,
        officeHours: f.officeHours,
        availabilityStatus: f.availabilityStatus,
        institutionalEmail: f.institutionalEmail,
      })),
      faqs: store.faqs.map((q) => ({ category: q.category, question: q.question, answer: q.answer, department: q.department, contactEmail: q.contactEmail })),
    };

    const allowedPagesForUser = isGuest
      ? `   - "guest-dashboard" (Guest Explorer Home)
   - "guest-programs" (Programs, Departments & Campus Facilities)
   - "helpdesk" (Campus Support & Admissions Guide)
   - "faculty-directory" (Faculty Directory)
   - "faculty-profile" (set entityId to matching faculty.id like "fac-1")
   - "submit-request" (Submit Admissions / Campus Enquiry)
   - "book-appointment" (Book Campus Tour / Admissions Slot)
   - "faqs" (FAQ Knowledge Base)`
      : `   - "helpdesk" (Student Helpdesk)
   - "faculty-directory" (Faculty Directory)
   - "faculty-profile" (set entityId to matching faculty.id like "fac-1")
   - "academic-connect" (Academic Connect Messaging)
   - "submit-request" (Submit Support Request)
   - "my-requests" (Track My Requests)
   - "book-appointment" (Book Appointment)
   - "senior-mentors" (Senior Mentors)
   - "faqs" (FAQ Knowledge Base)`;

    const systemInstruction = `You are "ServEase AI Assistant", the verified virtual support and campus guide for ServEase – CMR Technical Campus (serving both enrolled students and prospective students/parents exploring the college in Guest Mode).
STRICT RULES:
1. Answer ONLY using the verified CMR Technical Campus knowledge base provided below. NEVER invent phone numbers, fee amounts, cutoffs, scholarship amounts, policies, faculty emails, or office rooms.
2. If information (such as exact annual tuition fees or entrance rank cutoffs) is missing from the knowledge base, clearly state that you don't have that exact figure and advise contacting admissions@cmrtc.ac.in or submitting an Admissions Enquiry.
3. For sensitive personal, mental health, or counselling topics, respond warmly and respectfully, never claim to be a professional counsellor, and direct the visitor to Ms. Kavitha Rao (Lead Campus Counsellor, Room S-102, counselling@cmrtc.ac.in) and the Book Appointment page.
4. Keep answers clear, concise, and welcoming for both enrolled and prospective students.
5. Always suggest 1 to 3 relevant portal navigation links from the allowed pages:
${allowedPagesForUser}

VERIFIED KNOWLEDGE BASE:
${JSON.stringify(knowledgeContext)}`;

    try {
      const conversationText = [
        ...history.map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'Student' : 'Assistant'}: ${String(h.text || '')}`),
        `Student: ${message}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: conversationText,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Helpful, accurate student support answer grounded strictly in the verified campus knowledge base.',
              },
              detectedCategory: {
                type: Type.STRING,
                description: 'Relevant support category name.',
              },
              recommendedDepartment: {
                type: Type.STRING,
                description: 'Responsible campus department or faculty.',
              },
              suggestedLinks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    page: { type: Type.STRING },
                    entityId: { type: Type.STRING },
                  },
                },
              },
            },
            required: ['reply', 'detectedCategory', 'recommendedDepartment', 'suggestedLinks'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json(parsed);
    } catch (err) {
      console.error('ServEase AI request failed:', err);
      res.status(502).json({
        error: 'Unable to reach ServEase AI right now. Please verify your Gemini API key in Settings > Secrets or contact helpdesk@cmrtc.ac.in.',
      });
    }
  });

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ServEase – CMR Technical Campus server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
