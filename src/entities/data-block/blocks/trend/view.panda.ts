import { css } from 'styled-system/css';

export const trendGridClass = css({
  display: 'grid',
  gridTemplateColumns: '[max-content minmax(0, 1fr)]',
  columnGap: '3',
  rowGap: '4',
  maxWidth: '[44rem]',
  pt: '6',
  '&[data-series]': {
    gridTemplateColumns: '[max-content minmax(0, 1fr) fit-content(45%)]',
    columnGap: '2',
    pt: '3',
  },
});

export const trendAxisClass = css({
  position: 'relative',
  display: 'grid',
  color: 'textSubtle',
  fontSize: 'xs',
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'right',
});

/**
 * Both labels share one grid cell, so the column is as wide as the longer one.
 */
export const trendAxisLabelClass = css({
  gridArea: '[1 / 1]',
  position: 'relative',
  height: '[0]',
  lineHeight: '[0]',
  whiteSpace: 'nowrap',
});

export const trendPlotClass = css({
  position: 'relative',
  height: '40',
});

export const trendGridlineClass = css({
  position: 'absolute',
  insetInline: '0',
  borderTop: '[1px solid var(--colors-border)]',
});

export const trendLineClass = css({
  position: 'absolute',
  inset: '0',
  width: 'full',
  height: 'full',
  overflow: 'visible',
  fill: '[none]',
  strokeWidth: '[2]',
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
  '& [data-focus]': {
    strokeWidth: '[3]',
  },
});

export const trendDotClass = css({
  position: 'absolute',
  width: '[0.4375rem]',
  height: '[0.4375rem]',
  borderRadius: 'full',
  boxShadow: '[0 0 0 2px var(--colors-surface)]',
  transform: 'translate(-50%, -50%)',
  '&[data-focus]': {
    width: '3',
    height: '3',
  },
});

export const trendCalloutClass = css({
  position: 'absolute',
  px: '1',
  background: 'surface',
  fontWeight: 'bold',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});

export const trendTickClass = css({
  gridColumn: '[2]',
  display: 'grid',
  alignItems: 'start',
  color: 'textSubtle',
  fontSize: 'xs',
  textAlign: 'center',
  // Keeps a callout that hangs below the lowest point clear of the labels.
  '&[data-callout-above]': {
    mt: '5',
  },
  overflowWrap: 'normal',
  '& > span': {
    px: '0.5',
  },
  '[data-series] > &': {
    '& > span': {
      px: '0',
    },
  },
});

export const trendEndLabelsClass = css({
  gridRow: '[1]',
  gridColumn: '[3]',
  display: 'grid',
  position: 'relative',
  color: 'textSubtle',
  fontSize: 'sm',
  fontVariantNumeric: 'tabular-nums',
});

/**
 * Every label shares one grid cell, so the column is as wide as the longest one.
 */
export const trendEndLabelClass = css({
  gridArea: '[1 / 1]',
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: '1.5',
  minWidth: '0',
  height: '[0]',
  whiteSpace: 'nowrap',
  '&[data-focus]': {
    color: 'text',
    fontWeight: 'bold',
  },
});

export const trendEndLabelNameClass = css({
  minWidth: '0',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
