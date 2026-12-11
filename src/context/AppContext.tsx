import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGooglePopup, signOutFirebase } from '../lib/firebase.ts';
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
  PageId,
  SeniorMentor,
  SupportCategory,
  SupportRequest,
  SupportService,
  UserProfile,
  UserRole,
} from '../types.ts';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  department: string;
  facultyUid: string;
}

interface AdminStats {
  totalStudents: number;
  totalFaculty: number;
  totalStaff: number;
  totalRequests: number;
  pendingRequests: number;
  assignedRequests: number;
  inProgressRequests: number;
  resolvedRequests: number;
  totalAppointments: number;
  avgResolutionHours: number;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  page: PageId;
  selectedId: string | null;
  navigate: (page: PageId, entityId?: string | null) => void;
  user: UserProfile | null;
  token: string | null;
  authReady: boolean;
  isDark: boolean;
  toggleTheme: () => void;
  departments: Department[];
  subjects: SubjectItem[];
  categories: SupportCategory[];
  services: SupportService[];
  faculty: FacultyProfile[];
  mentors: SeniorMentor[];
  requests: SupportRequest[];
  appointments: Appointment[];
  bookedSlots: string[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  announcements: Announcement[];
  faqs: FaqItem[];
  adminStats: AdminStats | null;
  adminUsers: UserProfile[];
  activityLogs: ActivityLog[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notifyToast: (type: 'success' | 'error' | 'info', text: string) => void;
  loginWithCredentials: (email: string, password: string, role?: UserRole) => Promise<void>;
  loginDemoRole: (role: UserRole) => Promise<void>;
  loginAsGuest: (details?: { fullName?: string; email?: string; interestedBranch?: string }) => Promise<void>;
  loginWithGoogle: (intendedRole?: UserRole) => Promise<void>;
  registerStudent: (data: {
    fullName: string;
    email: string;
    password: string;
    collegeId: string;
    rollNumber: string;
    department: string;
    academicYear: string;
    semester: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshAllData: () => Promise<void>;
  apiFetch: (url: string, init?: RequestInit) => Promise<Response>;
  aiSeedPrompt: string | null;
  setAiSeedPrompt: (val: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageId>('landing');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [aiSeedPrompt, setAiSeedPrompt] = useState<string | null>(null);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [categories, setCategories] = useState<SupportCategory[]>([]);
  const [services, setServices] = useState<SupportService[]>([]);
  const [faculty, setFaculty] = useState<FacultyProfile[]>([]);
  const [mentors, setMentors] = useState<SeniorMentor[]>([]);
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const wsRef = useRef<WebSocket | null>(null);

  const notifyToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  const navigate = useCallback((nextPage: PageId, entityId: string | null = null) => {
    setPage(nextPage);
    setSelectedId(entityId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const apiFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token],
  );

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = await res.json();
      setDepartments(data.departments || []);
      setSubjects(data.subjects || []);
      setCategories(data.categories || []);
      setServices(data.services || []);
      setFaculty(data.faculty || []);
      setMentors(data.mentors || []);
      setAnnouncements(data.announcements || []);
      setFaqs(data.faqs || []);
    } catch (err) {
      console.error('Failed to load catalog:', err);
    }
  }, []);

  const loadAuthenticatedData = useCallback(
    async (activeToken: string, activeUser: UserProfile) => {
      const headers = { Authorization: `Bearer ${activeToken}` };
      try {
        const [reqRes, aptRes, convRes, notifRes] = await Promise.all([
          fetch('/api/requests', { headers }),
          fetch('/api/appointments', { headers }),
          fetch('/api/conversations', { headers }),
          fetch('/api/notifications', { headers }),
        ]);

        if (reqRes.ok) {
          const d = await reqRes.json();
          setRequests(d.requests || []);
        }
        if (aptRes.ok) {
          const d = await aptRes.json();
          setAppointments(d.appointments || []);
          setBookedSlots(d.bookedSlots || []);
        }
        if (convRes.ok) {
          const d = await convRes.json();
          setConversations(d.conversations || []);
        }
        if (notifRes.ok) {
          const d = await notifRes.json();
          setNotifications(d.notifications || []);
        }

        if (activeUser.role === 'admin') {
          const admRes = await fetch('/api/admin/overview', { headers });
          if (admRes.ok) {
            const d = await admRes.json();
            setAdminStats(d.stats || null);
            setAdminUsers(d.users || []);
            setActivityLogs(d.activityLogs || []);
          }
        }
      } catch (err) {
        console.error('Failed loading user workspace data:', err);
      }
    },
    [],
  );

  const refreshAllData = useCallback(async () => {
    await loadCatalog();
    if (token && user) {
      await loadAuthenticatedData(token, user);
    }
  }, [loadCatalog, loadAuthenticatedData, token, user]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Listen to Firebase Auth state changes if user signed in via Google
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !token) {
        try {
          const idToken = await fbUser.getIdToken();
          const res = await fetch('/api/auth/firebase-sync', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${idToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ fullName: fbUser.displayName }),
          });
          if (res.ok) {
            const data = await res.json();
            setToken(idToken);
            setUser(data.user);
            await loadAuthenticatedData(idToken, data.user);
          }
        } catch (err) {
          console.error('Firebase auth sync error:', err);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadAuthenticatedData, token]);

  // WebSocket Real-Time Listener for Messaging & Notifications
  useEffect(() => {
    if (!token || !user) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data);
        if (parsed.event === 'chat:message') {
          const { conversationId, message } = parsed.payload as {
            conversationId: string;
            message: ChatMessage;
          };
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== conversationId) return c;
              if (c.messages.some((m) => m.id === message.id)) return c;
              return {
                ...c,
                lastMessage: message.body.slice(0, 160),
                updatedAt: message.createdAt,
                messages: [...c.messages, message],
              };
            }),
          );
        } else if (parsed.event === 'notification:created') {
          const notif = parsed.payload as NotificationItem;
          setNotifications((prev) => {
            if (prev.some((n) => n.id === notif.id)) return prev;
            return [notif, ...prev];
          });
        } else if (parsed.event === 'request:updated') {
          const { request: updatedReq } = parsed.payload as { request?: SupportRequest };
          if (updatedReq && updatedReq.id) {
            setRequests((prev) => {
              const exists = prev.some((r) => r.id === updatedReq.id);
              if (!exists) return [updatedReq, ...prev];
              return prev.map((r) => (r.id === updatedReq.id ? updatedReq : r));
            });
          }
        }
      } catch {
        // Ignore malformed messages
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [token, user]);

  const routeHomeForRole = useCallback(
    (role: UserRole) => {
      if (role === 'faculty') navigate('faculty-dashboard');
      else if (role === 'staff') navigate('staff-dashboard');
      else if (role === 'admin') navigate('admin-dashboard');
      else if (role === 'guest') navigate('guest-dashboard');
      else navigate('student-dashboard');
    },
    [navigate],
  );

  const loginWithCredentials = useCallback(
    async (email: string, password: string, role?: UserRole) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Sign-in failed');
      }
      setToken(data.token);
      setUser(data.user);
      await loadAuthenticatedData(data.token, data.user);
      notifyToast('success', `Welcome back, ${data.user.fullName}`);
      routeHomeForRole(data.user.role);
    },
    [loadAuthenticatedData, notifyToast, routeHomeForRole],
  );

  const loginDemoRole = useCallback(
    async (role: UserRole) => {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Demo sign-in failed');
      }
      setToken(data.token);
      setUser(data.user);
      await loadAuthenticatedData(data.token, data.user);
      notifyToast('success', `Signed in as ${data.user.fullName} (${role})`);
      routeHomeForRole(data.user.role);
    },
    [loadAuthenticatedData, notifyToast, routeHomeForRole],
  );

  const loginAsGuest = useCallback(
    async (details?: { fullName?: string; email?: string; interestedBranch?: string }) => {
      const res = await fetch('/api/auth/guest-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details || {}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Guest access failed');
      }
      setToken(data.token);
      setUser(data.user);
      await loadAuthenticatedData(data.token, data.user);
      notifyToast('success', `Welcome to CMRTC Guest Mode, ${data.user.fullName}`);
      navigate('guest-dashboard');
    },
    [loadAuthenticatedData, navigate, notifyToast],
  );

  const loginWithGoogle = useCallback(
    async (_intendedRole?: UserRole) => {
      const cred = await signInWithGooglePopup();
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/auth/firebase-sync', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName: cred.user.displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google sign-in sync failed');
      }
      setToken(idToken);
      setUser(data.user);
      await loadAuthenticatedData(idToken, data.user);
      notifyToast('success', `Signed in with Google as ${data.user.fullName}`);
      routeHomeForRole(data.user.role);
    },
    [loadAuthenticatedData, notifyToast, routeHomeForRole],
  );

  const registerStudent = useCallback(
    async (formData: {
      fullName: string;
      email: string;
      password: string;
      collegeId: string;
      rollNumber: string;
      department: string;
      academicYear: string;
      semester: string;
    }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      setToken(data.token);
      setUser(data.user);
      await loadAuthenticatedData(data.token, data.user);
      notifyToast('success', `Student account created for ${data.user.fullName}`);
      navigate('student-dashboard');
    },
    [loadAuthenticatedData, navigate, notifyToast],
  );

  const logout = useCallback(async () => {
    try {
      if (auth.currentUser) {
        await signOutFirebase();
      }
    } catch {
      // Ignore Firebase sign-out errors
    }
    setToken(null);
    setUser(null);
    setRequests([]);
    setAppointments([]);
    setConversations([]);
    setNotifications([]);
    setAdminStats(null);
    notifyToast('info', 'Signed out of ServEase');
    navigate('landing');
  }, [navigate, notifyToast]);

  return (
    <AppContext.Provider
      value={{
        page,
        selectedId,
        navigate,
        user,
        token,
        authReady,
        isDark,
        toggleTheme,
        departments,
        subjects,
        categories,
        services,
        faculty,
        mentors,
        requests,
        appointments,
        bookedSlots,
        conversations,
        notifications,
        announcements,
        faqs,
        adminStats,
        adminUsers,
        activityLogs,
        toasts,
        dismissToast,
        notifyToast,
        loginWithCredentials,
        loginDemoRole,
        loginAsGuest,
        loginWithGoogle,
        registerStudent,
        logout,
        refreshAllData,
        apiFetch,
        aiSeedPrompt,
        setAiSeedPrompt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
