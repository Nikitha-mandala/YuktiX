import React, { useState } from 'react';
import { Calendar, ClipboardList, MessageSquare, Save, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ROLE_THEMES } from '../data/themeTokens.ts';
import type { AvailabilityStatus } from '../types.ts';
import { StatusBadge } from './StatusBadge.tsx';

export const FacultyDashboardView: React.FC = () => {
  const { user, faculty, conversations, appointments, requests, apiFetch, refreshAllData, navigate, notifyToast } =
    useApp();

  const facultyTheme = ROLE_THEMES.faculty;
  const myProfile = faculty.find((f) => f.uid === user?.uid) || faculty[0];
  const [officeHours, setOfficeHours] = useState(myProfile?.officeHours || 'Mon–Fri · 2:00 PM – 4:00 PM');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    myProfile?.availabilityStatus || 'Office Hours',
  );
  const [showAuthorizedContact, setShowAuthorizedContact] = useState(
    Boolean(myProfile?.showAuthorizedContact),
  );
  const [saving, setSaving] = useState(false);
  const [facReplyId, setFacReplyId] = useState<string | null>(null);
  const [facReplyText, setFacReplyText] = useState('');
  const [sendingFacReply, setSendingFacReply] = useState(false);

  const openRequests = requests.filter((r) => r.status !== 'Resolved' && r.status !== 'Closed');

  const handleFacultyReply = async (requestId: string) => {
    if (!facReplyText.trim()) {
      notifyToast('error', 'Please enter a response for the student.');
      return;
    }
    setSendingFacReply(true);
    try {
      const res = await apiFetch(`/api/requests/${requestId}/updates`, {
        method: 'POST',
        body: JSON.stringify({
          message: facReplyText.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to reply');
      }
      setFacReplyId(null);
      setFacReplyText('');
      await refreshAllData();
      notifyToast('success', 'Faculty response posted to student.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Update error');
    } finally {
      setSendingFacReply(false);
    }
  };

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/api/faculty/availability', {
        method: 'PATCH',
        body: JSON.stringify({
          facultyId: myProfile?.id,
          officeHours,
          availabilityStatus,
          showAuthorizedContact,
        }),
      });
      if (!res.ok) throw new Error('Failed to update availability');
      await refreshAllData();
      notifyToast('success', 'Office hours and availability updated.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Save error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div
        className={`rounded-2xl ${facultyTheme.heroGradient} text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
            Faculty Academic Dashboard · {user?.department}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white">
            Welcome, {user?.fullName}
          </h1>
          <p className="text-sm text-indigo-100 mt-1">
            Manage student Academic Connect conversations, respond to support queries, and set office-hour slots.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('my-requests')}
            className="px-4 py-2 rounded-lg bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          >
            Student Queries ({openRequests.length} Open)
          </button>
          <button
            onClick={() => navigate('academic-connect')}
            className="px-4 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Student Inbox ({conversations.length})
          </button>
          <button
            onClick={() => navigate('announcements')}
            className="px-4 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Publish Notice
          </button>
        </div>
      </div>

      {/* Faculty Quick Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50 via-white to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">Active Student Threads</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-indigo-950 dark:text-white">{conversations.length}</p>
        </div>
        <div className="rounded-xl border border-violet-200 dark:border-violet-800/60 bg-gradient-to-br from-violet-50 via-white to-white dark:from-violet-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-violet-700 dark:text-violet-400">Office-Hours Appointments</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-violet-950 dark:text-white">{appointments.length}</p>
        </div>
        <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-gradient-to-br from-blue-50 via-white to-white dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900 p-5 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">Open Student Queries</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-blue-950 dark:text-white">{openRequests.length}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Office Hours & Availability Editor */}
        <form
          onSubmit={handleSaveAvailability}
          className="lg:col-span-5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-indigo-950 dark:text-white">
            Office Hours &amp; Availability
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Current Status
            </label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="Available">Available</option>
              <option value="Office Hours">Office Hours</option>
              <option value="In Lecture">In Lecture</option>
              <option value="Busy">Busy</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Office Hours Schedule
            </label>
            <input
              type="text"
              value={officeHours}
              onChange={(e) => setOfficeHours(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showAuthorizedContact}
              onChange={(e) => setShowAuthorizedContact(e.target.checked)}
            />
            <span>Display authorized campus desk extension publicly</span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg ${facultyTheme.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Updating...' : 'Save Availability'}</span>
          </button>
        </form>

        {/* Student Queries, Messages & Appointments */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <ClipboardList className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Pending &amp; Open Student Queries ({openRequests.length})</span>
              </h2>
              <button
                onClick={() => navigate('my-requests')}
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                View all requests
              </button>
            </div>
            {openRequests.length === 0 ? (
              <p className="text-sm text-slate-500">All student queries are currently resolved.</p>
            ) : (
              <div className="space-y-3">
                {openRequests.slice(0, 4).map((r) => {
                  const isReplying = facReplyId === r.id;
                  return (
                    <div
                      key={r.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-indigo-700 dark:text-indigo-400">
                            {r.requestCode} · {r.studentName} · {r.assignedDepartment}
                          </p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{r.subject}</p>
                        </div>
                        <StatusBadge status={r.status} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (isReplying) {
                              setFacReplyId(null);
                            } else {
                              setFacReplyId(r.id);
                              setFacReplyText('');
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg ${facultyTheme.primaryButtonBg} text-xs font-semibold cursor-pointer`}
                        >
                          {isReplying ? 'Close' : 'Reply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('request-details', r.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Messages &amp; Replies
                        </button>
                      </div>
                      {isReplying && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={facReplyText}
                            onChange={(e) => setFacReplyText(e.target.value)}
                            placeholder={`Write a reply to ${r.studentName}...`}
                            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            disabled={sendingFacReply}
                            onClick={() => handleFacultyReply(r.id)}
                            className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg ${facultyTheme.primaryButtonBg} text-xs font-semibold cursor-pointer`}
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>{sendingFacReply ? 'Sending...' : 'Send Reply'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Incoming Student Questions</span>
              </h2>
              <button
                onClick={() => navigate('academic-connect')}
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Reply in chat
              </button>
            </div>
            {conversations.length === 0 ? (
              <p className="text-sm text-slate-500">No student messages yet.</p>
            ) : (
              <div className="space-y-3">
                {conversations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => navigate('academic-connect', c.id)}
                    className="w-full text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.studentName}</p>
                      <span className="text-xs font-mono text-slate-400">
                        {new Date(c.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-700 dark:text-indigo-400 font-medium mt-0.5">{c.subject}</p>
                    <p className="text-xs text-slate-500 mt-1 truncate">{c.lastMessage}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-violet-200/80 dark:border-violet-800/60 bg-white dark:bg-slate-900 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <Calendar className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <span>Scheduled Office-Hours Appointments</span>
              </h2>
              <button
                onClick={() => navigate('my-appointments')}
                className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
              >
                Manage all
              </button>
            </div>
            <div className="space-y-2.5">
              {appointments.slice(0, 3).map((apt) => (
                <div
                  key={apt.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium">{apt.studentName} — {apt.serviceType}</p>
                    <p className="text-xs font-mono text-slate-500">
                      {apt.slotDate} · {apt.slotTime}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StaffDashboardView: React.FC = () => {
  const { user, requests, appointments, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');
  const [quickReplyId, setQuickReplyId] = useState<string | null>(null);
  const [quickReplyText, setQuickReplyText] = useState('');
  const [quickStatus, setQuickStatus] = useState('In Progress');
  const [submittingQuick, setSubmittingQuick] = useState(false);
  const staffTheme = ROLE_THEMES.staff;

  const filteredRequests = requests.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter,
  );

  const handleQuickStaffRespond = async (requestId: string) => {
    if (!quickReplyText.trim()) {
      notifyToast('error', 'Please enter a response message.');
      return;
    }
    setSubmittingQuick(true);
    try {
      const res = await apiFetch(`/api/requests/${requestId}/updates`, {
        method: 'POST',
        body: JSON.stringify({
          message: quickReplyText.trim(),
          newStatus: quickStatus,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to update ticket');
      }
      setQuickReplyId(null);
      setQuickReplyText('');
      await refreshAllData();
      notifyToast('success', 'Response sent to student.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Update error');
    } finally {
      setSubmittingQuick(false);
    }
  };

  return (
    <div className="space-y-8">
      <div
        className={`rounded-2xl ${staffTheme.heroGradient} text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
            Support Staff Operations Desk · {user?.department}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white">
            Support Queue &amp; Appointments
          </h1>
          <p className="text-sm text-emerald-100 mt-1">
            Review incoming student tickets, respond directly to pending queries, and update status until resolution.
          </p>
        </div>
        <button
          onClick={() => navigate('my-appointments')}
          className="px-4 py-2 rounded-lg bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-semibold whitespace-nowrap cursor-pointer shadow-sm transition-colors"
        >
          Manage Appointments ({appointments.length})
        </button>
      </div>

      {/* Color-Coded Staff Queue Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-gradient-to-br from-teal-50 via-white to-white dark:from-teal-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">Total Queue</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-teal-950 dark:text-white">{requests.length}</p>
        </div>
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-gradient-to-br from-amber-50 via-white to-white dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Pending Triage</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {requests.filter((r) => r.status === 'Pending').length}
          </p>
        </div>
        <div className="rounded-xl border border-sky-200 dark:border-sky-800/60 bg-gradient-to-br from-sky-50 via-white to-white dark:from-sky-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">In Progress</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {requests.filter((r) => ['Assigned', 'In Progress', 'Awaiting Student Response'].includes(r.status)).length}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50 via-white to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 p-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Resolved</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {requests.filter((r) => r.status === 'Resolved' || r.status === 'Closed').length}
          </p>
        </div>
      </div>

      {/* Ticket Queue Table */}
      <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-emerald-100 dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-emerald-950 dark:text-white">Incoming Support Requests</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Awaiting Student Response">Awaiting Student Response</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium">ID</th>
                <th className="py-3 px-4 font-medium">Student &amp; Subject</th>
                <th className="py-3 px-4 font-medium">Department</th>
                <th className="py-3 px-4 font-medium">Priority</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRequests.map((req) => (
                <React.Fragment key={req.id}>
                  <tr className="hover:bg-emerald-50/30 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <div>{req.requestCode}</div>
                      {req.escalatedToManagement && (
                        <span className="mt-1 inline-block rounded bg-rose-100 dark:bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-sans font-semibold text-rose-700 dark:text-rose-300">
                          Management Alert
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-white">{req.subject}</p>
                      <p className="text-xs text-slate-500">
                        {req.studentName} · {req.categoryName}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs">{req.assignedDepartment}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.priority} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (quickReplyId === req.id) {
                              setQuickReplyId(null);
                            } else {
                              setQuickReplyId(req.id);
                              setQuickReplyText('');
                              setQuickStatus(req.status === 'Pending' ? 'In Progress' : req.status);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                        >
                          {quickReplyId === req.id ? 'Close' : 'Quick Reply'}
                        </button>
                        <button
                          onClick={() => navigate('request-details', req.id)}
                          className={`px-3 py-1.5 rounded-lg ${staffTheme.primaryButtonBg} text-xs font-semibold cursor-pointer transition-colors`}
                        >
                          Handle Ticket
                        </button>
                      </div>
                    </td>
                  </tr>
                  {quickReplyId === req.id && (
                    <tr className="bg-emerald-50/40 dark:bg-emerald-950/20">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={quickStatus}
                            onChange={(e) => setQuickStatus(e.target.value)}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                          >
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Awaiting Student Response">Awaiting Student Response</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <input
                            type="text"
                            value={quickReplyText}
                            onChange={(e) => setQuickReplyText(e.target.value)}
                            placeholder={`Write response to ${req.studentName}...`}
                            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            disabled={submittingQuick}
                            onClick={() => handleQuickStaffRespond(req.id)}
                            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg ${staffTheme.primaryButtonBg} text-xs font-semibold cursor-pointer`}
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>{submittingQuick ? 'Sending...' : 'Send Reply'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
