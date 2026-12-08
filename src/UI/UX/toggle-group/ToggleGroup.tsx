import * as React from 'react';
import { cn } from '../utils/cn';
import { toggleVariants, type ToggleSize, type ToggleVariant } from '../toggle/Toggle';
import './toggle-group.css';

interface ToggleGroupContextValue {
  type: 'single' | 'multiple';
  value: string | string[];
  onItemToggle: (itemValue: string) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  spacing?: number;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null);

export type ToggleGroupProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
  spacing?: number;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
} & (
  | {
      type: 'single';
      value?: string;
      defaultValue?: string;
      onValueChange?: (value: string) => void;
    }
  | {
      type: 'multiple';
      value?: string[];
      defaultValue?: string[];
      onValueChange?: (value: string[]) => void;
    }
);

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = 'horizontal',
  disabled = false,
  type,
  value: valueProp,
  defaultValue,
  onValueChange,
  style,
  children,
  onKeyDown,
  ...props
}: ToggleGroupProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);

  const [internalSingle, setInternalSingle] = React.useState<string>(() =>
    type === 'single' && typeof defaultValue === 'string' ? defaultValue : '',
  );
  const [internalMultiple, setInternalMultiple] = React.useState<string[]>(() =>
    type === 'multiple' && Array.isArray(defaultValue) ? defaultValue : [],
  );

  const isControlled = valueProp !== undefined;
  const activeValue =
    type === 'single'
      ? isControlled
        ? (valueProp as string)
        : internalSingle
      : isControlled
        ? (valueProp as string[])
        : internalMultiple;

  const onItemToggle = React.useCallback(
    (itemValue: string) => {
      if (type === 'single') {
        const current = activeValue as string;
        const next = current === itemValue ? '' : itemValue;
        if (!isControlled) setInternalSingle(next);
        (onValueChange as ((v: string) => void) | undefined)?.(next);
      } else {
        const current = activeValue as string[];
        const next = current.includes(itemValue)
          ? current.filter((v) => v !== itemValue)
          : [...current, itemValue];
        if (!isControlled) setInternalMultiple(next);
        (onValueChange as ((v: string[]) => void) | undefined)?.(next);
      }
    },
    [type, activeValue, isControlled, onValueChange],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const prevKeys = orientation === 'vertical' ? ['ArrowUp'] : ['ArrowLeft'];
    const nextKeys = orientation === 'vertical' ? ['ArrowDown'] : ['ArrowRight'];

    if (![...prevKeys, ...nextKeys, 'Home', 'End'].includes(event.key)) return;

    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[data-slot="toggle-group-item"]:not(:disabled)'),
    );
    if (items.length === 0) return;

    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (idx === -1) return;

    event.preventDefault();
    let targetIdx = idx;
    if (nextKeys.includes(event.key)) {
      targetIdx = (idx + 1) % items.length;
    } else if (prevKeys.includes(event.key)) {
      targetIdx = (idx - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      targetIdx = 0;
    } else if (event.key === 'End') {
      targetIdx = items.length - 1;
    }
    items[targetIdx]?.focus();
  };

  return (
    <div
      ref={rootRef}
      role="group"
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{
        gap: `calc(var(--spacing) * ${spacing})`,
        ...style,
      }}
      className={cn('ui-toggle-group', className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{
          type,
          value: activeValue,
          onItemToggle,
          variant,
          size,
          spacing,
          orientation,
          disabled,
        }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </div>
  );
}

export interface ToggleGroupItemProps
  extends Omit<React.ComponentProps<'button'>, 'value'> {
  value: string;
  variant?: ToggleVariant;
  size?: ToggleSize;
}

function ToggleGroupItem({
  className,
  children,
  value,
  variant = 'default',
  size = 'default',
  disabled: itemDisabled,
  onClick,
  ...props
}: ToggleGroupItemProps) {
  const ctx = React.useContext(ToggleGroupContext);
  const resolvedVariant = ctx?.variant ?? variant;
  const resolvedSize = ctx?.size ?? size;
  const isDisabled = Boolean(ctx?.disabled || itemDisabled);

  const isSelected = ctx
    ? Array.isArray(ctx.value)
      ? ctx.value.includes(value)
      : ctx.value === value
    : false;

  const ariaPressed =
    props['aria-pressed'] !== undefined ? props['aria-pressed'] : isSelected;

  return (
    <button
      type="button"
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-spacing={ctx?.spacing}
      data-state={isSelected ? 'on' : 'off'}
      aria-pressed={ariaPressed}
      disabled={isDisabled}
      className={cn(
        'ui-toggle-group-item',
        toggleVariants({ variant: resolvedVariant, size: resolvedSize }),
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !isDisabled) {
          ctx?.onItemToggle(value);
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export { ToggleGroup, ToggleGroupItem };
