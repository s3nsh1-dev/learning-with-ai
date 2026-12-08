import * as React from 'react';
import { cn } from './cn';

type AnyProps = Record<string, unknown>;

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else if (typeof ref === 'object') {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

export function composeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node: T | null) => {
    for (let i = 0; i < refs.length; i += 1) {
      assignRef(refs[i], node);
    }
  };
}

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const overrideProps: AnyProps = { ...childProps };

  for (const propName in slotProps) {
    if (!Object.prototype.hasOwnProperty.call(slotProps, propName)) continue;

    const slotPropValue = slotProps[propName];
    const childPropValue = childProps[propName];

    const isHandler = /^on[A-Z]/.test(propName);
    if (isHandler) {
      if (typeof slotPropValue === 'function' && typeof childPropValue === 'function') {
        overrideProps[propName] = (...args: unknown[]) => {
          (childPropValue as (...a: unknown[]) => void)(...args);
          (slotPropValue as (...a: unknown[]) => void)(...args);
        };
      } else if (typeof slotPropValue === 'function') {
        overrideProps[propName] = slotPropValue;
      }
    } else if (propName === 'style') {
      overrideProps[propName] = {
        ...(slotPropValue as React.CSSProperties | undefined),
        ...(childPropValue as React.CSSProperties | undefined),
      };
    } else if (propName === 'className') {
      overrideProps[propName] = cn(
        slotPropValue as string | undefined,
        childPropValue as string | undefined,
      );
    } else if (childPropValue === undefined) {
      overrideProps[propName] = slotPropValue;
    }
  }

  return { ...slotProps, ...overrideProps };
}

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
}

export function Slot({ children, ref, ...slotProps }: SlotProps) {
  if (!React.isValidElement(children)) {
    return null;
  }

  const child = children as React.ReactElement<AnyProps>;
  const childRef = child.props.ref as React.Ref<HTMLElement> | undefined;
  const merged = mergeProps(slotProps, child.props);

  if (ref || childRef) {
    merged.ref = composeRefs(ref, childRef);
  }

  return React.cloneElement(child, merged);
}
