import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  CheckCheck,
  HelpCircle,
  Megaphone,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { AiLinkSuggestion, PageId } from '../types.ts';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  detectedCategory?: string;
  recommendedDepartment?: string;
  suggestedLinks?: AiLinkSuggestion[];
}

const STARTER_QUESTIONS = [
  'Who teaches DBMS and how can I contact them?',
  'Where can I apply for TS ePASS scholarship assistance?',
  'I want to talk to a campus counsellor',
  'How do I report a broken classroom projector?',
];

const GUEST_STARTER_QUESTIONS = [
  'What B.Tech branches and departments are offered at CMR Technical Campus?',
  'How can a prospective student or parent book a guided campus tour?',
  'What documents are required for TS ePASS scholarships after joining?',
  'Tell me about hostel facilities and student counselling support.',
];

export const CampusCareAiView: React.FC = () => {
  const { user, navigate, aiSeedPrompt, setAiSeedPrompt } = useApp();
  const isGuest = user?.role === 'guest';
  const starterPrompts = isGuest ? GUEST_STARTER_QUESTIONS : STARTER_QUESTIONS;
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: isGuest
        ? 'Welcome to CMR Technical Campus Guest Mode! I am ServEase AI Assistant. Ask me about our engineering departments (CSE, AI&ML, ECE, IT), faculty, hostels, scholarships, or how to book a campus tour.'
        : 'Hello! I am ServEase AI Assistant for CMR Technical Campus. Ask me about subjects, faculty office hours, scholarships, counselling, campus maintenance, or how to track requests.',
      detectedCategory: isGuest ? 'Prospective Student Guide' : 'Campus Guide',
      recommendedDepartment: isGuest ? 'Academic Administration & Admissions' : 'Student Support Center',
      suggestedLinks: isGuest
        ? [
            { label: 'Programs & Campus Life', page: 'guest-programs' },
            { label: 'Faculty Directory', page: 'faculty-directory' },
            { label: 'Book Campus Tour', page: 'book-appointment', entityId: 'srv-campus-tour' },
          ]
        : [
            { label: 'Student Helpdesk', page: 'helpdesk' },
            { label: 'Faculty Directory', page: 'faculty-directory' },
            { label: 'Book Appointment', page: 'book-appointment' },
          ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          isGuest,
          history: nextTurns.slice(-6).map((t) => ({ role: t.role, text: t.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ServEase AI could not respond.');
      }
      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Please contact the concerned campus department.',
          detectedCategory: data.detectedCategory,
          recommendedDepartment: data.recommendedDepartment,
          suggestedLinks: Array.isArray(data.suggestedLinks) ? data.suggestedLinks : [],
        },
      ]);
    } catch (err) {
      setTurns((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach ServEase AI right now. Please browse the Student Helpdesk or contact helpdesk@cmrtc.ac.in.',
          suggestedLinks: [{ label: 'Open Student Helpdesk', page: 'helpdesk' }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (aiSeedPrompt) {
      const q = aiSeedPrompt;
      setAiSeedPrompt(null);
      sendQuestion(q);
    }
  }, [aiSeedPrompt]);

  return (
    <div className="max-w-4xl space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#0F2447] via-[#0891B2] to-[#4F46E5] text-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-200">
          24/7 Campus Support Guide
        </p>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5 mt-1">
          <Bot className="h-6 w-6 text-cyan-200" />
          <span>ServEase AI Assistant</span>
        </h1>
        <p className="text-sm text-cyan-50 mt-1">
          Grounded strictly in verified CMR Technical Campus records, faculty schedules, and support procedures.
        </p>
      </div>

      {/* Starter Prompt Buttons */}
      <div className="flex flex-wrap gap-2">
        {starterPrompts.map((q) => (
          <button
            key={q}
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border border-cyan-200 dark:border-cyan-800 bg-cyan-50/70 dark:bg-cyan-950/30 text-xs font-semibold text-cyan-800 dark:text-cyan-300 hover:border-cyan-500 transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="rounded-2xl border border-cyan-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-[480px]">
        <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[520px]">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  turn.role === 'user'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                {turn.role === 'assistant' && turn.detectedCategory && (
                  <p className="text-[11px] font-medium text-sky-700 dark:text-sky-400 mb-1.5">
                    {turn.detectedCategory}
                    {turn.recommendedDepartment ? ` · ${turn.recommendedDepartment}` : ''}
                  </p>
                )}
                <p className="whitespace-pre-line">{turn.text}</p>

                {turn.suggestedLinks && turn.suggestedLinks.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                    {turn.suggestedLinks.map((lnk, idx) => (
                      <button
                        key={`${lnk.page}-${idx}`}
                        onClick={() => navigate((lnk.page as PageId) || 'helpdesk', lnk.entityId || null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#0F2447] dark:text-sky-400 hover:border-[#0F2447] cursor-pointer"
                      >
                        <span>{lnk.label}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500 italic">
              Checking verified campus knowledge base...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about faculty, scholarships, counselling, hostel, or requests..."
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2447] dark:bg-sky-600 text-white text-sm font-medium cursor-pointer disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export const FaqsView: React.FC = () => {
  const { faqs, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category))),
    [faqs],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      const cMatch = category === 'all' || f.category === category;
      const qMatch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q);
      return cMatch && qMatch;
    });
  }, [category, faqs, search]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-amber-600 via-orange-500 to-rose-500 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-100">
            Self-Service Knowledge Base
          </p>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
            <HelpCircle className="h-6 w-6 text-amber-100" />
            <span>Smart FAQ &amp; Knowledge Base</span>
          </h1>
          <p className="text-sm text-amber-50 mt-1">
            Verified answers across academic support, scholarships, counselling, facilities, and IT services.
          </p>
        </div>
        <button
          onClick={() => navigate('ai-assistant')}
          className="px-4 py-2 rounded-lg bg-white text-orange-700 hover:bg-amber-50 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-colors"
        >
          Ask ServEase AI
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions or keywords..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((faq) => (
          <div
            key={faq.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
          >
            <p className="text-xs text-slate-500">
              {faq.category} · {faq.department} · {faq.contactEmail}
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
              {faq.question}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NotificationsView: React.FC = () => {
  const { notifications, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const [catFilter, setCatFilter] = useState('all');

  const filtered = useMemo(
    () => notifications.filter((n) => catFilter === 'all' || n.category === catFilter),
    [catFilter, notifications],
  );

  const markOneRead = async (id: string, linkPage?: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    await refreshAllData();
    if (linkPage) navigate(linkPage as PageId);
  };

  const markAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    await refreshAllData();
    notifyToast('success', 'All notifications marked as read.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
            Real-Time Campus Alerts
          </p>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
            <Bell className="h-6 w-6 text-violet-200" />
            <span>Notification Centre</span>
          </h1>
          <p className="text-sm text-violet-100 mt-1">
            Stay updated on support ticket status changes, faculty replies, appointments, and campus notices.
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-violet-700 hover:bg-violet-50 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
        >
          <CheckCheck className="h-4 w-4" />
          <span>Mark all read</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'request', 'appointment', 'message', 'announcement'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
              catFilter === cat
                ? 'bg-[#0F2447] text-white dark:bg-sky-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => markOneRead(n.id, n.linkPage)}
              className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                n.isRead
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-80'
                  : 'border-sky-300 dark:border-sky-700 bg-sky-50/40 dark:bg-sky-950/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="capitalize font-medium">{n.category} · {n.isRead ? 'Read' : 'Unread'}</span>
                <span className="font-mono">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export const AnnouncementsView: React.FC = () => {
  const { announcements, user, apiFetch, refreshAllData, notifyToast } = useApp();
  const [search, setSearch] = useState('');
  const [showPublish, setShowPublish] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Academic Notice');
  const [department, setDepartment] = useState(user?.department || 'Academic Administration');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');

  const canPublish = user?.role === 'admin' || user?.role === 'faculty';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q),
    );
  }, [announcements, search]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/announcements', {
        method: 'POST',
        body: JSON.stringify({ title, category, department, summary, body }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Publish failed');
      }
      setTitle('');
      setSummary('');
      setBody('');
      setShowPublish(false);
      await refreshAllData();
      notifyToast('success', 'Official announcement published.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Could not publish');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0891B2] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
            Official Campus Bulletins
          </p>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
            <Megaphone className="h-6 w-6 text-sky-200" />
            <span>Campus Announcements</span>
          </h1>
          <p className="text-sm text-sky-100 mt-1">
            Official academic notices, examination updates, scholarship deadlines, and wellness sessions.
          </p>
        </div>
        {canPublish && (
          <button
            onClick={() => setShowPublish((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-blue-700 hover:bg-sky-50 text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Publish Announcement</span>
          </button>
        )}
      </div>

      {showPublish && canPublish && (
        <form
          onSubmit={handlePublish}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold">New Official Campus Announcement</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Announcement Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option>Academic Notice</option>
              <option>Scholarship Update</option>
              <option>Examination Information</option>
              <option>Counselling Session</option>
              <option>Service Update</option>
            </select>
          </div>
          <input
            required
            placeholder="Department (e.g., CSE, Scholarships & Financial Aid)"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Brief 1-line summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Full announcement details..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0F2447] text-white text-xs font-medium cursor-pointer"
          >
            Publish Notice
          </button>
        </form>
      )}

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notices..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-4">
        {filtered.map((ann) => (
          <article
            key={ann.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {ann.category} · {ann.department} · Posted by {ann.authorName}
              </span>
              <span className="font-mono">{new Date(ann.createdAt).toLocaleDateString()}</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-[#0F2447] dark:text-white">{ann.title}</h2>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">{ann.summary}</p>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ann.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
};
