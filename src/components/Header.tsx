import { Download, FileText, Plus, RotateCcw, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenAddModal: () => void;
  onOpenResumeModal: () => void;
  onExportCsv: () => void;
  onResetDemo: () => void;
  resumeSkillCount: number;
  isDemoSynced: boolean;
}

export function Header({
  onOpenAddModal,
  onOpenResumeModal,
  onExportCsv,
  onResetDemo,
  resumeSkillCount,
  isDemoSynced,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#F3D8DF] bg-[#FFF8F9]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#F3D8DF] bg-gradient-to-br from-[#FFF0F4] to-[#FDF5EB] shadow-sm">
              <Sparkles className="h-5 w-5 text-[#D97793]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[#2D1E2F] sm:text-[1.7rem]">
                  CareerBloom
                </h1>
                <span className="hidden rounded-full border border-[#C89B6E]/35 bg-[#FDF7F0] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#9A7148] uppercase sm:inline-flex">
                  Studio
                </span>
              </div>
              <p className="text-xs text-[#6E566E] sm:text-sm">
                Job Pipeline &amp; ATS Intelligence Studio
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenResumeModal}
            className="inline-flex items-center gap-2 rounded-xl border border-[#F3D8DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#2D1E2F] shadow-xs transition hover:border-[#D97793]/60 hover:bg-[#FFF5F8] sm:text-sm"
          >
            <FileText className="h-4 w-4 text-[#C89B6E]" />
            <span>Resume Profile</span>
            <span className="rounded-full bg-[#FDF3F6] px-2 py-0.5 text-[11px] font-semibold text-[#B45372]">
              {resumeSkillCount} skills
            </span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3D8DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#2D1E2F] shadow-xs transition hover:border-[#D97793]/60 hover:bg-[#FFF5F8] sm:text-sm"
          >
            <Download className="h-4 w-4 text-[#D97793]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            title="Restore pre-populated demo applications and interview notes"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              isDemoSynced
                ? 'border-[#F3D8DF] bg-white text-[#6E566E] hover:border-[#C89B6E]/50 hover:text-[#2D1E2F]'
                : 'border-[#C89B6E]/45 bg-[#FDF7F0] text-[#8E653B] hover:bg-[#FAF0E3]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97793] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C6627F] active:scale-[0.99] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Application</span>
          </button>
        </div>
      </div>
    </header>
  );
}
