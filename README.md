# CareerBloom — Job Pipeline & ATS Intelligence Studio

CareerBloom is a client-side **Job Application Pipeline, Deterministic ATS Compatibility Analyzer, and Interview Prep Studio** built with React 19, TypeScript (Strict Mode), Tailwind CSS, Recharts, and Lucide React.

---

## 1. Problem Statement

Job seekers managing applications across multiple recruitment portals (LinkedIn, Superset, Naukri, Internshala) often face three fragmented challenges:

1. **Opaque ATS Screening:** Candidates submit resumes without knowing how closely their experience and skill vocabulary align with a specific Job Description (JD) or which exact keywords are missing.
2. **Missed Follow-Up Windows:** Applications silently stall after submission or online assessments when follow-ups are not tracked against elapsed days.
3. **Disconnected Preparation & Pipeline Feedback:** Without aggregating portal callback rates, stage funnel drop-offs, and recurring technical interview mistakes, applicants cannot identify which portals perform best or which skills to prioritize.

CareerBloom unifies these workflows into a single zero-backend, privacy-preserving workspace persisted in `localStorage`.

---

## 2. System Architecture

CareerBloom enforces a strict separation between pure algorithmic computation (`src/utils/`), domain data models (`src/types/`), demo fixtures (`src/data/`), and presentational components (`src/components/`). Derived metrics (ATS scores, funnel conversion rates, overdue follow-ups, and skill gaps) are computed deterministically during render—never via cascading `useEffect` state mutations.

```
src/
├── types/
│   └── career.ts                 # Strict TypeScript interfaces (zero `any`)
├── utils/
│   ├── atsEngine.ts              # Deterministic NLP, TF Cosine Similarity & Set-Difference engine
│   ├── analyticsEngine.ts        # Single-pass O(K) funnel, portal, overdue & gap reducer
│   ├── followUpTemplates.ts      # Personalized HR email & LinkedIn DM generator
│   ├── csvExport.ts              # RFC-4180 CSV pipeline exporter
│   └── storage.ts                # Schema-validated localStorage persistence with seed fallback
├── data/
│   └── seedData.ts               # 8 pre-populated applications, resume profile & 4 prep logs
├── components/
│   ├── Header.tsx                # Brand bar, Resume Profile, CSV export, Reset Demo & Add modal trigger
│   ├── KpiStrip.tsx              # 4 headline KPI cards (Total, Avg ATS, Follow-Ups Due, Conversion)
│   ├── PipelineBoard.tsx         # 5-stage Kanban board with drag-and-drop & quick stage controls
│   ├── AtsFollowUpDrawer.tsx     # Slide-over live JD matcher & 1-click HR follow-up studio
│   ├── AnalyticsDashboard.tsx    # Recharts Funnel, Portal Callback Rate & Missing Skills charts
│   ├── PrepVault.tsx             # Interview Mistake & Topic Revision tracker
│   ├── AddApplicationModal.tsx   # New application form with live ATS score preview
│   └── ResumeProfileModal.tsx    # Editable resume summary & deduplicated skill tag manager
└── App.tsx                       # Root state container & render-time metric derivation
```

---

## 3. Data Structures & Algorithmic Complexity Analysis

### A. Deterministic ATS Engine (`src/utils/atsEngine.ts`)

| Step | Data Structure | Time Complexity | Space Complexity | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Tokenization (`tokenizeText`) | `string[]` | $O(N + M)$ | $O(N + M)$ | Lowercases and extracts technical tokens (`c++`, `node.js`, `ci/cd`, `a/b`) |
| Stop-word Removal (`removeStopWords`) | `Set<string>` (`STOP_WORDS`) | $O(N + M)$ | $O(N + M)$ | Filters English & boilerplate JD terms in $O(1)$ per lookup |
| TF Vectorization (`buildTermFrequencyVector`) | `Map<string, number>` | $O(N + M)$ | $O(V)$ | Builds sparse Term-Frequency vectors over unique vocabulary $V$ |
| Cosine Similarity (`computeCosineSimilarity`) | Sparse `Map` iteration | $O(\|V_{JD}\| + \|V_{Resume}\|) \le O(V)$ | $O(1)$ auxiliary | Computes $\cos(\theta) = \frac{A \cdot B}{\|A\|\|B\|}$ |
| Skill Extraction (`extractCanonicalSkills`) | Sliding 1-gram / 2-gram `Map` + `Set<string>` | $O(N + M)$ | $O(S)$ | Canonicalizes skill aliases (e.g., `powerbi` → `Power BI`) and deduplicates |
| Skill Gap Set Difference | `Set<string>` | $O(\|S_{JD}\|)$ | $O(\|S_{JD}\|)$ | Computes $S_{JD} \setminus S_{Resume}$ for missing skills |

Where $N$ is the Job Description token length, $M$ is the Resume token length, $V$ is the combined unique vocabulary size, and $S$ is the canonical skill count.

- **Composite ATS Score:** Blends lexical Cosine Similarity (45% weight) with canonical JD skill coverage (55% weight) when canonical skills are present, or falls back to pure Cosine Similarity when none are detected.
- **Zero-Division & Edge-Case Guards:**
  - Empty JD or empty Resume inputs short-circuit to `0%` without `NaN`.
  - Euclidean norm denominator `0` returns `0` similarity.
  - Duplicate skill tags in user profiles or JDs are collapsed via `Set` / `Map` normalization.

### B. Pipeline Analytics Reducer (`src/utils/analyticsEngine.ts`)

| Operation | Data Structure | Time Complexity | Space Complexity |
| :--- | :--- | :--- | :--- |
| `computeDashboardAnalytics` | Fixed stage array + `Map<JobPortal, Stats>` + `Map<string, number>` | $O(K)$ (single pass over $K$ applications) | $O(P + U)$ where $P$ = fixed portals/stages and $U$ = unique missing skills |
| Cumulative Funnel Conversion | Reverse pass over 5 fixed stages | $O(1)$ | $O(1)$ |
| Overdue Follow-Up Detection (`isFollowUpOverdue`) | Date epoch arithmetic | $O(1)$ per application | $O(1)$ |

- **Follow-Up Rule:** Active waiting applications (`Applied` or `Assessment`) where $\ge 7$ calendar days have elapsed since `appliedDate` (or `lastFollowUpDate` once logged) are flagged for HR follow-up.
- **Division-by-Zero Guards:** `0` applications or `0` submitted roles safely produce `0%` for average ATS score, interview conversion rate, funnel conversion rates, and portal callback rates.

### C. Storage Integrity (`src/utils/storage.ts`)

- All `localStorage` reads and writes are wrapped in `try/catch` blocks to remain resilient in restricted browser contexts.
- Loaded JSON undergoes runtime structural type-guard validation (`isValidJobApplication`, `isValidPrepEntry`), automatically falling back to `seedData.ts` if any schema mismatch or corruption is detected.

---

## 4. Local Setup & Vercel Deployment

### Prerequisites

- Node.js `>= 18.x`
- npm `>= 9.x`

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. Run strict TypeScript typecheck
npm run typecheck

# 4. Create production bundle
npm run build
```

### Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in the **Vercel Dashboard**.
3. Vercel automatically detects the **Vite** framework preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy** — the pre-populated demo dataset renders immediately on first load with zero environment variables required.
