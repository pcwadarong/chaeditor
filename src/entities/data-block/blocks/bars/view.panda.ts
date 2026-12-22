import { css } from 'styled-system/css';

export const barsListClass = css({
  display: 'grid',
  gridTemplateColumns: '[fit-content(40%) minmax(0, 1fr)]',
  columnGap: '4',
  rowGap: '2.5',
  maxWidth: '[44rem]',
  fontSize: 'sm',
});

export const barsRowClass = css({
  gridColumn: '[1 / -1]',
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  alignItems: 'center',
});

export const barsLabelClass = css({
  color: 'textSubtle',
});

export const barsTrackClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const barsFillClass = css({
  flexShrink: '0',
  width: '[calc((100% - var(--data-block-value-space)) * var(--data-block-ratio))]',
  height: '3',
  borderRightRadius: '[4px]',
  background: '[color-mix(in srgb, var(--data-block-primary) 35%, var(--colors-surface))]',
  '&[data-focus]': {
    background: '[var(--data-block-primary)]',
  },
});

export const barsValueClass = css({
  flexShrink: '0',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  '&[data-focus]': {
    fontWeight: 'bold',
  },
});
