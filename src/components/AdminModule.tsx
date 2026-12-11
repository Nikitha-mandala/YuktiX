import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Building2, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { CATEGORY_THEMES, getCategoryTheme, ROLE_THEMES } from '../data/themeTokens.ts';
import type { UserRole } from '../types.ts';
import { StatusBadge } from './StatusBadge.tsx';

const CHART_COLORS = ['#2563EB', '#E11D48', '#D97706', '#EA580C', '#059669', '#0891B2', '#7C3AED', '#4F46E5'];

const QUICK_MANAGEMENT_REPLIES = [
  {
    label: 'Approve & Assign',
    status: 'Assigned',
    text: 'Approved by College Management. Concerned department head has been instructed to prioritize this request.',
  },
  {
    label: 'In Progress Update',
    status: 'In Progress',
    text: 'College Management is actively reviewing your query. We will post final confirmation shortly.',
  },
  {
    label: 'Resolve & Close',
    status: 'Resolved',
    text: 'Resolved by College Management. Please check your portal updates or visit Administrative Block AD-101 if documentation is required.',
  },
];

export const AdminDashboardView: React.FC = () => {
  const { adminStats, categories, requests, appointments, activityLogs, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const adminTheme = ROLE_THEMES.admin;

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyStatus, setReplyStatus] = useState('In Progress');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const pendingManagementQueue = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.status === 'Pending' ||
          (Boolean(r.escalatedToManagement) && r.status !== 'Resolved' && r.status !== 'Closed'),
      ),
    [requests],
  );

  const handleManagementReply = async (requestId: string) => {
    if (!replyDraft.trim()) {
      notifyToast('error', 'Please enter a response message for the student.');
      return;
    }
    setSubmittingId(requestId);
    try {
      const res = await apiFetch(`/api/requests/${requestId}/updates`, {
        method: 'POST',
        body: JSON.stringify({
          message: replyDraft.trim(),
          newStatus: replyStatus,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to send management response');
      }
      setReplyDraft('');
      setActiveReplyId(null);
      await refreshAllData();
      notifyToast('success', 'Official College Management response sent to student.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Failed to send response');
    } finally {
      setSubmittingId(null);
    }
  };

  const categoryChartData = useMemo(() => {
    const map = new Map<string, { count: number; color: string }>();
    for (const r of requests) {
      const cat = categories.find((c) => c.name === r.categoryName || c.id === r.categoryId);
      const color = (cat && CATEGORY_THEMES[cat.id]?.hex) || '#2563EB';
      const existing = map.get(r.categoryName);
      map.set(r.categoryName, { count: (existing?.count || 0) + 1, color });
    }
    return Array.from(map.entries()).map(([name, info]) => ({
      name: name.length > 18 ? `${name.slice(0, 16)}…` : name,
      count: info.count,
      color: info.color,
    }));
  }, [categories, requests]);

  const statusChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of requests) {
      map.set(r.status, (map.get(r.status) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [requests]);

  return (
    <div className="space-y-8">
      <div
        className={`rounded-2xl ${adminTheme.heroGradient} text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">
            Campus Administration Console · Full System Governance
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Admin Overview &amp; Management Response Desk
          </h1>
          <p className="text-sm text-rose-100 mt-1">
            Respond directly to pending and escalated student queries and monitor CMRTC support metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('my-requests')}
            className="px-3.5 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            All Student Queries ({pendingManagementQueue.length} Pending)
          </button>
          <button
            onClick={() => navigate('admin-users')}
            className="px-3.5 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Manage Users &amp; Mentors
          </button>
          <button
            onClick={() => navigate('admin-services-faqs')}
            className="px-3.5 py-2 rounded-lg bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          >
            Manage Services &amp; FAQs
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Registered Students',
            value: adminStats?.totalStudents ?? 0,
            card: 'border-blue-200 dark:border-blue-800/60 bg-gradient-to-br from-blue-50 via-white to-white dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900',
            text: 'text-blue-700 dark:text-blue-400',
          },
          {
            label: 'Faculty Directory',
            value: adminStats?.totalFaculty ?? 0,
            card: 'border-indigo-200 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50 via-white to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900',
            text: 'text-indigo-700 dark:text-indigo-400',
          },
          {
            label: 'Support Staff',
            value: adminStats?.totalStaff ?? 0,
            card: 'border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50 via-white to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900',
            text: 'text-emerald-700 dark:text-emerald-400',
          },
          {
            label: 'Total Requests',
            value: adminStats?.totalRequests ?? requests.length,
            card: 'border-rose-200 dark:border-rose-800/60 bg-gradient-to-br from-rose-50 via-white to-white dark:from-rose-950/40 dark:via-slate-900 dark:to-slate-900',
            text: 'text-rose-700 dark:text-rose-400',
          },
          {
            label: 'Avg Resolution (hrs)',
            value: adminStats?.avgResolutionHours ?? 0,
            card: 'border-amber-200 dark:border-amber-800/60 bg-gradient-to-br from-amber-50 via-white to-white dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900',
            text: 'text-amber-700 dark:text-amber-400',
          },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-xl border p-4 ${kpi.card}`}>
            <p className={`text-xs font-medium ${kpi.text}`}>{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          { label: 'Pending', value: adminStats?.pendingRequests ?? requests.filter((r) => r.status === 'Pending').length, valClass: 'text-amber-600 dark:text-amber-400' },
          { label: 'Assigned', value: adminStats?.assignedRequests ?? 0, valClass: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'In Progress', value: adminStats?.inProgressRequests ?? 0, valClass: 'text-sky-600 dark:text-sky-400' },
          { label: 'Resolved / Closed', value: adminStats?.resolvedRequests ?? 0, valClass: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Total Appointments', value: adminStats?.totalAppointments ?? appointments.length, valClass: 'text-violet-600 dark:text-violet-400' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
          >
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className={`mt-1.5 text-xl font-bold tabular-nums ${kpi.valClass}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* College Management Pending Queries Response Desk */}
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 border-b border-rose-100 dark:border-slate-800 bg-gradient-to-r from-rose-50 via-amber-50/50 to-white dark:from-rose-950/30 dark:via-slate-900 dark:to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              <span>Pending Student Queries · College Management Response Desk ({pendingManagementQueue.length})</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Queries currently waiting in Pending or Escalated status requiring official College Management action.
            </p>
          </div>
          <button
            onClick={() => navigate('my-requests')}
            className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
          >
            Open Full Query Tracker
          </button>
        </div>

        {pendingManagementQueue.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            All pending and escalated student queries have received a response.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingManagementQueue.map((req) => {
              const isEditing = activeReplyId === req.id;
              return (
                <div key={req.id} className="p-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-rose-700 dark:text-rose-400">
                          {req.requestCode}
                        </span>
                        <StatusBadge status={req.priority} />
                        <StatusBadge status={req.status} />
                        {req.escalatedToManagement && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-100 dark:bg-rose-950/70 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                            <AlertTriangle className="h-3 w-3" />
                            Escalated to Management
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{req.subject}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{req.description}</p>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span>
                          Student: <strong className="text-slate-800 dark:text-slate-200">{req.studentName}</strong>
                          {req.studentCollegeId ? ` (${req.studentCollegeId})` : ''}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {req.assignedDepartment} ({req.managementOfficerName || 'College Management'})
                        </span>
                      </p>
                      {req.escalatedReason && (
                        <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                          Student Note: {req.escalatedReason}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          if (isEditing) {
                            setActiveReplyId(null);
                          } else {
                            setActiveReplyId(req.id);
                            setReplyDraft('');
                            setReplyStatus(req.status === 'Pending' ? 'In Progress' : req.status);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-lg ${adminTheme.primaryButtonBg} text-xs font-semibold cursor-pointer`}
                      >
                        {isEditing ? 'Close Reply Box' : 'Respond as Management'}
                      </button>
                      <button
                        onClick={() => navigate('request-details', req.id)}
                        className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Full Details
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="rounded-xl border border-rose-200/80 dark:border-rose-800/60 bg-rose-50/40 dark:bg-slate-950/60 p-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Quick Templates:
                        </span>
                        {QUICK_MANAGEMENT_REPLIES.map((tpl) => (
                          <button
                            key={tpl.label}
                            type="button"
                            onClick={() => {
                              setReplyDraft(tpl.text);
                              setReplyStatus(tpl.status);
                            }}
                            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
                          >
                            {tpl.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <select
                          value={replyStatus}
                          onChange={(e) => setReplyStatus(e.target.value)}
                          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium"
                        >
                          <option value="Assigned">Assigned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Awaiting Student Response">Awaiting Student Response</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        <input
                          type="text"
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Write official College Management response to the student..."
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                        />
                        <button
                          type="button"
                          disabled={submittingId === req.id}
                          onClick={() => handleManagementReply(req.id)}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg ${adminTheme.primaryButtonBg} text-xs font-semibold cursor-pointer disabled:opacity-60`}
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>{submittingId === req.id ? 'Sending...' : 'Send Official Reply'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-rose-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Most Requested Support Categories
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={entry.color || CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-rose-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Request Status Distribution
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {statusChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Request Monitoring & Audit Logs */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Support Requests</h2>
            <button
              onClick={() => navigate('my-requests')}
              className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.slice(0, 5).map((r) => (
              <button
                key={r.id}
                onClick={() => navigate('request-details', r.id)}
                className="w-full text-left py-3 flex items-center justify-between gap-4 hover:bg-rose-50/40 dark:hover:bg-slate-800/40 px-2 rounded cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-rose-700 dark:text-rose-400">
                    {r.requestCode} · {r.studentName}
                  </p>
                  <p className="text-sm font-medium truncate text-slate-900 dark:text-white">{r.subject}</p>
                </div>
                <StatusBadge status={r.status} />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Audit Activity Log</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {activityLogs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="text-xs border-b border-slate-100 dark:border-slate-800 pb-2.5"
              >
                <p className="font-medium text-slate-900 dark:text-white">{log.action}</p>
                <p className="text-slate-500 mt-0.5">
                  {log.actorName} ·{' '}
                  <span className="font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminUsersView: React.FC = () => {
  const { adminUsers, mentors, departments, apiFetch, refreshAllData, notifyToast } = useApp();
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uRole, setURole] = useState<UserRole>('staff');
  const [uDept, setUDept] = useState('Campus Facilities & Hostel');
  const [uDesignation, setUDesignation] = useState('');
  const [creatingUser, setCreatingUser] = useState(false);

  const [mName, setMName] = useState('');
  const [mDept, setMDept] = useState('CSE');
  const [mBatch, setMBatch] = useState('2025 Batch');
  const [mCompany, setMCompany] = useState('');
  const [mRoleTitle, setMRoleTitle] = useState('Software Engineer');
  const [mLpa, setMLpa] = useState('');
  const [mLinkedin, setMLinkedin] = useState('');
  const [mFocus, setMFocus] = useState('');

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    try {
      const res = await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          fullName: uName,
          email: uEmail,
          password: uPassword,
          role: uRole,
          department: uDept,
          designation: uDesignation,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not create account');
      setUName('');
      setUEmail('');
      setUPassword('');
      setUDesignation('');
      await refreshAllData();
      notifyToast('success', `${uRole.toUpperCase()} account created for ${d.user.fullName}.`);
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Account creation failed');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (uid: string, role: UserRole) => {
    const res = await apiFetch(`/api/admin/users/${uid}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      await refreshAllData();
      notifyToast('success', 'User role updated.');
    }
  };

  const handleAddMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/mentors', {
      method: 'POST',
      body: JSON.stringify({
        fullName: mName,
        department: mDept,
        batchYear: mBatch,
        company: mCompany,
        roleTitle: mRoleTitle,
        packageLpa: mLpa,
        linkedinUrl: mLinkedin,
        roadmapFocus: mFocus,
      }),
    });
    if (res.ok) {
      setMName('');
      setMCompany('');
      setMLpa('');
      setMLinkedin('');
      setMFocus('');
      await refreshAllData();
      notifyToast('success', 'Placed Senior Mentor added.');
    } else {
      const d = await res.json();
      notifyToast('error', d.error || 'Could not add senior mentor');
    }
  };

  return (
    <div className="space-y-8">
      <div className={`rounded-2xl ${ROLE_THEMES.admin.heroGradient} text-white p-6 shadow-sm`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">Admin Directory Controls</p>
        <h1 className="text-2xl font-bold text-white mt-1">
          Staff, Faculty &amp; User Management
        </h1>
        <p className="text-sm text-rose-100 mt-1">
          Create Faculty, Support Staff, or College Management login accounts and manage Student &amp; Senior Mentor records.
        </p>
      </div>

      {/* Create Staff / Faculty / Management Login Form */}
      <form
        onSubmit={handleCreateUser}
        className="rounded-xl border border-rose-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Create Faculty, Support Staff or Management Login
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            New accounts can immediately sign in through the Faculty, Support Staff, or Management portal tabs.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Full Name (e.g., Ms. Kavitha Rao)"
            value={uName}
            onChange={(e) => setUName(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Campus Email (@cmrtc.ac.in)"
            value={uEmail}
            onChange={(e) => setUEmail(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={uPassword}
            onChange={(e) => setUPassword(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <select
            value={uRole}
            onChange={(e) => setURole(e.target.value as UserRole)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="staff">Support Staff (Ticket Queue)</option>
            <option value="faculty">Faculty Member (Academic Portal)</option>
            <option value="admin">College Management / Admin</option>
            <option value="student">Student</option>
          </select>
          <select
            value={uDept}
            onChange={(e) => setUDept(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Designation (e.g., Hostel Warden)"
            value={uDesignation}
            onChange={(e) => setUDesignation(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={creatingUser}
          className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60`}
        >
          {creatingUser ? 'Creating Account...' : 'Create Staff / Faculty Account'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium">Name &amp; Email</th>
                <th className="py-3 px-4 font-medium">Department</th>
                <th className="py-3 px-4 font-medium">College ID</th>
                <th className="py-3 px-4 font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {adminUsers.map((u) => (
                <tr key={u.uid}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900 dark:text-white">{u.fullName}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 px-4 text-xs">{u.department}</td>
                  <td className="py-3 px-4 font-mono text-xs">{u.collegeId || '—'}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
                    >
                      <option value="student">student</option>
                      <option value="faculty">faculty</option>
                      <option value="staff">staff</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Senior Mentor Form */}
      <form
        onSubmit={handleAddMentor}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h2 className="text-base font-semibold">Add Placed Senior Mentor ({mentors.length} Active)</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Senior Full Name"
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Company (e.g., Google)"
            value={mCompany}
            onChange={(e) => setMCompany(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Package LPA (e.g., 32 LPA)"
            value={mLpa}
            onChange={(e) => setMLpa(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Department (CSE/IT/ECE)"
            value={mDept}
            onChange={(e) => setMDept(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Batch (e.g., 2025 Batch)"
            value={mBatch}
            onChange={(e) => setMBatch(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Role Title"
            value={mRoleTitle}
            onChange={(e) => setMRoleTitle(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            required
            type="url"
            placeholder="https://www.linkedin.com/in/..."
            value={mLinkedin}
            onChange={(e) => setMLinkedin(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Roadmap Focus (e.g., DSA + System Design)"
            value={mFocus}
            onChange={(e) => setMFocus(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
        >
          Add Senior Mentor Profile
        </button>
      </form>
    </div>
  );
};

export const AdminDepartmentsView: React.FC = () => {
  const { departments, apiFetch, refreshAllData, notifyToast } = useApp();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [headName, setHeadName] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/departments', {
      method: 'POST',
      body: JSON.stringify({ code, name, headName, officeLocation, contactEmail }),
    });
    if (res.ok) {
      setCode('');
      setName('');
      setHeadName('');
      setOfficeLocation('');
      setContactEmail('');
      await refreshAllData();
      notifyToast('success', 'Department added.');
    }
  };

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl ${ROLE_THEMES.admin.heroGradient} text-white p-6 shadow-sm`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">Campus Structure</p>
        <h1 className="text-2xl font-bold text-white mt-1">Department Management</h1>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => (
          <div
            key={d.id}
            className="rounded-xl border border-rose-200/70 dark:border-slate-800 bg-gradient-to-br from-rose-50/40 via-white to-white dark:from-rose-950/20 dark:via-slate-900 dark:to-slate-900 p-5"
          >
            <p className="text-xs font-mono font-semibold text-rose-700 dark:text-rose-400">{d.code}</p>
            <h2 className="text-base font-bold mt-1 text-slate-900 dark:text-white">{d.name}</h2>
            <p className="text-xs text-slate-500 mt-1">{d.headName}</p>
            <p className="text-xs text-slate-500 mt-1">{d.officeLocation}</p>
            <p className="text-xs text-slate-500 mt-0.5">{d.contactEmail}</p>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl"
      >
        <h2 className="text-base font-semibold">Add Department</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Code (e.g., MECH)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Department Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            placeholder="Head / Officer Name"
            value={headName}
            onChange={(e) => setHeadName(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Office Location"
            value={officeLocation}
            onChange={(e) => setOfficeLocation(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="dept@cmrtc.ac.in"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
        >
          Add Department
        </button>
      </form>
    </div>
  );
};

export const AdminSubjectsView: React.FC = () => {
  const { subjects, faculty, apiFetch, refreshAllData, notifyToast } = useApp();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [facultyUid, setFacultyUid] = useState(faculty[0]?.uid || 'faculty-dbms');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/subjects', {
      method: 'POST',
      body: JSON.stringify({ code, name, department, facultyUid }),
    });
    if (res.ok) {
      setCode('');
      setName('');
      await refreshAllData();
      notifyToast('success', 'Subject added.');
    }
  };

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl ${ROLE_THEMES.admin.heroGradient} text-white p-6 shadow-sm`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">Academic Catalog</p>
        <h1 className="text-2xl font-bold text-white mt-1">Subject Management</h1>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-4 font-medium">Course Code</th>
              <th className="py-3 px-4 font-medium">Subject Name</th>
              <th className="py-3 px-4 font-medium">Department</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {subjects.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-mono text-xs font-semibold text-rose-700 dark:text-rose-400">{s.code}</td>
                <td className="py-3 px-4 font-medium">{s.name}</td>
                <td className="py-3 px-4 text-xs text-slate-500">{s.department}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl"
      >
        <h2 className="text-base font-semibold">Add Subject</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Code (e.g., CS601PC)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Subject Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <select
            value={facultyUid}
            onChange={(e) => setFacultyUid(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {faculty.map((f) => (
              <option key={f.id} value={f.uid}>
                {f.fullName}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
        >
          Add Subject
        </button>
      </form>
    </div>
  );
};

export const AdminCategoriesView: React.FC = () => {
  const { categories, apiFetch, refreshAllData, notifyToast } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description, department, contactEmail, appointmentAvailable: true }),
    });
    if (res.ok) {
      setName('');
      setDescription('');
      setDepartment('');
      setContactEmail('');
      await refreshAllData();
      notifyToast('success', 'Support category created.');
    }
  };

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl ${ROLE_THEMES.admin.heroGradient} text-white p-6 shadow-sm`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">Color-Coded Helpdesk Sections</p>
        <h1 className="text-2xl font-bold text-white mt-1">
          Support Category Management
        </h1>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {categories.map((c) => {
          const theme = getCategoryTheme(c.id);
          return (
            <div
              key={c.id}
              className={`rounded-xl border ${theme.borderTint} ${theme.cardSurface} p-5`}
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{c.name}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{c.description}</p>
              <p className={`text-xs font-semibold mt-2 ${theme.accentText}`}>
                {c.department} · {c.contactEmail}
              </p>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl"
      >
        <h2 className="text-base font-semibold">Add Support Category</h2>
        <input
          required
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Responsible Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Contact Email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
        >
          Create Category
        </button>
      </form>
    </div>
  );
};

export const AdminServicesFaqsView: React.FC = () => {
  const { categories, services, faqs, apiFetch, refreshAllData, notifyToast } = useApp();
  const [catId, setCatId] = useState(categories[0]?.id || 'cat-academic');
  const [srvTitle, setSrvTitle] = useState('');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvInstructions, setSrvInstructions] = useState('');

  const [faqCategory, setFaqCategory] = useState('Academic Information');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({
        categoryId: catId,
        title: srvTitle,
        summary: srvSummary,
        instructions: srvInstructions,
        appointmentAvailable: true,
      }),
    });
    if (res.ok) {
      setSrvTitle('');
      setSrvSummary('');
      setSrvInstructions('');
      await refreshAllData();
      notifyToast('success', 'Support service added.');
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify({
        category: faqCategory,
        question: faqQuestion,
        answer: faqAnswer,
      }),
    });
    if (res.ok) {
      setFaqQuestion('');
      setFaqAnswer('');
      await refreshAllData();
      notifyToast('success', 'FAQ added to knowledge base.');
    }
  };

  const deleteFaq = async (id: string) => {
    const res = await apiFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshAllData();
      notifyToast('info', 'FAQ removed.');
    }
  };

  return (
    <div className="space-y-8">
      <div className={`rounded-2xl ${ROLE_THEMES.admin.heroGradient} text-white p-6 shadow-sm`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">Self-Service Content</p>
        <h1 className="text-2xl font-bold text-white mt-1">
          Service &amp; FAQ Knowledge Base Management
        </h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <form
          onSubmit={addService}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold">Add Support Service ({services.length} active)</h2>
          <select
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Service Title"
            value={srvTitle}
            onChange={(e) => setSrvTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Brief Summary"
            value={srvSummary}
            onChange={(e) => setSrvSummary(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Step-by-step instructions..."
            value={srvInstructions}
            onChange={(e) => setSrvInstructions(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
          >
            Add Service
          </button>
        </form>

        <form
          onSubmit={addFaq}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold">Add FAQ Article ({faqs.length} active)</h2>
          <select
            value={faqCategory}
            onChange={(e) => setFaqCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option>Academic Information</option>
            <option>Faculty Communication</option>
            <option>Scholarship Information</option>
            <option>Counselling Services</option>
            <option>Administrative Procedures</option>
            <option>Hostel and Campus Facilities</option>
            <option>Technical Support</option>
            <option>General College Enquiries</option>
          </select>
          <input
            required
            placeholder="Frequently Asked Question"
            value={faqQuestion}
            onChange={(e) => setFaqQuestion(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Verified Answer (used by ServEase AI)"
            value={faqAnswer}
            onChange={(e) => setFaqAnswer(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className={`px-4 py-2 rounded-lg ${ROLE_THEMES.admin.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
          >
            Publish FAQ
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {faqs.map((f) => (
          <div key={f.id} className="p-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">{f.category}</p>
              <p className="text-sm font-semibold mt-0.5">{f.question}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{f.answer}</p>
            </div>
            <button
              onClick={() => deleteFaq(f.id)}
              aria-label="Delete FAQ"
              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
