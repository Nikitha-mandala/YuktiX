import React, { useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, Compass, GraduationCap, Lock, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ROLE_THEMES } from '../data/themeTokens.ts';
import type { PageId, UserRole } from '../types.ts';

interface AuthPortalProps {
  mode: 'login-student' | 'register-student' | 'login-guest' | 'login-faculty' | 'login-staff' | 'login-admin';
}

const ROLE_CONFIG: Record<
  AuthPortalProps['mode'],
  {
    role: UserRole;
    title: string;
    subtitle: string;
    demoEmail: string;
    demoPassword: string;
    demoPasswordLabel: string;
  }
> = {
  'login-student': {
    role: 'student',
    title: 'Student Portal Sign In',
    subtitle: 'Access your support requests, Academic Connect messages, appointments, and ServEase AI.',
    demoEmail: 'aarav.cse@cmrtc.ac.in',
    demoPassword: 'CmrtcStudent@2026',
    demoPasswordLabel: 'Demo Student: Aarav Sharma (CSE · 2nd Year)',
  },
  'register-student': {
    role: 'student',
    title: 'Student Registration',
    subtitle: 'Create your ServEase account using your CMR Technical Campus details.',
    demoEmail: '',
    demoPassword: '',
    demoPasswordLabel: '',
  },
  'login-faculty': {
    role: 'faculty',
    title: 'Faculty Portal Sign In',
    subtitle: 'Respond to student academic queries, manage office hours, and publish department notices.',
    demoEmail: 'raghavendra.cse@cmrtc.ac.in',
    demoPassword: 'CmrtcFaculty@2026',
    demoPasswordLabel: 'Demo Faculty: Dr. Raghavendra Rao (CSE · DBMS)',
  },
  'login-staff': {
    role: 'staff',
    title: 'College Support Staff Sign In',
    subtitle: 'Handle pending student support tickets, respond to queries, and manage campus appointments.',
    demoEmail: 'support.facilities@cmrtc.ac.in',
    demoPassword: 'CmrtcStaff@2026',
    demoPasswordLabel: 'Demo Staff: Mr. Arjun Reddy (Support Desk)',
  },
  'login-admin': {
    role: 'admin',
    title: 'Portal Administration Sign In',
    subtitle: 'Configure departments, support categories, FAQs, staff accounts, and analytics.',
    demoEmail: 'niicckkyy2929@gmail.com',
    demoPassword: 'CmrtcAdmin@2026',
    demoPasswordLabel: 'Demo Admin: Dr. Prasad Kulkarni (Portal Admin)',
  },
  'login-guest': {
    role: 'guest',
    title: 'Prospective Student Guest Mode',
    subtitle: 'Explore CMR Technical Campus programs, hostels, scholarships, faculty, and book a campus tour without a Student ID.',
    demoEmail: '',
    demoPassword: '',
    demoPasswordLabel: 'Instant Guest Explorer (No Password Required)',
  },
};

const PORTAL_TABS: {
  mode: PageId;
  label: string;
  sublabel: string;
  role: UserRole;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { mode: 'login-student', label: 'Student', sublabel: 'Enrolled', role: 'student', icon: GraduationCap },
  { mode: 'login-guest', label: 'Guest Mode', sublabel: 'Prospective', role: 'guest', icon: Compass },
  { mode: 'login-faculty', label: 'Faculty', sublabel: 'Academic', role: 'faculty', icon: UserCheck },
  { mode: 'login-staff', label: 'Support Staff', sublabel: 'Ticket Queue', role: 'staff', icon: Briefcase },
];

