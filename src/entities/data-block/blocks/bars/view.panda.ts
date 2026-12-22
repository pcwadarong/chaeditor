import { css } from 'styled-system/css';

// Each part has one style for bars that stand up. It applies always, or only in a wide figure.
const standingChart = {
  gridAutoFlow: 'column',
  gridAutoColumns: '[minmax(0, 1fr)]',
  gridTemplateColumns: '[none]',
  gridTemplateRows: '[auto auto]',
  columnGap: '0',
  rowGap: '0',
} as const;

const standingRow = {
  gridColumn: '[auto]',
  gridRow: '[1 / -1]',
  gridTemplateColumns: '[none]',
  gridTemplateRows: 'subgrid',
  alignItems: 'stretch',
} as const;

const standingLabel = {
  gridRow: '[2]',
  px: '0.5',
  pt: '1.5',
  textAlign: 'center',
} as const;

const standingTrack = {
  gridRow: '[1]',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  gap: '1',
  borderBottom: '[1px solid var(--colors-border)]',
} as const;

const standingBar = {
  flexDirection: 'column-reverse',
  gap: '1',
} as const;

const standingFill = {
  width: '[var(--data-block-bar-width)]',
  height: '[calc(10rem * var(--data-block-ratio))]',
  borderRadius: '[4px 4px 0 0]',
} as const;

const standingStack = {
  flexDirection: 'column-reverse',
} as const;

const standingValue = {
  fontSize: 'xs',
} as const;

const whenWide = '@container (min-width: 32rem)';

export const barsListClass = css({
  '--data-block-bar-width': '1.75rem',
  '--data-block-bar-height': '0.75rem',
  '--data-block-row-gap': '0.625rem',
  display: 'grid',
  gridTemplateColumns: '[fit-content(40%) minmax(0, 1fr)]',
  columnGap: '4',
  rowGap: '[var(--data-block-row-gap)]',
  maxWidth: '[44rem]',
  fontSize: 'sm',
  '&[data-kind=grouped]': {
    '--data-block-bar-width': '1.25rem',
    '--data-block-row-gap': '1rem',
  },
  '&[data-kind=stacked]': {
    '--data-block-bar-width': '2.5rem',
    '--data-block-bar-height': '1.5rem',
  },
  '&[data-standing=always]': standingChart,
  '&[data-standing=wide]': { [whenWide]: standingChart },
});

export const barsRowClass = css({
  gridColumn: '[1 / -1]',
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  alignItems: 'center',
  '[data-standing=always] > &': standingRow,
  '[data-standing=wide] > &': { [whenWide]: standingRow },
});

export const barsLabelClass = css({
  color: 'textSubtle',
  '[data-standing=always] &': standingLabel,
  '[data-standing=wide] &': { [whenWide]: standingLabel },
});

export const barsTrackClass = css({
  display: 'grid',
  gap: '1',
  '[data-standing=always] &': standingTrack,
  '[data-standing=wide] &': { [whenWide]: standingTrack },
});

export const barsBarClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  '[data-standing=always] &': standingBar,
  '[data-standing=wide] &': { [whenWide]: standingBar },
});

export const barsFillClass = css({
  flexShrink: '0',
  width: '[calc((100% - var(--data-block-value-space)) * var(--data-block-ratio))]',
  height: '[var(--data-block-bar-height)]',
  borderRadius: '[0 4px 4px 0]',
  '[data-standing=always] &': standingFill,
  '[data-standing=wide] &': { [whenWide]: standingFill },
});

export const barsStackClass = css({
  display: 'flex',
  gap: '0.5',
  overflow: 'hidden',
  '[data-standing=always] &': standingStack,
  '[data-standing=wide] &': { [whenWide]: standingStack },
});

/**
 * Measures itself, so a part too small for its number can hide it. Screen readers still read it.
 */
export const barsPartClass = css({
  flexBasis: '[0]',
  minWidth: '0',
  minHeight: '0',
  containerType: 'size',
  overflow: 'hidden',
});

export const barsPartValueClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 'full',
  fontSize: '[0.6875rem]',
  fontVariantNumeric: 'tabular-nums',
  lineHeight: '[1]',
  whiteSpace: 'nowrap',
  '@container (max-height: 0.7rem)': {
    opacity: '0',
  },
  '@container (max-width: 1.75rem)': {
    opacity: '0',
  },
});

export const barsValueClass = css({
  flexShrink: '0',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  '&[data-focus]': {
    fontWeight: 'bold',
  },
  '[data-standing=always] &': standingValue,
  '[data-standing=wide] &': { [whenWide]: standingValue },
});
