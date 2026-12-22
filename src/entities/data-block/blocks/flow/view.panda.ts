import { css } from 'styled-system/css';

export const flowListClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

export const flowStageClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
});

export const flowChipClass = css({
  px: '3',
  py: '1.5',
  borderRadius: 'md',
  background: '[var(--data-block-chip)]',
  fontWeight: 'medium',
});

export const flowArrowClass = css({
  flexShrink: '0',
  width: '4',
  height: '4',
  color: 'muted',
});
