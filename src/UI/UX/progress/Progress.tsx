import * as React from 'react';
import { cn } from '../utils/cn';
import './progress.css';

export interface ProgressProps extends React.ComponentProps<'div'> {
  value?: number | null;
  max?: number;
}

function Progress({
  className,
  value = 0,
  max = 100,
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  const clamped = Math.max(0, Math.min(safeMax, numeric));
  const pct = (clamped / safeMax) * 100;

  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      data-state={pct >= 100 ? 'complete' : 'loading'}
      className={cn('ui-progress', className)}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        className="ui-progress-indicator"
        style={{ transform: `translateX(-${100 - pct}%)` }}
      />
    </div>
  );
}

export { Progress };
