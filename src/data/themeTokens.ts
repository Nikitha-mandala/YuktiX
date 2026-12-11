import type { UserRole } from '../types.ts';

export interface CategoryTheme {
  cardSurface: string;
  iconBg: string;
  accentText: string;
  buttonBg: string;
  borderTint: string;
  hex: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  'cat-academic': {
    cardSurface:
      'bg-gradient-to-br from-blue-50/90 via-white to-white dark:from-blue-950/35 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-blue-600 text-white shadow-sm shadow-blue-600/20',
    accentText: 'text-blue-700 dark:text-blue-400',
    buttonBg: 'bg-blue-600 hover:bg-blue-700 text-white',
    borderTint: 'border-blue-200/80 hover:border-blue-400 dark:border-blue-800/60 dark:hover:border-blue-500',
    hex: '#2563EB',
  },
  'cat-counselling': {
    cardSurface:
      'bg-gradient-to-br from-rose-50/90 via-white to-white dark:from-rose-950/35 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-rose-600 text-white shadow-sm shadow-rose-600/20',
    accentText: 'text-rose-700 dark:text-rose-400',
    buttonBg: 'bg-rose-600 hover:bg-rose-700 text-white',
    borderTint: 'border-rose-200/80 hover:border-rose-400 dark:border-rose-800/60 dark:hover:border-rose-500',
    hex: '#E11D48',
  },
  'cat-financial': {
    cardSurface:
      'bg-gradient-to-br from-amber-50/90 via-white to-white dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-amber-500 text-white shadow-sm shadow-amber-500/20',
    accentText: 'text-amber-700 dark:text-amber-400',
    buttonBg: 'bg-amber-600 hover:bg-amber-700 text-white',
    borderTint: 'border-amber-200/80 hover:border-amber-400 dark:border-amber-800/60 dark:hover:border-amber-500',
    hex: '#D97706',
  },
  'cat-campus': {
    cardSurface:
      'bg-gradient-to-br from-orange-50/90 via-white to-white dark:from-orange-950/30 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-orange-600 text-white shadow-sm shadow-orange-600/20',
    accentText: 'text-orange-700 dark:text-orange-400',
    buttonBg: 'bg-orange-600 hover:bg-orange-700 text-white',
    borderTint: 'border-orange-200/80 hover:border-orange-400 dark:border-orange-800/60 dark:hover:border-orange-500',
    hex: '#EA580C',
  },
  'cat-hostel': {
    cardSurface:
      'bg-gradient-to-br from-emerald-50/90 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    borderTint: 'border-emerald-200/80 hover:border-emerald-400 dark:border-emerald-800/60 dark:hover:border-emerald-500',
    hex: '#059669',
  },
  'cat-technical': {
    cardSurface:
      'bg-gradient-to-br from-cyan-50/90 via-white to-white dark:from-cyan-950/30 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/20',
    accentText: 'text-cyan-700 dark:text-cyan-400',
    buttonBg: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    borderTint: 'border-cyan-200/80 hover:border-cyan-400 dark:border-cyan-800/60 dark:hover:border-cyan-500',
    hex: '#0891B2',
  },
  'cat-admin': {
    cardSurface:
      'bg-gradient-to-br from-violet-50/90 via-white to-white dark:from-violet-950/35 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-violet-600 text-white shadow-sm shadow-violet-600/20',
    accentText: 'text-violet-700 dark:text-violet-400',
    buttonBg: 'bg-violet-600 hover:bg-violet-700 text-white',
    borderTint: 'border-violet-200/80 hover:border-violet-400 dark:border-violet-800/60 dark:hover:border-violet-500',
    hex: '#7C3AED',
  },
  'cat-general': {
    cardSurface:
      'bg-gradient-to-br from-indigo-50/90 via-white to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    buttonBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    borderTint: 'border-indigo-200/80 hover:border-indigo-400 dark:border-indigo-800/60 dark:hover:border-indigo-500',
    hex: '#4F46E5',
  },
  'cat-admissions': {
    cardSurface:
      'bg-gradient-to-br from-teal-50/90 via-white to-white dark:from-teal-950/35 dark:via-slate-900 dark:to-slate-900',
    iconBg: 'bg-teal-600 text-white shadow-sm shadow-teal-600/20',
    accentText: 'text-teal-700 dark:text-teal-400',
    buttonBg: 'bg-teal-600 hover:bg-teal-700 text-white',
    borderTint: 'border-teal-200/80 hover:border-teal-400 dark:border-teal-800/60 dark:hover:border-teal-500',
    hex: '#0D9488',
  },
};

export function getCategoryTheme(categoryId?: string): CategoryTheme {
  return (categoryId && CATEGORY_THEMES[categoryId]) || CATEGORY_THEMES['cat-general'];
}

export interface RoleTheme {
  label: string;
  heroGradient: string;
  sidebarHeaderBg: string;
  activeNavBg: string;
  primaryButtonBg: string;
  accentText: string;
  softBadgeBg: string;
}

export const ROLE_THEMES: Record<UserRole, RoleTheme> = {
  student: {
    label: 'Student Support Workspace',
    heroGradient: 'bg-gradient-to-r from-[#0F2447] via-[#1D4ED8] to-[#0284C7]',
    sidebarHeaderBg: 'bg-gradient-to-r from-[#0F2447] to-[#1D4ED8] text-white',
    activeNavBg: 'bg-gradient-to-r from-[#0F2447] to-[#1D4ED8] text-white shadow-sm',
    primaryButtonBg: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
    accentText: 'text-sky-600 dark:text-sky-400',
    softBadgeBg: 'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200',
  },
  faculty: {
    label: 'Faculty Academic Connect Workspace',
    heroGradient: 'bg-gradient-to-r from-[#312E81] via-[#4F46E5] to-[#7C3AED]',
    sidebarHeaderBg: 'bg-gradient-to-r from-[#312E81] to-[#6D28D9] text-white',
    activeNavBg: 'bg-gradient-to-r from-[#4338CA] to-[#6D28D9] text-white shadow-sm',
    primaryButtonBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    softBadgeBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200',
  },
  staff: {
    label: 'Support Staff Operations Desk',
    heroGradient: 'bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#0D9488]',
    sidebarHeaderBg: 'bg-gradient-to-r from-[#064E3B] to-[#0D9488] text-white',
    activeNavBg: 'bg-gradient-to-r from-[#047857] to-[#0D9488] text-white shadow-sm',
    primaryButtonBg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    softBadgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
  },
  admin: {
    label: 'Campus Administration Console',
    heroGradient: 'bg-gradient-to-r from-[#7F1D1D] via-[#BE123C] to-[#D97706]',
    sidebarHeaderBg: 'bg-gradient-to-r from-[#881337] to-[#BE123C] text-white',
    activeNavBg: 'bg-gradient-to-r from-[#9F1239] to-[#BE123C] text-white shadow-sm',
    primaryButtonBg: 'bg-rose-700 hover:bg-rose-800 text-white',
    accentText: 'text-rose-600 dark:text-rose-400',
    softBadgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200',
  },
  guest: {
    label: 'Prospective Student · Guest Explorer',
    heroGradient: 'bg-gradient-to-r from-[#92400E] via-[#D97706] to-[#EA580C]',
    sidebarHeaderBg: 'bg-gradient-to-r from-[#92400E] to-[#D97706] text-white',
    activeNavBg: 'bg-gradient-to-r from-[#B45309] to-[#EA580C] text-white shadow-sm',
    primaryButtonBg: 'bg-amber-600 hover:bg-amber-700 text-white',
    accentText: 'text-amber-700 dark:text-amber-400',
    softBadgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
  },
};
