import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../utils/cn';
import { composeRefs, Slot } from '../utils/slot';
import './tooltip.css';

interface TooltipProviderContextValue {
  delayDuration: number;
  lastClosedAtRef: React.MutableRefObject<number>;
}

const TooltipProviderContext = React.createContext<TooltipProviderContextValue>({
  delayDuration: 300,
  lastClosedAtRef: { current: 0 },
});

function TooltipProvider({
  delayDuration = 0,
  children,
}: {
  delayDuration?: number;
  children?: React.ReactNode;
}) {
  const lastClosedAtRef = React.useRef(0);
  const value = React.useMemo(
    () => ({ delayDuration, lastClosedAtRef }),
    [delayDuration],
  );

  return (
    <TooltipProviderContext.Provider value={value}>
      {children}
    </TooltipProviderContext.Provider>
  );
}

interface TooltipContextValue {
  open: boolean;
  tooltipId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
  openTooltip: (immediate?: boolean) => void;
  closeTooltip: (immediate?: boolean) => void;
  cancelPending: () => void;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

function Tooltip({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delayDuration: tooltipDelay,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
  children?: React.ReactNode;
}) {
  const provider = React.useContext(TooltipProviderContext);
  const delay = tooltipDelay ?? provider.delayDuration;
  const tooltipId = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);

  const cancelPending = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!next) {
        provider.lastClosedAtRef.current = Date.now();
      }
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange, provider],
  );

  const openTooltip = React.useCallback(
    (immediate = false) => {
      cancelPending();
      const recentlyClosed = Date.now() - provider.lastClosedAtRef.current < 300;
      const wait = immediate || recentlyClosed ? 0 : delay;
      if (wait <= 0) {
        setOpen(true);
      } else {
        openTimerRef.current = window.setTimeout(() => {
          openTimerRef.current = null;
          setOpen(true);
        }, wait);
      }
    },
    [cancelPending, delay, provider, setOpen],
  );

  const closeTooltip = React.useCallback(
    (immediate = false) => {
      cancelPending();
      if (immediate) {
        setOpen(false);
      } else {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          setOpen(false);
        }, 80);
      }
    },
    [cancelPending, setOpen],
  );

  React.useEffect(() => cancelPending, [cancelPending]);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeTooltip(true);
      }
    };
    const handleScroll = () => closeTooltip(true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open, closeTooltip]);

  return (
    <TooltipContext.Provider
      value={{
        open,
        tooltipId,
        triggerRef,
        openTooltip,
        closeTooltip,
        cancelPending,
      }}
    >
      {children}
    </TooltipContext.Provider>
  );
}

function TooltipTrigger({
  asChild = false,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onClick,
  ref,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
  const ctx = React.useContext(TooltipContext);
  const Comp = asChild ? Slot : 'button';

  const triggerProps = {
    'data-slot': 'tooltip-trigger',
    'aria-describedby': ctx?.open ? ctx.tooltipId : undefined,
    ref: ctx ? composeRefs(ctx.triggerRef as React.Ref<HTMLElement>, ref as React.Ref<HTMLElement>) : ref,
    onMouseEnter: (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseEnter?.(event);
      ctx?.openTooltip(false);
    },
    onMouseLeave: (event: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(event);
      ctx?.closeTooltip(false);
    },
    onFocus: (event: React.FocusEvent<HTMLButtonElement>) => {
      onFocus?.(event);
      let isFocusVisible = false;
      try {
        isFocusVisible = event.currentTarget.matches(':focus-visible');
      } catch {
        isFocusVisible = true;
      }
      if (isFocusVisible) {
        ctx?.openTooltip(true);
      }
    },
    onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
      onBlur?.(event);
      ctx?.closeTooltip(true);
    },
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      ctx?.closeTooltip(true);
    },
  };

  return <Comp {...triggerProps} {...props} />;
}

function TooltipContent({
  className,
  side = 'top',
  sideOffset = 6,
  children,
  hidden,
  style,
  ...props
}: React.ComponentProps<'div'> & {
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
}) {
  const ctx = React.useContext(TooltipContext);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    resolvedSide: 'top' | 'bottom' | 'left' | 'right';
  } | null>(null);

  const isVisible = Boolean(ctx?.open && !hidden);

  React.useLayoutEffect(() => {
    if (!isVisible) {
      setCoords(null);
      return;
    }

    const trigger = ctx?.triggerRef.current;
    const tip = contentRef.current;
    if (!trigger || !tip) return;

    const tr = trigger.getBoundingClientRect();
    const tp = tip.getBoundingClientRect();
    const gap = Math.max(6, sideOffset);
    const pad = 8;

    let resolvedSide = side;
    if (side === 'top' && tr.top - tp.height - gap < pad) resolvedSide = 'bottom';
    else if (side === 'bottom' && tr.bottom + tp.height + gap > window.innerHeight - pad) resolvedSide = 'top';
    else if (side === 'left' && tr.left - tp.width - gap < pad) resolvedSide = 'right';
    else if (side === 'right' && tr.right + tp.width + gap > window.innerWidth - pad) resolvedSide = 'left';

    let top = 0;
    let left = 0;

    if (resolvedSide === 'top') {
      top = tr.top - tp.height - gap;
      left = tr.left + tr.width / 2 - tp.width / 2;
    } else if (resolvedSide === 'bottom') {
      top = tr.bottom + gap;
      left = tr.left + tr.width / 2 - tp.width / 2;
    } else if (resolvedSide === 'left') {
      top = tr.top + tr.height / 2 - tp.height / 2;
      left = tr.left - tp.width - gap;
    } else {
      top = tr.top + tr.height / 2 - tp.height / 2;
      left = tr.right + gap;
    }

    left = Math.max(pad, Math.min(window.innerWidth - tp.width - pad, left));
    top = Math.max(pad, Math.min(window.innerHeight - tp.height - pad, top));

    setCoords({ top, left, resolvedSide });
  }, [isVisible, side, sideOffset, ctx, children]);

  if (!isVisible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={contentRef}
      id={ctx?.tooltipId}
      role="tooltip"
      data-slot="tooltip-content"
      data-side={coords?.resolvedSide ?? side}
      data-state="open"
      className={cn('ui-tooltip-content', className)}
      style={{
        top: coords ? `${coords.top}px` : '-9999px',
        left: coords ? `${coords.left}px` : '-9999px',
        visibility: coords ? 'visible' : 'hidden',
        ...style,
      }}
      onMouseEnter={() => ctx?.cancelPending()}
      onMouseLeave={() => ctx?.closeTooltip(false)}
      {...props}
    >
      {children}
      <span className="ui-tooltip-arrow" aria-hidden="true" />
    </div>,
    document.body,
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