export const AuthPages: React.FC<AuthPortalProps> = ({ mode }) => {
  const {
    navigate,
    loginWithCredentials,
    loginDemoRole,
    loginAsGuest,
    loginWithGoogle,
    registerStudent,
    departments,
  } = useApp();

  const cfg = ROLE_CONFIG[mode];
  const roleTheme = ROLE_THEMES[cfg.role];

  const [email, setEmail] = useState(cfg.demoEmail);
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [academicYear, setAcademicYear] = useState('2nd Year');
  const [semester, setSemester] = useState('Semester 4');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestBranch, setGuestBranch] = useState('CSE');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(cfg.demoEmail);
    setPassword('');
    setErrorMsg(null);
  }, [mode, cfg.demoEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (mode === 'register-student') {
        await registerStudent({
          fullName,
          email,
          password,
          collegeId,
          rollNumber,
          department,
          academicYear,
          semester,
        });
      } else {
        await loginWithCredentials(email, password, cfg.role);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await loginDemoRole(cfg.role);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await loginWithGoogle(cfg.role);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-5xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F2447] dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to ServEase Home</span>
          </button>
          <span className="text-base font-bold text-[#0F2447] dark:text-white">
            ServEase · CMR Technical Campus
          </span>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          {/* Role Portal Selector Strip */}
          {mode !== 'register-student' && (
            <div className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-1.5 gap-1">
              {PORTAL_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.mode;
                const tabTheme = ROLE_THEMES[tab.role];
                return (
                  <button
                    key={tab.mode}
                    type="button"
                    onClick={() => navigate(tab.mode)}
                    className={`rounded-xl px-1.5 py-2.5 text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      active
                        ? `${tabTheme.primaryButtonBg} shadow-sm`
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-[11px] font-bold leading-tight whitespace-nowrap">{tab.label}</span>
                    <span className={`text-[10px] leading-tight hidden sm:inline ${active ? 'text-white/85' : 'text-slate-400'}`}>
                      {tab.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Role-Distinct Color Header */}
          <div className={`px-6 py-5 text-white ${roleTheme.heroGradient}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {cfg.role === 'admin'
                ? 'College Management'
                : cfg.role === 'guest'
                  ? 'Future Students & Parents'
                  : cfg.role}{' '}
              Portal Access
            </p>
            <h1 className="mt-1 text-2xl font-bold">{cfg.title}</h1>
            <p className="mt-1 text-xs text-white/90">{cfg.subtitle}</p>
          </div>

          <div className="p-6 sm:p-7">
            {errorMsg && (
              <div className="mb-5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            {mode === 'login-guest' ? (
              <div className="space-y-5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setErrorMsg(null);
                    setLoading(true);
                    try {
                      await loginAsGuest({ interestedBranch: guestBranch });
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Unable to enter Guest Mode');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className={`w-full py-3 px-4 rounded-lg text-sm font-bold transition-opacity cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 ${roleTheme.primaryButtonBg}`}
                >
                  <Compass className="h-4 w-4" />
                  <span>{loading ? 'Opening Explorer...' : 'Continue Instantly as Guest (No ID Needed)'}</span>
                </button>

                <div className="rounded-xl border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <p className="font-semibold text-amber-900 dark:text-amber-200">
                    What you can do in Guest Mode:
                  </p>
                  <p>· Browse engineering departments (CSE, AI&amp;ML, ECE, IT), labs &amp; faculty profiles</p>
                  <p>· Check hostel, transport, counselling &amp; TS ePASS scholarship details</p>
                  <p>· Book a guided campus tour or submit an Admissions enquiry</p>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span>or personalize your visit check-in</span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setErrorMsg(null);
                    setLoading(true);
                    try {
                      await loginAsGuest({
                        fullName: guestName,
                        email: guestEmail,
                        interestedBranch: guestBranch,
                      });
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Guest check-in failed');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Your Name (Student or Parent)
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g., Rohan / Kavya"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Email (Optional for Updates)
                      </label>
                      <input
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Interested Program
                      </label>
                      <select
                        value={guestBranch}
                        onChange={(e) => setGuestBranch(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      >
                        <option value="CSE">B.Tech CSE</option>
                        <option value="AI&ML">B.Tech AI &amp; ML</option>
                        <option value="ECE">B.Tech ECE</option>
                        <option value="IT">B.Tech IT</option>
                        <option value="General">General Campus Tour</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-lg border border-amber-600 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Starting Session...' : 'Start Personalized Guest Session'}
                  </button>
                </form>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <button
                    onClick={() => navigate('login-student')}
                    className="text-blue-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
                  >
                    Enrolled student? Sign in here
                  </button>
                  <button
                    onClick={() => navigate('register-student')}
                    className="text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                  >
                    New student registration
                  </button>
                </div>
              </div>
            ) : (
              <>

            {mode !== 'register-student' && (
              <div className="mb-4 space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoClick}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-opacity cursor-pointer disabled:opacity-60 ${roleTheme.primaryButtonBg}`}
                >
                  One-Click Sign In · {cfg.demoPasswordLabel}
                </button>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Email: <span className="font-mono font-semibold text-slate-900 dark:text-white">{cfg.demoEmail}</span>
                  </span>
                  <span>
                    Pass: <span className="font-mono font-semibold text-slate-900 dark:text-white">{cfg.demoPassword}</span>
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleClick}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4 text-sky-600" />
              <span>Continue with Campus Google Account</span>
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span>or enter campus credentials</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register-student' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Priya Nair"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        College ID
                      </label>
                      <input
                        type="text"
                        required
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        placeholder="CMRTC-24CSE108"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Roll Number
                      </label>
                      <input
                        type="text"
                        required
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        placeholder="24R01A05A8"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Department
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                      >
                        {departments
                          .filter((d) => ['CSE', 'ECE', 'AI&ML', 'IT'].includes(d.code))
                          .map((d) => (
                            <option key={d.id} value={d.code}>
                              {d.code}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Year
                      </label>
                      <select
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                      >
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Semester
                      </label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs"
                      >
                        {['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Campus Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@cmrtc.ac.in"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register-student' ? 'Minimum 6 characters' : 'Enter your password'}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${roleTheme.primaryButtonBg}`}
              >
                {mode === 'register-student' ? <UserPlus className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                <span>{loading ? 'Please wait...' : mode === 'register-student' ? 'Create Student Account' : 'Sign In'}</span>
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'login-student' ? (
                <button
                  onClick={() => navigate('register-student')}
                  className="text-blue-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
                >
                  New student? Register here
                </button>
              ) : (
                <button
                  onClick={() => navigate('login-student')}
                  className="text-blue-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
                >
                  Student Login
                </button>
              )}
              <div className="flex items-center gap-3">
                <button onClick={() => navigate('login-guest')} className="text-amber-700 dark:text-amber-400 font-medium hover:underline cursor-pointer">
                  Guest Mode
                </button>
                <button onClick={() => navigate('login-faculty')} className="hover:text-indigo-600 cursor-pointer">
                  Faculty
                </button>
                <button onClick={() => navigate('login-staff')} className="hover:text-emerald-600 cursor-pointer">
                  Support Staff
                </button>
              </div>
            </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
