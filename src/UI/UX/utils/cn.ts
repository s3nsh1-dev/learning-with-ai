export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [className: string]: boolean | null | undefined };

function appendClass(value: ClassValue, out: string[]): void {
  if (!value) return;

  if (typeof value === 'string' || typeof value === 'number') {
    const str = String(value).trim();
    if (str) out.push(str);
    return;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      appendClass(value[i], out);
    }
    return;
  }

  if (typeof value === 'object') {
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key) && value[key]) {
        out.push(key);
      }
    }
  }
}

export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  for (let i = 0; i < inputs.length; i += 1) {
    appendClass(inputs[i], out);
  }
  return out.join(' ');
}
