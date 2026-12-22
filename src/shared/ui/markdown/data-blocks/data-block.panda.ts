import { css } from 'styled-system/css';

/**
 * Shared frame of every data block.
 *
 * `&&` outranks the list spacing that `markdownBodyClass` applies to every `ol` and `li`.
 * `primary` alone is too light behind or as small text, so `fill` (behind numbers) mixes in a little
 * text color and `accent` (small text) a little more. A `color:` header overrides these variables.
 */
export const dataBlockFrameClass = css({
  '--data-block-primary': 'var(--colors-primary)',
  '--data-block-soft': 'var(--colors-primary-muted)',
  '--data-block-chip': 'var(--colors-surface-muted)',
  '--data-block-fill': 'color-mix(in srgb, var(--colors-primary) 85%, var(--colors-text))',
  '--data-block-on-fill': 'var(--colors-surface)',
  '--data-block-accent': 'color-mix(in srgb, var(--colors-primary) 75%, var(--colors-text))',
  '--data-block-accent-share': {
    base: '85%',
    _dark: '70%',
  },
  containerType: 'inline-size',
  width: 'full',
  py: '2',
  color: 'text',
  fontSize: '[0.9375rem]',
  lineHeight: 'normal',
  textAlign: 'left',
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  '&& :is(ol, ul)': {
    m: '0',
    p: '0',
    listStyle: 'none',
  },
  '&& li + li': {
    mt: '0',
  },
});

export const dataBlockTitleClass = css({
  mb: '5',
  fontSize: '[1.0625rem]',
  letterSpacing: '[-0.01em]',
  fontWeight: 'bold',
  lineHeight: 'snug',
});

export const dataBlockErrorClass = css({
  mb: '2',
  color: 'error',
  fontSize: 'sm',
  fontWeight: 'medium',
  lineHeight: 'normal',
});
