import type { ATSAnalysisResult, JobApplication } from '../types/career';
import { getDaysSince } from './analyticsEngine';

export interface FollowUpTemplateSet {
  subject: string;
  emailBody: string;
  linkedInDm: string;
}

/**
 * Generates tailored HR follow-up Email and LinkedIn DM copy based on the
 * application's company, role, portal, elapsed days, and matched ATS skills.
 *
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 */
export function generateFollowUpTemplates(
  app: JobApplication,
  ats: ATSAnalysisResult
): FollowUpTemplateSet {
  const recruiterGreeting = app.recruiterName?.trim()
    ? app.recruiterName.trim().split(' ')[0]
    : 'Hiring Team';

  const daysElapsed = getDaysSince(app.appliedDate);
  const timingPhrase =
    daysElapsed >= 7 ? `about ${daysElapsed} days ago` : 'recently';

  const highlightSkills =
    ats.matchedSkills.length > 0
      ? ats.matchedSkills.slice(0, 3).join(', ')
      : 'SQL, Python, and data storytelling';

  const stageContext =
    app.stage === 'Assessment'
      ? `following up on my completed assessment for the ${app.role} role`
      : `following up on my ${app.portal} application for the ${app.role} role`;

  const subject = `Following up: ${app.role} Application at ${app.company}`;

  const emailBody = `Hi ${recruiterGreeting},

I hope you are having a lovely week! I am writing to kindly check in on ${stageContext} at ${app.company}, submitted ${timingPhrase}.

With hands-on experience in ${highlightSkills}, I would be thrilled to contribute to ${app.company}'s analytics and product initiatives. Please let me know if there are any updates on the timeline or if I can share any additional portfolio work.

Thank you so much for your time and consideration.

Warm regards,
Ananya Sharma`;

  const linkedInDm = `Hi ${recruiterGreeting}, hope you're doing well! I applied for the ${app.role} position at ${app.company} via ${app.portal} ${timingPhrase}. Given my background in ${highlightSkills}, I'd love to stay on your radar if the team is still reviewing profiles. Thank you!`;

  return {
    subject,
    emailBody,
    linkedInDm,
  };
}
