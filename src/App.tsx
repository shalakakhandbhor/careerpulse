import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AddApplicationModal } from './components/AddApplicationModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AtsFollowUpDrawer } from './components/AtsFollowUpDrawer';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { PipelineBoard } from './components/PipelineBoard';
import { PrepVault } from './components/PrepVault';
import { ResumeProfileModal } from './components/ResumeProfileModal';
import type {
  ATSAnalysisResult,
  ApplicationStage,
  CareerBloomState,
  InterviewMistake,
  JobApplication,
} from './types/career';
import { computeDashboardAnalytics } from './utils/analyticsEngine';
import { analyzeATSCompatibility, normalizeSkillTags } from './utils/atsEngine';
import { exportPipelineToCsv } from './utils/csvExport';
import {
  loadCareerBloomState,
  resetCareerBloomState,
  saveCareerBloomState,
} from './utils/storage';

export function App() {
  const [state, setState] = useState<CareerBloomState>(() => loadCareerBloomState());
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDemoSynced, setIsDemoSynced] = useState(true);

  useEffect(() => {
    saveCareerBloomState(state);
  }, [state]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2800);
  };

  // Derived ATS scores and analytics computed directly during render
  const atsByJobId = new Map<string, ATSAnalysisResult>();
  for (const app of state.applications) {
    atsByJobId.set(
      app.id,
      analyzeATSCompatibility(
        app.jobDescription,
        state.resumeText,
        state.resumeSkills
      )
    );
  }

  const analytics = computeDashboardAnalytics(state.applications, atsByJobId);

  const selectedApplication =
    selectedJobId !== null
      ? state.applications.find((app) => app.id === selectedJobId) ?? null
      : null;

  const isDrawerOpen = isScratchpadOpen || selectedApplication !== null;

  const handleMoveStage = (jobId: string, nextStage: ApplicationStage) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === jobId ? { ...app, stage: nextStage } : app
      ),
    }));
  };

  const handleUpdateApplication = (updated: JobApplication) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === updated.id ? updated : app
      ),
    }));
  };

  const handleDeleteApplication = (jobId: string) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((app) => app.id !== jobId),
    }));
    setSelectedJobId(null);
    showToast('Application removed from pipeline');
  };

  const handleAddApplication = (newApp: Omit<JobApplication, 'id'>) => {
    setIsDemoSynced(false);
    const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      applications: [{ id, ...newApp }, ...prev.applications],
    }));
    showToast(`Added ${newApp.company} to ${newApp.stage}`);
  };

  const handleAddResumeSkill = (skill: string) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      resumeSkills: normalizeSkillTags([...prev.resumeSkills, skill]),
    }));
    showToast(`Added "${skill}" to your resume profile`);
  };

  const handleSaveResumeProfile = (nextText: string, nextSkills: string[]) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      resumeText: nextText,
      resumeSkills: nextSkills,
    }));
    showToast('Resume profile updated & ATS scores refreshed');
  };

  const handleTogglePrepStatus = (entryId: string) => {
    setIsDemoSynced(false);
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      prepEntries: prev.prepEntries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              status:
                entry.status === 'Mastered' ? 'Needs Revision' : 'Mastered',
              updatedAt: todayIso,
            }
          : entry
      ),
    }));
  };

  const handleAddPrepEntry = (
    entry: Omit<InterviewMistake, 'id' | 'updatedAt'>
  ) => {
    setIsDemoSynced(false);
    const id = `prep-${Date.now()}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      prepEntries: [{ id, ...entry, updatedAt: todayIso }, ...prev.prepEntries],
    }));
    showToast('Prep note saved to vault');
  };

  const handleDeletePrepEntry = (entryId: string) => {
    setIsDemoSynced(false);
    setState((prev) => ({
      ...prev,
      prepEntries: prev.prepEntries.filter((entry) => entry.id !== entryId),
    }));
  };

  const handleExportCsv = () => {
    exportPipelineToCsv(state.applications, atsByJobId);
    showToast('Exported pipeline CSV');
  };

  const handleResetDemo = () => {
    const fresh = resetCareerBloomState();
    setState(fresh);
    setSelectedJobId(null);
    setIsScratchpadOpen(false);
    setIsDemoSynced(true);
    showToast('Demo data restored');
  };

  return (
    <div className="min-h-screen bg-[#FFF8F9] text-[#2D1E2F]">
      <Header
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenResumeModal={() => setIsResumeModalOpen(true)}
        onExportCsv={handleExportCsv}
        onResetDemo={handleResetDemo}
        resumeSkillCount={state.resumeSkills.length}
        isDemoSynced={isDemoSynced}
      />

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-7 sm:px-6 lg:px-8">
        <KpiStrip analytics={analytics} />

        <PipelineBoard
          applications={state.applications}
          atsByJobId={atsByJobId}
          onMoveStage={handleMoveStage}
          onSelectJob={(jobId) => {
            setIsScratchpadOpen(false);
            setSelectedJobId(jobId);
          }}
          onOpenScratchpad={() => {
            setSelectedJobId(null);
            setIsScratchpadOpen(true);
          }}
        />

        <AnalyticsDashboard analytics={analytics} />

        <PrepVault
          entries={state.prepEntries}
          onToggleStatus={handleTogglePrepStatus}
          onAddEntry={handleAddPrepEntry}
          onDeleteEntry={handleDeletePrepEntry}
        />
      </main>

      <footer className="mt-8 border-t border-[#F3D8DF] bg-white/70 py-6 text-center text-xs text-[#7A617A]">
        <p>
          CareerBloom Studio — Craft every application with clarity, poise, and data-backed confidence.
        </p>
      </footer>

      <AtsFollowUpDrawer
        isOpen={isDrawerOpen}
        application={isScratchpadOpen ? null : selectedApplication}
        resumeText={state.resumeText}
        resumeSkills={state.resumeSkills}
        onClose={() => {
          setSelectedJobId(null);
          setIsScratchpadOpen(false);
        }}
        onUpdateApplication={handleUpdateApplication}
        onDeleteApplication={handleDeleteApplication}
        onAddResumeSkill={handleAddResumeSkill}
      />

      <AddApplicationModal
        isOpen={isAddModalOpen}
        resumeText={state.resumeText}
        resumeSkills={state.resumeSkills}
        onClose={() => setIsAddModalOpen(false)}
        onAddApplication={handleAddApplication}
      />

      {isResumeModalOpen && (
        <ResumeProfileModal
          isOpen={isResumeModalOpen}
          resumeText={state.resumeText}
          resumeSkills={state.resumeSkills}
          onClose={() => setIsResumeModalOpen(false)}
          onSaveProfile={handleSaveResumeProfile}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-2xl border border-[#F3D8DF] bg-[#2D1E2F] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[#D97793]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
