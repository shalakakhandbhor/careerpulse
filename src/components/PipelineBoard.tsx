import { useState, type DragEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Building2,
  Calendar,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  ATSAnalysisResult,
  ApplicationStage,
  JobApplication,
  JobPortal,
} from '../types/career';
import {
  JOB_PORTALS,
  PIPELINE_STAGES,
  getDaysSince,
  isFollowUpOverdue,
} from '../utils/analyticsEngine';

interface PipelineBoardProps {
  applications: JobApplication[];
  atsByJobId: ReadonlyMap<string, ATSAnalysisResult>;
  onMoveStage: (jobId: string, nextStage: ApplicationStage) => void;
  onSelectJob: (jobId: string) => void;
  onOpenScratchpad: () => void;
}

const STAGE_ACCENTS: Record<
  ApplicationStage,
  { dot: string; headerBg: string; countPill: string }
> = {
  Wishlist: {
    dot: 'bg-[#D9A7B8]',
    headerBg: 'bg-[#FFF5F8]',
    countPill: 'bg-white text-[#6E566E] border-[#F3D8DF]',
  },
  Applied: {
    dot: 'bg-[#D97793]',
    headerBg: 'bg-[#FFF2F6]',
    countPill: 'bg-white text-[#B45372] border-[#F3D8DF]',
  },
  Assessment: {
    dot: 'bg-[#C89B6E]',
    headerBg: 'bg-[#FDF7F0]',
    countPill: 'bg-white text-[#9A7148] border-[#EAD6BE]',
  },
  Interview: {
    dot: 'bg-[#7F5A83]',
    headerBg: 'bg-[#F8F3F9]',
    countPill: 'bg-white text-[#6B486F] border-[#E5D5E8]',
  },
  Offer: {
    dot: 'bg-[#2E7D5B]',
    headerBg: 'bg-[#ECFDF5]',
    countPill: 'bg-white text-[#2E7D5B] border-[#B7E4CE]',
  },
};

function getAtsPillClasses(score: number): string {
  if (score >= 75) {
    return 'border-[#B7E4CE] bg-[#ECFDF5] text-[#2E7D5B]';
  }
  if (score >= 50) {
    return 'border-[#F6E0B5] bg-[#FFFBEB] text-[#B7791F]';
  }
  return 'border-[#FED7D7] bg-[#FFF5F5] text-[#C53030]';
}

