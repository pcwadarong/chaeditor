import { css } from 'styled-system/css';

/**
 * Fixed colors for parts that differ by name. They ignore the theme and `color:`, because a theme
 * color could land on one of its neighbors.
 *
 * Checked with a color vision simulation: neighbors in this order stay apart in both themes for
 * red-green color blindness. In light mode, mint and pink look alike there, so a legend must
 * follow the order of the parts and print every name. `fill` is for areas. It is too pale for a
 * thin line on white, so `line` is the deeper set, limited to the three that stay apart when
 * lines cross.
 */
export const chartColorsClass = css({
  '--data-block-fill-1': { base: '#7aa1f8', _dark: '#73a6f7' },
  '--data-block-fill-2': { base: '#ef996b', _dark: '#f19063' },
  '--data-block-fill-3': { base: '#54ceb5', _dark: '#5edebd' },
  '--data-block-fill-4': { base: '#e5b854', _dark: '#f0b964' },
  '--data-block-fill-5': { base: '#fb90b5', _dark: '#e78aae' },
  '--data-block-line-1': { base: '#3b82f6', _dark: '#338ced' },
  '--data-block-line-2': { base: '#f47230', _dark: '#e76624' },
  '--data-block-line-3': { base: '#00b894', _dark: '#00a888' },
  '--data-block-line-muted': { base: '#a1a1aa', _dark: '#71717a' },
  '--data-block-other': '#71717a',
  '--data-block-muted-fill':
    'color-mix(in srgb, var(--data-block-primary) 35%, var(--colors-surface))',
});
