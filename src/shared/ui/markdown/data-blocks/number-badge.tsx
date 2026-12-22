import React from 'react';
import { css } from 'styled-system/css';

/**
 * Small number square. Hidden from screen readers because the `ol` already announces positions.
 */
export const NumberBadge = ({ isFocus, number }: { isFocus: boolean; number: number }) => (
  <span aria-hidden className={numberBadgeClass} data-focus={isFocus || undefined}>
    {number}
  </span>
);

const numberBadgeClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '6',
  height: '6',
  borderRadius: 'md',
  background: '[var(--data-block-soft)]',
  color: '[var(--data-block-accent)]',
  fontSize: 'xs',
  fontWeight: 'bold',
  '&[data-focus]': {
    background: '[var(--data-block-fill)]',
    color: '[var(--data-block-on-fill)]',
  },
});
