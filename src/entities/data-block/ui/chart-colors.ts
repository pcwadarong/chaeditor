import type { ChartSeries } from '@/entities/data-block/model/parse-chart';

type ChartColor = {
  background: string;
  /** Text color that reads on `background`. */
  color: string;
};

const DARK_TEXT = '#18181b';
const otherNamePattern = /^(?:기타|그 외|나머지|others?|the rest|etc\.?)$/i;

/**
 * Gives each part its own fill in a fixed order. A part that means "everything else" is gray.
 */
export const getPartColors = (names: string[]): ChartColor[] => {
  let colorNumber = 0;

  return names.map(name => {
    if (otherNamePattern.test(name)) {
      return { background: 'var(--data-block-other)', color: '#fff' };
    }

    colorNumber += 1;

    return { background: `var(--data-block-fill-${colorNumber})`, color: DARK_TEXT };
  });
};

/**
 * Colors for bars side by side. A highlighted series takes the block color and the others step back.
 */
export const getGroupedColors = (series: ChartSeries[]): string[] => {
  if (!series.some(({ isFocus }) => isFocus)) {
    return getPartColors(series.map(({ name }) => name)).map(({ background }) => background);
  }

  const mutedColors = ['var(--data-block-muted-fill)', 'var(--data-block-line-muted)'];

  return series.map(({ isFocus }) =>
    isFocus ? 'var(--data-block-primary)' : (mutedColors.shift() ?? 'var(--data-block-muted-fill)'),
  );
};

/**
 * Colors for lines. The parser allows more than three lines only with a highlighted one.
 */
export const getLineColors = (series: ChartSeries[]): string[] => {
  const hasFocus = series.some(({ isFocus }) => isFocus);

  return series.map(({ isFocus }, index) => {
    if (hasFocus) return isFocus ? 'var(--data-block-primary)' : 'var(--data-block-line-muted)';

    return `var(--data-block-line-${index + 1})`;
  });
};
