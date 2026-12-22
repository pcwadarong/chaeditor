import type { ChartRow } from '@/entities/data-block/model/parse-chart';

/**
 * Joins a number and its unit: `$7`, `7 orders`, `7%`, `7건`.
 */
export const formatChartValue = ({ displayValue, value }: ChartRow, unit?: string) => {
  if (value === null || !unit) return displayValue;
  if (/^\p{Sc}$/u.test(unit)) return `${unit}${displayValue}`;

  return /^[a-z]/i.test(unit) ? `${displayValue} ${unit}` : `${displayValue}${unit}`;
};

/**
 * Estimates printed width in `ch`. CJK characters take about two.
 */
export const estimateTextWidth = (text: string) =>
  Array.from(text).reduce((width, character) => width + (character > '\u2E80' ? 2 : 1), 0);
