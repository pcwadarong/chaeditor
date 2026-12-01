import type React from 'react';

/**
 * Attaches a node to a ref and returns the function that detaches it.
 *
 * React 19 lets a callback ref return its own cleanup. When it does, that cleanup replaces the
 * `null` call, so a wrapper that forwards a ref has to return whichever one applies.
 *
 * @param ref Object or callback ref supplied by the caller.
 * @param node Node to attach.
 * @returns A function that detaches the node from the ref.
 */
export const attachRef = <T>(ref: React.Ref<T> | undefined, node: T | null): (() => void) => {
  if (typeof ref === 'function') {
    const cleanup = ref(node);

    return typeof cleanup === 'function' ? cleanup : () => void ref(null);
  }

  if (!ref) return () => {};

  ref.current = node;

  return () => {
    ref.current = null;
  };
};
