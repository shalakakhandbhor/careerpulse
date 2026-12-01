# GEMINI.md — CareerBloom Engineering & Aesthetic Rules

## 1. Project Identity
- **App Name:** CareerBloom — Job Pipeline & ATS Intelligence Studio
- **Visual Aesthetic ("Corporate Girlie Editorial"):**
  - Background: `#FFF8F9` (Soft Blush)
  - Surface Cards: `#FFFFFF` with `1px solid #F3D8DF` border and subtle soft shadow
  - Primary Typography: `#2D1E2F` (Deep Plum)
  - Primary Accent: `#D97793` (Rose Quartz) & `#C89B6E` (Champagne Gold)
  - Semantic Badges: Sage Green `#2E7D5B` (Offer / High ATS >= 75%), Amber `#B7791F` (Follow-up Due / Medium ATS 50-74%), Coral `#C53030` (Gap / Low ATS < 50%)
  - Fonts: `'Playfair Display'` for editorial headings, `'Plus Jakarta Sans'` for crisp UI, cards, and tables.

## 2. Strict UI Purity Rule
- **Product-First Interface:** Keep the live UI 100% focused on the user experience (job pipeline, ATS match insights, follow-up templates, analytics charts, and interview prep log).
- **No Meta/Grading Elements in UI:** Do NOT display time/space complexity tables, Big-O notes, academic problem statements, or evaluation jargon anywhere on the visible UI screens or modals. Keep all algorithmic proofs exclusively inside code comments and `README.md`.

## 3. Code Quality, Algorithms & Architecture Rules
- **Tech Stack:** React 19 + Vite + TypeScript (Strict Mode, zero `any` types) + Tailwind CSS + Recharts + Lucide React.
- **Separation of Concerns:**
  - All algorithmic logic MUST live in pure functions inside `src/utils/` with clean JSDoc headers documenting the algorithm, Time Complexity (Big-O), Space Complexity (Big-O), and edge-case handling.
  - UI components in `src/components/` must be modular, pure, and single-responsibility.
  - Compute derived metrics directly during render—never derive state inside `useEffect`.
- **Data Integrity & Edge Cases:**
  - Wrap `localStorage` reads/writes in `try/catch` with schema validation fallback to `seedData.ts`.
  - Gracefully handle empty JD/resume inputs, division-by-zero in conversion rates (`0` applications -> `0%`), and duplicate skill tags.
- **Repository Documentation:**
  - Generate a thorough `README.md` covering the Problem Statement, System Architecture, Data Structures & Algorithmic Complexity Analysis, and local/Vercel setup steps.
