import { css } from 'styled-system/css';

export const branchListClass = css({
  display: 'grid',
  gap: '6',
});

export const branchQuestionClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '[1.5rem minmax(0, 1fr)]',
  gap: '3',
  '&:not(:last-child)::before': {
    content: '""',
    position: 'absolute',
    top: '7',
    bottom: '-5',
    left: '3',
    borderLeft: '[1.5px solid var(--colors-border)]',
  },
});

export const branchQuestionTextClass = css({
  mb: '3',
  fontWeight: 'bold',
});

/**
 * One grid per question, so its answers share a width and their results line up.
 */
export const branchAnswersClass = css({
  display: 'grid',
  gridTemplateColumns: '[fit-content(40%) minmax(0, 1fr)]',
  columnGap: '3',
  rowGap: '2.5',
});

export const branchAnswerClass = css({
  display: 'grid',
  gridColumn: '[1 / -1]',
  gridTemplateColumns: 'subgrid',
  alignItems: 'start',
});

export const branchChipClass = css({
  px: '2.5',
  py: '[0.125rem]',
  borderRadius: 'md',
  background: '[var(--data-block-chip)]',
  fontSize: 'sm',
  fontWeight: 'medium',
  textAlign: 'center',
  '&[data-focus]': {
    background: '[var(--data-block-fill)]',
    color: '[var(--data-block-on-fill)]',
  },
});

export const branchNextClass = css({
  display: 'flex',
  alignItems: 'center',
  alignSelf: 'center',
  gap: '1.5',
  color: 'textSubtle',
  fontSize: 'sm',
  '& svg': {
    flexShrink: '0',
    width: '4',
    height: '4',
  },
});

export const branchScreenReaderClass = css({ srOnly: true });
