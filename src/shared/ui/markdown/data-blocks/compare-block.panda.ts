import { css } from 'styled-system/css';

export const compareColumnsClass = css({
  display: 'grid',
  '@container (min-width: 32rem)': {
    gridTemplateColumns: '[repeat(var(--data-block-columns), minmax(0, 1fr))]',
    maxWidth: '[calc(var(--data-block-columns) * 22rem)]',
  },
});

export const compareColumnClass = css({
  '&:not(:first-child)': {
    mt: '5',
    pt: '5',
    borderTop: '[1px solid var(--colors-border)]',
  },
  '@container (min-width: 32rem)': {
    px: '6',
    '&:first-child': {
      pl: '0',
    },
    '&:last-child': {
      pr: '0',
    },
    '&:not(:first-child)': {
      mt: '0',
      pt: '0',
      borderTop: '[0]',
      borderLeft: '[1px solid var(--colors-border)]',
    },
  },
});

export const compareNameClass = css({
  mb: '4',
  fontWeight: 'bold',
});

export const compareListClass = css({
  display: 'grid',
  gap: '4',
});

export const compareItemClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '[1.5rem minmax(0, 1fr)]',
  gap: '3',
  '&:not(:last-child)::before': {
    content: '""',
    position: 'absolute',
    top: '7',
    bottom: '-3',
    left: '3',
    borderLeft: '[1.5px solid var(--colors-border)]',
  },
});
