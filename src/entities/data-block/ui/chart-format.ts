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
 *
 * Adds whole numbers without their decimal point, because floating point can print a wrong total.
 */
export const sumCells = (cells: ChartCell[]): ChartCell & { value: number } => {
  const parts = cells
    .filter(({ value }) => value !== null)
    .map(({ displayValue }) => displayValue.replaceAll(',', '').split('.'));
  const decimals = Math.max(0, ...parts.map(([, fraction = '']) => fraction.length));
  const digits = parts
    .reduce(
      (sum, [integer, fraction = '']) => sum + BigInt(integer + fraction.padEnd(decimals, '0')),
      BigInt(0),
    )
    .toString()
    .padStart(decimals + 1, '0');
  const integer = digits.slice(0, digits.length - decimals);
  const fraction = decimals > 0 ? `.${digits.slice(-decimals)}` : '';
  const hasPlainThousands = cells.some(
    ({ displayValue, value }) => (value ?? 0) >= 1000 && !displayValue.includes(','),
  );

  return {
    displayValue:
      (hasPlainThousands ? integer : integer.replace(/\B(?=(?:\d{3})+$)/g, ',')) + fraction,
    value: Number(integer + fraction),
  };
};

/**
 * Estimates printed width in `ch`. CJK characters take about two.
 */
export const estimateTextWidth = (text: string) =>
  Array.from(text).reduce((width, character) => width + (character > '\u2E80' ? 2 : 1), 0);
