import type { ChartCell } from '@/entities/data-block/model/parse-chart';

/**
 * Joins a number and its unit: `$7`, `7 orders`, `7%`, `7건`.
 */
export const formatChartValue = ({ displayValue, value }: ChartCell, unit?: string) => {
  if (value === null || !unit) return displayValue;
  if (/^\p{Sc}$/u.test(unit)) return `${unit}${displayValue}`;

  return /^[a-z]/i.test(unit) ? `${displayValue} ${unit}` : `${displayValue}${unit}`;
};

/**
 * Adds numbers up and writes the total the way the author wrote the parts: the same number of
 * decimals, and thousands separators unless a part goes without them.
 */
export const sumCells = (cells: ChartCell[]): ChartCell & { value: number } => {
  const decimals = Math.max(
    ...cells.map(({ displayValue }) => displayValue.split('.')[1]?.length ?? 0),
  );
  const total = cells.reduce((sum, { value }) => sum + (value ?? 0), 0);
  const value = Number(total.toFixed(decimals));
  const useGrouping = !cells.some(
    cell => (cell.value ?? 0) >= 1000 && !cell.displayValue.includes(','),
  );

  return {
    displayValue: value.toLocaleString('en-US', {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
      useGrouping,
    }),
    value,
  };
};

/**
 * Estimates printed width in `ch`. CJK characters take about two.
 */
export const estimateTextWidth = (text: string) =>
  Array.from(text).reduce((width, character) => width + (character > '\u2E80' ? 2 : 1), 0);
