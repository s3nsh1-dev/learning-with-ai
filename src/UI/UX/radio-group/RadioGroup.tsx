import * as React from 'react';
import { cn } from '../utils/cn';
import './radio-group.css';

interface RadioGroupContextValue {
  value: string;
  onSelect: (next: string) => void;
  disabled?: boolean;
  name?: string;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends React.ComponentProps<'div'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
}

function RadioGroup({
  className,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  name,
  disabled = false,
  onKeyDown,
  ...props
}: RadioGroupProps) {
  const groupRef = React.useRef<HTMLDivElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const activeValue = isControlled ? valueProp : uncontrolledValue;

  const onSelect = React.useCallback(
    (next: string) => {
      if (disabled) return;
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next);
    },
    [disabled, isControlled, onValueChange],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const prevKeys = ['ArrowUp', 'ArrowLeft'];
    const nextKeys = ['ArrowDown', 'ArrowRight'];
    if (![...prevKeys, ...nextKeys].includes(event.key)) return;

    const group = groupRef.current;
    if (!group) return;
    const items = Array.from(
      group.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
    );
    if (items.length === 0) return;

    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (idx === -1) return;

    event.preventDefault();
    const targetIdx = nextKeys.includes(event.key)
      ? (idx + 1) % items.length
      : (idx - 1 + items.length) % items.length;

    const nextItem = items[targetIdx];
    if (nextItem) {
      nextItem.focus();
      const itemVal = nextItem.getAttribute('data-value');
      if (itemVal !== null) onSelect(itemVal);
    }
  };

  return (
    <RadioGroupContext.Provider value={{ value: activeValue, onSelect, disabled, name }}>
      <div
        ref={groupRef}
        role="radiogroup"
        data-slot="radio-group"
        aria-disabled={disabled || undefined}
        className={cn('ui-radio-group', className)}
        onKeyDown={handleKeyDown}
        {...props}
      />
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps
  extends Omit<React.ComponentProps<'button'>, 'value'> {
  value: string;
}

function RadioGroupItem({
  className,
  value,
  disabled: itemDisabled,
  onClick,
  ...props
}: RadioGroupItemProps) {
  const ctx = React.useContext(RadioGroupContext);
  const isChecked = ctx ? ctx.value === value : false;
  const isDisabled = Boolean(ctx?.disabled || itemDisabled);
  const hasSelection = Boolean(ctx?.value);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isChecked}
      data-slot="radio-group-item"
      data-state={isChecked ? 'checked' : 'unchecked'}
      data-value={value}
      disabled={isDisabled}
      tabIndex={isChecked || !hasSelection ? 0 : -1}
      className={cn('ui-radio-item', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !isDisabled) {
          ctx?.onSelect(value);
        }
      }}
      {...props}
    >
      {isChecked && (
        <span data-slot="radio-group-indicator" className="ui-radio-indicator">
          <span className="ui-radio-dot" />
        </span>
      )}
    </button>
  );
}

export { RadioGroup, RadioGroupItem };
