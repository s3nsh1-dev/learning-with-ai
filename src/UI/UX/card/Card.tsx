import * as React from 'react';
import { cn } from '../utils/cn';
import './card.css';

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('ui-card-footer', className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('ui-card-description', className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('ui-card-action', className)}
      {...props}
    />
  );
}

function Card({
  className,
  size = 'default',
  children,
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
  let hasFooter = false;
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === CardFooter) {
      hasFooter = true;
    }
  });

  return (
    <div
      data-slot="card"
      data-size={size}
      data-has-footer={hasFooter ? 'true' : undefined}
      className={cn('ui-card', className)}
      {...props}
    >
      {children}
    </div>
  );
}

function CardHeader({ className, children, ...props }: React.ComponentProps<'div'>) {
  let hasAction = false;
  let hasDescription = false;

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === CardAction) hasAction = true;
    if (child.type === CardDescription) hasDescription = true;
  });

  return (
    <div
      data-slot="card-header"
      data-has-action={hasAction ? 'true' : undefined}
      data-has-description={hasDescription ? 'true' : undefined}
      className={cn('ui-card-header', className)}
      {...props}
    >
      {children}
    </div>
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn('ui-card-title', className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
      className={cn('ui-card-content', className)}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
