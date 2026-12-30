import { createContext } from 'react';

/** The nested values around the current one, a value that contains itself is only rendered once. */
export const Ancestors = createContext<unknown[]>([]);
Ancestors.displayName = 'JVR.Ancestors';

export const CIRCULAR_TEXT = '[Circular]';

/** `JSON.stringify` calls the replacer with the object that holds the value as `this`. */
export function replaceCircular(replacer: (value: unknown) => unknown) {
  const parents: { value: unknown; holder: unknown }[] = [];
  return function (this: unknown, _: string, value: unknown) {
    while (parents.length && parents[parents.length - 1].holder !== this) parents.pop();
    const result = replacer(value);
    if (typeof result !== 'object' || result === null) return result;
    if (parents.some((parent) => parent.value === value)) return CIRCULAR_TEXT;
    parents.push({ value, holder: result });
    return result;
  };
}
