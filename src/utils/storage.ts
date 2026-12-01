import {
  DEFAULT_RESUME_SKILLS,
  DEFAULT_RESUME_TEXT,
  createSeedApplications,
  createSeedPrepEntries,
} from '../data/seedData';
import type {
  ApplicationStage,
  CareerBloomState,
  InterviewMistake,
  JobApplication,
  JobPortal,
  PrepCategory,
  PrepStatus,
} from '../types/career';
import { normalizeSkillTags } from './atsEngine';

const STORAGE_KEY = 'careerbloom_studio_state_v1';

const VALID_STAGES = new Set<ApplicationStage>([
  'Wishlist',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
]);

const VALID_PORTALS = new Set<JobPortal>([
  'LinkedIn',
  'Superset',
  'Naukri',
  'Internshala',
  'Direct',
]);

const VALID_PREP_CATEGORIES = new Set<PrepCategory>([
  'SQL',
  'Python',
  'Power BI',
  'DSA/Core',
]);

const VALID_PREP_STATUSES = new Set<PrepStatus>([
  'Needs Revision',
  'Mastered',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidJobApplication(value: unknown): value is JobApplication {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.company === 'string' &&
    typeof value.role === 'string' &&
    typeof value.portal === 'string' &&
    VALID_PORTALS.has(value.portal as JobPortal) &&
    typeof value.stage === 'string' &&
    VALID_STAGES.has(value.stage as ApplicationStage) &&
    typeof value.appliedDate === 'string' &&
    typeof value.location === 'string' &&
    typeof value.jobDescription === 'string' &&
    typeof value.notes === 'string'
  );
}

function isValidPrepEntry(value: unknown): value is InterviewMistake {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.category === 'string' &&
    VALID_PREP_CATEGORIES.has(value.category as PrepCategory) &&
    typeof value.companyContext === 'string' &&
    typeof value.mistakeMade === 'string' &&
    typeof value.correctionNote === 'string' &&
    typeof value.status === 'string' &&
    VALID_PREP_STATUSES.has(value.status as PrepStatus) &&
    typeof value.updatedAt === 'string'
  );
}

/**
 * Returns a fresh copy of the default demo state.
 */
export function getInitialDemoState(): CareerBloomState {
  return {
    applications: createSeedApplications(),
    resumeText: DEFAULT_RESUME_TEXT,
    resumeSkills: [...DEFAULT_RESUME_SKILLS],
    prepEntries: createSeedPrepEntries(),
  };
}

/**
 * Loads persisted CareerBloom state from `localStorage` with schema validation.
 * Falls back gracefully to `seedData.ts` if storage is unavailable, empty, or corrupted.
 *
 * Time Complexity: O(K + P) where K is applications count and P is prep entries count.
 * Space Complexity: O(K + P).
 */
export function loadCareerBloomState(): CareerBloomState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getInitialDemoState();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return getInitialDemoState();
    }

    if (
      !Array.isArray(parsed.applications) ||
      !Array.isArray(parsed.prepEntries) ||
      !Array.isArray(parsed.resumeSkills) ||
      typeof parsed.resumeText !== 'string'
    ) {
      return getInitialDemoState();
    }

    const validApps = parsed.applications.filter(isValidJobApplication);
    const validPrep = parsed.prepEntries.filter(isValidPrepEntry);
    const validSkills = normalizeSkillTags(
      parsed.resumeSkills.filter((item): item is string => typeof item === 'string')
    );

    if (
      validApps.length !== parsed.applications.length ||
      validPrep.length !== parsed.prepEntries.length
    ) {
      return getInitialDemoState();
    }

    return {
      applications: validApps,
      resumeText: parsed.resumeText,
      resumeSkills: validSkills,
      prepEntries: validPrep,
    };
  } catch {
    return getInitialDemoState();
  }
}

/**
 * Persists CareerBloom state to `localStorage` inside a safe try/catch guard.
 */
export function saveCareerBloomState(state: CareerBloomState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or privacy mode restriction; keep app functional in-memory.
  }
}

/**
 * Clears stored state and returns freshly generated demo seed data.
 */
export function resetCareerBloomState(): CareerBloomState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors in restricted environments.
  }
  const fresh = getInitialDemoState();
  saveCareerBloomState(fresh);
  return fresh;
}
