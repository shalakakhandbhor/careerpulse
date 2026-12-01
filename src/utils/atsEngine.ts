import type { ATSAnalysisResult, MatchTier } from '../types/career';

/**
 * Common English and generic job-posting stop-words excluded from TF vectorization.
 * Lookup runs in O(1) average time via Set.
 */
const STOP_WORDS = new Set<string>([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by', 'can',
  'could', 'do', 'does', 'doing', 'done', 'for', 'from', 'had', 'has', 'have',
  'having', 'he', 'her', 'here', 'hers', 'him', 'his', 'how', 'i', 'if', 'in',
  'into', 'is', 'it', 'its', 'just', 'may', 'me', 'might', 'more', 'most',
  'must', 'my', 'no', 'nor', 'not', 'of', 'on', 'or', 'other', 'our', 'ours',
  'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than',
  'that', 'the', 'their', 'theirs', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours',
  // Boilerplate recruitment terms
  'role', 'position', 'job', 'description', 'candidate', 'candidates',
  'responsibilities', 'responsibility', 'requirements', 'required',
  'preferred', 'qualifications', 'qualification', 'experience', 'years',
  'year', 'work', 'working', 'team', 'teams', 'company', 'ability',
  'strong', 'excellent', 'good', 'great', 'skills', 'skill', 'knowledge',
  'understanding', 'using', 'used', 'use', 'build', 'building', 'develop',
  'developing', 'support', 'collaborate', 'including', 'across', 'plus',
  'preferred', 'minimum', 'degree', 'bachelor', 'bachelors', 'master',
  'related', 'field', 'join', 'looking', 'ideal', 'help', 'ensure',
  'well', 'also', 'new', 'high', 'based', 'within', 'etc', 'eg', 'ie',
]);

/**
 * Canonical skill alias dictionary mapped to display-ready skill names.
 * Supports unigram, bigram, and trigram phrases for single-pass O(T) extraction.
 */
const SKILL_ALIAS_MAP = new Map<string, string>([
  ['sql', 'SQL'],
  ['postgresql', 'PostgreSQL'],
  ['postgres', 'PostgreSQL'],
  ['mysql', 'MySQL'],
  ['sqlite', 'SQLite'],
  ['python', 'Python'],
  ['pandas', 'Pandas'],
  ['numpy', 'NumPy'],
  ['scipy', 'SciPy'],
  ['scikit-learn', 'Scikit-Learn'],
  ['sklearn', 'Scikit-Learn'],
  ['pytorch', 'PyTorch'],
  ['tensorflow', 'TensorFlow'],
  ['power bi', 'Power BI'],
  ['powerbi', 'Power BI'],
  ['dax', 'DAX'],
  ['power query', 'Power Query'],
  ['tableau', 'Tableau'],
  ['looker', 'Looker'],
  ['excel', 'Excel'],
  ['vba', 'VBA'],
  ['google analytics', 'Google Analytics'],
  ['a/b testing', 'A/B Testing'],
  ['ab testing', 'A/B Testing'],
  ['statistics', 'Statistics'],
  ['statistical analysis', 'Statistics'],
  ['hypothesis testing', 'Hypothesis Testing'],
  ['data modeling', 'Data Modeling'],
  ['data visualization', 'Data Visualization'],
  ['data warehousing', 'Data Warehousing'],
  ['etl', 'ETL'],
  ['elt', 'ELT'],
  ['dbt', 'dbt'],
  ['airflow', 'Apache Airflow'],
  ['apache airflow', 'Apache Airflow'],
  ['snowflake', 'Snowflake'],
  ['bigquery', 'BigQuery'],
  ['redshift', 'Redshift'],
  ['databricks', 'Databricks'],
  ['spark', 'PySpark'],
  ['pyspark', 'PySpark'],
  ['machine learning', 'Machine Learning'],
  ['nlp', 'NLP'],
  ['typescript', 'TypeScript'],
  ['javascript', 'JavaScript'],
  ['react', 'React'],
  ['reactjs', 'React'],
  ['next.js', 'Next.js'],
  ['nextjs', 'Next.js'],
  ['node.js', 'Node.js'],
  ['nodejs', 'Node.js'],
  ['express', 'Express.js'],
  ['fastapi', 'FastAPI'],
  ['django', 'Django'],
  ['flask', 'Flask'],
  ['tailwind', 'Tailwind CSS'],
  ['tailwind css', 'Tailwind CSS'],
  ['tailwindcss', 'Tailwind CSS'],
  ['html', 'HTML5'],
  ['html5', 'HTML5'],
  ['css', 'CSS3'],
  ['css3', 'CSS3'],
  ['rest api', 'REST APIs'],
  ['rest apis', 'REST APIs'],
  ['restful', 'REST APIs'],
  ['graphql', 'GraphQL'],
  ['git', 'Git'],
  ['github', 'GitHub'],
  ['docker', 'Docker'],
  ['kubernetes', 'Kubernetes'],
  ['k8s', 'Kubernetes'],
  ['aws', 'AWS'],
  ['azure', 'Azure'],
  ['gcp', 'GCP'],
  ['ci/cd', 'CI/CD'],
  ['cicd', 'CI/CD'],
  ['mongodb', 'MongoDB'],
  ['redis', 'Redis'],
  ['java', 'Java'],
  ['c++', 'C++'],
  ['golang', 'Go'],
  ['pytest', 'Pytest'],
  ['jest', 'Jest'],
  ['vitest', 'Vitest'],
  ['playwright', 'Playwright'],
  ['figma', 'Figma'],
  ['jira', 'Jira'],
  ['agile', 'Agile'],
  ['system design', 'System Design'],
  ['data structures', 'Data Structures'],
  ['algorithms', 'Algorithms'],
]);

