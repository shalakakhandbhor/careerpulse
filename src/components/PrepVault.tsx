import { useState, type FormEvent } from 'react';
import { BookOpen, CheckCircle2, Clock, Plus, Trash2, X } from 'lucide-react';
import type {
  InterviewMistake,
  PrepCategory,
  PrepStatus,
} from '../types/career';

interface PrepVaultProps {
  entries: InterviewMistake[];
  onToggleStatus: (entryId: string) => void;
  onAddEntry: (entry: Omit<InterviewMistake, 'id' | 'updatedAt'>) => void;
  onDeleteEntry: (entryId: string) => void;
}

const CATEGORIES: readonly PrepCategory[] = [
  'SQL',
  'Python',
  'Power BI',
  'DSA/Core',
] as const;

export function PrepVault({
  entries,
  onToggleStatus,
  onAddEntry,
  onDeleteEntry,
}: PrepVaultProps) {
  const [selectedCategory, setSelectedCategory] = useState<PrepCategory | 'All'>('All');
  const [isAdding, setIsAdding] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PrepCategory>('SQL');
  const [companyContext, setCompanyContext] = useState('');
  const [mistakeMade, setMistakeMade] = useState('');
  const [correctionNote, setCorrectionNote] = useState('');
  const [status, setStatus] = useState<PrepStatus>('Needs Revision');

  const filteredEntries = entries.filter(
    (entry) => selectedCategory === 'All' || entry.category === selectedCategory
  );

  const masteredCount = entries.filter((e) => e.status === 'Mastered').length;
  const revisionCount = entries.length - masteredCount;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mistakeMade.trim() || !correctionNote.trim()) {
      return;
    }
    onAddEntry({
      title: title.trim(),
      category,
      companyContext: companyContext.trim() || 'Mock / Self Prep',
      mistakeMade: mistakeMade.trim(),
      correctionNote: correctionNote.trim(),
      status,
    });
    setTitle('');
    setCompanyContext('');
    setMistakeMade('');
    setCorrectionNote('');
    setStatus('Needs Revision');
    setIsAdding(false);
  };

  return (
    <section aria-label="Interview Prep Vault" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C89B6E] uppercase">
            Interview Prep Log
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#2D1E2F]">
            Mistake &amp; Topic Revision Vault
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-[#F3D8DF] bg-white px-3 py-1.5 text-xs">
            <span className="font-semibold text-[#B7791F]">
              {revisionCount} Needs Revision
            </span>
            <span className="text-[#E5C6D0]">·</span>
            <span className="font-semibold text-[#2E7D5B]">
              {masteredCount} Mastered
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAdding((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D1E2F] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#432F46] sm:text-sm"
          >
            {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{isAdding ? 'Close Form' : 'Log Prep Note'}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', ...CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#D97793] bg-[#D97793] text-white shadow-2xs'
                  : 'border-[#F3D8DF] bg-white text-[#6E566E] hover:border-[#D97793]/50 hover:text-[#2D1E2F]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Inline Add Prep Note Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)] space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="prep-title"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Topic / Concept Title *
              </label>
              <input
                id="prep-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., SQL Self-Join vs Correlated Subquery"
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prep-category"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Category
              </label>
              <select
                id="prep-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PrepCategory)}
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prep-company"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Round / Context
              </label>
              <input
                id="prep-company"
                type="text"
                value={companyContext}
                onChange={(e) => setCompanyContext(e.target.value)}
                placeholder="e.g., Razorpay Technical Screen"
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prep-status"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Initial Status
              </label>
              <select
                id="prep-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PrepStatus)}
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] px-3 py-2 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              >
                <option value="Needs Revision">Needs Revision</option>
                <option value="Mastered">Mastered</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prep-mistake"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                What tripped you up? *
              </label>
              <textarea
                id="prep-mistake"
                rows={2}
                required
                value={mistakeMade}
                onChange={(e) => setMistakeMade(e.target.value)}
                placeholder="Briefly note the gap or bug encountered..."
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prep-correction"
                className="mb-1 block text-xs font-semibold text-[#6E566E]"
              >
                Winning Pattern / Fix *
              </label>
              <textarea
                id="prep-correction"
                rows={2}
                required
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
                placeholder="Write the exact takeaway to review before your next round..."
                className="w-full rounded-xl border border-[#F3D8DF] bg-[#FFF8F9] p-3 text-sm text-[#2D1E2F] focus:border-[#D97793] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded-xl border border-[#F3D8DF] px-4 py-2 text-xs font-semibold text-[#6E566E] hover:bg-[#FFF5F8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#D97793] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6627F]"
            >
              Save Prep Note
            </button>
          </div>
        </form>
      )}

      {/* Prep Cards Grid */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#F3D8DF] bg-white p-8 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-[#D97793]" />
          <p className="mt-2 text-sm font-semibold text-[#2D1E2F]">
            No entries in {selectedCategory}
          </p>
          <p className="mt-1 text-xs text-[#6E566E]">
            Log a technical takeaway or switch category filters above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const isMastered = entry.status === 'Mastered';
            return (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-2xl border border-[#F3D8DF] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(45,30,47,0.06)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-[#F3D8DF] bg-[#FFF5F8] px-2.5 py-0.5 text-[11px] font-bold text-[#B45372]">
                        {entry.category}
                      </span>
                      <span className="text-xs font-medium text-[#7A617A]">
                        {entry.companyContext}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(entry.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        isMastered
                          ? 'border-[#B7E4CE] bg-[#ECFDF5] text-[#2E7D5B] hover:bg-[#D1FAE5]'
                          : 'border-[#F6E0B5] bg-[#FFFBEB] text-[#B7791F] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      <span>{entry.status}</span>
                    </button>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-[#2D1E2F]">
                    {entry.title}
                  </h3>

                  <div className="mt-3 space-y-2 text-xs leading-relaxed">
                    <div className="rounded-xl border border-[#F8E9EE] bg-[#FFF8F9] p-3">
                      <span className="font-bold text-[#C53030]">Mistake: </span>
                      <span className="text-[#4E3A50]">{entry.mistakeMade}</span>
                    </div>
                    <div className="rounded-xl border border-[#DCEFE5] bg-[#F6FCF9] p-3">
                      <span className="font-bold text-[#2E7D5B]">Takeaway: </span>
                      <span className="text-[#2D473B]">{entry.correctionNote}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F8E9EE] pt-3 text-[11px] text-[#7A617A]">
                  <span>Updated {entry.updatedAt}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Delete ${entry.title}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#9B829B] transition hover:bg-[#FFF5F5] hover:text-[#C53030]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
