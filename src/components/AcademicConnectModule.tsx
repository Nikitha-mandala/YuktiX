import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  GraduationCap,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Search,
  Send,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { StatusBadge } from './StatusBadge.tsx';

export const FacultyDirectoryView: React.FC = () => {
  const { faculty, user, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [desigFilter, setDesigFilter] = useState('all');

  const departments = useMemo(
    () => Array.from(new Set(faculty.map((f) => f.department))),
    [faculty],
  );
  const designations = useMemo(
    () => Array.from(new Set(faculty.map((f) => f.designation))),
    [faculty],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty.filter((f) => {
      const dMatch = deptFilter === 'all' || f.department === deptFilter;
      const gMatch = desigFilter === 'all' || f.designation === desigFilter;
      const qMatch =
        !q ||
        f.fullName.toLowerCase().includes(q) ||
        f.subjects.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q);
      return dMatch && gMatch && qMatch;
    });
  }, [deptFilter, desigFilter, faculty, search]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#312E81] via-[#4F46E5] to-[#0891B2] text-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
          Direct Subject Support · Private Faculty Messaging
        </p>
        <h1 className="text-2xl font-bold text-white mt-1">
          Academic Connect · Faculty Directory
        </h1>
        <p className="text-sm text-indigo-100 mt-1">
          Find faculty by subject (e.g., DBMS, Operating Systems), department, or designation and message directly inside ServEase.
        </p>
      </div>

      <div className="grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by faculty name, DBMS, Computer Networks..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={desigFilter}
          onChange={(e) => setDesigFilter(e.target.value)}
          className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Designations</option>
          {designations.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((fac) => (
          <div
            key={fac.id}
            className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/60 via-white to-white dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 p-5 flex flex-col justify-between transition-all hover:border-indigo-400 hover:shadow-sm"
          >
            <div>
              <div className="flex items-start gap-3.5">
                {fac.avatarUrl ? (
                  <img
                    src={fac.avatarUrl}
                    alt={fac.fullName}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-xl object-cover shrink-0 border-2 border-indigo-200 dark:border-indigo-700"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                    {fac.fullName
                      .split(' ')
                      .filter((p) => !p.endsWith('.'))
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {fac.fullName}
                  </h2>
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
                    {fac.designation} · {fac.department}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={fac.availabilityStatus} />
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">Subjects:</span>{' '}
                  {fac.subjects}
                </p>
                <p>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">Office Hours:</span>{' '}
                  {fac.officeHours}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-indigo-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => navigate('faculty-profile', fac.id)}
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                View Profile &amp; Contact
              </button>
              <button
                onClick={() => navigate('faculty-profile', fac.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{user?.role === 'guest' ? 'View & Enquire' : 'Message'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FacultyProfileView: React.FC = () => {
  const { faculty, user, selectedId, navigate, apiFetch, refreshAllData, notifyToast } = useApp();
  const fac = faculty.find((f) => f.id === selectedId || f.uid === selectedId) || faculty[0];
  const [startingChat, setStartingChat] = useState(false);

  if (!fac) return null;

  const startConversation = async () => {
    setStartingChat(true);
    try {
      const res = await apiFetch('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({
          mentorUid: fac.uid,
          mentorName: fac.fullName,
          mentorRole: `Faculty · ${fac.department}`,
          subject: fac.subjects.split(',')[0]?.trim() || 'Academic Query',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start conversation');
      await refreshAllData();
      navigate('academic-connect', data.conversation.id);
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Unable to open chat');
    } finally {
      setStartingChat(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <button
        onClick={() => navigate('faculty-directory')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F2447] dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Faculty Directory</span>
      </button>

      <div className="rounded-2xl border border-indigo-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="bg-gradient-to-r from-[#312E81] via-[#4F46E5] to-[#7C3AED] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
          {fac.avatarUrl ? (
            <img
              src={fac.avatarUrl}
              alt={fac.fullName}
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-2xl object-cover border-2 border-white/30"
            />
          ) : (
            <div className="h-20 w-20 rounded-2xl bg-white/20 text-white flex items-center justify-center text-2xl font-bold">
              {fac.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-white">{fac.fullName}</h1>
            <p className="text-sm text-indigo-100">
              {fac.designation} · {fac.department}
            </p>
            <div className="mt-2">
              <StatusBadge status={fac.availabilityStatus} />
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {fac.bio && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{fac.bio}</p>
          )}

          <div className="grid sm:grid-cols-2 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-sm">
            <div>
              <p className="text-xs text-slate-500">Subjects Handled</p>
              <p className="font-medium text-slate-900 dark:text-white mt-0.5">{fac.subjects}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Office Hours &amp; Room</p>
              <p className="font-medium text-slate-900 dark:text-white mt-0.5">
                {fac.officeHours} {fac.officeRoom ? `· ${fac.officeRoom}` : ''}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Institutional Email</p>
              <p className="font-medium text-slate-900 dark:text-white mt-0.5 inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-indigo-500" /> {fac.institutionalEmail}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Authorized Campus Contact</p>
              <p className="font-medium text-slate-900 dark:text-white mt-0.5 inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-indigo-500" />
                {fac.showAuthorizedContact && fac.authorizedExtension
                  ? `Campus Desk ${fac.authorizedExtension}`
                  : 'Private mobile protected (use Academic Connect)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {user?.role === 'guest' ? (
              <button
                onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Ask Department / Admissions Enquiry</span>
              </button>
            ) : (
              <button
                onClick={startConversation}
                disabled={startingChat}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                <span>{startingChat ? 'Opening...' : 'Message in Academic Connect'}</span>
              </button>
            )}
            <button
              onClick={() => navigate('book-appointment', fac.uid)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-indigo-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 text-sm font-semibold hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              <span>{user?.role === 'guest' ? 'Book Campus Visit Slot' : 'Book Office-Hours Slot'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AcademicConnectView: React.FC = () => {
  const { conversations, selectedId, user, apiFetch, refreshAllData, notifyToast, navigate } = useApp();
  const [activeConvId, setActiveConvId] = useState<string>(selectedId || conversations[0]?.id || '');
  const [messageText, setMessageText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [sending, setSending] = useState(false);

  const activeConv =
    conversations.find((c) => c.id === activeConvId) || conversations[0] || null;

  const handleAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notifyToast('error', 'Document must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await apiFetch('/api/upload', {
        method: 'POST',
        body: JSON.stringify({ fileName: file.name, base64Data: reader.result }),
      });
      const data = await res.json();
      if (res.ok) {
        setAttachmentName(data.attachmentName);
        setAttachmentUrl(data.attachmentUrl);
        notifyToast('success', `Attached ${data.attachmentName}`);
      } else {
        notifyToast('error', data.error || 'Attachment failed');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !messageText.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch(`/api/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          body: messageText.trim(),
          attachmentName: attachmentName || undefined,
          attachmentUrl: attachmentUrl || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to send');
      }
      setMessageText('');
      setAttachmentName('');
      setAttachmentUrl('');
      await refreshAllData();
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Message error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#312E81] via-[#4F46E5] to-[#0284C7] text-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Academic Connect Messaging
          </h1>
          <p className="text-xs text-indigo-100 mt-0.5">
            Real-time private 1-to-1 messaging with CMRTC faculty and senior mentors.
          </p>
        </div>
        {user?.role === 'student' && (
          <div className="flex gap-2">
            <button
              onClick={() => navigate('faculty-directory')}
              className="px-3.5 py-2 rounded-lg bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-semibold cursor-pointer transition-colors"
            >
              Find Faculty
            </button>
            <button
              onClick={() => navigate('senior-mentors')}
              className="px-3.5 py-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Senior Mentors
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-indigo-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid lg:grid-cols-12 min-h-[540px]">
        {/* Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {conversations.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No active conversations yet. Pick a faculty member or senior mentor to start chatting.
            </div>
          ) : (
            conversations.map((conv) => {
              const peerName = user?.uid === conv.studentUid ? conv.mentorName : conv.studentName;
              const isSelected = activeConv?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {peerName}
                    </p>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400 truncate mt-0.5">{conv.subject}</p>
                  <p className="text-xs text-slate-500 truncate mt-1">
                    {conv.lastMessage || 'Open conversation'}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active Chat Window */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-500">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-indigo-50/40 dark:bg-indigo-950/20 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {user?.uid === activeConv.studentUid ? activeConv.mentorName : activeConv.studentName}
                  </h2>
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">{activeConv.subject}</p>
                </div>
                <span className="text-xs text-slate-500">{activeConv.mentorRole || '1-to-1 Private'}</span>
              </div>

              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[380px]">
                {activeConv.messages.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">
                    Start the conversation below. You can also attach PDF notes or lab sheets.
                  </p>
                ) : (
                  activeConv.messages.map((m) => {
                    const isMine = m.senderUid === user?.uid;
                    return (
                      <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <span className="text-[11px] text-slate-400 mb-1">
                          {m.senderName} ·{' '}
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div
                          className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                              : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                          }`}
                        >
                          <p>{m.body}</p>
                          {m.attachmentName && (
                            <div className="mt-2 pt-2 border-t border-white/20 flex items-center gap-1.5 text-xs">
                              <Paperclip className="h-3.5 w-3.5" />
                              {m.attachmentUrl ? (
                                <a
                                  href={m.attachmentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline"
                                >
                                  {m.attachmentName}
                                </a>
                              ) : (
                                <span>{m.attachmentName}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2"
              >
                {attachmentName && (
                  <div className="text-xs text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                    <Paperclip className="h-3.5 w-3.5" />
                    <span>Attached: {attachmentName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label
                    title="Attach PDF notes or image"
                    className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <UploadCloud className="h-4 w-4" />
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                      onChange={handleAttach}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Ask a subject question or share notes..."
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const SeniorMentorsView: React.FC = () => {
  const { mentors, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mentors.filter((m) => {
      const dMatch = deptFilter === 'all' || m.department === deptFilter;
      const qMatch =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.roadmapFocus.toLowerCase().includes(q);
      return dMatch && qMatch;
    });
  }, [deptFilter, mentors, search]);

  const messageSenior = async (mentorId: string) => {
    const m = mentors.find((x) => x.id === mentorId);
    if (!m) return;
    try {
      const res = await apiFetch('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({
          mentorUid: m.uid,
          mentorName: m.fullName,
          mentorRole: `${m.company} · ${m.packageLpa}`,
          subject: `Learning Roadmap Guidance (${m.roadmapFocus.split(',')[0]})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start mentorship chat');
      await refreshAllData();
      navigate('academic-connect', data.conversation.id);
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Unable to start chat');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#0284C7] text-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
          Peer Learning &amp; Alumni Guidance
        </p>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5 mt-1">
          <GraduationCap className="h-6 w-6 text-emerald-200" />
          <span>Placed Senior Mentors &amp; Learning Roadmaps</span>
        </h1>
        <p className="text-sm text-emerald-50 mt-1">
          Connect directly with placed CMR Technical Campus seniors via LinkedIn or in-app mentorship chat for subject doubts and study roadmaps.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by senior name, Microsoft, Amazon, DBMS, ML..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Branches</option>
          <option value="CSE">CSE</option>
          <option value="IT">IT</option>
          <option value="AI&ML">AI&amp;ML</option>
          <option value="ECE">ECE</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 p-6 flex flex-col justify-between transition-all hover:border-emerald-400 hover:shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  {m.avatarUrl ? (
                    <img
                      src={m.avatarUrl}
                      alt={m.fullName}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl object-cover border-2 border-emerald-200 dark:border-emerald-700 shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                      {m.fullName
                        .split(' ')
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">{m.fullName}</h2>
                    <p className="text-xs text-slate-500">
                      {m.department} · {m.batchYear}
                    </p>
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                      {m.roleTitle} at {m.company} · <span className="font-mono text-sky-700 dark:text-sky-400">{m.packageLpa}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Roadmap Guidance: <span className="font-normal text-slate-600 dark:text-slate-300">{m.roadmapFocus}</span>
                </p>
                {m.bio && <p className="text-xs text-slate-500 leading-relaxed">{m.bio}</p>}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-emerald-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={m.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A66C2] dark:text-sky-400 hover:underline"
              >
                <span>LinkedIn Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={() => messageSenior(m.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Message for Guidance</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