/**
 * Normalizes and tokenizes raw text while preserving meaningful technical symbols
 * such as `c++`, `node.js`, `ci/cd`, `a/b`, and `scikit-learn`.
 *
 * Algorithm: Single-pass regex extraction + lowercasing.
 * Time Complexity: O(L) where L is the character length of the input string.
 * Space Complexity: O(T) where T is the number of extracted tokens.
 * Edge Cases: Handles empty, whitespace-only, or punctuation-only strings safely.
 */
export function tokenizeText(rawText: string): string[] {
  if (!rawText || !rawText.trim()) {
    return [];
  }

  const normalized = rawText.toLowerCase();
  const matches = normalized.match(/[a-z0-9]+(?:[.+/#-][a-z0-9]+)*|[a-z]+\+\+/g);
  if (!matches) {
    return [];
  }

  return matches
    .map((token) => token.replace(/^[./-]+|[./-]+$/g, ''))
    .filter((token) => token.length > 0);
}

/**
 * Removes English and recruitment boilerplate stop-words from a token stream.
 *
 * Algorithm: Linear filter against an O(1) HashSet (`STOP_WORDS`).
 * Time Complexity: O(T) where T is the number of tokens.
 * Space Complexity: O(T) for the filtered token list.
 */
export function removeStopWords(tokens: string[]): string[] {
  return tokens.filter((token) => !STOP_WORDS.has(token) && token.length > 1);
}

/**
 * Builds a Term-Frequency (TF) vector from a filtered token array.
 *
 * Algorithm: Single-pass frequency accumulation using a HashMap (`Map<string, number>`).
 * Time Complexity: O(T) where T is the number of tokens.
 * Space Complexity: O(V) where V is the vocabulary size of unique tokens.
 */
export function buildTermFrequencyVector(tokens: string[]): Map<string, number> {
  const vector = new Map<string, number>();
  for (const token of tokens) {
    vector.set(token, (vector.get(token) ?? 0) + 1);
  }
  return vector;
}

/**
 * Computes Cosine Similarity between two sparse Term-Frequency vectors.
 *
 * Formula: cos(theta) = (A . B) / (||A|| * ||B||)
 * Time Complexity: O(|V_A| + |V_B|) where |V_A| and |V_B| are distinct term counts.
 * Space Complexity: O(1) auxiliary space beyond the input maps.
 * Edge Cases: Returns 0 when either vector is empty or has zero Euclidean norm (zero-division guard).
 */
export function computeCosineSimilarity(
  vectorA: Map<string, number>,
  vectorB: Map<string, number>
): number {
  if (vectorA.size === 0 || vectorB.size === 0) {
    return 0;
  }

  let dotProduct = 0;
  let normASquared = 0;
  let normBSquared = 0;

  for (const [term, freqA] of vectorA.entries()) {
    normASquared += freqA * freqA;
    const freqB = vectorB.get(term);
    if (freqB !== undefined) {
      dotProduct += freqA * freqB;
    }
  }

  for (const freqB of vectorB.values()) {
    normBSquared += freqB * freqB;
  }

  const denominator = Math.sqrt(normASquared) * Math.sqrt(normBSquared);
  if (denominator === 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, dotProduct / denominator));
}

/**
 * Extracts a deduplicated set of canonical technical skills from a token stream
 * using unigram and bigram window matching against `SKILL_ALIAS_MAP`.
 *
 * Algorithm: Single sliding-window pass (1-gram and 2-gram lookup) into a Set.
 * Time Complexity: O(T) where T is the token count.
 * Space Complexity: O(S) where S is the number of distinct matched skills.
 * Edge Cases: Automatically deduplicates repeated or alias-equivalent mentions.
 */
export function extractCanonicalSkills(tokens: string[]): Set<string> {
  const skills = new Set<string>();
  const len = tokens.length;

  for (let i = 0; i < len; i++) {
    const unigram = tokens[i];
    const unigramMatch = SKILL_ALIAS_MAP.get(unigram);
    if (unigramMatch) {
      skills.add(unigramMatch);
    }

    if (i + 1 < len) {
      const bigram = `${unigram} ${tokens[i + 1]}`;
      const bigramMatch = SKILL_ALIAS_MAP.get(bigram);
      if (bigramMatch) {
        skills.add(bigramMatch);
      }
    }
  }

  return skills;
}

/**
 * Normalizes and deduplicates a user-provided list of skill tags.
 *
 * Time Complexity: O(K) where K is the number of provided tags.
 * Space Complexity: O(K).
 */
export function normalizeSkillTags(tags: string[]): string[] {
  const deduped = new Map<string, string>();
  for (const rawTag of tags) {
    const trimmed = rawTag.trim();
    if (!trimmed) continue;
    const canonical = SKILL_ALIAS_MAP.get(trimmed.toLowerCase()) ?? trimmed;
    const key = canonical.toLowerCase();
    if (!deduped.has(key)) {
      deduped.set(key, canonical);
    }
  }
  return Array.from(deduped.values());
}

/**
 * Maps a numeric ATS percentage score (0-100) to a semantic visual tier.
 */
export function getMatchTier(score: number): MatchTier {
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

/**
 * Performs end-to-end deterministic ATS compatibility analysis between a Job Description
 * and a candidate Resume + explicit skill profile.
 *
 * Pipeline:
 * 1. Tokenization & normalization of JD and Resume inputs.
 * 2. Stop-word removal & Term-Frequency vectorization.
 * 3. Cosine Similarity calculation over sparse TF maps.
 * 4. Set-Difference Skill Gap extraction: `S_JD \ S_Resume`.
 *
 * Time Complexity: O(N + M) where N is JD length and M is Resume length.
 * Space Complexity: O(V) where V is the combined vocabulary size.
 * Edge Cases:
 * - Empty JD or empty Resume returns a safe 0% score with zero division-by-zero risks.
 * - Duplicate skill tags in Resume or JD are collapsed via Set semantics.
 */
export function analyzeATSCompatibility(
  jobDescription: string,
  resumeText: string,
  explicitResumeSkills: string[] = []
): ATSAnalysisResult {
  const rawJdTokens = tokenizeText(jobDescription);
  const normalizedSkillsText = normalizeSkillTags(explicitResumeSkills).join(' ');
  const combinedResumeSource = `${resumeText} ${normalizedSkillsText}`.trim();
  const rawResumeTokens = tokenizeText(combinedResumeSource);

  if (rawJdTokens.length === 0 || rawResumeTokens.length === 0) {
    const jdSkillsOnly = Array.from(extractCanonicalSkills(rawJdTokens)).sort();
    return {
      score: 0,
      tier: 'low',
      cosineSimilarity: 0,
      skillCoverage: 0,
      matchedSkills: [],
      missingSkills: jdSkillsOnly,
      jdTokenCount: rawJdTokens.length,
      resumeTokenCount: rawResumeTokens.length,
      jdSkills: jdSkillsOnly,
    };
  }

  const jdFiltered = removeStopWords(rawJdTokens);
  const resumeFiltered = removeStopWords(rawResumeTokens);

  const jdVector = buildTermFrequencyVector(jdFiltered);
  const resumeVector = buildTermFrequencyVector(resumeFiltered);

  const cosineSimilarity = computeCosineSimilarity(jdVector, resumeVector);

  // Extract deduplicated skill sets and compute Set Difference (S_JD \ S_Resume)
  const jdSkillSet = extractCanonicalSkills(rawJdTokens);
  const resumeSkillSet = extractCanonicalSkills(rawResumeTokens);
  for (const tag of normalizeSkillTags(explicitResumeSkills)) {
    resumeSkillSet.add(tag);
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const jdSkill of jdSkillSet) {
    if (resumeSkillSet.has(jdSkill)) {
      matchedSkills.push(jdSkill);
    } else {
      missingSkills.push(jdSkill);
    }
  }

  matchedSkills.sort();
  missingSkills.sort();

  const skillCoverage =
    jdSkillSet.size > 0
      ? Math.round((matchedSkills.length / jdSkillSet.size) * 100)
      : Math.round(cosineSimilarity * 100);

  // Weighted score combining lexical Cosine Similarity (45%) and canonical skill coverage (55%)
  const compositeScore =
    jdSkillSet.size > 0
      ? Math.round(cosineSimilarity * 45 + (matchedSkills.length / jdSkillSet.size) * 55)
      : Math.round(cosineSimilarity * 100);

  const clampedScore = Math.min(100, Math.max(0, compositeScore));

  return {
    score: clampedScore,
    tier: getMatchTier(clampedScore),
    cosineSimilarity: Number(cosineSimilarity.toFixed(4)),
    skillCoverage,
    matchedSkills,
    missingSkills,
    jdTokenCount: jdFiltered.length,
    resumeTokenCount: resumeFiltered.length,
    jdSkills: Array.from(jdSkillSet).sort(),
  };
}
