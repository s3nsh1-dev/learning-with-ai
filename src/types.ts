export type SemanticTone = 'neutral' | 'edge' | 'proxy' | 'static' | 'api' | 'warn';

export interface GlossaryItem {
  term: string;
  definition: string;
}

export interface DiffSide {
  label: string;
  items: string[];
}

export interface DiffPairBlock {
  kind: 'diff';
  before: DiffSide;
  after: DiffSide;
}

export interface TableRowData {
  rowHeader: string;
  cells: string[];
}

export interface TableBlock {
  kind: 'table';
  id: string;
  caption: string;
  headers: string[];
  rows: TableRowData[];
}

export interface PipelineNode {
  eyebrow: string;
  title: string;
  description: string;
  tone?: SemanticTone;
}

export interface PipelineBlock {
  kind: 'pipeline';
  nodes: PipelineNode[];
}

export type CodeLanguage = 'nginx' | 'dockerfile' | 'yaml' | 'typescript' | 'bash';

export interface CodeBlockData {
  kind: 'code';
  id?: string;
  filename: string;
  language: CodeLanguage;
  code: string;
}

export interface DiagramBlock {
  kind: 'diagram';
  diagramId: string;
}

export interface CalloutBlock {
  kind: 'callout';
  severity: 'info' | 'success' | 'warning';
  title: string;
  body: string;
}

export interface ProseBlock {
  kind: 'prose';
  heading?: string;
  paragraphs?: string[];
  listType?: 'ul' | 'ol';
  items?: string[];
}

export interface GridPairBlock {
  kind: 'grid';
  items: StepContentBlock[];
}

export type StepContentBlock =
  | DiffPairBlock
  | TableBlock
  | PipelineBlock
  | CodeBlockData
  | DiagramBlock
  | CalloutBlock
  | ProseBlock
  | GridPairBlock;

export interface LessonStep {
  stepNumber: number;
  title: string;
  target: string;
  why?: string;
  blocks: StepContentBlock[];
}

export interface TopicItem {
  id: string;
  stage?: string;
  eyebrow: string;
  navTitle: string;
  heading: string;
  goal?: string;
  questionQuote?: {
    label: string;
    text: string;
  };
  shortAnswer?: string;
  steps: LessonStep[];
}

export interface LessonConfig {
  storageKey: string;
  sidebarStorageKey: string;
  documentTitle: string;
  sidebarTitle: string;
  sidebarProgressLabel: string;
  sidebarToggleText: string;
  navAriaLabel: string;
  completeLabelPending: string;
  completeLabelDone: string;
  nextButtonLabel: string;
  heroTitle: string;
  heroLead: string;
  glossaryTitle: string;
  glossary: GlossaryItem[];
  numberZeroBased?: boolean;
  topics: TopicItem[];
}

export type StageKey = 'Stage 2' | 'Stage 3' | 'Stage 4';

export interface McqQuestion {
  id: string;
  stage: StageKey;
  topic: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface StageMeta {
  key: StageKey;
  chipLabel: string;
  tone: 'proxy' | 'static' | 'api';
  title: string;
}

export interface QuizEvaluation {
  totalCorrect: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  stageScores: Array<{ key: StageKey; correct: number; total: number }>;
  weakTopics: string[];
}
