import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  FileCheck,
  FilePlus2,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Laptop,
  Search,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { getCategoryTheme } from '../data/themeTokens.ts';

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

export const HelpdeskView: React.FC = () => {
  const { categories, services, selectedId, navigate } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>(selectedId || 'all');
  const [search, setSearch] = useState('');

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      const catMatch = activeCategory === 'all' || s.categoryId === activeCategory;
      const qMatch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [activeCategory, search, services]);

  const currentCategory = categories.find((c) => c.id === activeCategory);
  const currentCatTheme = currentCategory ? getCategoryTheme(currentCategory.id) : null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#0F2447] via-[#1D4ED8] to-[#0891B2] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
            8 Color-Coded Campus Support Sections
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">
            Student Self-Service Helpdesk
          </h1>
          <p className="text-sm text-sky-100 mt-1">
            Browse verified instructions, required documents, and support channels across all campus categories.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-sky-100 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scholarship, hostel, counselling..."
            className="w-full rounded-xl border border-white/25 bg-white/15 text-white placeholder:text-sky-100/80 pl-9 pr-3 py-2 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-slate-900 text-white dark:bg-sky-600 shadow-sm'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          All Sections ({categories.length})
        </button>
        {categories.map((cat) => {
          const theme = getCategoryTheme(cat.id);
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? `${theme.buttonBg} shadow-sm`
                  : `bg-white dark:bg-slate-900 border ${theme.borderTint} ${theme.accentText}`
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {currentCategory && currentCatTheme && (
        <div
          className={`rounded-xl border ${currentCatTheme.borderTint} ${currentCatTheme.cardSurface} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
          <div className="flex items-start gap-3.5">
            {(() => {
              const Icon = ICON_MAP[currentCategory.iconName] || HelpCircle;
              return (
                <div
                  className={`h-11 w-11 rounded-xl ${currentCatTheme.iconBg} flex items-center justify-center shrink-0`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              );
            })()}
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {currentCategory.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {currentCategory.description}
              </p>
              <p className={`text-xs font-medium mt-1.5 ${currentCatTheme.accentText}`}>
                Department: {currentCategory.department} · Contact: {currentCategory.contactEmail}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('submit-request', currentCategory.id)}
            className={`px-4 py-2 rounded-lg ${currentCatTheme.buttonBg} text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors`}
          >
            Submit Query
          </button>
        </div>
      )}

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="text-sm text-slate-500">No support services matched your filter.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((srv) => {
            const cat = categories.find((c) => c.id === srv.categoryId);
            const theme = getCategoryTheme(srv.categoryId);
            const Icon = (cat && ICON_MAP[cat.iconName]) || HelpCircle;
            return (
              <div
                key={srv.id}
                className={`rounded-xl border ${theme.borderTint} ${theme.cardSurface} p-5 flex flex-col justify-between transition-all hover:shadow-sm`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-lg ${theme.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className={`text-xs font-semibold ${theme.accentText}`}>
                      {cat?.name} · {srv.turnaroundTime || 'Standard SLA'}
                    </p>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {srv.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {srv.summary}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => navigate('service-details', srv.id)}
                    className={`text-xs font-semibold ${theme.accentText} hover:underline inline-flex items-center gap-1 cursor-pointer`}
                  >
                    <span>Instructions &amp; Guidelines</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {srv.appointmentAvailable && (
                    <button
                      onClick={() => navigate('book-appointment', srv.id)}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                    >
                      Book slot
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ServiceDetailsView: React.FC = () => {
  const { services, categories, selectedId, navigate } = useApp();
  const service = services.find((s) => s.id === selectedId) || services[0];

  if (!service) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Service details unavailable.
      </div>
    );
  }

  const category = categories.find((c) => c.id === service.categoryId);
  const theme = getCategoryTheme(service.categoryId);
  const Icon = (category && ICON_MAP[category.iconName]) || HelpCircle;

  return (
    <div className="max-w-3xl space-y-6">
      <button
        onClick={() => navigate('helpdesk')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Student Helpdesk</span>
      </button>

      <div className={`rounded-2xl border ${theme.borderTint} bg-white dark:bg-slate-900 overflow-hidden`}>
        <div className={`${theme.cardSurface} p-6 sm:p-8 border-b border-slate-200/70 dark:border-slate-800 flex items-start gap-4`}>
          <div className={`h-12 w-12 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className={`text-xs font-semibold ${theme.accentText}`}>
              {category?.name} · {service.department}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {service.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {service.summary}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800 text-sm">
            <div>
              <p className="text-xs text-slate-500">Responsible Department</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{service.department}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Official Contact</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{service.contactEmail}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Expected Turnaround</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {service.turnaroundTime || '1–2 working days'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Appointment Option</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {service.appointmentAvailable ? 'Available for slot booking' : 'Online support ticket only'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Step-by-Step Instructions
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {service.instructions}
              </p>
            </div>

            {service.eligibility && (
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Eligibility Guidelines
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{service.eligibility}</p>
              </div>
            )}

            {service.requiredDocuments && (
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Required Documents
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {service.requiredDocuments}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('submit-request', `${service.categoryId}::${service.id}`)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg ${theme.buttonBg} text-sm font-semibold transition-colors cursor-pointer`}
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Submit Support Request</span>
            </button>
            {service.appointmentAvailable && (
              <button
                onClick={() => navigate('book-appointment', service.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>Book an Appointment</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