export function PipelineBoard({
  applications,
  atsByJobId,
  onMoveStage,
  onSelectJob,
  onOpenScratchpad,
}: PipelineBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [portalFilter, setPortalFilter] = useState<JobPortal | 'All'>('All');
  const [onlyFollowUpsDue, setOnlyFollowUpsDue] = useState(false);
  const [dragOverStage, setDragOverStage] = useState<ApplicationStage | null>(null);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredApplications = applications.filter((app) => {
    if (portalFilter !== 'All' && app.portal !== portalFilter) {
      return false;
    }
    if (onlyFollowUpsDue && !isFollowUpOverdue(app)) {
      return false;
    }
    if (normalizedSearch) {
      const haystack = `${app.company} ${app.role} ${app.location} ${app.portal}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }
    return true;
  });

  const handleDragStart = (event: DragEvent<HTMLElement>, jobId: string) => {
    event.dataTransfer.setData('text/plain', jobId);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnStage = (
    event: DragEvent<HTMLDivElement>,
    stage: ApplicationStage
  ) => {
    event.preventDefault();
    setDragOverStage(null);
    const jobId = event.dataTransfer.getData('text/plain');
    if (jobId) {
      onMoveStage(jobId, stage);
    }
  };

  return (
    <section aria-label="Job Application Pipeline" className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C89B6E] uppercase">
            Application Kanban
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#2D1E2F]">
            Active Job Pipeline
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9B829B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or role..."
              aria-label="Search applications"
              className="w-full rounded-xl border border-[#F3D8DF] bg-white py-2 pr-3 pl-9 text-xs text-[#2D1E2F] placeholder:text-[#9B829B] focus:border-[#D97793] focus:outline-none sm:w-56 sm:text-sm"
            />
          </div>

          <select
            value={portalFilter}
            onChange={(e) => setPortalFilter(e.target.value as JobPortal | 'All')}
            aria-label="Filter by job portal"
            className="rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-xs font-medium text-[#2D1E2F] focus:border-[#D97793] focus:outline-none sm:text-sm"
          >
            <option value="All">All Portals</option>
            {JOB_PORTALS.map((portal) => (
              <option key={portal} value={portal}>
                {portal}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyFollowUpsDue((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              onlyFollowUpsDue
                ? 'border-[#F6E0B5] bg-[#FFFBEB] text-[#B7791F]'
                : 'border-[#F3D8DF] bg-white text-[#6E566E] hover:border-[#D97793]/50'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            <span>Follow-Ups Due</span>
          </button>

          <button
            type="button"
            onClick={onOpenScratchpad}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C89B6E]/40 bg-[#FDF7F0] px-3 py-2 text-xs font-semibold text-[#8E653B] transition hover:bg-[#FAF0E3] sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Paste &amp; Check JD</span>
          </button>
        </div>
      </div>

      {/* 5-Column Horizontal Scroll on Mobile/Tablet, 5-Col Grid on Wide Desktop */}
      <div className="flex gap-4 overflow-x-auto pb-3 xl:grid xl:grid-cols-5 xl:overflow-visible">
        {PIPELINE_STAGES.map((stage, stageIndex) => {
          const stageApps = filteredApplications.filter((app) => app.stage === stage);
          const style = STAGE_ACCENTS[stage];
          const isDropTarget = dragOverStage === stage;

          return (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDropOnStage(e, stage)}
              className={`flex min-h-[380px] w-[285px] shrink-0 flex-col rounded-2xl border transition xl:w-auto ${
                isDropTarget
                  ? 'border-[#D97793] bg-[#FFF2F6]/80 ring-2 ring-[#D97793]/20'
                  : 'border-[#F3D8DF] bg-white/75'
              }`}
            >
              <div
                className={`flex items-center justify-between rounded-t-2xl border-b border-[#F3D8DF] px-4 py-3 ${style.headerBg}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                  <h3 className="text-sm font-bold text-[#2D1E2F]">{stage}</h3>
                </div>
                <span
                  className={`inline-flex min-w-6 items-center justify-center rounded-full border px-2 py-0.5 text-xs font-semibold ${style.countPill}`}
                >
                  {stageApps.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-3">
                {stageApps.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#F3D8DF] bg-[#FFF8F9]/60 p-4 text-center text-xs text-[#9B829B]">
                    No roles in {stage}
                  </div>
                ) : (
                  stageApps.map((app) => {
                    const ats = atsByJobId.get(app.id);
                    const score = ats ? ats.score : 0;
                    const overdue = isFollowUpOverdue(app);
                    const daysWaiting = getDaysSince(app.lastFollowUpDate || app.appliedDate);
                    const prevStage =
                      stageIndex > 0 ? PIPELINE_STAGES[stageIndex - 1] : null;
                    const nextStage =
                      stageIndex < PIPELINE_STAGES.length - 1
                        ? PIPELINE_STAGES[stageIndex + 1]
                        : null;

                    return (
                      <article
                        key={app.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, app.id)}
                        className="group flex flex-col rounded-xl border border-[#F3D8DF] bg-white p-3.5 shadow-[0_2px_10px_-4px_rgba(45,30,47,0.06)] transition hover:-translate-y-0.5 hover:border-[#D97793]/60 hover:shadow-[0_8px_22px_-8px_rgba(217,119,147,0.22)]"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectJob(app.id)}
                          className="text-left focus:outline-none"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#F3D8DF] bg-[#FFF8F9] px-2 py-0.5 text-[11px] font-semibold text-[#6E566E]">
                              {app.portal}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${getAtsPillClasses(score)}`}
                            >
                              {score}% ATS
                            </span>
                          </div>

                          <h4 className="mt-2.5 text-sm font-bold text-[#2D1E2F] group-hover:text-[#B45372]">
                            {app.role}
                          </h4>
                          <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#5F4961]">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#C89B6E]" />
                            <span className="truncate">{app.company}</span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#7A617A]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {app.location}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {app.appliedDate}
                            </span>
                          </div>

                          {overdue && (
                            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#F6E0B5] bg-[#FFFBEB] px-2 py-1 text-[11px] font-semibold text-[#B7791F]">
                              <BellRing className="h-3 w-3 shrink-0" />
                              <span>Follow-Up Due · {daysWaiting}d</span>
                            </div>
                          )}
                        </button>

                        <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-[#F8E9EE] pt-2.5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!prevStage}
                              onClick={() => prevStage && onMoveStage(app.id, prevStage)}
                              title={prevStage ? `Move to ${prevStage}` : 'First stage'}
                              aria-label={
                                prevStage
                                  ? `Move ${app.company} back to ${prevStage}`
                                  : 'Already at first stage'
                              }
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#F3D8DF] text-[#6E566E] transition hover:bg-[#FFF5F8] hover:text-[#2D1E2F] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!nextStage}
                              onClick={() => nextStage && onMoveStage(app.id, nextStage)}
                              title={nextStage ? `Move to ${nextStage}` : 'Final stage'}
                              aria-label={
                                nextStage
                                  ? `Advance ${app.company} to ${nextStage}`
                                  : 'Already at final stage'
                              }
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#F3D8DF] text-[#6E566E] transition hover:bg-[#FFF5F8] hover:text-[#2D1E2F] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectJob(app.id)}
                            className="rounded-lg bg-[#FFF5F8] px-2.5 py-1 text-[11px] font-semibold text-[#B45372] transition hover:bg-[#FDE6EE]"
                          >
                            ATS &amp; Follow-Up
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
