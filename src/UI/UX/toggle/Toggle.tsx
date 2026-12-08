import * as React from 'react';
import { cn } from '../utils/cn';
import './toggle.css';

export type ToggleVariant = 'default' | 'outline';
export type ToggleSize = 'default' | 'sm' | 'lg';

function toggleVariants({
  variant = 'default',
  size = 'default',
  className,
}: {
  variant?: ToggleVariant;
  size?: ToggleSize;
  className?: string;
} = {}) {
  return cn(
    'ui-toggle',
    `ui-toggle--${variant}`,
    `ui-toggle--size-${size}`,
    className,
  );
}

export interface ToggleProps
  extends Omit<React.ComponentProps<'button'>, 'onChange'> {
  variant?: ToggleVariant;
  size?: ToggleSize;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

function Toggle({
  className,
  variant = 'default',
  size = 'default',
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: ToggleProps) {
  const [uncontrolledPressed, setUncontrolledPressed] = React.useState(defaultPressed);
  const isControlled = pressedProp !== undefined;
  const pressed = isControlled ? pressedProp : uncontrolledPressed;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !pressed;
    if (!isControlled) {
      setUncontrolledPressed(next);
    }
    onPressedChange?.(next);
  };

  return (
    <button
      type="button"
      data-slot="toggle"
      aria-pressed={pressed}
      data-state={pressed ? 'on' : 'off'}
      className={toggleVariants({ variant, size, className })}
      onClick={handleClick}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
