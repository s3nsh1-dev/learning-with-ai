import { FileCode2, Info } from 'lucide-react';
import { Badge } from '@/UI/UX';
import type { LessonStep, StepContentBlock } from '@/types';
import { Callout } from './Callout';
import { CodeBlock } from './CodeBlock';
import { DataTable } from './DataTable';
import { DiffCards } from './DiffCards';
import { DiagramView } from './diagrams/DiagramView';
import { PipelineCards } from './PipelineCards';
import { RichText } from './RichText';

function BlockRenderer({ block }: { block: StepContentBlock }) {
  switch (block.kind) {
    case 'diff':
      return <DiffCards block={block} />;
    case 'table':
      return <DataTable table={block} />;
    case 'pipeline':
      return <PipelineCards block={block} />;
    case 'code':
      return <CodeBlock block={block} />;
    case 'diagram':
      return <DiagramView diagramId={block.diagramId} />;
    case 'callout':
      return <Callout block={block} />;
    case 'prose':
      return (
        <div className="step-prose">
          {block.heading && (
            <h4 className="step-prose-heading">
              <RichText text={block.heading} />
            </h4>
          )}
          {block.paragraphs?.map((p, idx) => (
            <p key={idx} className="step-prose-p">
              <RichText text={p} />
            </p>
          ))}
          {block.items && block.items.length > 0 && (
            <ul
              className={`step-prose-list ${
                block.listType === 'ol' ? 'step-prose-list--ol' : 'step-prose-list--ul'
              }`}
            >
              {block.items.map((item, idx) => (
                <li key={idx}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    case 'grid':
      return (
        <div className="step-block-grid">
          {block.items.map((item, idx) => (
            <BlockRenderer key={idx} block={item} />
          ))}
        </div>
      );
  }
}

export function StepCard({ step }: { step: LessonStep }) {
  return (
    <li className="step-item">
      <article id={`step-${step.stepNumber}`} className="step-article">
        <header className="step-header">
          <div className="step-title-wrap">
            <span aria-hidden="true" className="step-number">
              {step.stepNumber}
            </span>
            <h3 className="step-title">
              <RichText text={step.title} />
            </h3>
          </div>

          {step.target && (
            <Badge variant="outline" className="step-target-badge">
              <FileCode2 className="app-icon-xs" aria-hidden="true" />
              <span>{step.target}</span>
            </Badge>
          )}
        </header>

        <div className="step-content">
          {step.why && (
            <div className="step-why-note">
              <Info className="step-why-icon" aria-hidden="true" />
              <p className="step-why-desc">
                <strong className="step-why-strong">Why it matters: </strong>
                <RichText text={step.why} />
              </p>
            </div>
          )}

          {step.blocks.map((block, idx) => (
            <BlockRenderer key={idx} block={block} />
          ))}
        </div>
      </article>
    </li>
  );
}
