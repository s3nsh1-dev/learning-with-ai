---
name: eli5
description: Teach me like i am 5 with instructions below.
---

# ELI5 Visual Explainer

Follow `AGENTS.md` for destination (`index.html`, `MCQ.html`, `disposable.html`, chat), `prompt.txt`, and `CURRICULUM.md`. Use `prompt.txt` when referenced; otherwise use the explicit request.

## Learner-First Pedagogy

- **Audience:** Software developer learning an unfamiliar domain/stack. Skip CS basics; teach domain mechanics cleanly.
- **[IMPORTANT] Plain mental model before jargon:** Explain each mechanism in everyday language (or a short analogy) before naming its technical term. Define new terms on first use and keep names identical across prose, code, and diagrams.
- **[IMPORTANT] Carry one concrete example:** Trace one real scenario from the user's stack step-by-step using concrete actions ("proxy reads X → routes to Y") so cause and effect stay unmistakable. Keep sections tight and scannable—never essay-length.
- **Direct questions & follow-ups:** For question-based pages (`disposable.html`), state the question, give a 1–2 sentence **Short answer**, then explain the mechanism without repeating it verbatim. For follow-ups, address the specific misconception first (briefly note what's right), then clarify with a simpler example without rewriting the whole lesson. For questions about the active lesson, inspect `index.html` (or `disposable.html`) for context.
- **Staged courses (only when requested):** Clarify depth/gaps → track stages and `MCQ.html` checkpoints in `CURRICULUM.md` → teach Stage N in `index.html` → verify via `MCQ.html` before advancing `index.html` to Stage N+1. Ordinary follow-up Q&A follows `AGENTS.md` routing rather than rewriting `index.html`.

## [IMPORTANT] Visual Diagrams & Interactive SVGs

- **Draw mechanisms, not boxes:** Use hand-authored inline `<svg>` whenever spatial layout, sequence, boundaries, comparisons, or failure paths teach faster than prose. Show position, direction, crossed boundaries, real commands/values, and labeled arrows (`proxies /api/`, `blocks`). Skip decorative figures.
- **Interactive state toggles for multi-state systems:** When showing before/after states, alternative paths, or failure/recovery modes (e.g., dual-role vs. gateway, IP reassignment, healthy vs. rollback), add toggle buttons that update SVG state and a live caption explaining _why_ the system reacts.
- **Figure craft & dual-theme legibility:** Wrap each `<svg>` (`role="img"`, `aria-label`) in `<figure>` with a `<figcaption>` stating the single claim and why the pictured mechanism works. Use `viewBox`, clean grid alignment, short 11–13px labels (sentences belong in `<figcaption>`), `currentColor` for base lines/text, and consistent semantic CSS variables across prose and diagrams.

## Layout, Theme & Page Contract

- **Typography & fluid width:** Load Google Font `Lexend` (300–700) for `--font-body`, `--font-ui`, and `--font-heading` (system monospace for `--font-mono`). Use a full-width fluid layout (`--pad-x` edge padding only; strictly no `margin: auto` or artificial `max-width` such as `65ch`, `1040px`, or `1440px`).
- **Intentional 3-state design:** Choose a subject-fit palette with consistent semantic colors; avoid generic AI defaults (cream+terracotta, neon-on-black, broadsheet) unless requested. Define all tokens in `:root`, override only tokens in `@media (prefers-color-scheme: dark)` via `:root:not([data-theme="light"])` and `:root[data-theme="dark"]`, and set `body` background from a token so `system`, `light`, and `dark` all stay legible. For content updates, preserve the existing page design.
- **Shared chrome (`index.html`, `MCQ.html`, `disposable.html`):**
  - Topbar links to `/index.html`, `/MCQ.html`, and `/disposable.html`, plus theme selector (`system`/`light`/`dark`).
  - **[IMPORTANT] `[HELP]` Glossary:** Topbar button toggling an in-page panel defining every introduced acronym/term in one plain-English sentence.
- **Lesson (`index.html`) contract:**
  - Single visible `.topic-section[data-id]` at a time; `#prev-btn`, `#next-btn`, and `#complete-btn` (visiting never marks complete).
  - Collapsible sidebar (`#shell.sidebar-collapsed`, `#sidebar-toggle-btn`, `#sidebar-close-btn`, `localStorage` key `learning_sidebar_collapsed`).
  - Persist `{ current, done }` in `localStorage` under a lesson-unique `learning-ai:*` key.
- **Assessment (`MCQ.html`) contract:**
  - Scale questions to stage complexity with plausible distractors rooted in real architectural misconceptions.
  - Require all questions answered before grading; show score, clean confirmation for correct answers, and brief explanations for errors.

## Verification

After creating or editing any HTML page, run `npm run test:e2e` and verify desktop/phone layouts, light/dark themes, diagram legibility, and interactive toggles at `http://localhost:5173`. Skip verification for chat-only or doc-only changes.
