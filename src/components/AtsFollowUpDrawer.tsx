import { useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import type { ApplicationStage, JobApplication } from '../types/career';
import { PIPELINE_STAGES, getDaysSince, isFollowUpOverdue } from '../utils/analyticsEngine';
import { analyzeATSCompatibility } from '../utils/atsEngine';
import { generateFollowUpTemplates } from '../utils/followUpTemplates';

interface AtsFollowUpDrawerProps {
  isOpen: boolean;
  application: JobApplication | null;
  resumeText: string;
  resumeSkills: string[];
  onClose: () => void;
  onUpdateApplication: (updated: JobApplication) => void;
  onDeleteApplication: (jobId: string) => void;
  onAddResumeSkill: (skill: string) => void;
}

export function AtsFollowUpDrawer({
  isOpen,
  application,
  resumeText,
  resumeSkills,
  onClose,
  onUpdateApplication,
  onDeleteApplication,
  onAddResumeSkill,
}: AtsFollowUpDrawerProps) {
  const [scratchpadJd, setScratchpadJd] = useState(
    'We are looking for a Product Data Analyst fluent in SQL, Python, Pandas, Power BI, DAX, A/B Testing, Statistics, and Snowflake to build growth dashboards and retention cohorts.'
  );
  const [activeChannel, setActiveChannel] = useState<'email' | 'linkedin'>('email');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isOpen) return null;

  const isScratchpadMode = application === null;
  const activeJd = isScratchpadMode ? scratchpadJd : application.jobDescription;

  const liveAts = analyzeATSCompatibility(activeJd, resumeText, resumeSkills);

  const tierStyle =
    liveAts.tier === 'high'
      ? {
          badge: 'border-[#B7E4CE] bg-[#ECFDF5] text-[#2E7D5B]',
          bar: 'bg-[#2E7D5B]',
          label: 'High Match',
        }
      : liveAts.tier === 'medium'
        ? {
            badge: 'border-[#F6E0B5] bg-[#FFFBEB] text-[#B7791F]',
            bar: 'bg-[#C89B6E]',
            label: 'Moderate Fit',
          }
        : {
            badge: 'border-[#FED7D7] bg-[#FFF5F5] text-[#C53030]',
            bar: 'bg-[#C53030]',
            label: 'Skill Gaps Found',
          };

  const templates = application
    ? generateFollowUpTemplates(application, liveAts)
    : null;

  const overdue = application ? isFollowUpOverdue(application) : false;
  const daysSinceAnchor = application
    ? getDaysSince(application.lastFollowUpDate || application.appliedDate)
    : 0;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Clipboard fallback unavailable in restricted browser context
    }
  };

  const handleMarkFollowedUp = () => {
    if (!application) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    onUpdateApplication({
      ...application,
      lastFollowUpDate: todayIso,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#2D1E2F]/35 backdrop-blur-xs">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={
          isScratchpadMode
            ? 'Live ATS Job Description Analyzer'
            : `${application.company} ATS & Follow-Up Studio`
        }
        className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-[#F3D8DF] bg-[#FFF8F9] shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F3D8DF] bg-white px-6 py-5">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#C89B6E] uppercase">
              {isScratchpadMode ? 'Instant JD Matcher' : `${application.portal} · ${application.location}`}
            </p>
            <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#2D1E2F]">
              {isScratchpadMode ? 'Live ATS Analyzer' : application.role}
            </h2>
            {!isScratchpadMode && (
              <p className="text-sm font-medium text-[#6E566E]">
                {application.company}
                {application.compensation ? ` · ${application.compensation}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-2 text-[#6E566E] transition hover:bg-[#FFF0F4] hover:text-[#2D1E2F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Scroll Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* ATS Score Card */}
          <div className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF2F6] text-[#D97793]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#7A617A] uppercase">
                    Resume-to-JD Compatibility
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-editorial text-3xl font-bold text-[#2D1E2F]">
                      {liveAts.score}%
                    </span>
                    <span className="text-xs text-[#6E566E]">
                      ({liveAts.skillCoverage}% skill coverage)
                    </span>
                  </div>
                </div>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tierStyle.badge}`}
              >
                {tierStyle.label}
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F8E9EE]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${tierStyle.bar}`}
                style={{ width: `${liveAts.score}%` }}
              />
            </div>

            {/* Matched & Missing Skills */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#2E7D5B]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Matched Skills ({liveAts.matchedSkills.length})</span>
                </p>
                {liveAts.matchedSkills.length === 0 ? (
                  <p className="text-xs text-[#9B829B]">
                    Paste a detailed job description to detect matching skills.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {liveAts.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center rounded-full border border-[#B7E4CE] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-medium text-[#2E7D5B]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#C53030]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>Missing Skills ({liveAts.missingSkills.length})</span>
                </p>
                {liveAts.missingSkills.length === 0 ? (
                  <p className="text-xs text-[#2E7D5B]">
                    You cover every key skill detected in this JD!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {liveAts.missingSkills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => onAddResumeSkill(skill)}
                        title={`Add ${skill} to your resume profile`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#FED7D7] bg-[#FFF5F5] px-2.5 py-0.5 text-xs font-medium text-[#C53030] transition hover:border-[#D97793] hover:bg-[#FFF0F4]"
                      >
                        <span>{skill}</span>
                        <Plus className="h-3 w-3 opacity-70" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Job Description Input */}
          <div className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-xs">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="drawer-jd-textarea"
                className="text-sm font-bold text-[#2D1E2F]"
              >
                Job Description
              </label>
              <span className="text-xs text-[#7A617A]">
                Edit or paste any JD for instant live scoring
              </span>
            </div>
            <textarea
              id="drawer-jd-textarea"
              rows={6}
              value={activeJd}
              onChange={(e) => {
                if (isScratchpadMode) {
                  setScratchpadJd(e.target.value);
                } else {
                  onUpdateApplication({
                    ...application,
                    jobDescription: e.target.value,
                  });
                }
              }}
              placeholder="Paste the full job description here..."
              className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3 text-xs leading-relaxed text-[#2D1E2F] focus:border-[#D97793] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          {/* Application Controls & Smart Follow-Up Studio */}
          {!isScratchpadMode && templates && (
            <>
              <div className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-xs">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#2D1E2F]">
                      Smart HR Follow-Up Studio
                    </h3>
                    <p className="text-xs text-[#6E566E]">
                      Personalized outreach tailored to your matched skills
                    </p>
                  </div>
                  {overdue ? (
                    <button
                      type="button"
                      onClick={handleMarkFollowedUp}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#F6E0B5] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B7791F] transition hover:bg-[#FEF3C7]"
                    >
                      <BellRing className="h-3.5 w-3.5" />
                      <span>Due ({daysSinceAnchor}d) · Mark Followed Up</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B7E4CE] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#2E7D5B]">
                      <Check className="h-3.5 w-3.5" />
                      <span>Follow-up on track</span>
                    </span>
                  )}
                </div>

                <div className="mb-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveChannel('email')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      activeChannel === 'email'
                        ? 'bg-[#2D1E2F] text-white'
                        : 'border border-[#F3D8DF] bg-[#FFF8F9] text-[#6E566E] hover:text-[#2D1E2F]'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Follow-Up Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveChannel('linkedin')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      activeChannel === 'linkedin'
                        ? 'bg-[#2D1E2F] text-white'
                        : 'border border-[#F3D8DF] bg-[#FFF8F9] text-[#6E566E] hover:text-[#2D1E2F]'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>LinkedIn DM</span>
                  </button>
                </div>

                {activeChannel === 'email' ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3.5 py-2">
                      <p className="truncate text-xs font-semibold text-[#2D1E2F]">
                        Subject: {templates.subject}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(templates.subject, 'subject')}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#B45372] shadow-2xs hover:bg-[#FFF0F4]"
                      >
                        {copiedKey === 'subject' ? (
                          <>
                            <Check className="h-3 w-3 text-[#2E7D5B]" />
                            <span className="text-[#2E7D5B]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3.5">
                      <pre className="font-sans text-xs leading-relaxed whitespace-pre-wrap text-[#2D1E2F]">
                        {templates.emailBody}
                      </pre>
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopy(templates.emailBody, 'email')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97793] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C6627F]"
                        >
                          {copiedKey === 'email' ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied Email!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Email Body</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3.5">
                    <p className="text-xs leading-relaxed text-[#2D1E2F]">
                      {templates.linkedInDm}
                    </p>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopy(templates.linkedInDm, 'dm')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97793] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C6627F]"
                      >
                        {copiedKey === 'dm' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Copied DM!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy LinkedIn DM</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Stage & Personal Notes */}
              <div className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-xs space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="drawer-stage-select"
                      className="mb-1.5 block text-xs font-semibold text-[#6E566E]"
                    >
                      Pipeline Stage
                    </label>
                    <select
                      id="drawer-stage-select"
                      value={application.stage}
                      onChange={(e) =>
                        onUpdateApplication({
                          ...application,
                          stage: e.target.value as ApplicationStage,
                        })
                      }
                      className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm font-medium text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
                    >
                      {PIPELINE_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-recruiter-input"
                      className="mb-1.5 block text-xs font-semibold text-[#6E566E]"
                    >
                      Recruiter / Contact
                    </label>
                    <input
                      id="drawer-recruiter-input"
                      type="text"
                      value={application.recruiterName ?? ''}
                      onChange={(e) =>
                        onUpdateApplication({
                          ...application,
                          recruiterName: e.target.value,
                        })
                      }
                      placeholder="e.g., Rhea Kapoor"
                      className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="drawer-notes-input"
                    className="mb-1.5 block text-xs font-semibold text-[#6E566E]"
                  >
                    Interview &amp; Application Notes
                  </label>
                  <textarea
                    id="drawer-notes-input"
                    rows={3}
                    value={application.notes}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Capture round details, recruiter feedback, or referral reminders..."
                    className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-[#F8E9EE] pt-3">
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#C53030] transition hover:bg-[#FFF5F5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove Application</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#C53030]">
                        Delete this role?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteApplication(application.id);
                          setConfirmDelete(false);
                        }}
                        className="rounded-lg bg-[#C53030] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#9B2C2C]"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="rounded-lg border border-[#F3D8DF] px-2.5 py-1 text-xs font-semibold text-[#6E566E]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-[#2D1E2F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#432F46]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
