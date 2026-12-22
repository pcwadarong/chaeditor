import { css } from 'styled-system/css';

/**
 * Caps each column so arrows stay readable on wide pages instead of stretching across them.
 */
export const sequenceRootClass = css({
  '@container (min-width: 32rem)': {
    maxWidth: '[calc(var(--data-block-columns) * 15rem)]',
  },
});

export const sequenceActorsClass = css({
  display: 'none',
  '@container (min-width: 32rem)': {
    display: 'grid',
    gridTemplateColumns: '[repeat(var(--data-block-columns), minmax(0, 1fr))]',
    alignItems: 'end',
  },
});

export const sequenceActorClass = css({
  justifySelf: 'center',
  mx: '1',
  px: '3',
  py: '1.5',
  borderRadius: 'md',
  background: '[var(--data-block-chip)]',
  fontWeight: 'semibold',
  textAlign: 'center',
});

export const sequenceStageClass = css({
  position: 'relative',
});

export const sequenceLifelinesClass = css({
  display: 'none',
  '@container (min-width: 32rem)': {
    position: 'absolute',
    inset: '0',
    display: 'grid',
    gridTemplateColumns: '[repeat(var(--data-block-columns), minmax(0, 1fr))]',
  },
});

export const sequenceLifelineClass = css({
  justifySelf: 'center',
  width: '[0]',
  borderLeft: '[1px solid var(--colors-border)]',
});

export const sequenceListClass = css({
  position: 'relative',
  display: 'grid',
  gap: '4',
  '@container (min-width: 32rem)': {
    gap: '5',
    pt: '7',
    pb: '4',
  },
});

export const sequenceStepClass = css({
  display: 'grid',
  gridTemplateColumns: '[1.5rem minmax(0, 1fr)]',
  gap: '3',
  '@container (min-width: 32rem)': {
    gridTemplateColumns: '[repeat(var(--data-block-columns), minmax(0, 1fr))]',
    gap: '0',
  },
});

export const sequenceStepNumberClass = css({
  '@container (min-width: 32rem)': {
    display: 'none',
  },
});

/**
 * Spans the source and target columns, then insets half a column on both sides so the arrow
 * runs from lifeline to lifeline.
 */
export const sequenceMessageClass = css({
  '@container (min-width: 32rem)': {
    gridColumn: '[var(--data-block-from) / var(--data-block-to)]',
    mx: '[var(--data-block-inset)]',
  },
});

/**
 * Printed in the narrow list. The wide layout draws it as an arrow and keeps it for screen readers.
 */
export const sequenceRouteClass = css({
  color: 'textSubtle',
  fontSize: 'xs',
  '@container (min-width: 32rem)': {
    position: 'absolute',
    width: '[1px]',
    height: '[1px]',
    overflow: 'hidden',
    clipPath: '[inset(50%)]',
    whiteSpace: 'nowrap',
  },
});

export const sequenceLabelClass = css({
  '&[data-focus]': {
    color: '[var(--data-block-accent)]',
    fontWeight: 'bold',
  },
  '@container (min-width: 32rem)': {
    width: 'fit',
    mx: 'auto',
    mb: '1.5',
    px: '1.5',
    background: 'surface',
    textAlign: 'center',
  },
});

export const sequenceArrowClass = css({
  display: 'none',
  '@container (min-width: 32rem)': {
    position: 'relative',
    display: 'block',
    borderTop: '[1.5px solid currentColor]',
    color: 'muted',
    '&[data-response]': {
      borderTopStyle: 'dashed',
    },
    '&[data-focus]': {
      borderTopWidth: '[2px]',
      color: '[var(--data-block-primary)]',
    },
    _after: {
      content: '""',
      position: 'absolute',
      top: '[-0.3125rem]',
      right: '[1px]',
      width: '[0.5rem]',
      height: '[0.5rem]',
      borderTop: '[1.5px solid currentColor]',
      borderRight: '[1.5px solid currentColor]',
      transform: 'rotate(45deg)',
    },
    '&[data-direction="left"]::after': {
      right: '[auto]',
      left: '[1px]',
      transform: 'rotate(-135deg)',
    },
  },
});

export const sequenceNoteClass = css({
  '@container (min-width: 32rem)': {
    gridColumn: '[var(--data-block-from)]',
    justifySelf: 'center',
    mx: '1',
    px: '3',
    py: '2',
    borderRadius: 'md',
    background: 'surfaceMuted',
    textAlign: 'center',
    '&[data-focus]': {
      background: '[var(--data-block-soft)]',
    },
  },
});

export const sequenceNoteLineClass = css({
  '&[data-focus]': {
    color: '[var(--data-block-accent)]',
    fontWeight: 'bold',
  },
});
