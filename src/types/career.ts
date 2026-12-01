export type ApplicationStage =
  | 'Wishlist'
  | 'Applied'
  | 'Assessment'
  | 'Interview'
  | 'Offer';

export type JobPortal =
  | 'LinkedIn'
  | 'Superset'
  | 'Naukri'
  | 'Internshala'
  | 'Direct';

export type PrepCategory = 'SQL' | 'Python' | 'Power BI' | 'DSA/Core';

export type PrepStatus = 'Needs Revision' | 'Mastered';

export type MatchTier = 'high' | 'medium' | 'low';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  portal: JobPortal;
  stage: ApplicationStage;
  appliedDate: string;
  lastFollowUpDate?: string;
  location: string;
  compensation?: string;
  recruiterName?: string;
  recruiterEmail?: string;
  jobUrl?: string;
  jobDescription: string;
  notes: string;
}

export interface ATSAnalysisResult {
  score: number;
  tier: MatchTier;
  cosineSimilarity: number;
  skillCoverage: number;
  matchedSkills: string[];
  missingSkills: string[];
  jdTokenCount: number;
  resumeTokenCount: number;
  jdSkills: string[];
}

export interface InterviewMistake {
  id: string;
  title: string;
  category: PrepCategory;
  companyContext: string;
  mistakeMade: string;
  correctionNote: string;
  status: PrepStatus;
  updatedAt: string;
}

export interface FunnelMetric {
  stage: ApplicationStage;
  count: number;
  cumulativeCount: number;
  conversionFromPrevious: number;
  conversionFromTotal: number;
}

export interface PortalMetric {
  portal: JobPortal;
  totalApplications: number;
  callbacks: number;
  callbackRate: number;
}

export interface SkillGapMetric {
  skill: string;
  missingCount: number;
  percentageOfJobs: number;
}

export interface DashboardAnalytics {
  totalApplications: number;
  activeApplications: number;
  averageAtsScore: number;
  followUpsDueCount: number;
  overdueApplicationIds: string[];
  interviewConversionRate: number;
  funnelMetrics: FunnelMetric[];
  portalMetrics: PortalMetric[];
  topMissingSkills: SkillGapMetric[];
}

export interface CareerBloomState {
  applications: JobApplication[];
  resumeText: string;
  resumeSkills: string[];
  prepEntries: InterviewMistake[];
}
