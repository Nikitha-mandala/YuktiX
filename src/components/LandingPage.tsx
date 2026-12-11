import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  FileCheck,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Laptop,
  MessageSquare,
  Moon,
  Search,
  Sun,
  Wallet,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/campusSeed.ts';
import { getCategoryTheme } from '../data/themeTokens.ts';
import { useApp } from '../context/AppContext.tsx';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  GraduationCap,
  HeartHandshake,
  Wallet,
  Building2,
  Home,
  Laptop,
  FileCheck,
  HelpCircle,
};

const PROCESS_COLORS = [
  'bg-blue-600 text-white',
  'bg-indigo-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-500 text-white',
];

export const LandingPage: React.FC = () => {
  const {
    user,
    navigate,
    categories,
    services,
    faculty,
    mentors,
    faqs,
    isDark,
    toggleTheme,
    setAiSeedPrompt,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return {
      services: services.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q),
      ),
      faculty: faculty.filter(
        (f) =>
          f.fullName.toLowerCase().includes(q) ||
          f.subjects.toLowerCase().includes(q) ||
          f.department.toLowerCase().includes(q),
      ),
      faqs: faqs.filter(
        (f) =>
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q),
      ),
    };
  }, [faculty, faqs, searchQuery, services]);

  const openPortalEntry = () => {
    if (user) {
      if (user.role === 'faculty') navigate('faculty-dashboard');
      else if (user.role === 'staff') navigate('staff-dashboard');
      else if (user.role === 'admin') navigate('admin-dashboard');
      else if (user.role === 'guest') navigate('guest-dashboard');
      else navigate('student-dashboard');
      return;
    }
    navigate('login-student');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('landing')}
            className="text-xl font-bold tracking-tight bg-gradient-to-r from-[#0F2447] via-[#1D4ED8] to-[#0891B2] bg-clip-text text-transparent dark:from-sky-300 dark:to-indigo-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ServEase
          </button>

          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#categories" className="hover:text-blue-700 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0">
              Helpdesk
            </a>
            <a href="#academic-connect" className="hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0">
              Academic Connect
            </a>
            <a href="#portals" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0">
              Role Portals
            </a>
            <a href="#faqs" className="hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0">
              FAQs
            </a>
            <a href="#contact" className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors whitespace-nowrap shrink-0">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <button
                onClick={openPortalEntry}
                className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#0F2447] to-[#1D4ED8] dark:from-sky-600 dark:to-indigo-600 text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('login-student')}
                  className="px-2.5 sm:px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#0F2447] to-[#1D4ED8] dark:from-sky-600 dark:to-indigo-600 text-white text-[11px] sm:text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Student Login
                </button>
                <button
                  onClick={() => navigate('login-guest')}
                  className="px-2.5 sm:px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#B45309] to-[#EA580C] text-white text-[11px] sm:text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Guest Mode<span className="hidden sm:inline"> · Future Students</span>
                </button>
                <button
                  onClick={() => navigate('login-staff')}
                  className="px-2.5 sm:px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#064E3B] to-[#0D9488] text-white text-[11px] sm:text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Faculty &amp; Staff Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Vibrant Hero Canvas */}
      <section className="border-b border-blue-100 dark:border-slate-800 bg-gradient-to-br from-[#EEF5FF] via-[#F8FAFC] to-[#ECFEFF] dark:from-[#0B172B] dark:via-slate-950 dark:to-[#082F49]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-blue-700 dark:text-sky-400 mb-3">
              ServEase · CMR Technical Campus · Your Support. Your Campus. One Click Away.
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F2447] dark:text-white leading-tight [text-wrap:balance]">
              How can we help you today?
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Find the right support, all in one place. Connect directly with faculty, submit and track campus requests, book counselling or office-hour slots, and explore verified campus guidance.
            </p>

            {/* Prominent Search Bar */}
            <div className="mt-7 relative max-w-xl">
              <div className="flex items-center rounded-xl border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-sm focus-within:border-blue-600 dark:focus-within:border-sky-500 transition-colors">
                <Search className="h-5 w-5 text-blue-600 dark:text-sky-400 shrink-0 mr-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search scholarships, DBMS faculty, hostel support, counselling..."
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2"
                  >
                    Clear
                  </button>
                )}
              </div>

              {searchResults && (
                <div className="mt-2 rounded-xl border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-4 space-y-4">
                  {searchResults.services.length === 0 &&
                  searchResults.faculty.length === 0 &&
                  searchResults.faqs.length === 0 ? (
                    <div className="text-sm text-slate-600 dark:text-slate-300 flex items-center justify-between gap-4">
                      <span>No direct catalog matches for &ldquo;{searchQuery}&rdquo;.</span>
                      <button
                        onClick={() => {
                          setAiSeedPrompt(searchQuery);
                          navigate(user ? 'ai-assistant' : 'login-student');
                        }}
                        className="text-blue-700 dark:text-sky-400 font-semibold whitespace-nowrap hover:underline cursor-pointer"
                      >
                        Ask ServEase AI
                      </button>
                    </div>
                  ) : (
                    <>
                      {searchResults.services.slice(0, 3).map((srv) => (
                        <button
                          key={srv.id}
                          onClick={() => navigate(user ? 'service-details' : 'login-student', srv.id)}
                          className="w-full text-left flex items-center justify-between gap-4 py-1.5 hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer"
                        >
                          <div>
                            <p className="text-sm font-semibold">{srv.title}</p>
                            <p className="text-xs text-slate-500">{srv.department}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </button>
                      ))}
                      {searchResults.faculty.slice(0, 2).map((fac) => (
                        <button
                          key={fac.id}
                          onClick={() => navigate(user ? 'faculty-profile' : 'login-student', fac.id)}
                          className="w-full text-left flex items-center justify-between gap-4 py-1.5 border-t border-slate-100 dark:border-slate-800 hover:text-indigo-700 dark:hover:text-indigo-400 cursor-pointer"
                        >
                          <div>
                            <p className="text-sm font-semibold">{fac.fullName}</p>
                            <p className="text-xs text-slate-500">
                              {fac.department} · {fac.subjects}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {!user && (
              <div className="mt-5 flex items-center">
                <button
                  onClick={() => navigate('register-student')}
                  className="px-4 py-2 rounded-lg border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-900 dark:text-white text-sm font-medium hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  New Student? Register here
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-blue-200/70 dark:border-slate-800 bg-slate-900 min-h-[280px] lg:min-h-[380px] shadow-md">
              {!heroImgFailed ? (
                <img
                  src={CAMPUS_IMAGES.heroCampus}
                  alt="CMR Technical Campus student support courtyard"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover lg:absolute lg:inset-0"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0F2447] to-cyan-800 text-white p-8">
                  <div className="text-center">
                    <Building2 className="h-12 w-12 mx-auto mb-3 text-cyan-300" />
                    <p className="font-semibold text-lg">CMR Technical Campus Support Center</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/85 via-[#0B172B]/25 to-transparent flex items-end p-6">
                <div className="text-white">
                  <p className="text-xs font-semibold text-cyan-300">
                    Centralized Student Self-Service Portal
                  </p>
                  <p className="text-base sm:text-lg font-semibold mt-1">
                    One colorful, organized helpdesk for academics, counselling, scholarships, hostel, and campus life.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Role Dashboards Selector Strip */}
      <section id="portals" className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2447] dark:text-white">
              Dedicated Role Dashboards
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Each campus role has its own color-coded workspace for instant clarity.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              onClick={() => navigate('login-student')}
              className="text-left rounded-xl p-5 bg-gradient-to-br from-[#0F2447] to-[#1D4ED8] text-white hover:opacity-95 transition-opacity cursor-pointer flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-sky-200">Sapphire Blue Workspace</p>
                <h3 className="mt-1 text-base font-bold">Student Portal</h3>
                <p className="mt-1.5 text-xs text-sky-100/90">
                  Helpdesk, ticket tracking, Academic Connect, appointments, and Senior Mentors.
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-sky-200 inline-flex items-center gap-1">
                <span>Student Sign In</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </button>
            <button
              onClick={() => navigate('login-guest')}
              className="text-left rounded-xl p-5 bg-gradient-to-br from-[#92400E] to-[#EA580C] text-white hover:opacity-95 transition-opacity cursor-pointer flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-amber-200">Amber Gold · Prospective Visitors</p>
                <h3 className="mt-1 text-base font-bold">Guest Mode Portal</h3>
                <p className="mt-1.5 text-xs text-amber-50/95">
                  Explore engineering programs, hostels, scholarships, and book campus tours without a Student ID.
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-amber-200 inline-flex items-center gap-1">
                <span>Explore as Guest</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </button>
            <button
              onClick={() => navigate('login-faculty')}
              className="text-left rounded-xl p-5 bg-gradient-to-br from-[#312E81] to-[#6D28D9] text-white hover:opacity-95 transition-opacity cursor-pointer flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-indigo-200">Royal Indigo Workspace</p>
                <h3 className="mt-1 text-base font-bold">Faculty Portal</h3>
                <p className="mt-1.5 text-xs text-indigo-100/90">
                  Reply to student doubts, answer academic queries, set office hours, and publish notices.
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-indigo-200 inline-flex items-center gap-1">
                <span>Faculty Login</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </button>
            <button
              onClick={() => navigate('login-staff')}
              className="text-left rounded-xl p-5 bg-gradient-to-br from-[#064E3B] to-[#0D9488] text-white hover:opacity-95 transition-opacity cursor-pointer flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-emerald-200">Emerald Teal Workspace</p>
                <h3 className="mt-1 text-base font-bold">College Support Staff Portal</h3>
                <p className="mt-1.5 text-xs text-emerald-100/90">
                  Respond to pending student queries, triage department tickets, and confirm slots.
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-emerald-200 inline-flex items-center gap-1">
                <span>Staff Login</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Support Categories */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2447] dark:text-white tracking-tight">
              Support Sections
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Browse campus departments to immediately find the right helpdesk and submit requests.
            </p>
          </div>
          <button
            onClick={() => navigate(user ? 'helpdesk' : 'login-student')}
            className="text-sm font-semibold text-blue-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore all services</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.iconName] || HelpCircle;
            const theme = getCategoryTheme(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => navigate(user ? 'helpdesk' : 'login-student', cat.id)}
                className={`text-left rounded-xl border p-5 transition-colors flex flex-col justify-between cursor-pointer ${theme.cardSurface} ${theme.borderTint}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${theme.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-xs flex items-center justify-between gap-2">
                  <span className={`font-semibold truncate ${theme.accentText}`}>{cat.department}</span>
                  <span className="text-slate-500 shrink-0">
                    {cat.appointmentAvailable ? 'Slots open' : 'Online ticket'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Academic Connect + Senior Mentors + CampusCare AI Showcase */}
      <section
        id="academic-connect"
        className="border-y border-indigo-100 dark:border-slate-800 bg-gradient-to-br from-indigo-50/70 via-slate-50 to-cyan-50/70 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-indigo-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
            <div className="h-64 relative bg-slate-900">
              {!bannerImgFailed ? (
                <img
                  src={CAMPUS_IMAGES.academicBanner}
                  alt="Professor mentoring engineering student at desk"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-indigo-900 text-white">
                  <MessageSquare className="h-10 w-10 text-indigo-300" />
                </div>
              )}
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Academic Connect &amp; Senior Mentorship
                </p>
                <h3 className="mt-1 text-2xl font-bold text-[#0F2447] dark:text-white">
                  Message subject faculty and placed seniors directly inside ServEase
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Replace scattered WhatsApp messages with organized 1-to-1 subject conversations. Share PDF notes with professors like Dr. Raghavendra Rao (DBMS), or connect with placed CMRTC seniors for learning roadmaps and LinkedIn guidance.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate(user ? 'faculty-directory' : 'login-student')}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Browse Faculty Directory
                </button>
                <button
                  onClick={() => navigate(user ? 'senior-mentors' : 'login-student')}
                  className="px-4 py-2 rounded-lg border border-indigo-200 dark:border-slate-700 text-sm font-medium text-indigo-800 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Placed Senior Mentors ({mentors.length})</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0F2447] via-[#1E3A8A] to-[#0891B2] text-white p-6 sm:p-8 flex flex-col justify-between shadow-md">
            <div>
              <div className="h-11 w-11 rounded-xl bg-white/15 flex items-center justify-center text-cyan-200 mb-5">
                <Bot className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold text-cyan-200">ServEase AI Assistant</p>
              <h3 className="mt-1 text-2xl font-bold">
                Verified answers grounded in CMR Technical Campus records
              </h3>
              <p className="mt-3 text-sm text-sky-100 leading-relaxed">
                Ask natural questions like &ldquo;Who teaches DBMS?&rdquo;, &ldquo;What documents do I need for TS ePASS?&rdquo;, or &ldquo;How do I book counselling?&rdquo; ServEase AI routes you straight to the right page and faculty without guessing policies.
              </p>
              <div className="mt-6 space-y-2.5 text-sm text-sky-100 border-t border-white/20 pt-5">
                <p>01. Identifies the right campus department</p>
                <p>02. Matches verified faculty &amp; office hours</p>
                <p>03. Links directly to appointments &amp; tickets</p>
              </div>
            </div>
            <button
              onClick={() => navigate(user ? 'ai-assistant' : 'login-student')}
              className="mt-6 w-full py-2.5 px-4 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Open ServEase AI
            </button>
          </div>
        </div>
      </section>

      {/* How the Support Process Works */}
      <section id="process" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 w-full">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2447] dark:text-white tracking-tight">
          How student support works
        </h2>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              label: 'Discover',
              title: 'Search or browse services',
              desc: 'Check verified instructions, eligibility rules, and required documents before visiting an office.',
            },
            {
              step: '02',
              label: 'Connect',
              title: 'Message faculty or book a slot',
              desc: 'Send academic questions inside Academic Connect or reserve counselling and scholarship appointments.',
            },
            {
              step: '03',
              label: 'Submit',
              title: 'Receive a tracking ID',
              desc: 'Every maintenance, IT, scholarship, or admin ticket generates a unique code such as SR-2026-1042.',
            },
            {
              step: '04',
              label: 'Track',
              title: 'Real-time timeline updates',
              desc: 'Follow assignment, staff responses, and resolution milestones with instant notifications.',
            },
          ].map((item, idx) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-8 w-8 rounded-lg text-xs font-bold flex items-center justify-center ${PROCESS_COLORS[idx]}`}
                >
                  {item.step}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions Preview */}
      <section
        id="faqs"
        className="border-t border-slate-200 dark:border-slate-800 bg-amber-50/40 dark:bg-slate-900/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2447] dark:text-white tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Verified answers maintained by CMR Technical Campus support administrators.
              </p>
            </div>
            <button
              onClick={() => navigate(user ? 'faqs' : 'login-student')}
              className="text-sm font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View full knowledge base
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {faqs.slice(0, 4).map((faq) => (
              <div
                key={faq.id}
                className="rounded-xl border border-amber-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                  {faq.category} · {faq.department}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Quiet Footer */}
      <footer
        id="contact"
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-base font-bold text-[#0F2447] dark:text-white">
              ServEase – CMR Technical Campus
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Kandlakoya, Medchal Road, Hyderabad · Student Support Center Room S-102 · helpdesk@cmrtc.ac.in
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <button onClick={() => navigate('login-student')} className="hover:underline cursor-pointer">
              Student Portal
            </button>
            <span aria-hidden="true">·</span>
            <button onClick={() => navigate('login-guest')} className="hover:underline cursor-pointer text-amber-700 dark:text-amber-400 font-medium">
              Guest Mode
            </button>
            <span aria-hidden="true">·</span>
            <button onClick={() => navigate('login-faculty')} className="hover:underline cursor-pointer">
              Faculty Portal
            </button>
            <span aria-hidden="true">·</span>
            <button onClick={() => navigate('login-staff')} className="hover:underline cursor-pointer">
              Support Staff
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
