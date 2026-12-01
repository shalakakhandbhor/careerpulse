import type {
  ATSAnalysisResult,
  ApplicationStage,
  DashboardAnalytics,
  FunnelMetric,
  JobApplication,
  JobPortal,
  PortalMetric,
  SkillGapMetric,
} from '../types/career';

export const PIPELINE_STAGES: readonly ApplicationStage[] = [
  'Wishlist',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
] as const;

export const JOB_PORTALS: readonly JobPortal[] = [
  'LinkedIn',
  'Superset',
  'Naukri',
  'Internshala',
  'Direct',
] as const;

const STAGE_ORDER: Record<ApplicationStage, number> = {
  Wishlist: 0,
  Applied: 1,
  Assessment: 2,
  Interview: 3,
  Offer: 4,
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const FOLLOW_UP_THRESHOLD_DAYS = 7;

/**
 * Calculates whole elapsed days between an ISO `YYYY-MM-DD` date string and a reference date.
 *
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * Edge Cases: Returns 0 for empty or malformed date strings, and clamps negative future offsets to 0.
 */
export function getDaysSince(isoDate: string, referenceDate: Date = new Date()): number {
  if (!isoDate) return 0;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 0;

  const refMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffDays = Math.floor((refMidnight.getTime() - parsed.getTime()) / MS_PER_DAY);
  return Math.max(0, diffDays);
}

/**
 * Determines whether an application requires an HR follow-up nudge.
 * Triggered for active waiting stages (`Applied` or `Assessment`) when `>= 7` days
 * have elapsed since `appliedDate` (or `lastFollowUpDate` if already nudged).
 *
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 */
export function isFollowUpOverdue(
  app: JobApplication,
  referenceDate: Date = new Date()
): boolean {
  if (app.stage !== 'Applied' && app.stage !== 'Assessment') {
    return false;
  }
  const anchorDate = app.lastFollowUpDate || app.appliedDate;
  return getDaysSince(anchorDate, referenceDate) >= FOLLOW_UP_THRESHOLD_DAYS;
}

/**
 * Computes all pipeline KPIs, stage funnel conversions, portal callback metrics,
 * overdue HR follow-up identifiers, and aggregated missing-skill frequencies
 * in a single O(K) pass over the application list.
 *
 * Algorithm: Single-pass reducer accumulating stage histograms, portal counters,
 * overdue IDs, and missing-skill frequency maps concurrently.
 * Time Complexity: O(K * S) where K is the number of applications and S is average missing skills per JD (effectively O(K)).
 * Space Complexity: O(P + U) where P is the fixed portal/stage count and U is unique missing skills.
 * Edge Cases: Zero applications yield 0% across all rates (zero-division safe).
 */
export function computeDashboardAnalytics(
  applications: JobApplication[],
  atsByJobId: ReadonlyMap<string, ATSAnalysisResult>,
  referenceDate: Date = new Date()
): DashboardAnalytics {
  const stageCounts: Record<ApplicationStage, number> = {
    Wishlist: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
  };

  const portalStats = new Map<JobPortal, { total: number; callbacks: number }>();
  for (const portal of JOB_PORTALS) {
    portalStats.set(portal, { total: 0, callbacks: 0 });
  }

  const missingSkillCounts = new Map<string, number>();
  const overdueApplicationIds: string[] = [];

  let atsScoreSum = 0;
  let atsCount = 0;
  let submittedCount = 0;
  let interviewOrOfferCount = 0;

  // Single O(K) reducer pass over all job applications
  for (const app of applications) {
    stageCounts[app.stage] += 1;

    const stageRank = STAGE_ORDER[app.stage];
    if (stageRank >= STAGE_ORDER.Applied) {
      submittedCount += 1;
    }
    if (stageRank >= STAGE_ORDER.Interview) {
      interviewOrOfferCount += 1;
    }

    const portalEntry = portalStats.get(app.portal) ?? { total: 0, callbacks: 0 };
    portalEntry.total += 1;
    if (stageRank >= STAGE_ORDER.Assessment) {
      portalEntry.callbacks += 1;
    }
    portalStats.set(app.portal, portalEntry);

    if (isFollowUpOverdue(app, referenceDate)) {
      overdueApplicationIds.push(app.id);
    }

    const ats = atsByJobId.get(app.id);
    if (ats) {
      atsScoreSum += ats.score;
      atsCount += 1;
      for (const skill of ats.missingSkills) {
        missingSkillCounts.set(skill, (missingSkillCounts.get(skill) ?? 0) + 1);
      }
    }
  }

  const totalApplications = applications.length;
  const averageAtsScore = atsCount > 0 ? Math.round(atsScoreSum / atsCount) : 0;
  const interviewConversionRate =
    submittedCount > 0 ? Math.round((interviewOrOfferCount / submittedCount) * 100) : 0;

  // Compute cumulative stage funnel conversions in reverse O(1) pass over fixed 5 stages
  const cumulativeByStage: Record<ApplicationStage, number> = {
    Wishlist: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
  };

  let runningCumulative = 0;
  for (let i = PIPELINE_STAGES.length - 1; i >= 0; i--) {
    const stage = PIPELINE_STAGES[i];
    runningCumulative += stageCounts[stage];
    cumulativeByStage[stage] = runningCumulative;
  }

  const funnelMetrics: FunnelMetric[] = PIPELINE_STAGES.map((stage, index) => {
    const cumulativeCount = cumulativeByStage[stage];
    const previousCumulative =
      index === 0 ? totalApplications : cumulativeByStage[PIPELINE_STAGES[index - 1]];

    const conversionFromPrevious =
      previousCumulative > 0 ? Math.round((cumulativeCount / previousCumulative) * 100) : 0;
    const conversionFromTotal =
      totalApplications > 0 ? Math.round((cumulativeCount / totalApplications) * 100) : 0;

    return {
      stage,
      count: stageCounts[stage],
      cumulativeCount,
      conversionFromPrevious,
      conversionFromTotal,
    };
  });

  const portalMetrics: PortalMetric[] = Array.from(portalStats.entries())
    .filter(([, stats]) => stats.total > 0)
    .map(([portal, stats]) => ({
      portal,
      totalApplications: stats.total,
      callbacks: stats.callbacks,
      callbackRate: stats.total > 0 ? Math.round((stats.callbacks / stats.total) * 100) : 0,
    }));

  const topMissingSkills: SkillGapMetric[] = Array.from(missingSkillCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 7)
    .map(([skill, missingCount]) => ({
      skill,
      missingCount,
      percentageOfJobs:
        totalApplications > 0 ? Math.round((missingCount / totalApplications) * 100) : 0,
    }));

  return {
    totalApplications,
    activeApplications: submittedCount,
    averageAtsScore,
    followUpsDueCount: overdueApplicationIds.length,
    overdueApplicationIds,
    interviewConversionRate,
    funnelMetrics,
    portalMetrics,
    topMissingSkills,
  };
}
