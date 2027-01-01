'use client';

import React, { useState } from 'react';
import { css } from 'styled-system/css';

import { overrideClasses } from '@/shared/lib/styles/override-classes';

export type MarkdownSpoilerButtonProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Renders an accessible spoiler button for markdown content.
 */
export const MarkdownSpoilerButton = ({ children, className }: MarkdownSpoilerButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const statusId = React.useId();

  return (
    <>
      <button
        aria-describedby={statusId}
        aria-expanded={isOpen}
        className={overrideClasses(isOpen ? spoilerButtonOpenClass : spoilerButtonClass, className)}
        onClick={() => setIsOpen(open => !open)}
        type="button"
      >
        {children}
      </button>
      <span aria-live="polite" className={srOnlyClass} id={statusId} role="status">
        {isOpen ? 'Spoiler is open.' : 'Hidden content. Press the button to reveal it.'}
      </span>
    </>
  );
};

const spoilerButtonStyle = css.raw({
  display: 'inline',
  px: '[0.25rem]',
  py: '[0.08rem]',
  border: '[0]',
  borderRadius: '[0.35rem]',
  background: '[rgba(100, 116, 139, 0.2)]',
  color: 'transparent',
  cursor: 'pointer',
  textShadow: '[0 0 0 transparent]',
  transition: '[color 160ms ease]',
  _hover: {
    color: 'text',
  },
  _focusVisible: {
    color: 'text',
    outline: '[2px solid var(--colors-primary)]',
    outlineOffset: '[2px]',
  },
});

const spoilerButtonClass = css(spoilerButtonStyle);

const spoilerButtonOpenClass = css(spoilerButtonStyle, { color: 'text' });

const srOnlyClass = css({
  position: 'absolute',
  width: '[1px]',
  height: '[1px]',
  p: '0',
  m: '[-1px]',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: '[0]',
});
