import { useState, type FormEvent } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import { normalizeSkillTags } from '../utils/atsEngine';

interface ResumeProfileModalProps {
  isOpen: boolean;
  resumeText: string;
  resumeSkills: string[];
  onClose: () => void;
  onSaveProfile: (nextText: string, nextSkills: string[]) => void;
}

export function ResumeProfileModal({
  isOpen,
  resumeText,
  resumeSkills,
  onClose,
  onSaveProfile,
}: ResumeProfileModalProps) {
  const [draftText, setDraftText] = useState(resumeText);
  const [draftSkills, setDraftSkills] = useState<string[]>(resumeSkills);
  const [newSkill, setNewSkill] = useState('');

  if (!isOpen) return null;

  const handleAddSkill = (e: FormEvent) => {
    e.preventDefault();
    const parts = newSkill
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const merged = normalizeSkillTags([...draftSkills, ...parts]);
    setDraftSkills(merged);
    setNewSkill('');
  };

  const handleRemoveSkill = (target: string) => {
    setDraftSkills((prev) => prev.filter((item) => item !== target));
  };

  const handleSave = () => {
    onSaveProfile(draftText, normalizeSkillTags(draftSkills));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E2F]/40 p-4 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit Resume Profile"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#F3D8DF] bg-[#FFF8F9] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F3D8DF] bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF7F0] text-[#C89B6E]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#2D1E2F]">
                Your Resume &amp; Skill Profile
              </h2>
              <p className="text-xs text-[#6E566E]">
                Every ATS match score across your board adapts to this profile.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume profile modal"
            className="rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-2 text-[#6E566E] hover:bg-[#FFF0F4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <p className="mb-2 text-xs font-bold text-[#2D1E2F] uppercase tracking-wide">
              Verified Skills ({draftSkills.length})
            </p>
            <form onSubmit={handleAddSkill} className="mb-3 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skills (e.g., Snowflake, Tableau, dbt)..."
                className="flex-1 rounded-xl border border-[#F3D8DF] bg-white px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#2D1E2F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#432F46]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5">
              {draftSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D8DF] bg-white px-3 py-1 text-xs font-semibold text-[#2D1E2F]"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full text-[#9B829B] hover:text-[#C53030]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="resume-summary-textarea"
              className="mb-1.5 block text-xs font-bold text-[#2D1E2F] uppercase tracking-wide"
            >
              Resume Text / Highlights
            </label>
            <textarea
              id="resume-summary-textarea"
              rows={8}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Paste your resume summary, bullet points, and technical stack..."
              className="w-full rounded-xl border border-[#F3D8DF] bg-white p-3.5 text-xs leading-relaxed text-[#2D1E2F] focus:border-[#D97793] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#F3D8DF] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#F3D8DF] px-4 py-2 text-xs font-semibold text-[#6E566E] hover:bg-[#FFF5F8] sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-[#D97793] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C6627F] sm:text-sm"
          >
            Save &amp; Recalculate ATS
          </button>
        </div>
      </div>
    </div>
  );
}
