import * as React from 'react';
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { cn } from '../utils/cn';
import {
  pauseToastTimer,
  resumeToastTimer,
  subscribeToasts,
  toast,
  type ToastItem,
  type ToastType,
} from './toast';
import './toast.css';

export type ToasterPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToasterProps {
  position?: ToasterPosition;
  className?: string;
}

function renderToastIcon(type: ToastType): React.ReactNode {
  switch (type) {
    case 'success':
      return <CircleCheckIcon aria-hidden="true" />;
    case 'info':
      return <InfoIcon aria-hidden="true" />;
    case 'warning':
      return <TriangleAlertIcon aria-hidden="true" />;
    case 'error':
      return <OctagonXIcon aria-hidden="true" />;
    case 'loading':
      return <Loader2Icon aria-hidden="true" />;
    default:
      return null;
  }
}

function Toaster({ position = 'bottom-right', className }: ToasterProps) {
  const { resolvedTheme } = useTheme();
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => subscribeToasts(setItems), []);

  const [yPos, xPos] = position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'];

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      data-slot="toaster"
      data-theme={resolvedTheme}
      data-y-position={yPos}
      data-x-position={xPos}
      className={cn('ui-toaster', className)}
    >
      {items.map((item) => {
        const icon = renderToastIcon(item.type);
        return (
          <div
            key={item.id}
            role="status"
            data-slot="toast"
            data-type={item.type}
            className="ui-toast"
            onMouseEnter={() => pauseToastTimer(item.id)}
            onMouseLeave={() => resumeToastTimer(item.id)}
          >
            {icon && (
              <span
                className={cn(
                  'ui-toast-icon',
                  item.type === 'loading' && 'ui-toast-icon--loading',
                )}
              >
                {icon}
              </span>
            )}
            <div className="ui-toast-content">{item.message}</div>
            <button
              type="button"
              className="ui-toast-close"
              aria-label="Dismiss notification"
              onClick={() => toast.dismiss(item.id)}
            >
              <XIcon aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </section>
  );
}

export { Toaster };
