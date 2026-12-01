import { BellRing, Briefcase, Sparkles, TrendingUp } from 'lucide-react';
import type { DashboardAnalytics } from '../types/career';

interface KpiStripProps {
  analytics: DashboardAnalytics;
}

export function KpiStrip({ analytics }: KpiStripProps) {
  const atsTone =
    analytics.averageAtsScore >= 75
      ? {
          badge: 'bg-[#ECFDF5] text-[#2E7D5B] border-[#B7E4CE]',
          label: 'Strong alignment',
        }
      : analytics.averageAtsScore >= 50
        ? {
            badge: 'bg-[#FFFBEB] text-[#B7791F] border-[#F6E0B5]',
            label: 'Competitive fit',
          }
        : {
            badge: 'bg-[#FFF5F5] text-[#C53030] border-[#FED7D7]',
            label: 'Needs tailoring',
          };

  const followUpTone =
    analytics.followUpsDueCount > 0
      ? 'bg-[#FFFBEB] text-[#B7791F] border-[#F6E0B5]'
      : 'bg-[#ECFDF5] text-[#2E7D5B] border-[#B7E4CE]';

  return (
    <section aria-label="Pipeline Summary Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#7A617A] uppercase">
              Total Applications
            </p>
            <p className="font-editorial mt-2 text-3xl font-semibold text-[#2D1E2F]">
              {analytics.totalApplications}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2F6] text-[#D97793]">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-[#6E566E]">
          <span className="inline-flex items-center rounded-full border border-[#F3D8DF] bg-[#FFF8F9] px-2.5 py-0.5 font-medium text-[#2D1E2F]">
            {analytics.activeApplications} submitted
          </span>
          <span>across active boards</span>
        </div>
      </article>

      <article className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#7A617A] uppercase">
              Avg ATS Match
            </p>
            <p className="font-editorial mt-2 text-3xl font-semibold text-[#2D1E2F]">
              {analytics.averageAtsScore}%
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF7F0] text-[#C89B6E]">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${atsTone.badge}`}
          >
            {atsTone.label}
          </span>
          <span className="text-[#6E566E]">vs saved JDs</span>
        </div>
      </article>

      <article className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#7A617A] uppercase">
              Follow-Ups Due
            </p>
            <p className="font-editorial mt-2 text-3xl font-semibold text-[#2D1E2F]">
              {analytics.followUpsDueCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#B7791F]">
            <BellRing className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${followUpTone}`}
          >
            {analytics.followUpsDueCount > 0 ? '7+ days waiting' : 'All caught up'}
          </span>
          <span className="text-[#6E566E]">HR nudges ready</span>
        </div>
      </article>

      <article className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#7A617A] uppercase">
              Interview Conversion
            </p>
            <p className="font-editorial mt-2 text-3xl font-semibold text-[#2D1E2F]">
              {analytics.interviewConversionRate}%
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#2E7D5B]">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-[#6E566E]">
          <span className="inline-flex items-center rounded-full border border-[#B7E4CE] bg-[#ECFDF5] px-2.5 py-0.5 font-semibold text-[#2E7D5B]">
            Interview &amp; Offer
          </span>
          <span>of submitted roles</span>
        </div>
      </article>
    </section>
  );
}
