import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  FileCheck,
  FilePlus2,
  HeartHandshake,
  HelpCircle,
  Home,
  Laptop,
  MessageSquare,
  Save,
  Search,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getCategoryTheme, ROLE_THEMES } from '../data/themeTokens.ts';
import { StatusBadge } from './StatusBadge.tsx';

const DASH_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  HeartHandshake,
  Wallet,
  Building2,
  Home,
  Laptop,
  FileCheck,
  HelpCircle,
};

export const StudentDashboard: React.FC = () => {
  const {
    user,
    navigate,
    categories,
    services,
    requests,
    appointments,
    conversations,
    notifications,
    setAiSeedPrompt,
  } = useApp();

  const [quickSearch, setQuickSearch] = useState('');

  if (!user) return null;

  const studentTheme = ROLE_THEMES.student;
  const pendingCount = requests.filter((r) => ['Pending', 'Assigned', 'In Progress', 'Awaiting Student Response'].includes(r.status)).length;
  const resolvedCount = requests.filter((r) => r.status === 'Resolved' || r.status === 'Closed').length;
  const upcomingApts = appointments.filter((a) => a.status !== 'Cancelled' && a.status !== 'Completed');
  const unreadNotifs = notifications.filter((n) => !n.isRead);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    setAiSeedPrompt(quickSearch.trim());
    navigate('ai-assistant');
  };

  return (
    <div className="space-y-8">
      {/* Sapphire Blue Student Workspace Banner & Quick Search */}
      <section className={`rounded-2xl ${studentTheme.heroGradient} text-white p-6 sm:p-8 shadow-sm`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Student Support Dashboard · {user.department} · {user.academicYear || 'Student'} · {user.semester || 'Active'}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user.fullName}
            </h1>
            <p className="mt-1.5 text-sm text-sky-100/95">
              Your centralized CMR Technical Campus support workspace. Jump into any color-coded help desk section or launch an action below.
            </p>
          </div>

          <form onSubmit={handleQuickSearchSubmit} className="w-full lg:w-96">
            <div className="flex items-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-sm px-3 py-2">
              <Search className="h-4 w-4 text-sky-100 mr-2.5 shrink-0" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Ask ServEase AI or search services..."
                className="w-full bg-transparent text-sm text-white placeholder:text-sky-100/80 focus:outline-none"
              />
              <button
                type="submit"
                className="text-xs font-semibold bg-white text-blue-700 hover:bg-sky-50 px-2.5 py-1 rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              >
                Ask AI
              </button>
            </div>
          </form>
        </div>

        {/* 5 Color-Coded Quick Action Buttons */}
        <div className="mt-6 pt-5 border-t border-white/20 flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('faculty-directory')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-blue-700 hover:bg-sky-50 text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="h-4 w-4" />
            <span>Ask Faculty</span>
          </button>
          <button
            onClick={() => navigate('submit-request')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Submit a Request</span>
          </button>
          <button
            onClick={() => navigate('book-appointment')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calendar className="h-4 w-4" />
            <span>Book an Appointment</span>
          </button>
          <button
            onClick={() => navigate('ai-assistant')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bot className="h-4 w-4" />
            <span>Ask ServEase AI</span>
          </button>
          <button
            onClick={() => navigate('faqs')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Browse FAQs</span>
          </button>
        </div>
      </section>

      {/* Color-Tinted Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-gradient-to-br from-blue-50 via-white to-white dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">Active Support Requests</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-blue-900 dark:text-white">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50 via-white to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Resolved Requests</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{resolvedCount}</p>
        </div>
        <div className="rounded-xl border border-violet-200 dark:border-violet-800/60 bg-gradient-to-br from-violet-50 via-white to-white dark:from-violet-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-violet-700 dark:text-violet-400">Upcoming Appointments</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-violet-900 dark:text-white">{upcomingApts.length}</p>
        </div>
        <div className="rounded-xl border border-cyan-200 dark:border-cyan-800/60 bg-gradient-to-br from-cyan-50 via-white to-white dark:from-cyan-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">Unread Notifications</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">{unreadNotifs.length}</p>
        </div>
      </section>

      {/* Distinct Color-Coded Support Sections */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Support Sections by Department
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each campus support section is color-coded so you can identify the right department immediately.
            </p>
          </div>
          <button
            onClick={() => navigate('helpdesk')}
            className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Open Helpdesk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const theme = getCategoryTheme(cat.id);
            const Icon = DASH_ICON_MAP[cat.iconName] || HelpCircle;
            return (
              <button
                key={cat.id}
                onClick={() => navigate('helpdesk', cat.id)}
                className={`text-left rounded-xl border ${theme.borderTint} ${theme.cardSurface} p-4 transition-all hover:shadow-sm cursor-pointer`}
              >
                <div className={`h-9 w-9 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                  {cat.name}
                </p>
                <p className={`mt-0.5 text-xs font-medium ${theme.accentText} line-clamp-1`}>
                  {cat.department}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Support Requests & Upcoming Appointments */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Support Requests
            </h2>
            <button
              onClick={() => navigate('my-requests')}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              You have no support requests yet. Click &ldquo;Submit a Request&rdquo; to raise a ticket.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {requests.slice(0, 4).map((req) => (
                <button
                  key={req.id}
                  onClick={() => navigate('request-details', req.id)}
                  className="w-full py-3.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-slate-500">
                      {req.requestCode} · {req.categoryName}
                    </p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate mt-0.5">
                      {req.subject}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Appointments
            </h2>
            <button
              onClick={() => navigate('my-appointments')}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          {upcomingApts.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              No scheduled appointments. Reserve a counselling or faculty office-hours slot anytime.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingApts.slice(0, 3).map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      {apt.slotDate} · {apt.slotTime}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {apt.staffName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{apt.serviceType}</p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Faculty Conversations & Notifications */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-sky-600" />
              <span>Recent Faculty &amp; Mentor Threads</span>
            </h2>
            <button
              onClick={() => navigate('academic-connect')}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Open inbox
            </button>
          </div>
          {conversations.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No conversations started yet.</p>
          ) : (
            <div className="space-y-3">
              {conversations.slice(0, 3).map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate('academic-connect', c.id)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.mentorName}</p>
                    <span className="text-xs text-slate-500">{c.mentorRole}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">{c.lastMessage || c.subject}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="h-4 w-4 text-sky-600" />
              <span>Recent Notifications</span>
            </h2>
            <button
              onClick={() => navigate('notifications')}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">You are all caught up.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate((n.linkPage as any) || 'notifications')}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{n.message}</p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Frequently Used Services & Support Categories */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Frequently Used Campus Services
          </h2>
          <button
            onClick={() => navigate('helpdesk')}
            className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>All {categories.length} categories</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.slice(0, 6).map((srv) => {
            const theme = getCategoryTheme(srv.categoryId);
            return (
              <button
                key={srv.id}
                onClick={() => navigate('service-details', srv.id)}
                className={`text-left p-4 rounded-xl border ${theme.borderTint} ${theme.cardSurface} transition-all hover:shadow-sm cursor-pointer`}
              >
                <p className={`text-xs font-semibold ${theme.accentText}`}>{srv.department}</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{srv.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{srv.summary}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const StudentProfilePage: React.FC = () => {
  const { user, apiFetch, refreshAllData, notifyToast } = useApp();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [collegeId, setCollegeId] = useState(user?.collegeId || '');
  const [rollNumber, setRollNumber] = useState(user?.rollNumber || '');
  const [department, setDepartment] = useState(user?.department || 'CSE');
  const [academicYear, setAcademicYear] = useState(user?.academicYear || '2nd Year');
  const [semester, setSemester] = useState(user?.semester || 'Semester 4');
  const [authorizedContact, setAuthorizedContact] = useState(user?.authorizedContact || '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const studentTheme = ROLE_THEMES.student;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          collegeId,
          rollNumber,
          department,
          academicYear,
          semester,
          authorizedContact,
        }),
      });
      if (!res.ok) throw new Error('Could not update profile');
      await refreshAllData();
      notifyToast('success', 'Profile saved successfully.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl rounded-2xl border border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className={`${studentTheme.heroGradient} text-white p-6 sm:p-8 flex items-center gap-4`}>
        <div className="h-14 w-14 rounded-xl bg-white/20 backdrop-blur-sm text-white flex items-center justify-center text-lg font-bold">
          {user.fullName
            .split(' ')
            .map((p) => p[0])
            .slice(0, 2)
            .join('')}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{user.fullName}</h1>
          <p className="text-xs text-sky-100">
            {user.email} · Role: <span className="capitalize font-semibold">{user.role}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              College ID
            </label>
            <input
              type="text"
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Roll Number
            </label>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Academic Year
            </label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Semester
            </label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Authorized Contact Info
            </label>
            <input
              type="text"
              value={authorizedContact}
              onChange={(e) => setAuthorizedContact(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg ${studentTheme.primaryButtonBg} text-sm font-semibold transition-colors cursor-pointer`}
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </form>
    </div>
  );
};
