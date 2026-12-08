import * as React from 'react';
import { cn } from '../utils/cn';
import './input.css';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn('ui-input', className)}
      {...props}
    />
  );
}

export { Input };
