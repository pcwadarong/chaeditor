import { css } from 'styled-system/css';

export const statsListClass = css({
  display: 'grid',
  gridTemplateColumns: '[repeat(auto-fit, minmax(min(100%, var(--data-block-stat-width)), 1fr))]',
  columnGap: '4',
  rowGap: '5',
  maxWidth: '[44rem]',
});

export const statsItemClass = css({
  display: 'flex',
  flexDirection: 'column',
});

export const statsTextClass = css({
  color: 'textSubtle',
  fontSize: 'sm',
});

export const statsValueClass = css({
  fontSize: '[1.75rem]',
  fontWeight: 'bold',
  letterSpacing: '[-0.02em]',
  lineHeight: 'snug',
  '&[data-focus]': {
    color: '[var(--data-block-accent)]',
  },
});
