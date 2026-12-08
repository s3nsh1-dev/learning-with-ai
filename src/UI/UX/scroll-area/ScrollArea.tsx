import * as React from 'react';
import { cn } from '../utils/cn';
import './scroll-area.css';

function ScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="scroll-area"
      className={cn('ui-scroll-area', className)}
      {...props}
    >
      <div
        data-slot="scroll-area-viewport"
        tabIndex={0}
        className="ui-scroll-area-viewport"
      >
        {children}
      </div>
    </div>
  );
}

function ScrollBar({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<'div'> & {
  orientation?: 'vertical' | 'horizontal';
}) {
  return (
    <div
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      aria-hidden="true"
      className={cn(className)}
      {...props}
    />
  );
}

export { ScrollArea, ScrollBar };
