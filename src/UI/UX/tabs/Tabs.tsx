import * as React from 'react';
import { cn } from '../utils/cn';
import './tabs.css';

interface TabsContextValue {
  baseId: string;
  value: string;
  onValueChange: (next: string) => void;
  orientation: 'horizontal' | 'vertical';
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export interface TabsProps extends React.ComponentProps<'div'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
}

function Tabs({
  className,
  orientation = 'horizontal',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  ...props
}: TabsProps) {
  const baseId = React.useId();
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const activeValue = isControlled ? valueProp : uncontrolledValue;

  const handleChange = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  return (
    <TabsContext.Provider
      value={{
        baseId,
        value: activeValue,
        onValueChange: handleChange,
        orientation,
      }}
    >
      <div
        data-slot="tabs"
        data-orientation={orientation}
        className={cn('ui-tabs', className)}
        {...props}
      />
    </TabsContext.Provider>
  );
}

export type TabsListVariant = 'default' | 'line';

function tabsListVariants({
  variant = 'default',
  className,
}: {
  variant?: TabsListVariant;
  className?: string;
} = {}) {
  return cn('ui-tabs-list', `ui-tabs-list--${variant}`, className);
}

function TabsList({
  className,
  variant = 'default',
  onKeyDown,
  ...props
}: React.ComponentProps<'div'> & { variant?: TabsListVariant }) {
  const ctx = React.useContext(TabsContext);
  const listRef = React.useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const orientation = ctx?.orientation ?? 'horizontal';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

    if (![prevKey, nextKey, 'Home', 'End'].includes(event.key)) return;

    const list = listRef.current;
    if (!list) return;
    const triggers = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
    );
    if (triggers.length === 0) return;

    const currentIdx = triggers.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIdx === -1) return;

    event.preventDefault();
    let targetIdx = currentIdx;
    if (event.key === nextKey) {
      targetIdx = (currentIdx + 1) % triggers.length;
    } else if (event.key === prevKey) {
      targetIdx = (currentIdx - 1 + triggers.length) % triggers.length;
    } else if (event.key === 'Home') {
      targetIdx = 0;
    } else if (event.key === 'End') {
      targetIdx = triggers.length - 1;
    }

    const nextTrigger = triggers[targetIdx];
    if (nextTrigger) {
      nextTrigger.focus();
      nextTrigger.click();
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation={ctx?.orientation ?? 'horizontal'}
      data-slot="tabs-list"
      data-variant={variant}
      className={tabsListVariants({ variant, className })}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  value,
  disabled,
  onClick,
  ...props
}: React.ComponentProps<'button'> & { value: string }) {
  const ctx = React.useContext(TabsContext);
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const isActive = ctx?.value === value;

  React.useEffect(() => {
    if (isActive && btnRef.current && typeof btnRef.current.scrollIntoView === 'function') {
      btnRef.current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [isActive]);

  const tabId = ctx ? `${ctx.baseId}-tab-${value}` : undefined;

  return (
    <button
      ref={btnRef}
      type="button"
      role="tab"
      id={props.id ?? tabId}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      data-slot="tabs-trigger"
      data-state={isActive ? 'active' : 'inactive'}
      data-active={isActive ? 'true' : undefined}
      className={cn('ui-tabs-trigger', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          ctx?.onValueChange(value);
        }
      }}
      {...props}
    />
  );
}

function TabsContent({
  className,
  value,
  ...props
}: React.ComponentProps<'div'> & { value: string }) {
  const ctx = React.useContext(TabsContext);
  const isActive = ctx?.value === value;
  const tabId = ctx ? `${ctx.baseId}-tab-${value}` : undefined;
  const panelId = ctx ? `${ctx.baseId}-panel-${value}` : undefined;

  if (!isActive) return null;

  return (
    <div
      role="tabpanel"
      id={props.id ?? panelId}
      aria-labelledby={tabId}
      tabIndex={0}
      data-slot="tabs-content"
      data-state="active"
      className={cn('ui-tabs-content', className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
