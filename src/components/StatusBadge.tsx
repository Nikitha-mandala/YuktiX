import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  XCircle,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();

  let styles =
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  let Icon = Info;

  if (
    normalized === 'resolved' ||
    normalized === 'confirmed' ||
    normalized === 'completed' ||
    normalized === 'available' ||
    normalized === 'office hours'
  ) {
    styles =
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    Icon = CheckCircle2;
  } else if (
    normalized === 'pending' ||
    normalized === 'requested' ||
    normalized === 'awaiting student response' ||
    normalized === 'rescheduled' ||
    normalized === 'in lecture'
  ) {
    styles =
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    Icon = Clock;
  } else if (normalized === 'assigned' || normalized === 'in progress') {
    styles =
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    Icon = Loader2;
  } else if (normalized === 'urgent' || normalized === 'high' || normalized === 'busy') {
    styles =
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
    Icon = AlertCircle;
  } else if (normalized === 'cancelled' || normalized === 'closed') {
    styles =
      'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    Icon = XCircle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${styles}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
