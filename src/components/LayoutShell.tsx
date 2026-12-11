import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  ClipboardList,
  Compass,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ROLE_THEMES } from '../data/themeTokens.ts';
import type { PageId } from '../types.ts';

interface NavItem {
  label: string;
  page: PageId;
  icon: React.ComponentType<{ className?: string }>;
}

const PAGE_LABELS: Record<PageId, string> = {
  landing: 'Home',
  'login-student': 'Student Sign In',
  'register-student': 'Student Registration',
  'login-guest': 'Guest Mode Access',
  'login-faculty': 'Faculty Sign In',
  'login-staff': 'Support Staff Sign In',
  'login-admin': 'Admin Sign In',
  'guest-dashboard': 'Campus Explorer Home',
  'guest-programs': 'Programs & Campus Life',
  'student-dashboard': 'Student Dashboard',
  'student-profile': 'Student Profile',
  helpdesk: 'Campus Helpdesk',
  categories: 'Support Categories',
  'service-details': 'Service Details',
  'submit-request': 'Submit Support Request',
  'my-requests': 'My Requests',
  'request-details': 'Request Tracking',
  'book-appointment': 'Book Appointment',
  'my-appointments': 'My Appointments',
  'faculty-directory': 'Faculty Directory',
  'faculty-profile': 'Faculty Profile',
  'academic-connect': 'Academic Connect Messaging',
  'senior-mentors': 'Senior Mentors',
  'ai-assistant': 'ServEase AI Assistant',
  faqs: 'FAQ and Knowledge Base',
  notifications: 'Notifications',
  announcements: 'Campus Announcements',
  'faculty-dashboard': 'Faculty Workspace',
  'staff-dashboard': 'Support Staff Workspace',
  'admin-dashboard': 'Admin Overview',
  'admin-users': 'User Management',
  'admin-departments': 'Department Management',
  'admin-subjects': 'Subject Management',
  'admin-categories': 'Support Category Management',
  'admin-services-faqs': 'Service and FAQ Management',
  'admin-appointments': 'Appointment Management',
  'admin-analytics': 'Analytics and Reports',
};

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { page, navigate, user, notifications, requests, isDark, toggleTheme, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const pendingManagementCount = requests.filter(
    (r) => r.status === 'Pending' || Boolean(r.escalatedToManagement && r.status !== 'Resolved' && r.status !== 'Closed'),
  ).length;

  const getNavItems = (): NavItem[] => {
    if (!user) return [];
    if (user.role === 'faculty') {
      return [
        { label: 'Faculty Workspace', page: 'faculty-dashboard', icon: LayoutDashboard },
        { label: 'Academic Connect', page: 'academic-connect', icon: MessageSquare },
        { label: 'Appointments', page: 'my-appointments', icon: Calendar },
        { label: 'Assigned Requests', page: 'my-requests', icon: ClipboardList },
        { label: 'Announcements', page: 'announcements', icon: Megaphone },
        { label: 'Notifications', page: 'notifications', icon: Bell },
        { label: 'My Profile', page: 'student-profile', icon: UserCircle },
      ];
    }
    if (user.role === 'staff') {
      return [
        { label: 'Support Queue', page: 'staff-dashboard', icon: LayoutDashboard },
        { label: 'Pending & All Queries', page: 'my-requests', icon: ClipboardList },
        { label: 'Appointments', page: 'my-appointments', icon: Calendar },
        { label: 'Student Helpdesk', page: 'helpdesk', icon: LifeBuoy },
        { label: 'Announcements', page: 'announcements', icon: Megaphone },
        { label: 'Notifications', page: 'notifications', icon: Bell },
        { label: 'My Profile', page: 'student-profile', icon: UserCircle },
      ];
    }
    if (user.role === 'admin') {
      return [
        { label: 'Admin Dashboard', page: 'admin-dashboard', icon: LayoutDashboard },
        { label: 'Pending & All Queries', page: 'my-requests', icon: ClipboardList },
        { label: 'Notifications', page: 'notifications', icon: Bell },
        { label: 'Analytics & Reports', page: 'admin-analytics', icon: BarChart3 },
        { label: 'User Management', page: 'admin-users', icon: Users },
        { label: 'Departments', page: 'admin-departments', icon: Building2 },
        { label: 'Subjects', page: 'admin-subjects', icon: BookOpen },
        { label: 'Support Categories', page: 'admin-categories', icon: FolderKanban },
        { label: 'Services & FAQs', page: 'admin-services-faqs', icon: Settings },
        { label: 'Appointments', page: 'admin-appointments', icon: Calendar },
        { label: 'Announcements', page: 'announcements', icon: Megaphone },
        { label: 'ServEase AI', page: 'ai-assistant', icon: Bot },
      ];
    }
    if (user.role === 'guest') {
      return [
        { label: 'Campus Explorer', page: 'guest-dashboard', icon: Compass },
        { label: 'Programs & Facilities', page: 'guest-programs', icon: GraduationCap },
        { label: 'Campus Services', page: 'helpdesk', icon: LifeBuoy },
        { label: 'Faculty Directory', page: 'faculty-directory', icon: UserCheck },
        { label: 'Ask Admissions', page: 'submit-request', icon: FilePlus2 },
        { label: 'My Enquiries', page: 'my-requests', icon: ClipboardList },
        { label: 'Book Campus Visit', page: 'book-appointment', icon: Calendar },
        { label: 'Scheduled Visits', page: 'my-appointments', icon: Calendar },
        { label: 'ServEase AI', page: 'ai-assistant', icon: Bot },
        { label: 'FAQs', page: 'faqs', icon: HelpCircle },
        { label: 'Campus Notices', page: 'announcements', icon: Megaphone },
        { label: 'Notifications', page: 'notifications', icon: Bell },
      ];
    }
    return [
      { label: 'Dashboard', page: 'student-dashboard', icon: LayoutDashboard },
      { label: 'Student Helpdesk', page: 'helpdesk', icon: LifeBuoy },
      { label: 'Academic Connect', page: 'academic-connect', icon: MessageSquare },
      { label: 'Faculty Directory', page: 'faculty-directory', icon: UserCheck },
      { label: 'Senior Mentors', page: 'senior-mentors', icon: GraduationCap },
      { label: 'Submit Request', page: 'submit-request', icon: FilePlus2 },
      { label: 'My Requests', page: 'my-requests', icon: ClipboardList },
      { label: 'Book Appointment', page: 'book-appointment', icon: Calendar },
      { label: 'My Appointments', page: 'my-appointments', icon: Calendar },
      { label: 'ServEase AI', page: 'ai-assistant', icon: Bot },
      { label: 'FAQs', page: 'faqs', icon: HelpCircle },
      { label: 'Announcements', page: 'announcements', icon: Megaphone },
      { label: 'Notifications', page: 'notifications', icon: Bell },
      { label: 'My Profile', page: 'student-profile', icon: UserCircle },
    ];
  };

  const navItems = getNavItems();

  const isPublicPage =
    page === 'landing' ||
    page === 'login-student' ||
    page === 'register-student' ||
    page === 'login-guest' ||
    page === 'login-faculty' ||
    page === 'login-staff' ||
    page === 'login-admin';

  if (isPublicPage || !user) {
    return (
      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </div>
    );
  }

  const roleTheme = ROLE_THEMES[user.role];

  return (
    <div className="min-h-screen flex bg-[#F4F7FB] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar with Role-Coded Header */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className={`px-5 py-4 ${roleTheme.sidebarHeaderBg}`}>
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('landing')}
              className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              ServEase
            </button>
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
              {user.role}
            </span>
          </div>
          <p className="mt-1 text-xs text-white/80 truncate">{roleTheme.label}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.page;
            return (
              <button
                key={item.page}
                onClick={() => navigate(item.page)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? roleTheme.activeNavBg
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.page === 'notifications' && unreadCount > 0 && (
                  <span
                    className={`tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded ${
                      active ? 'bg-white/25 text-white' : roleTheme.softBadgeBg
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
                {((user.role === 'admin' && item.page === 'my-requests') ||
                  (user.role === 'staff' && item.page === 'staff-dashboard')) &&
                  pendingManagementCount > 0 && (
                    <span
                      className={`tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {pendingManagementCount}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{user.fullName}</p>
            <p className="truncate">{user.department}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
            <button
              onClick={logout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-800 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-slate-200 dark:border-slate-800">
            <div className={`h-16 flex items-center justify-between px-4 ${roleTheme.sidebarHeaderBg}`}>
              <div>
                <span className="text-lg font-bold text-white">ServEase</span>
                <p className="text-[11px] text-white/80 capitalize">{user.role} portal</p>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-white/80 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = page === item.page;
                return (
                  <button
                    key={item.page}
                    onClick={() => {
                      navigate(item.page);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? roleTheme.activeNavBg
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
              >
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                onClick={logout}
                className="flex-1 py-2 px-3 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className={`font-semibold capitalize hidden sm:inline whitespace-nowrap ${roleTheme.accentText}`}>
                {user.role} Portal
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {PAGE_LABELS[page] || 'ServEase'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate('notifications')}
              aria-label="Notifications"
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
              {unreadCount > 0 && (
                <span className="tabular-nums font-semibold text-sky-600 dark:text-sky-400">
                  ({unreadCount})
                </span>
              )}
            </button>
            {user.role === 'student' && (
              <button
                onClick={() => navigate('submit-request')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${roleTheme.primaryButtonBg}`}
              >
                New Request
              </button>
            )}
            {user.role === 'guest' && (
              <button
                onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${roleTheme.primaryButtonBg}`}
              >
                Ask Admissions
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
