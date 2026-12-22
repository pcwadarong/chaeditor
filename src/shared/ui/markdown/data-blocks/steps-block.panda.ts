import { css } from 'styled-system/css';

export const stepsListClass = css({
  display: 'grid',
  gap: '5',
  '--data-block-text-offset': '0.75rem',
  '@container (min-width: 32rem)': {
    gridTemplateColumns: '[repeat(var(--data-block-columns), minmax(0, 1fr))]',
    gap: '0',
    maxWidth: '[calc(var(--data-block-columns) * 14rem)]',
  },
});

/**
 * `::before` joins this circle to the next one: a vertical line when narrow, an arrow shaft when
 * wide. `::after` is the arrowhead.
 */
export const stepsItemClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '[2.25rem minmax(0, 1fr)]',
  gap: '3',
  '&:not(:last-child)::before': {
    content: '""',
    position: 'absolute',
    top: '[2.5rem]',
    bottom: '-4',
    left: '[1.125rem]',
    borderLeft: '[1.5px solid var(--colors-border)]',
  },
  '@container (min-width: 32rem)': {
    display: 'block',
    pr: '5',
    '&:last-child': {
      pr: '0',
    },
    '&:not(:last-child)::before': {
      top: '[1.09rem]',
      right: '[0.625rem]',
      bottom: '[auto]',
      left: '[2.75rem]',
      borderLeft: '[0]',
      borderTop: '[1.5px solid var(--colors-border-strong)]',
    },
    '&:not(:last-child)::after': {
      content: '""',
      position: 'absolute',
      top: '[0.89rem]',
      right: '[0.6875rem]',
      width: '[0.5rem]',
      height: '[0.5rem]',
      borderTop: '[1.5px solid var(--colors-border-strong)]',
      borderRight: '[1.5px solid var(--colors-border-strong)]',
      transform: 'rotate(45deg)',
    },
  },
});

export const stepsCircleClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: '0',
  width: '9',
  height: '9',
  borderRadius: 'full',
  background: '[var(--data-block-soft)]',
  color: '[var(--data-block-accent)]',
  fontSize: 'md',
  fontWeight: 'bold',
  '&[data-focus]': {
    background: '[var(--data-block-fill)]',
    color: '[var(--data-block-on-fill)]',
  },
});

export const itemTextClass = css({
  alignSelf: 'center',
  '@container (min-width: 32rem)': {
    mt: '[var(--data-block-text-offset, 0)]',
  },
});

export const itemTitleClass = css({
  fontWeight: 'bold',
});

export const itemDescriptionClass = css({
  mt: '1',
  color: 'textSubtle',
  fontSize: 'sm',
});

export const stepsLoopClass = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: '2',
  mt: '5',
  color: 'textSubtle',
  '& svg': {
    flexShrink: '0',
    width: '4',
    height: '4',
    transform: 'translateY(0.15rem)',
  },
});
