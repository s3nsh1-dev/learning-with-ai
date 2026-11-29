---
name: eli5
description: Teach me like i am 5 with instructions below.
---

# ELI5 Visual Explainer

Follow `AGENTS.md` for destination (`index.html`, `MCQ.html`, `disposable.html`, chat), `prompt.txt`, and `CURRICULUM.md`. Use `prompt.txt` when referenced; otherwise use the explicit request.

## Learner-First Pedagogy

- **Audience & style:** Software developer learning an unfamiliar stack; **visual learner**. Skip CS basics and keep text tight, scannable, and free of essay paragraphs.
- **Step-first progression:** Break every implementation or multi-part topic into clear, numbered **Steps (`Step 1` → `Step 2` → ...)** in exact execution or cause-and-effect order. Each step explains *what changes/happens*, *why it works* (plain mental model before jargon), and includes its own focused visual + concrete file/command example.
- **[IMPORTANT] Plain mental model before jargon:** Explain each mechanism in everyday language (or a short analogy) before naming its technical term. Define new terms on first use and keep names identical across steps, visuals, tables, and code.
- **[IMPORTANT] Carry one concrete example:** Trace one real scenario from the user's stack step-by-step ("proxy reads `/api/todos` → forwards to `server:5000`") so cause and effect stay unmistakable.
- **Direct questions & follow-ups:** For question-based pages (`disposable.html`), state the question, give a 1–2 sentence **Short answer**, then explain step-by-step without repeating it verbatim. For follow-ups, address the specific misconception first (briefly note what's right), then clarify with a simpler example without rewriting the whole lesson. For questions about the active lesson, inspect `index.html` (or `disposable.html`) for context.
- **Staged courses (only when requested):** Clarify depth/gaps → track stages and `MCQ.html` checkpoints in `CURRICULUM.md` → teach Stage N in `index.html` → verify via `MCQ.html` before advancing `index.html` to Stage N+1. Ordinary follow-up Q&A follows `AGENTS.md` routing rather than rewriting `index.html`.

## [IMPORTANT] Visual Toolkit: Match the Visual to Each Step

Never dump one oversized diagram at the top of a topic to carry everything, and never force an SVG box-and-arrows diagram where a table, chart, or diff communicates faster. Pair each step with the right visual format:

- **Inline `<svg>` Mechanism Diagrams** — Use for **spatial boundaries, packet/request routing paths, network topology, and multi-state flow**:
  - Show direction, crossed boundaries, real ports/commands, and labeled arrows (`proxies /api/`, `blocks`).
  - Add interactive state toggles (`aria-pressed`) only when comparing real runtime modes/failures genuinely reconfigures the SVG paths/nodes and updates the `<figcaption>`.
  - Wrap each `<svg>` (`role="img"`, `aria-label`) in `<figure>` with a `<figcaption>` stating the takeaway; use `viewBox`, clean grid alignment, short `11–13px` labels, semantic CSS tokens, and an `overflow-x: auto` wrapper (with `min-inline-size` on phones) so labels stay crisp.
- **Data Charts & Quantitative Graphs** — Use for **numbers, image footprints, startup timing races, throughput, and budgets**:
  - Proportional bar charts (e.g., `~180 MB` Node runtime vs `~45 MB` Alpine static Nginx), timeline/waterfall race charts (`0.1s` gateway boot vs `2.0s` DB ready), or layer breakdown graphs built cleanly with `<svg>` charts or semantic bar tracks with exact values labeled.
- **Structured Comparison Tables & Decision Matrices (`<table>`)** — Use for **cross-file parity, port contracts, precedence rules, and header/URI transforms**:
  - Give every table proper `<thead>`, `<th>`, and `<caption >` (or `aria-labelledby`), wrapped in a scrollable container (`role="region"`, `tabindex="0"`) with `@container` responsive mobile stacking where appropriate so cells never squash unreadably.
- **Before → After Diffs & Pipeline Strips** — Use for **moving/deleting responsibilities, container splits, header mutations, and CLI verification sequences**:
  - Clearly show `Before` (struck/legacy responsibility) → `After` (clean ownership) or ordered step pipelines (`validate` → `boot` → `curl` → `test:e2e`).

## Layout, Theme & Page Contract

- **No cramped split-screen layouts:** Do **not** squash prose, tables, and code into a narrow column beside a sticky SVG diagram. Give each topic a clean **vertical step sequence** (numbered step track/cards flowing top-to-bottom).
- **Typography & fluid workspace:** Load Google Font `Lexend` (300–700) for `--font-body`, `--font-ui`, and `--font-heading` (system monospace for `--font-mono`). Use a full-width fluid layout (`--pad-x` edge padding only; strictly no `margin: auto` or artificial container `max-width` like `65ch`, `1040px`, or `1440px`). Inside wide steps (`>= 820px` container width via `@container`), use 2-column sub-grids only when pairing side-by-side files/diffs/metrics naturally without wrapping tables or long lines into tight strips.
- **Intentional 3-state design (no FOUC):** Pick a subject-fit palette with consistent semantic tokens (`light-dark(...)` + `color-scheme` / `data-theme`), set the saved theme preference in `<head>` before first paint, and style `body` from tokens. Preserve existing styling on content updates.
- **Readable code snippets:** Wrap `<pre><code>` in a header bar with filename + copy button, and style keywords/directives, values, variables, and comments with subtle semantic spans.
- **Shared chrome (`index.html`, `MCQ.html`, `disposable.html`):**
  - Topbar links to `/index.html`, `/MCQ.html`, and `/disposable.html`, plus theme selector (`system`/`light`/`dark`).
  - **[IMPORTANT] `[HELP]` Glossary:** Topbar button toggling a native `<dialog>` (`showModal()`, `closedby="any"` + pointer fallback) defining introduced acronyms/terms in one plain-English sentence.
- **Lesson (`index.html`) contract:**
  - Single visible `.topic-section[data-id]` at a time; `#prev-btn`, `#next-btn`, and `#complete-btn` (visiting never marks complete).
  - Sticky desktop / drawer mobile collapsible sidebar (`#shell.sidebar-collapsed`, `#sidebar-toggle-btn`, `#sidebar-close-btn`, `localStorage` key `learning_sidebar_collapsed`).
  - Persist `{ current, done }` in `localStorage` under a lesson-unique `learning-ai:*` key.
- **Assessment (`MCQ.html`) contract:**
  - Scale questions to stage complexity with plausible distractors rooted in real architectural misconceptions.
  - Auto-save selections on `change` with a live answered counter; require all questions answered before grading; show total score, clean confirmation for correct choices, and brief explanations for errors without `line-through` on code options.

## Verification

After creating or editing any HTML page, run `npm run test:e2e` and verify desktop/phone layouts, light/dark themes, chart/table/diagram legibility, and interactive controls at `http://localhost:5173`. Skip verification for chat-only or doc-only changes.
