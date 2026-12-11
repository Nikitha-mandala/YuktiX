import React, { useMemo, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ROLE_THEMES } from '../data/themeTokens.ts';
import { StatusBadge } from './StatusBadge.tsx';

const TIME_SLOTS = ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:30 PM', '04:15 PM'];

export const BookAppointmentView: React.FC = () => {
  const { user, faculty, services, bookedSlots, selectedId, apiFetch, refreshAllData, navigate, notifyToast } = useApp();

  const preselectedService = services.find((s) => s.id === selectedId);
  const preselectedFaculty = faculty.find((f) => f.id === selectedId || f.uid === selectedId);
  const isGuest = user?.role === 'guest';

  const staffOptions = useMemo(
    () => [
      {
        uid: 'admin-campus',
        name: 'Dr. Prasad Kulkarni',
        department: 'Academic Administration',
        roleTitle: 'Dean of Student Services & Admissions',
      },
      ...faculty.map((f) => ({
        uid: f.uid,
        name: f.fullName,
        department: f.department,
        roleTitle: f.designation,
      })),
      {
        uid: 'staff-support',
        name: 'Mr. Suresh Verma',
        department: 'Scholarships & Financial Aid',
        roleTitle: 'Financial Aid Officer',
      },
    ],
    [faculty],
  );

  const [selectedStaffUid, setSelectedStaffUid] = useState(
    preselectedFaculty?.uid ||
      (preselectedService?.categoryId === 'cat-counselling'
        ? 'faculty-counsellor'
        : preselectedService?.categoryId === 'cat-financial'
          ? 'staff-support'
          : isGuest || preselectedService?.categoryId === 'cat-admissions'
            ? 'admin-campus'
            : staffOptions[0]?.uid || 'faculty-dbms'),
  );
  const [serviceType, setServiceType] = useState(
    preselectedService?.title ||
      (isGuest ? 'Guided Campus Tour & Admissions Counselling' : 'Student Counselling / Advising'),
  );
  const [slotDate, setSlotDate] = useState('2026-12-15');
  const [slotTime, setSlotTime] = useState('10:30 AM');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const chosenStaff = staffOptions.find((s) => s.uid === selectedStaffUid) || staffOptions[0];

  const isSlotTaken = (time: string) =>
    bookedSlots.includes(`${selectedStaffUid}_${slotDate}_${time}`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenStaff) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          staffUid: chosenStaff.uid,
          staffName: chosenStaff.name,
          department: chosenStaff.department,
          serviceType,
          slotDate,
          slotTime,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not request appointment');
      await refreshAllData();
      notifyToast('success', `Appointment ${data.appointment.appointmentCode} requested!`);
      navigate('my-appointments');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Booking error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl rounded-2xl border border-rose-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 text-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-100">
          Counselling &amp; Faculty Office-Hours Scheduling
        </p>
        <h1 className="text-2xl font-bold text-white mt-1">Book a Campus Appointment</h1>
        <p className="mt-1.5 text-sm text-rose-50">
          Reserve an available slot with academic faculty, the campus wellness counsellor, or scholarship and admin staff. Conflicting slots are automatically locked.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Select Faculty / Counsellor / Support Officer
          </label>
          <select
            value={selectedStaffUid}
            onChange={(e) => setSelectedStaffUid(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {staffOptions.map((st) => (
              <option key={st.uid} value={st.uid}>
                {st.name} — {st.department} ({st.roleTitle})
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Support Service / Purpose
            </label>
            <input
              type="text"
              required
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Preferred Date
            </label>
            <input
              type="date"
              required
              value={slotDate}
              onChange={(e) => setSlotDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
            Available Time Slots
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TIME_SLOTS.map((t) => {
              const taken = isSlotTaken(t);
              const active = slotTime === t && !taken;
              return (
                <button
                  type="button"
                  key={t}
                  disabled={taken}
                  onClick={() => setSlotTime(t)}
                  className={`py-2 px-3 rounded-lg border text-xs font-mono transition-colors ${
                    taken
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-400 line-through cursor-not-allowed'
                      : active
                        ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-600 cursor-pointer shadow-sm'
                        : 'border-slate-300 dark:border-slate-700 hover:border-rose-400 cursor-pointer'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Reason for Appointment
          </label>
          <textarea
            required
            minLength={3}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Briefly describe what you would like to discuss..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || isSlotTaken(slotTime)}
          className="px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? 'Booking...' : 'Submit Appointment Request'}
        </button>
      </form>
    </div>
  );
};

export const MyAppointmentsView: React.FC = () => {
  const { appointments, user, apiFetch, refreshAllData, navigate, notifyToast } = useApp();
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('2026-12-16');
  const [newTime, setNewTime] = useState('11:30 AM');

  const updateAppointment = async (id: string, payload: Record<string, unknown>) => {
    try {
      const res = await apiFetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setRescheduleId(null);
      await refreshAllData();
      notifyToast('success', 'Appointment updated.');
    } catch (err) {
      notifyToast('error', err instanceof Error ? err.message : 'Error updating appointment');
    }
  };

  const roleTheme = ROLE_THEMES[user?.role || 'student'];
  const isRequester = user?.role === 'student' || user?.role === 'guest';

  return (
    <div className="space-y-6">
      <div
        className={`rounded-2xl ${roleTheme.heroGradient} text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
            Session Calendar
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            {user?.role === 'guest'
              ? 'My Scheduled Campus Visits'
              : user?.role === 'student'
                ? 'My Appointments'
                : 'Appointment Schedule'}
          </h1>
          <p className="text-sm text-white/85 mt-1">
            View confirmations, reschedule open slots, or manage upcoming campus sessions.
          </p>
        </div>
        {isRequester && (
          <button
            onClick={() => navigate('book-appointment', user?.role === 'guest' ? 'srv-campus-tour' : null)}
            className="px-4 py-2 rounded-lg bg-white text-blue-700 hover:bg-sky-50 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-colors"
          >
            {user?.role === 'guest' ? 'Book Campus Visit' : 'Book New Slot'}
          </button>
        )}
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
          No appointments scheduled yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#0F2447] dark:text-sky-400">
                    {apt.appointmentCode}
                  </span>
                  <span>·</span>
                  <span>{apt.department}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Calendar className="h-3.5 w-3.5" /> {apt.slotDate}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" /> {apt.slotTime}
                  </span>
                </div>
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {isRequester ? apt.staffName : `${apt.studentName} with ${apt.staffName}`} —{' '}
                  {apt.serviceType}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{apt.reason}</p>
                {apt.notes && (
                  <p className="text-xs text-sky-700 dark:text-sky-400 mt-1">Staff Note: {apt.notes}</p>
                )}

                {rescheduleId === apt.id && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        updateAppointment(apt.id, {
                          status: 'Rescheduled',
                          slotDate: newDate,
                          slotTime: newTime,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#0F2447] text-white text-xs font-medium cursor-pointer"
                    >
                      Confirm New Slot
                    </button>
                    <button
                      onClick={() => setRescheduleId(null)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <StatusBadge status={apt.status} />
                {!isRequester && apt.status === 'Requested' && (
                  <button
                    onClick={() => updateAppointment(apt.id, { status: 'Confirmed' })}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500 cursor-pointer"
                  >
                    Confirm
                  </button>
                )}
                {!isRequester && apt.status === 'Confirmed' && (
                  <button
                    onClick={() => updateAppointment(apt.id, { status: 'Completed' })}
                    className="px-3 py-1.5 rounded-lg bg-[#0F2447] text-white text-xs font-medium cursor-pointer"
                  >
                    Mark Completed
                  </button>
                )}
                {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                  <>
                    <button
                      onClick={() => {
                        setRescheduleId(apt.id);
                        setNewDate(apt.slotDate);
                        setNewTime(apt.slotTime);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => updateAppointment(apt.id, { status: 'Cancelled' })}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
