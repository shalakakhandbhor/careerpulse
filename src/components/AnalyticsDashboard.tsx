import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Compass, Layers } from 'lucide-react';
import type { DashboardAnalytics } from '../types/career';

interface AnalyticsDashboardProps {
  analytics: DashboardAnalytics;
}

const FUNNEL_COLORS = ['#E8C2CE', '#D97793', '#C89B6E', '#7F5A83', '#2E7D5B'];

export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  const hasApplications = analytics.totalApplications > 0;

  return (
    <section aria-label="Pipeline Analytics" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C89B6E] uppercase">
            Performance &amp; Skill Intelligence
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#2D1E2F]">
            Conversion &amp; Gap Insights
          </h2>
        </div>
        <p className="text-xs text-[#6E566E]">
          Live metrics update automatically as you move cards or refine your resume skills.
        </p>
      </div>

      {!hasApplications ? (
        <div className="rounded-2xl border border-[#F3D8DF] bg-white p-10 text-center shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
          <p className="font-editorial text-lg font-semibold text-[#2D1E2F]">
            No application data yet
          </p>
          <p className="mt-1 text-sm text-[#6E566E]">
            Add a job application or restore demo data to view stage conversions and skill insights.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* 1. Application Funnel BarChart */}
          <article className="flex flex-col rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#2D1E2F]">
                  Application Funnel
                </h3>
                <p className="text-xs text-[#6E566E]">
                  Cumulative progression by stage
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF2F6] text-[#D97793]">
                <Layers className="h-4 w-4" />
              </div>
            </div>
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.funnelMetrics}
                  margin={{ top: 8, right: 8, left: -22, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F6E5EA" vertical={false} />
                  <XAxis
                    dataKey="stage"
                    tick={{ fill: '#5F4961', fontSize: 11 }}
                    axisLine={{ stroke: '#F3D8DF' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#7A617A', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#FFF5F8' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#F3D8DF',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#2D1E2F',
                    }}
                    formatter={(value, _name, item) => {
                      const payload = item?.payload as
                        | { conversionFromTotal?: number; count?: number }
                        | undefined;
                      return [
                        `${String(value ?? 0)} reached (${payload?.conversionFromTotal ?? 0}% of total · ${payload?.count ?? 0} active here)`,
                        'Pipeline',
                      ];
                    }}
                  />
                  <Bar dataKey="cumulativeCount" radius={[8, 8, 0, 0]} maxBarSize={38}>
                    {analytics.funnelMetrics.map((entry, idx) => (
                      <Cell
                        key={entry.stage}
                        fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* 2. Portal Callback Rate Chart */}
          <article className="flex flex-col rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#2D1E2F]">
                  Portal Callback Rate
                </h3>
                <p className="text-xs text-[#6E566E]">
                  % reaching Assessment, Interview, or Offer
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FDF7F0] text-[#C89B6E]">
                <Compass className="h-4 w-4" />
              </div>
            </div>
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.portalMetrics}
                  margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F6E5EA" vertical={false} />
                  <XAxis
                    dataKey="portal"
                    tick={{ fill: '#5F4961', fontSize: 11 }}
                    axisLine={{ stroke: '#F3D8DF' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: '#7A617A', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#FDF7F0' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#F3D8DF',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#2D1E2F',
                    }}
                    formatter={(value, _name, item) => {
                      const payload = item?.payload as
                        | { callbacks?: number; totalApplications?: number }
                        | undefined;
                      return [
                        `${String(value ?? 0)}% (${payload?.callbacks ?? 0}/${payload?.totalApplications ?? 0} roles)`,
                        'Callback Rate',
                      ];
                    }}
                  />
                  <Bar
                    dataKey="callbackRate"
                    fill="#C89B6E"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* 3. Top Missing Skills Gap Chart */}
          <article className="flex flex-col rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#2D1E2F]">
                  Top Missing Skills
                </h3>
                <p className="text-xs text-[#6E566E]">
                  Most requested gaps across saved JDs
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF5F5] text-[#C53030]">
                <BarChart3 className="h-4 w-4" />
              </div>
            </div>

            {analytics.topMissingSkills.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#B7E4CE] bg-[#ECFDF5]/60 p-6 text-center">
                <p className="text-sm font-semibold text-[#2E7D5B]">
                  Zero skill gaps detected!
                </p>
                <p className="mt-1 text-xs text-[#4C6B5D]">
                  Your resume covers every core requirement across your saved roles.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.topMissingSkills}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F6E5EA" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: '#7A617A', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="skill"
                      width={96}
                      tick={{ fill: '#2D1E2F', fontSize: 11, fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#FFF5F8' }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#F3D8DF',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#2D1E2F',
                      }}
                      formatter={(value, _name, item) => {
                        const payload = item?.payload as
                          | { percentageOfJobs?: number }
                          | undefined;
                        return [
                          `Missing in ${String(value ?? 0)} role(s) (${payload?.percentageOfJobs ?? 0}%)`,
                          'Skill Demand',
                        ];
                      }}
                    />
                    <Bar
                      dataKey="missingCount"
                      fill="#D97793"
                      radius={[0, 8, 8, 0]}
                      maxBarSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
