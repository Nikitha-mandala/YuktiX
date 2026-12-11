import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getCategoryTheme, ROLE_THEMES } from '../data/themeTokens.ts';
import type { RequestPriority, RequestStatus } from '../types.ts';
import { StatusBadge } from './StatusBadge.tsx';

const STATUS_TIMELINE: RequestStatus[] = [
  'Pending',
  'Assigned',
  'In Progress',
  'Awaiting Student Response',
  'Resolved',
  'Closed',
];

export const SubmitRequestView: React.FC = () => {
  const { categories, services, selectedId, user, apiFetch, refreshAllData, navigate, notifyToast } = useApp();

  const defaultCatForRole = user?.role === 'guest' ? 'cat-admissions' : 'cat-academic';
  const initialParts = selectedId?.includes('::') ? selectedId.split('::') : [selectedId || defaultCatForRole, ''];
  const validCat = categories.some((c) => c.id === initialParts[0]) ? initialParts[0] : categories[0]?.id || defaultCatForRole;

  const [categoryId, setCategoryId] = useState(validCat);
  const [serviceId, setServiceId] = useState(initialParts[1] || '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<RequestPriority>('Medium');
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [attachmentUrl, setAttachmentUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const matchingServices = useMemo(
    () => services.filter((s) => s.categoryId === categoryId),
    [categoryId, services],
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notifyToast('error', 'File must be under 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const res = await apiFetch('/api/upload', {
          method: 'POST',
          body: JSON.stringify({ fileName: file.name, base64Data: reader.result }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');
        setAttachmentName(data.attachmentName);
        setAttachmentUrl(data.attachmentUrl);
        notifyToast('success', `Attached ${data.attachmentName}`);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          categoryId,
          serviceId: serviceId || undefined,
          subject,
          description,
          priority,
          attachmentName: attachmentName || undefined,
          attachmentUrl: attachmentUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit request');
      await refreshAllData();
      notifyToast('success', `Request ${data.request.requestCode} created!`);
      navigate('request-details', data.request.id);
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Submission error');
    } finally {
      setSubmitting(false);
    }
  };

  const catTheme = getCategoryTheme(categoryId);

  return (
    <div className="max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className={`${catTheme.cardSurface} p-6 sm:p-8 border-b border-slate-200/70 dark:border-slate-800`}>
        <p className={`text-xs font-semibold uppercase tracking-wider ${catTheme.accentText}`}>
          {categories.find((c) => c.id === categoryId)?.name || 'Support Ticket'}
        </p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Submit a Support Request</h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Your request receives a unique tracking ID and is routed straight to the concerned CMRTC department.
        </p>
      </div>
      <div className="p-6 sm:p-8">

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Support Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setServiceId('');
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Specific Service (Optional)
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">General query in this category</option>
              {matchingServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Subject
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Projector issue in Block A Room 302 or TS ePASS document check"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Detailed Description
          </label>
          <textarea
            required
            minLength={5}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include block/room numbers, semester, or relevant details so staff can resolve faster..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as RequestPriority)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Supporting Document (PDF / Image, max 5MB)
            </label>
            <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
              <UploadCloud className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : attachmentName || 'Attach file'}</span>
              <input type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting || uploading}
            className={`px-5 py-2.5 rounded-lg ${catTheme.buttonBg} text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60`}
          >
            {submitting ? 'Submitting...' : 'Submit Support Request'}
          </button>
          <button
            type="button"
            onClick={() => navigate('my-requests')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export const MyRequestsView: React.FC = () => {
  const { requests, navigate, user } = useApp();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const pendingOrEscalatedCount = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.status === 'Pending' ||
          (Boolean(r.escalatedToManagement) && r.status !== 'Resolved' && r.status !== 'Closed'),
      ).length,
    [requests],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      const sMatch =
        statusFilter === 'all'
          ? true
          : statusFilter === 'pending_escalated'
            ? r.status === 'Pending' ||
              (Boolean(r.escalatedToManagement) && r.status !== 'Resolved' && r.status !== 'Closed')
            : r.status === statusFilter;
      const qMatch =
        !q ||
        r.requestCode.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.categoryName.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        (r.managementOfficerName || '').toLowerCase().includes(q);
      return sMatch && qMatch;
    });
  }, [requests, search, statusFilter]);

  const roleTheme = ROLE_THEMES[user?.role || 'student'];
  const isRequester = user?.role === 'student' || user?.role === 'guest';
  const isResponder = user?.role === 'admin' || user?.role === 'staff' || user?.role === 'faculty';

  return (
    <div className="space-y-6">
      <div
        className={`rounded-2xl ${roleTheme.heroGradient} text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
            {isResponder ? 'College Management & Support Response Queue' : 'Support Ticket Tracker'}
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            {user?.role === 'guest'
              ? 'My Admissions & Campus Enquiries'
              : user?.role === 'student'
                ? 'My Support Requests'
                : user?.role === 'admin'
                  ? 'College Management Query Desk'
                  : 'Department Support Requests'}
          </h1>
          <p className="text-sm text-white/85 mt-1">
            {isResponder
              ? 'Respond directly to pending and escalated student queries with official management updates.'
              : 'Track live assignment, progress milestones, and College Management responses.'}
          </p>
        </div>
        {isRequester && (
          <button
            onClick={() => navigate('submit-request', user?.role === 'guest' ? 'cat-admissions::srv-admissions-info' : null)}
            className="px-4 py-2 rounded-lg bg-white text-blue-700 hover:bg-sky-50 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-colors"
          >
            {user?.role === 'guest' ? 'New Admissions Enquiry' : 'New Support Request'}
          </button>
        )}
      </div>

      {/* Quick Pending & Escalated Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            statusFilter === 'all'
              ? `${roleTheme.primaryButtonBg} border-transparent`
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          All Requests ({requests.length})
        </button>
        <button
          onClick={() => setStatusFilter('pending_escalated')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            statusFilter === 'pending_escalated'
              ? 'bg-amber-600 text-white border-transparent'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          Pending &amp; Escalated ({pendingOrEscalatedCount})
        </button>
        <button
          onClick={() => setStatusFilter('In Progress')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            statusFilter === 'In Progress'
              ? `${roleTheme.primaryButtonBg} border-transparent`
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          In Progress ({requests.filter((r) => r.status === 'In Progress').length})
        </button>
        <button
          onClick={() => setStatusFilter('Resolved')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            statusFilter === 'Resolved'
              ? `${roleTheme.primaryButtonBg} border-transparent`
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          Resolved ({requests.filter((r) => r.status === 'Resolved' || r.status === 'Closed').length})
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID (SR-2026-...), student, officer, subject, or category..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter === 'pending_escalated' ? 'all' : statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          {STATUS_TIMELINE.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No support requests found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Request ID</th>
                  <th className="py-3 px-4 font-medium">Subject &amp; Category</th>
                  <th className="py-3 px-4 font-medium">Department &amp; Officer</th>
                  <th className="py-3 px-4 font-medium">Priority</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">{isResponder ? 'Action' : 'Updated'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => navigate('request-details', req.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F2447] dark:text-sky-400 whitespace-nowrap">
                      <div>{req.requestCode}</div>
                      {req.escalatedToManagement && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded bg-rose-100 dark:bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-sans font-semibold text-rose-700 dark:text-rose-300">
                          Escalated
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-white">{req.subject}</p>
                      <p className="text-xs text-slate-500">
                        {isResponder ? `${req.studentName} · ` : ''}
                        {req.categoryName}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{req.assignedDepartment}</p>
                      {req.managementOfficerName && (
                        <p className="text-[11px] text-slate-500">{req.managementOfficerName}</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.priority} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {isResponder ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate('request-details', req.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg ${roleTheme.primaryButtonBg} text-xs font-semibold cursor-pointer`}
                        >
                          {req.status === 'Pending' ? 'Respond Now' : 'View / Update'}
                        </button>
                      ) : (
                        <span className="font-mono text-xs text-slate-500">
                          {new Date(req.updatedAt).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const MANAGEMENT_TEMPLATES = [
  {
    label: 'Acknowledged & Routed',
    status: 'Assigned',
    message:
      'College Management has reviewed your pending query and assigned the concerned Department Officer for priority processing.',
  },
  {
    label: 'Approved — Collect at Office',
    status: 'Resolved',
    message:
      'Approved by College Management. Please visit the concerned office with your CMRTC Student ID card during working hours (9:30 AM – 4:15 PM).',
  },
  {
    label: 'Clarification Needed',
    status: 'Awaiting Student Response',
    message:
      'College Management needs an additional supporting document or clarification on your request before final sign-off. Please reply below.',
  },
];

export const RequestDetailsView: React.FC = () => {
  const { requests, departments, selectedId, user, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const request = requests.find((r) => r.id === selectedId) || requests[0];

  const [replyText, setReplyText] = useState('');
  const [nextStatus, setNextStatus] = useState<string>(request?.status || 'In Progress');
  const [assignedDepartment, setAssignedDepartment] = useState<string>(request?.assignedDepartment || '');
  const [assignedStaffName, setAssignedStaffName] = useState<string>(request?.assignedStaffName || '');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sending, setSending] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [escalating, setEscalating] = useState(false);
  const [triaging, setTriaging] = useState(false);

  const isRequester = user?.role === 'student' || user?.role === 'guest';

  useEffect(() => {
    if (!request) return;
    setNextStatus(request.status === 'Pending' && !isRequester ? 'In Progress' : request.status);
    setAssignedDepartment(request.assignedDepartment || '');
    setAssignedStaffName(request.assignedStaffName || '');
  }, [request?.id, request?.status, request?.assignedDepartment, request?.assignedStaffName, isRequester]);

  if (!request) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Request not found.{' '}
        <button onClick={() => navigate('my-requests')} className="text-sky-600 underline">
          Return to requests
        </button>
      </div>
    );
  }

  const visibleUpdates =
    isRequester ? request.updates.filter((u) => !u.isInternalNote) : request.updates;
  const isStaffOrAdmin = user?.role === 'staff' || user?.role === 'admin';

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() && !isStaffOrAdmin) return;
    setSending(true);
    try {
      const res = await apiFetch(`/api/requests/${request.id}/updates`, {
        method: 'POST',
        body: JSON.stringify({
          message: replyText.trim() || `Updated status to ${nextStatus}`,
          newStatus: isStaffOrAdmin ? nextStatus : undefined,
          assignedDepartment: isStaffOrAdmin && assignedDepartment ? assignedDepartment : undefined,
          assignedStaffName: isStaffOrAdmin && assignedStaffName ? assignedStaffName : undefined,
          isInternalNote: isStaffOrAdmin ? isInternalNote : false,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to update request');
      }
      setReplyText('');
      setIsInternalNote(false);
      await refreshAllData();
      notifyToast(
        'success',
        user?.role === 'admin' ? 'Official College Management response posted.' : 'Request updated.',
      );
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSending(false);
    }
  };

  const handleEscalateToManagement = async () => {
    setEscalating(true);
    try {
      const res = await apiFetch(`/api/requests/${request.id}/escalate`, {
        method: 'POST',
        body: JSON.stringify({ reason: escalateReason.trim() }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not escalate query');
      setEscalateReason('');
      await refreshAllData();
      notifyToast('success', 'Query escalated to College Management for priority response.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Escalation failed');
    } finally {
      setEscalating(false);
    }
  };

  const handleInstantManagementTriage = async () => {
    setTriaging(true);
    try {
      const res = await apiFetch(`/api/requests/${request.id}/management-triage`, {
        method: 'POST',
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not obtain triage response');
      await refreshAllData();
      notifyToast('success', 'Preliminary College Management Desk response added.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Triage request failed');
    } finally {
      setTriaging(false);
    }
  };

  const roleTheme = ROLE_THEMES[user?.role || 'student'];

  return (
    <div className="max-w-4xl space-y-6">
      <button
        onClick={() =>
          navigate(
            user?.role === 'staff'
              ? 'staff-dashboard'
              : user?.role === 'admin'
                ? 'admin-dashboard'
                : 'my-requests',
          )
        }
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F2447] dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to {user?.role === 'admin' ? 'Admin Dashboard' : 'Requests'}</span>
      </button>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
              {request.requestCode} · Submitted {new Date(request.createdAt).toLocaleString()}
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#0F2447] dark:text-white">
              {request.subject}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Student: <span className="font-medium text-slate-700 dark:text-slate-300">{request.studentName}</span> ·{' '}
              {request.categoryName} · {request.assignedDepartment}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {request.escalatedToManagement && (
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 dark:bg-rose-950/60 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Escalated to Management
              </span>
            )}
            <StatusBadge status={request.priority} />
            <StatusBadge status={request.status} />
          </div>
        </div>

        {/* College Management & Department Ownership Strip */}
        <div className="rounded-xl border border-indigo-200/70 dark:border-indigo-800/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-slate-900 dark:text-white">
                College Management Owner: {request.managementOfficerName || 'Dr. Prasad Kulkarni'}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                {request.assignedDepartment} · {request.managementOfficeRoom || 'Administrative Block, Room AD-101'} ·{' '}
                <span className="font-mono">{request.managementOfficerEmail || 'academics@cmrtc.ac.in'}</span>
              </p>
              {request.escalatedReason && (
                <p className="text-rose-700 dark:text-rose-300 font-medium pt-0.5">
                  Escalation Note: {request.escalatedReason}
                </p>
              )}
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
            Handler: <span className="font-semibold text-slate-800 dark:text-slate-200">{request.assignedStaffName || 'Department Queue'}</span>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {request.description}
        </p>

        {request.attachmentName && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
            <Paperclip className="h-4 w-4" />
            {request.attachmentUrl ? (
              <a href={request.attachmentUrl} target="_blank" rel="noreferrer" className="underline">
                {request.attachmentName}
              </a>
            ) : (
              <span>{request.attachmentName}</span>
            )}
          </div>
        )}

        {/* Student / Guest Pending Query Escalation & Instant Management Desk Triage */}
        {isRequester && request.status === 'Pending' && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-gradient-to-br from-amber-50 via-white to-rose-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-rose-950/20 p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Query Currently Pending — Need College Management Response?</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Alert {request.managementOfficerName || 'College Management'} directly for faster action, or request an instant preliminary department routing brief.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {!request.escalatedToManagement && (
                <input
                  type="text"
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  placeholder="Optional note for College Management (e.g., exam/scholarship deadline tomorrow)..."
                  className="flex-1 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              )}
              <button
                type="button"
                disabled={escalating || Boolean(request.escalatedToManagement)}
                onClick={handleEscalateToManagement}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  {request.escalatedToManagement
                    ? 'Escalated to College Management'
                    : escalating
                      ? 'Escalating...'
                      : 'Escalate to Management'}
                </span>
              </button>
              <button
                type="button"
                disabled={triaging}
                onClick={handleInstantManagementTriage}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{triaging ? 'Preparing Triage...' : 'Get Instant Management Triage'}</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Messages & Replies */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Messages &amp; Replies
        </h2>

        <div className="space-y-4">
          {visibleUpdates.map((upd) => {
            const isMgmt = Boolean(upd.isManagementResponse) || upd.authorRole === 'admin';
            const isMine = upd.authorUid === user?.uid;
            return (
              <div
                key={upd.id}
                className={`rounded-xl border p-4 ${
                  upd.isInternalNote
                    ? 'border-amber-200 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
                    : isMgmt
                      ? 'border-rose-200 bg-rose-50/50 dark:border-rose-800/70 dark:bg-rose-950/20'
                      : isMine
                        ? 'border-sky-200 bg-sky-50/50 dark:border-sky-800/70 dark:bg-sky-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                    <span>
                      {upd.authorName}{' '}
                      <span className="font-normal text-slate-500">
                        · {isMine ? 'Sent' : 'Reply'}
                      </span>
                    </span>
                    {isMgmt && !upd.isInternalNote && (
                      <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200">
                        {upd.isAutomatedTriage ? 'Management Desk Triage' : 'Official College Management'}
                      </span>
                    )}
                    {upd.isInternalNote && (
                      <span className="rounded px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                        Internal Note
                      </span>
                    )}
                  </span>
                  <span className="font-mono">{new Date(upd.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{upd.message}</p>
              </div>
            );
          })}
        </div>

        <form onSubmit={handlePostUpdate} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          {isStaffOrAdmin && (
            <>
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Quick Official Response Templates
                </p>
                <div className="flex flex-wrap gap-2">
                  {MANAGEMENT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => {
                        setReplyText(tpl.message);
                        setNextStatus(tpl.status);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Update Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                  >
                    {STATUS_TIMELINE.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Route Department
                  </label>
                  <select
                    value={assignedDepartment}
                    onChange={(e) => setAssignedDepartment(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                  >
                    {!departments.some((d) => d.name === assignedDepartment) && assignedDepartment && (
                      <option value={assignedDepartment}>{assignedDepartment}</option>
                    )}
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Assigned Handler
                  </label>
                  <input
                    type="text"
                    value={assignedStaffName}
                    onChange={(e) => setAssignedStaffName(e.target.value)}
                    placeholder="Officer / Staff name"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isInternalNote}
                  onChange={(e) => setIsInternalNote(e.target.checked)}
                />
                <span>Internal staff/management note (hidden from student)</span>
              </label>
            </>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                isRequester
                  ? 'Send a message or reply...'
                  : user?.role === 'faculty'
                    ? `Write a reply to ${request.studentName}...`
                    : user?.role === 'admin'
                      ? 'Write an official College Management response to the student...'
                      : 'Write a response to the student or log resolution notes...'
              }
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg ${roleTheme.primaryButtonBg} text-sm font-semibold transition-colors cursor-pointer`}
            >
              <Send className="h-4 w-4" />
              <span>
                {sending
                  ? 'Sending...'
                  : user?.role === 'admin'
                    ? 'Send Management Response'
                    : isRequester || user?.role === 'faculty'
                      ? 'Send Message'
                      : 'Post Update'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
