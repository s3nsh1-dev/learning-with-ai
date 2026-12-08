import * as React from 'react';
import { cn } from '../utils/cn';
import './alert.css';

export type AlertVariant = 'default' | 'destructive';

export interface AlertProps extends React.ComponentProps<'div'> {
  variant?: AlertVariant;
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('ui-alert-title', className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn('ui-alert-description', className)}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-action"
      className={cn('ui-alert-action', className)}
      {...props}
    />
  );
}

function Alert({ className, variant = 'default', children, ...props }: AlertProps) {
  let hasIcon = false;
  let hasAction = false;

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === AlertAction) {
      hasAction = true;
    } else if (child.type !== AlertTitle && child.type !== AlertDescription) {
      hasIcon = true;
    }
  });

  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(
        'ui-alert',
        variant === 'destructive' && 'ui-alert--destructive',
        hasIcon && 'ui-alert--has-icon',
        hasAction && 'ui-alert--has-action',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Alert, AlertTitle, AlertDescription, AlertAction };
