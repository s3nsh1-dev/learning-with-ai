import * as React from 'react';
import { cn } from '../utils/cn';
import './skeleton.css';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('ui-skeleton', className)}
      {...props}
    />
  );
}

export { Skeleton };
