import { useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import type {
  ApplicationStage,
  JobApplication,
  JobPortal,
} from '../types/career';
import { JOB_PORTALS, PIPELINE_STAGES } from '../utils/analyticsEngine';
import { analyzeATSCompatibility } from '../utils/atsEngine';

interface AddApplicationModalProps {
  isOpen: boolean;
  resumeText: string;
  resumeSkills: string[];
  onClose: () => void;
  onAddApplication: (app: Omit<JobApplication, 'id'>) => void;
}

export function AddApplicationModal({
  isOpen,
  resumeText,
  resumeSkills,
  onClose,
  onAddApplication,
}: AddApplicationModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [portal, setPortal] = useState<JobPortal>('LinkedIn');
  const [stage, setStage] = useState<ApplicationStage>('Applied');
  const [appliedDate, setAppliedDate] = useState(todayIso);
  const [location, setLocation] = useState('Bengaluru (Hybrid)');
  const [compensation, setCompensation] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const previewAts = analyzeATSCompatibility(
    jobDescription,
    resumeText,
    resumeSkills
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    onAddApplication({
      company: company.trim(),
      role: role.trim(),
      portal,
      stage,
      appliedDate: appliedDate || todayIso,
      location: location.trim() || 'Remote',
      compensation: compensation.trim() || undefined,
      recruiterName: recruiterName.trim() || undefined,
      jobDescription: jobDescription.trim(),
      notes: notes.trim(),
    });

    setCompany('');
    setRole('');
    setPortal('LinkedIn');
    setStage('Applied');
    setAppliedDate(todayIso);
    setLocation('Bengaluru (Hybrid)');
    setCompensation('');
    setRecruiterName('');
    setJobDescription('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E2F]/40 p-4 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Job Application"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#F3D8DF] bg-[#FFF8F9] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F3D8DF] bg-white px-6 py-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#C89B6E] uppercase">
              New Opportunity
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#2D1E2F]">
              Add Job Application
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-2 text-[#6E566E] hover:bg-[#FFF0F4] hover:text-[#2D1E2F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="add-company"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Company *
              </label>
              <input
                id="add-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Flipkart"
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="add-role"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Role Title *
              </label>
              <input
                id="add-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Data Analyst"
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="add-portal"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Portal
              </label>
              <select
                id="add-portal"
                value={portal}
                onChange={(e) => setPortal(e.target.value as JobPortal)}
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              >
                {JOB_PORTALS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="add-stage"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Stage
              </label>
              <select
                id="add-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as ApplicationStage)}
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              >
                {PIPELINE_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="add-date"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Applied Date
              </label>
              <input
                id="add-date"
                type="date"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="add-location"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Location
              </label>
              <input
                id="add-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru / Remote"
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="add-comp"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Compensation
              </label>
              <input
                id="add-comp"
                type="text"
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                placeholder="e.g., 12 LPA"
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="add-recruiter"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Recruiter Name
              </label>
              <input
                id="add-recruiter"
                type="text"
                value={recruiterName}
                onChange={(e) => setRecruiterName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="add-jd"
                className="text-xs font-semibold text-[#6E566E]"
              >
                Job Description (paste for instant ATS match)
              </label>
              {jobDescription.trim().length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#F3D8DF] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#B45372]">
                  <Sparkles className="h-3 w-3" />
                  Live Preview: {previewAts.score}% ATS
                </span>
              )}
            </div>
            <textarea
              id="add-jd"
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste skills, responsibilities, and tools from the job post..."
              className="w-full rounded-xl border border-[#F3D8DF] bg-white p-3 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="add-notes"
              className="mb-1 block text-xs font-semibold text-[#6E566E]"
            >
              Notes
            </label>
            <input
              id="add-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Referral contact, portfolio link shared, or next action..."
              className="w-full rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#F3D8DF] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#F3D8DF] bg-white px-4 py-2 text-xs font-semibold text-[#6E566E] hover:bg-[#FFF5F8] sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#D97793] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C6627F] sm:text-sm"
            >
              Save to Pipeline
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
