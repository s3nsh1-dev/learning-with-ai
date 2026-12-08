import * as React from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from 'lucide-react';
import { Button } from '../button/Button';
import { cn } from '../utils/cn';
import { Slot } from '../utils/slot';
import './dialog.css';

interface DialogContextValue {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  setHasTitle: React.Dispatch<React.SetStateAction<boolean>>;
  hasDescription: boolean;
  setHasDescription: React.Dispatch<React.SetStateAction<boolean>>;
}

const DialogContext = React.createContext<DialogContextValue | null>(null);

function useDialogContext(caller: string): DialogContextValue {
  const ctx = React.useContext(DialogContext);
  if (!ctx) {
    throw new Error(`${caller} must be used within <Dialog />`);
  }
  return ctx;
}

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);
  const baseId = React.useId();

  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return (
    <DialogContext.Provider
      value={{
        open,
        onOpenChange: handleOpenChange,
        titleId: `${baseId}-title`,
        descriptionId: `${baseId}-description`,
        hasTitle,
        setHasTitle,
        hasDescription,
        setHasDescription,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

function DialogTrigger({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
  const { open, onOpenChange } = useDialogContext('DialogTrigger');
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="dialog-trigger"
      type={asChild ? undefined : 'button'}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) onOpenChange(true);
      }}
      {...props}
    />
  );
}

function DialogPortal({ children }: { children?: React.ReactNode }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}

function DialogClose({
  asChild = false,
  onClick,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
  const { onOpenChange } = useDialogContext('DialogClose');
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="dialog-close"
      type={asChild ? undefined : 'button'}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) onOpenChange(false);
      }}
      {...props}
    />
  );
}

function DialogOverlay(_props: React.ComponentProps<'div'>) {
  return null;
}

function isPointerOutside(
  event: React.PointerEvent<HTMLDialogElement>,
  dialog: HTMLDialogElement,
): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<'dialog'> & {
  showCloseButton?: boolean;
}) {
  const {
    open,
    onOpenChange,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
  } = useDialogContext('DialogContent');

  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = React.useRef(false);

  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onOpenChange(false);
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [onOpenChange]);

  return (
    <DialogPortal>
      <dialog
        ref={dialogRef}
        data-slot="dialog-content"
        data-state={open ? 'open' : 'closed'}
        aria-labelledby={hasTitle ? titleId : undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className={cn('ui-dialog-content', className)}
        onPointerDown={(event) => {
          const dialog = dialogRef.current;
          pressedOutsideRef.current = Boolean(
            dialog && isPointerOutside(event, dialog),
          );
        }}
        onPointerUp={(event) => {
          const dialog = dialogRef.current;
          if (
            pressedOutsideRef.current &&
            dialog &&
            isPointerOutside(event, dialog)
          ) {
            onOpenChange(false);
          }
          pressedOutsideRef.current = false;
        }}
        {...props}
      >
        {open ? (
          <>
            {children}
            {showCloseButton && (
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="ui-dialog-close-btn"
                >
                  <XIcon />
                  <span className="sr-only">Close</span>
                </Button>
              </DialogClose>
            )}
          </>
        ) : null}
      </dialog>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('ui-dialog-header', className)}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  showCloseButton?: boolean;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('ui-dialog-footer', className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogClose asChild>
          <Button variant="outline">Close</Button>
        </DialogClose>
      )}
    </div>
  );
}

function DialogTitle({ className, id, ...props }: React.ComponentProps<'h2'>) {
  const { titleId, setHasTitle } = useDialogContext('DialogTitle');

  React.useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2
      id={id ?? titleId}
      data-slot="dialog-title"
      className={cn('ui-dialog-title', className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  id,
  ...props
}: React.ComponentProps<'p'>) {
  const { descriptionId, setHasDescription } =
    useDialogContext('DialogDescription');

  React.useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      id={id ?? descriptionId}
      data-slot="dialog-description"
      className={cn('ui-dialog-description', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
