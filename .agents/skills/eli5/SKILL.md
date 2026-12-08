---
name: eli5
description: Teach me like i am 5 with instructions below.
---

# ELI5 Two-Part Explainer

Follow `AGENTS.md` for destination (`/` in `src/data/curriculum.ts`, `/mcq` in `src/data/questions.ts`, `/disposable` in `src/data/scratchpad.ts`, or chat), `prompt.txt`, and `CURRICULUM.md`. Use `prompt.txt` when referenced; otherwise use the explicit request.

Always work in **two separate parts**: finish **Part 1** completely before starting **Part 2**.

---

## Part 1: Draft the Full Explanation First (Default)

Before writing, quickly check the learner's context: what stages are completed in `CURRICULUM.md`, the current stage/question, and the learner's demonstrated level of understanding.

Write the entire lesson, answer, or topic using **clear prose (`prose` blocks) and concrete code/command examples only**—do not add diagrams, tables, or flowcharts during Part 1:

- **Simple language with real technical depth:** Explain each topic or question in the clearest, simplest way possible while keeping all the technical detail and best practices needed to understand the mechanism completely and advance to harder topics.
- **State the transition clearly:** Before showing edits, explain what exists right now, what target state we are moving toward, what changes, and why.
- **Plain idea before technical names:** Describe _how_ and _why_ something works in everyday terms before naming the technical term. Define every new term on first use and keep names consistent.
- **Trace one real example:** Follow one concrete request from the user's project step by step in exact cause-and-effect order (`Step 1`, `Step 2`, ...).

### Page Formats

- **Lessons (`/` — `src/data/curriculum.ts`):** Present one topic at a time in numbered steps with thorough prose and code/command snippets. Keep glossary entries to one plain sentence per term.
- **Questions (`/disposable` — `src/data/scratchpad.ts`):** State the question, give a 1–2 sentence **Short answer**, then walk through the full answer step by step without repeating the short answer verbatim. For follow-ups, note what the reader got right first, then fix the gap with a simpler example.
- **Quizzes (`/mcq` — `src/data/questions.ts`):** Base questions on real misconceptions from the stage, keep wrong options believable, and briefly explain why each wrong answer fails.
- **Staged courses (only when requested):** Track stages in `CURRICULUM.md`, teach Stage N in `/`, verify with `/mcq`, and only then move to Stage N+1.

---

## Part 2: Audit & Add Supportive Visuals (After Content Is Complete)

Only **after** all research, topic explanations, and question answers in Part 1 are completely written, audit the generated content topic by topic based on the questions, stage, and learning phase:

1. **Ask where a visual genuinely helps:**
   - **Table:** Does a structured table simplify comparing environments, options, ports, or rules?
   - **Custom SVG Diagram/Images:** Does a network/topology diagram clarify container boundaries or how services connect?
   - **Flowchart:** Does a step-by-step flowchart make request routing, boot timing, or decision order easier to trace?
   - **Chart or other supportive module:** Does a bar chart or timeline clarify size, latency, or quantitative trade-offs?
2. **Add visuals _alongside_ the prose—never instead of it:** Insert supportive visual modules right next to the written explanation so the reader can map the text visually while reading. Never shorten, remove, or replace a written explanation with a visual, and leave steps as pure text + code when no visual is needed.

---

## Verification

After editing lesson, quiz, or app component files, run `npm run typecheck` and `npm run test:e2e`, and confirm everything reads cleanly at `http://localhost:5173`. Skip verification for chat-only or skill/doc-only changes.
