'use client';

import React, { useCallback, useLayoutEffect, useRef } from 'react';
import { cva } from 'styled-system/css';

import { attachRef } from '@/shared/lib/react/attach-ref';
import { overrideClasses } from '@/shared/lib/styles/override-classes';
import type { TextareaProps } from '@/shared/ui/primitive-registry/markdown-primitive-props';
import { disabledFieldStyles, focusVisibleRingStyles } from '@/shared/ui/styles/primitive-theme';

export type { TextareaProps };

/**
 * Recalculates the textarea height from the current content.
 */
const resizeTextarea = (element: HTMLTextAreaElement) => {
  element.style.height = '0px';
  element.style.height = `${element.scrollHeight}px`;
};

/**
 * Shared multiline textarea component.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ autoResize = true, className, onChange, rows = 1, style, ...props }, ref) => {
    const innerRef = useRef<HTMLTextAreaElement | null>(null);

    useLayoutEffect(() => {
      if (!autoResize || !innerRef.current) return;

      resizeTextarea(innerRef.current);
    }, [autoResize, props.value]);

    const handleRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node;
        const detachRef = attachRef(ref, node);

        return () => {
          innerRef.current = null;
          detachRef();
        };
      },
      [ref],
    );

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (autoResize) {
        resizeTextarea(event.currentTarget);
      }

      onChange?.(event);
    };

    return (
      <textarea
        {...props}
        className={overrideClasses(textareaRecipe({ autoResize }), className)}
        onChange={handleChange}
        ref={handleRef}
        rows={rows}
        style={style}
      />
    );
  },
);

Textarea.displayName = 'Textarea';

/**
 * Shared style recipe for multiline textareas.
 */
const textareaRecipe = cva({
  base: {
    width: 'full',
    px: '3',
    py: '2',
    borderRadius: 'md',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border',
    backgroundColor: 'transparent',
    color: 'text',
    resize: 'vertical',
    transition: 'colors',
    _placeholder: {
      color: 'muted',
    },
    _hover: {
      borderColor: 'borderStrong',
    },
    _focusVisible: {
      ...focusVisibleRingStyles,
      borderColor: 'primary',
    },
    _disabled: disabledFieldStyles,
    '&[aria-disabled="true"]': {
      ...disabledFieldStyles,
    },
  },
  variants: {
    autoResize: {
      true: {
        resize: 'none',
        overflow: 'hidden',
      },
      false: {},
    },
  },
  defaultVariants: {
    autoResize: true,
  },
});
