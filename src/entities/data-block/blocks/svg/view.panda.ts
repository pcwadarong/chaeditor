import { css } from 'styled-system/css';

/**
 * Colors and sizes of a drawing. Elements carry their names in `data-marks`, because a class such as
 * `box` could match a rule of the host page.
 *
 * Font sizes are the `sm`, `xs`, and block title sizes in pixels. Inside a `viewBox` they have to
 * scale with the coordinates, and `rem` would not: a larger browser font would push text over shapes.
 */
export const svgDrawingClass = css({
  display: 'block',
  width: 'full',
  height: 'auto',
  // Lines and shapes. Only text takes the full text color, so labels stand out from the drawing.
  color: 'textSubtle',
  fontSize: '[14px]',
  strokeWidth: '[1.5]',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  '&:not([fill])': {
    fill: '[currentColor]',
  },
  '& [data-tone="accent"]': {
    '--data-block-svg-text': 'var(--data-block-accent)',
    color: '[var(--data-block-primary)]',
  },
  '& [data-tone="sub"]': {
    '--data-block-svg-text': 'var(--colors-text-subtle)',
    color: 'muted',
  },
  '& [data-outlined]:not([fill])': {
    fill: '[none]',
  },
  '& [data-outlined]:not([stroke])': {
    stroke: '[currentColor]',
  },
  '& [data-marks~="dash"]': {
    strokeDasharray: '[4 4]',
  },
  '& [data-marks~="thick"]': {
    strokeWidth: '[3]',
  },
  '& :is(text, tspan)': {
    fill: '[var(--data-block-svg-text, var(--colors-text))]',
    stroke: '[none]',
  },
  '& [data-marks~="small"]': {
    fontSize: '[12px]',
  },
  '& [data-marks~="big"]': {
    fontSize: '[17px]',
  },
  '& [data-marks~="bold"]': {
    fontWeight: 'bold',
  },
  '& [data-marks~="mid"]': {
    textAnchor: 'middle',
  },
  '& [data-marks~="end"]': {
    textAnchor: 'end',
  },
});
