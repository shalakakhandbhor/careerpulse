import type { ATSAnalysisResult, JobApplication } from '../types/career';
import { isFollowUpOverdue } from './analyticsEngine';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes pipeline applications and live ATS scores into an RFC-4180 CSV string
 * and triggers a browser file download.
 *
 * Time Complexity: O(K) where K is the number of applications.
 * Space Complexity: O(K) for the serialized CSV buffer.
 */
export function exportPipelineToCsv(
  applications: JobApplication[],
  atsByJobId: ReadonlyMap<string, ATSAnalysisResult>
): void {
  const headers = [
    'Company',
    'Role',
    'Stage',
    'Portal',
    'Location',
    'Compensation',
    'Applied Date',
    'ATS Score (%)',
    'Matched Skills',
    'Missing Skills',
    'Follow-Up Status',
    'Recruiter',
    'Notes',
  ];

  const rows = applications.map((app) => {
    const ats = atsByJobId.get(app.id);
    const overdue = isFollowUpOverdue(app);
    return [
      app.company,
      app.role,
      app.stage,
      app.portal,
      app.location,
      app.compensation ?? '',
      app.appliedDate,
      ats ? ats.score : 0,
      ats ? ats.matchedSkills.join(' | ') : '',
      ats ? ats.missingSkills.join(' | ') : '',
      overdue ? 'Follow-Up Due' : 'On Track',
      app.recruiterName ?? '',
      app.notes,
    ].map(escapeCsvCell);
  });

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `careerbloom-pipeline-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
