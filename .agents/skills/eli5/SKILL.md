---
name: eli5
description: Teach me like i am 5 with instructions below.
---

# ELI5 Visual Explainer

Follow `AGENTS.md` for destination (`index.html`, `MCQ.html`, `disposable.html`, chat), `prompt.txt`, and `CURRICULUM.md`. Use `prompt.txt` when referenced; otherwise use the explicit request.

## Learner-First Pedagogy

- **Audience & style:** Software developer learning an unfamiliar stack; **visual learner**. Skip CS basics and keep text tight, scannable, and free of essay paragraphs.
- **[IMPORTANT] Plain mental model before jargon:** Explain each mechanism in everyday language (or a short analogy) before naming its technical term. Define new terms on first use and keep names identical across prose, code, and diagrams.
- **[IMPORTANT] Carry one concrete example:** Trace one real scenario from the user's stack step-by-step using concrete actions ("proxy reads X → routes to Y") so cause and effect stay unmistakable.
- **Direct questions & follow-ups:** For question-based pages (`disposable.html`), state the question, give a 1–2 sentence **Short answer**, then explain the mechanism without repeating it verbatim. For follow-ups, address the specific misconception first (briefly note what's right), then clarify with a simpler example without rewriting the whole lesson. For questions about the active lesson, inspect `index.html` (or `disposable.html`) for context.
- **Staged courses (only when requested):** Clarify depth/gaps → track stages and `MCQ.html` checkpoints in `CURRICULUM.md` → teach Stage N in `index.html` → verify via `MCQ.html` before advancing `index.html` to Stage N+1. Ordinary follow-up Q&A follows `AGENTS.md` routing rather than rewriting `index.html`.

## [IMPORTANT] Visual Diagrams & Interactive SVGs

- **Visual-first rule:** Anchor every core concept/topic with a hand-authored inline `<svg>` mechanism diagram (or visual comparison/flow) before or alongside prose. Show position, direction, crossed boundaries, real commands/values, and labeled arrows (`proxies /api/`, `blocks`)—never decorative or empty label-only boxes.
- **Interactive state toggles for multi-state systems:** When showing before/after states, alternative paths, or failure/recovery modes, add toggle buttons (`aria-pressed`) that genuinely reconfigure the SVG (paths, active nodes, highlights) and update a live caption explaining _why_ the system reacts.
- **Figure craft & mobile/theme legibility:** Wrap each `<svg>` (`role="img"`, `aria-label`) in `<figure>` with a `<figcaption>` stating the single claim and why the mechanism works. Use `viewBox`, clean grid alignment, short `11–13px` labels (sentences belong in `<figcaption>`), `currentColor` + consistent semantic CSS variables, and an `overflow-x: auto` scroll wrapper (with readable `min-width`) so labels never shrink unreadable on phones.

## Layout, Theme & Page Contract

- **Typography & fluid width:** Load Google Font `Lexend` (300–700) for `--font-body`, `--font-ui`, and `--font-heading` (system monospace for `--font-mono`). Use a full-width fluid layout (`--pad-x` edge padding only; strictly no `margin: auto` or artificial `max-width` such as `65ch`, `1040px`, or `1440px`). On wide desktops (`>= 1200px`), pair prose beside diagrams, code, or comparison cards in multi-column grids instead of stretching long paragraphs edge-to-edge.
- **Intentional 3-state design (no FOUC):** Pick a subject-fit palette with consistent semantic colors; avoid generic AI defaults (cream+terracotta, neon-on-black, broadsheet) unless requested. Define all tokens in `:root`, override only tokens in `@media (prefers-color-scheme: dark)` via `:root:not([data-theme="light"])` and `:root[data-theme="dark"]`, set `body` background from a token, and apply the saved `data-theme` in `<head>` before first paint. Preserve existing styling on content updates.
- **Readable code snippets:** Wrap `<pre><code>` in a header bar with filename + copy button, and style directives/keys, values, and comments with subtle semantic spans so config files scan quickly.
- **Shared chrome (`index.html`, `MCQ.html`, `disposable.html`):**
  - Topbar links to `/index.html`, `/MCQ.html`, and `/disposable.html`, plus theme selector (`system`/`light`/`dark`).
  - **[IMPORTANT] `[HELP]` Glossary:** Topbar button toggling a native `<dialog>` (`showModal()`, `closedby="any"` + pointer fallback) defining every introduced acronym/term in one plain-English sentence.
- **Lesson (`index.html`) contract:**
  - Single visible `.topic-section[data-id]` at a time; `#prev-btn`, `#next-btn`, and `#complete-btn` (visiting never marks complete).
  - Sticky desktop / drawer mobile collapsible sidebar (`#shell.sidebar-collapsed`, `#sidebar-toggle-btn`, `#sidebar-close-btn`, `localStorage` key `learning_sidebar_collapsed`).
  - Persist `{ current, done }` in `localStorage` under a lesson-unique `learning-ai:*` key.
- **Assessment (`MCQ.html`) contract:**
  - Scale questions to stage complexity with plausible distractors rooted in real architectural misconceptions.
  - Auto-save selections on `change` with a live answered counter; require all questions answered before grading; show total score, clean confirmation for correct choices, and brief explanations for errors without `line-through` on code options.

## Verification

After creating or editing any HTML page, run `npm run test:e2e` and verify desktop/phone layouts, light/dark themes, diagram legibility, and interactive toggles at `http://localhost:5173`. Skip verification for chat-only or doc-only changes.
