import React, { type ReactNode } from 'react';
import { css } from 'styled-system/css';

/**
 * Line under a chart that says what its numbers cover.
 */
export const ChartNote = ({ children }: { children: ReactNode }) => (
  <p className={chartNoteClass}>{children}</p>
);

const chartNoteClass = css({
  mt: '4',
  color: 'textSubtle',
  fontSize: 'sm',
});
