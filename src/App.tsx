/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { LayoutShell } from './components/LayoutShell.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { AuthPages } from './components/AuthPages.tsx';
import { GuestDashboardView, GuestProgramsView } from './components/GuestPortalModule.tsx';
import { StudentDashboard, StudentProfilePage } from './components/StudentDashboard.tsx';
import { HelpdeskView, ServiceDetailsView } from './components/HelpdeskModule.tsx';
import { MyRequestsView, RequestDetailsView, SubmitRequestView } from './components/RequestsModule.tsx';
import { BookAppointmentView, MyAppointmentsView } from './components/AppointmentsModule.tsx';
import {
  AcademicConnectView,
  FacultyDirectoryView,
  FacultyProfileView,
  SeniorMentorsView,
} from './components/AcademicConnectModule.tsx';
import {
  AnnouncementsView,
  CampusCareAiView,
  FaqsView,
  NotificationsView,
} from './components/KnowledgeAndAiModule.tsx';
import { FacultyDashboardView, StaffDashboardView } from './components/StaffFacultyPortals.tsx';
import {
  AdminCategoriesView,
  AdminDashboardView,
  AdminDepartmentsView,
  AdminServicesFaqsView,
  AdminSubjectsView,
  AdminUsersView,
} from './components/AdminModule.tsx';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 text-slate-900">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h1 className="text-lg font-bold">Something went wrong</h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#0F2447] text-white text-xs font-medium cursor-pointer"
            >
              Reload ServEase
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ToastOverlay: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
        const tone =
          t.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
            : t.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100'
              : 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs font-medium ${tone}`}
          >
            <span className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.text}</span>
            </span>
            <button onClick={() => dismissToast(t.id)} className="opacity-70 hover:opacity-100 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

const PageRouter: React.FC = () => {
  const { page, user } = useApp();

  if (page === 'landing') return <LandingPage />;
  if (
    page === 'login-student' ||
    page === 'register-student' ||
    page === 'login-guest' ||
    page === 'login-faculty' ||
    page === 'login-staff' ||
    page === 'login-admin'
  ) {
    return <AuthPages mode={page} />;
  }

  if (!user) {
    return <AuthPages mode="login-student" />;
  }

  const defaultHome =
    user.role === 'guest'
      ? <GuestDashboardView />
      : user.role === 'faculty'
        ? <FacultyDashboardView />
        : user.role === 'staff'
          ? <StaffDashboardView />
          : user.role === 'admin'
            ? <AdminDashboardView />
            : <StudentDashboard />;

  switch (page) {
    case 'guest-dashboard':
      return <GuestDashboardView />;
    case 'guest-programs':
      return <GuestProgramsView />;
    case 'student-dashboard':
      return user.role === 'guest' ? <GuestDashboardView /> : <StudentDashboard />;
    case 'student-profile':
      return user.role === 'guest' ? <GuestDashboardView /> : <StudentProfilePage />;
    case 'helpdesk':
    case 'categories':
      return <HelpdeskView />;
    case 'service-details':
      return <ServiceDetailsView />;
    case 'submit-request':
      return <SubmitRequestView />;
    case 'my-requests':
      return <MyRequestsView />;
    case 'request-details':
      return <RequestDetailsView />;
    case 'book-appointment':
      return <BookAppointmentView />;
    case 'my-appointments':
    case 'admin-appointments':
      return <MyAppointmentsView />;
    case 'faculty-directory':
      return <FacultyDirectoryView />;
    case 'faculty-profile':
      return <FacultyProfileView />;
    case 'academic-connect':
      return user.role === 'guest' ? <GuestDashboardView /> : <AcademicConnectView />;
    case 'senior-mentors':
      return user.role === 'guest' ? <GuestDashboardView /> : <SeniorMentorsView />;
    case 'ai-assistant':
      return <CampusCareAiView />;
    case 'faqs':
      return <FaqsView />;
    case 'notifications':
      return <NotificationsView />;
    case 'announcements':
      return <AnnouncementsView />;
    case 'faculty-dashboard':
      return user.role === 'faculty' || user.role === 'admin' ? <FacultyDashboardView /> : defaultHome;
    case 'staff-dashboard':
      return user.role === 'staff' || user.role === 'admin' ? <StaffDashboardView /> : defaultHome;
    case 'admin-dashboard':
    case 'admin-analytics':
      return user.role === 'admin' ? <AdminDashboardView /> : defaultHome;
    case 'admin-users':
      return user.role === 'admin' ? <AdminUsersView /> : defaultHome;
    case 'admin-departments':
      return user.role === 'admin' ? <AdminDepartmentsView /> : defaultHome;
    case 'admin-subjects':
      return user.role === 'admin' ? <AdminSubjectsView /> : defaultHome;
    case 'admin-categories':
      return user.role === 'admin' ? <AdminCategoriesView /> : defaultHome;
    case 'admin-services-faqs':
      return user.role === 'admin' ? <AdminServicesFaqsView /> : defaultHome;
    default:
      return defaultHome;
  }
};

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <LayoutShell>
          <PageRouter />
        </LayoutShell>
        <ToastOverlay />
      </AppProvider>
    </AppErrorBoundary>
  );
}
