import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  FilePlus2,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Laptop,
  Mail,
  MapPin,
  Megaphone,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getCategoryTheme, ROLE_THEMES } from '../data/themeTokens.ts';
import { StatusBadge } from './StatusBadge.tsx';

const ACADEMIC_CODES = ['CSE', 'AI&ML', 'ECE', 'IT'];

export const GuestDashboardView: React.FC = () => {
  const {
    user,
    departments,
    categories,
    services,
    faculty,
    requests,
    appointments,
    announcements,
    navigate,
  } = useApp();

  const guestTheme = ROLE_THEMES.guest;
  const academicDepts = useMemo(
    () => departments.filter((d) => ACADEMIC_CODES.includes(d.code)),
    [departments],
  );

  const explorerCards = [
    {
      title: 'Engineering Programs & Labs',
      desc: `${academicDepts.length} B.Tech / M.Tech branches including CSE, AI&ML, ECE, and IT with dedicated department heads.`,
      action: 'Explore Programs',
      page: 'guest-programs' as const,
      icon: GraduationCap,
      cardClass:
        'border-amber-200/80 dark:border-amber-800/60 bg-gradient-to-br from-amber-50/90 via-white to-white dark:from-amber-950/35 dark:via-slate-900 dark:to-slate-900',
      iconClass: 'bg-amber-600 text-white',
      textClass: 'text-amber-700 dark:text-amber-400',
    },
    {
      title: 'Campus Facilities & Hostels',
      desc: 'Inspect hostel rooms, dining, campus bus routes, central labs, Wi-Fi, and student counselling services.',
      action: 'View Campus Services',
      page: 'helpdesk' as const,
      icon: Home,
      cardClass:
        'border-emerald-200/80 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/90 via-white to-white dark:from-emerald-950/35 dark:via-slate-900 dark:to-slate-900',
      iconClass: 'bg-emerald-600 text-white',
      textClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      title: 'Faculty & Academic Heads',
      desc: `Browse ${faculty.length} professors and department heads, view subjects handled, office rooms, and timings.`,
      action: 'Browse Faculty',
      page: 'faculty-directory' as const,
      icon: UserCheck,
      cardClass:
        'border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/90 via-white to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900',
      iconClass: 'bg-indigo-600 text-white',
      textClass: 'text-indigo-700 dark:text-indigo-400',
    },
    {
      title: 'ServEase AI Campus Guide',
      desc: 'Ask instant questions about courses, TS ePASS scholarships, admissions documents, or campus visits.',
      action: 'Ask ServEase AI',
      page: 'ai-assistant' as const,
      icon: Bot,
      cardClass:
        'border-cyan-200/80 dark:border-cyan-800/60 bg-gradient-to-br from-cyan-50/90 via-white to-white dark:from-cyan-950/35 dark:via-slate-900 dark:to-slate-900',
      iconClass: 'bg-cyan-600 text-white',
      textClass: 'text-cyan-700 dark:text-cyan-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Guest Hero Banner */}
      <section className={`rounded-2xl ${guestTheme.heroGradient} text-white p-6 sm:p-8 shadow-sm`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-100">
              CMR Technical Campus · Guest Explorer Mode
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Welcome, {user?.fullName || 'Prospective Student'}
            </h1>
            <p className="mt-2 text-sm text-amber-50 leading-relaxed">
              {user?.department || 'Prospective Admissions'} · Kandlakoya, Medchal Road, Hyderabad. Explore our engineering departments, campus life, scholarships, and faculty, or book a guided campus visit without needing a Student ID.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white text-amber-800 hover:bg-amber-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm whitespace-nowrap"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Ask Admissions</span>
            </button>
            <button
              onClick={() => navigate('book-appointment', 'srv-campus-tour')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-950/25 hover:bg-slate-950/40 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calendar className="h-4 w-4" />
              <span>Book Campus Tour</span>
            </button>
          </div>
        </div>
      </section>

      {/* Campus Facts Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Engineering Branches</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {academicDepts.length}
          </p>
          <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">CSE · AI&amp;ML · ECE · IT</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Campus Support Wings</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {categories.length}
          </p>
          <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-400">
            {services.length} documented services
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">My Guest Enquiries</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {requests.length}
          </p>
          <p className="mt-0.5 text-xs text-sky-700 dark:text-sky-400">Tracked admissions tickets</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Scheduled Visits</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {appointments.length}
          </p>
          <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-400">Campus tour &amp; counselling</p>
        </div>
      </section>

      {/* Explorer Cards */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {explorerCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              onClick={() => navigate(card.page)}
              className={`text-left rounded-xl border p-5 transition-all hover:shadow-sm flex flex-col justify-between cursor-pointer ${card.cardClass}`}
            >
              <div>
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3.5 ${card.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{card.title}</h2>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <p className={`mt-4 text-xs font-semibold inline-flex items-center gap-1 ${card.textClass}`}>
                <span>{card.action}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Enquiries + Scheduled Campus Visits */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>My Admissions &amp; Campus Enquiries</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Questions submitted to CMRTC Admissions, Scholarships, or Hostel desks.
              </p>
            </div>
            <button
              onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              New Enquiry
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2.5">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No admissions or campus enquiries submitted yet.
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Have questions about branch curriculum, TS ePASS eligibility, hostel availability, or transport? Submit an enquiry and get an official staff reply.
              </p>
              <button
                onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>Ask Admissions / Campus Desk</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 4).map((req) => (
                <button
                  key={req.id}
                  onClick={() => navigate('request-details', req.id)}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-amber-400 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                      {req.requestCode} · {req.assignedDepartment}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{req.subject}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {req.updates.length} update(s) · Owner: {req.managementOfficerName || 'Admissions Desk'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                <span>Campus Visit Slots</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Kandlakoya Campus · Mon–Sat 9:30 AM – 4:15 PM</p>
            </div>
            <button
              onClick={() => navigate('book-appointment', 'srv-campus-tour')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
            >
              Book Visit
            </button>
          </div>

          {appointments.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-5 space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Want to tour our engineering blocks, computing labs, or hostels in person? Book a guided campus tour or admissions counselling slot.
              </p>
              <button
                onClick={() => navigate('book-appointment', 'srv-campus-tour')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                <span>Schedule a Guided Tour</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {appointments.slice(0, 3).map((apt) => (
                <button
                  key={apt.id}
                  onClick={() => navigate('my-appointments')}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-rose-300 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                      {apt.slotDate} · {apt.slotTime}
                    </span>
                    <StatusBadge status={apt.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{apt.serviceType}</p>
                  <p className="text-xs text-slate-500">{apt.staffName} · {apt.department}</p>
                </button>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              <span>CMR Technical Campus Location</span>
            </p>
            <p>Kandlakoya, Medchal Road, Hyderabad · Administrative Block Room AD-101</p>
            <p className="font-mono text-amber-700 dark:text-amber-400">admissions@cmrtc.ac.in</p>
          </div>
        </div>
      </section>

      {/* Official Announcements + Enrollment Path */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              <span>Latest Campus Notices &amp; Events</span>
            </h2>
            <button
              onClick={() => navigate('announcements')}
              className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              View all notices
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {announcements.slice(0, 2).map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
              >
                <p className="text-[11px] font-medium text-blue-700 dark:text-sky-400">
                  {ann.category} · {ann.department}
                </p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ann.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ann.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-gradient-to-br from-amber-50 via-white to-orange-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900 p-6 flex flex-col justify-between space-y-4">
          <div>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">Already Received Admission?</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              Activate Your Student Account
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Once you receive your CMRTC College ID and Roll Number, register for the full Student Portal to unlock private Academic Connect faculty chats and Senior Mentors.
            </p>
          </div>
          <button
            onClick={() => navigate('register-student')}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Go to Student Registration
          </button>
        </div>
      </section>
    </div>
  );
};

export const GuestProgramsView: React.FC = () => {
  const { departments, subjects, faculty, categories, navigate } = useApp();
  const [branchFilter, setBranchFilter] = useState<string>('ALL');

  const academicDepts = useMemo(
    () => departments.filter((d) => ACADEMIC_CODES.includes(d.code)),
    [departments],
  );

  const visibleDepts = useMemo(
    () => (branchFilter === 'ALL' ? academicDepts : academicDepts.filter((d) => d.code === branchFilter)),
    [academicDepts, branchFilter],
  );

  const supportHighlights = [
    {
      catId: 'cat-hostel',
      title: 'Hostel & Dining Support',
      detail: 'On-campus hostel blocks with Wi-Fi, mess supervision, medical room access, and digital gate-pass workflow.',
      icon: Home,
    },
    {
      catId: 'cat-financial',
      title: 'Scholarships & TS ePASS Desk',
      detail: 'Dedicated Counter 3 cell for Telangana ePASS fee reimbursement verification, merit waivers, and bank loan letters.',
      icon: Wallet,
    },
    {
      catId: 'cat-counselling',
      title: 'Student Welfare & Counselling',
      detail: 'Confidential 1-on-1 wellness & transition guidance led by Ms. Kavitha Rao in Room S-102.',
      icon: HeartHandshake,
    },
    {
      catId: 'cat-technical',
      title: 'Central Computing & Campus Wi-Fi',
      detail: 'Campus-wide Wi-Fi credentials, LMS access, central computing labs, and IT Helpdesk support.',
      icon: Laptop,
    },
    {
      catId: 'cat-general',
      title: 'Transport Routes & Central Library',
      detail: 'College bus fleet covering Hyderabad & Medchal routes plus library access and club activities.',
      icon: BookOpen,
    },
    {
      catId: 'cat-admissions',
      title: 'Admissions & Guided Campus Tours',
      detail: 'Dedicated Administrative Block AD-101 counter for eligibility checks, document verification, and campus tours.',
      icon: Compass,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-[#92400E] via-[#D97706] to-[#EA580C] text-white p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-100">
          Prospective Student &amp; Parent Guide
        </p>
        <h1 className="text-2xl font-bold text-white mt-1">
          Departments, Programs &amp; Campus Life
        </h1>
        <p className="text-sm text-amber-50 mt-1.5 max-w-2xl">
          Discover CMR Technical Campus engineering departments, heads of department, core curriculum subjects, hostels, and scholarship support before you join.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setBranchFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              branchFilter === 'ALL'
                ? 'bg-amber-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            All Branches ({academicDepts.length})
          </button>
          {academicDepts.map((d) => (
            <button
              key={d.id}
              onClick={() => setBranchFilter(d.code)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                branchFilter === d.code
                  ? 'bg-amber-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {d.code}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate('book-appointment', 'srv-campus-tour')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2447] dark:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>Book Campus Visit</span>
        </button>
      </div>

      {/* Academic Departments Grid */}
      <section className="grid md:grid-cols-2 gap-5">
        {visibleDepts.map((dept) => {
          const deptSubjects = subjects.filter((s) => s.department === dept.code);
          const deptFaculty = faculty.filter((f) => f.department === dept.code);
          return (
            <div
              key={dept.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Branch Code: {dept.code} · {deptFaculty.length} Featured Faculty
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{dept.name}</h2>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5" />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-slate-500">Department Head</p>
                    <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {dept.headName || 'Faculty Chair'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Office Location</p>
                    <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{dept.officeLocation}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-slate-500">Department Email</p>
                    <p className="font-mono font-medium text-indigo-700 dark:text-indigo-400 mt-0.5 inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      <span>{dept.contactEmail}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Sample Core Subjects &amp; Focus Areas
                  </p>
                  {deptSubjects.length === 0 ? (
                    <p className="text-xs text-slate-500">Core Engineering &amp; Laboratory Curriculum</p>
                  ) : (
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {deptSubjects.map((sb) => (
                        <p key={sb.id}>
                          <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">{sb.code}</span>{' '}
                          · {sb.name}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => navigate('faculty-directory')}
                  className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  View Department Faculty
                </button>
                <button
                  onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <span>Enquire About {dept.code}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Campus Facilities & Student Support Ecosystem */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Campus Facilities &amp; Student Support Services
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Every student at CMRTC has centralized online support for hostels, scholarships, counselling, and IT.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {supportHighlights.map((item) => {
            const theme = getCategoryTheme(item.catId);
            const Icon = item.icon || HelpCircle;
            const cat = categories.find((c) => c.id === item.catId);
            return (
              <button
                key={item.title}
                onClick={() => navigate('helpdesk', item.catId)}
                className={`text-left rounded-xl border p-5 transition-all hover:shadow-sm cursor-pointer flex flex-col justify-between ${theme.cardSurface} ${theme.borderTint}`}
              >
                <div>
                  <div className={`h-10 w-10 rounded-xl ${theme.iconBg} flex items-center justify-center mb-3`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</p>
                </div>
                <p className={`mt-4 text-xs font-semibold inline-flex items-center gap-1 ${theme.accentText}`}>
                  <span>{cat?.contactEmail || 'Explore guidelines'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Prospective Admissions Document Checklist */}
      <section className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Admission &amp; Campus Visit Checklist
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-slate-700 dark:text-slate-200">
            {[
              '10th & Intermediate / Diploma Marks Memos',
              'TG EAPCET / ECET / ICET Rank Card & Allotment',
              'Transfer & Bonafide Certificates',
              'Caste & Income Certificate (for TS ePASS)',
            ].map((doc) => (
              <p key={doc} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{doc}</span>
              </p>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => navigate('submit-request', 'cat-admissions::srv-admissions-info')}
            className="px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
          >
            Submit Admissions Query
          </button>
          <button
            onClick={() => navigate('ai-assistant')}
            className="px-4 py-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-800 dark:text-amber-300 text-xs font-semibold cursor-pointer"
          >
            Ask ServEase AI
          </button>
        </div>
      </section>
    </div>
  );
};
