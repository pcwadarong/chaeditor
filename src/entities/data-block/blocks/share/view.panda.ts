import { css } from 'styled-system/css';

export const shareDonutLayoutClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '6',
});

export const shareDonutClass = css({
  position: 'relative',
  flexShrink: '0',
  width: '40',
  height: '40',
});

export const shareRingClass = css({
  width: 'full',
  height: 'full',
  fill: '[none]',
  strokeWidth: '[14]',
  // Starts the first part at 12 o'clock.
  transform: 'rotate(-90deg)',
});

export const shareCenterClass = css({
  position: 'absolute',
  inset: '0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 'tight',
});

export const shareCenterValueClass = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  letterSpacing: '[-0.02em]',
});

export const shareCenterLabelClass = css({
  color: 'textSubtle',
  fontSize: 'xs',
});

export const shareBarClass = css({
  display: 'flex',
  gap: '0.5',
  maxWidth: '[44rem]',
  height: '7',
  mb: '4',
  borderRadius: '[5px]',
  overflow: 'hidden',
});

export const shareLegendClass = css({
  '--data-block-legend-width': '9rem',
  display: 'grid',
  gap: '2',
  fontSize: 'sm',
  // An amount next to the percentage leaves too little room for the name.
  '&[data-amounts]': {
    '--data-block-legend-width': '14rem',
  },
  '&[data-layout=donut]': {
    flex: '[1 1 var(--data-block-legend-width)]',
    maxWidth: '64',
  },
  '&[data-layout=bar]': {
    gridTemplateColumns:
      '[repeat(auto-fit, minmax(min(100%, var(--data-block-legend-width)), 1fr))]',
    columnGap: '8',
    maxWidth: '[44rem]',
  },
});

export const shareLegendItemClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  '&[data-focus]': {
    fontWeight: 'bold',
  },
});

export const shareLegendValueClass = css({
  ml: 'auto',
  pl: '2',
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'right',
  whiteSpace: 'nowrap',
});

export const shareLegendAmountClass = css({
  mr: '2',
  color: 'textSubtle',
  fontWeight: 'normal',
});
