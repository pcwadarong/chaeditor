import {
  checkLabelLength,
  readDataBlockSource,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type { DataBlockMeta, ParseResult } from '@/entities/data-block/model/types';

export type ChartRow = {
  /** The number exactly as written, so the block never reformats the author's figures. */
  displayValue: string;
  isFocus: boolean;
  label: string;
  /** `null` marks a missing value. It is never drawn as 0. */
  value: number | null;
};

export type ChartBlock<TType extends 'bars' | 'trend'> = DataBlockMeta & {
  note?: string;
  rows: ChartRow[];
  type: TType;
  unit?: string;
};

const MIN_ROWS = 2;
const MAX_ROWS = 20;
const MAX_UNIT_LENGTH = 12;
const MISSING_VALUE = '-';
// The label is greedy so that a time such as "09:00: 12" keeps its own colon.
const rowPattern = /^(.+):\s*(\S.*)$/;
const numberPattern = /^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;

/**
 * Parses a `bars` or `trend` block: one `label: number` per line.
 */
export const parseChart = <TType extends 'bars' | 'trend'>(
  type: TType,
  body: string,
): ParseResult<ChartBlock<TType>> => {
  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource({
    body,
    headerKeys: ['unit', 'note'],
  });
  const rows: ChartRow[] = [];

  lines.forEach(({ isFocus, number, text }) => {
    const [, rawLabel, displayValue] = text.match(rowPattern) ?? [];
    const label = rawLabel?.trim();
    const isMissing = displayValue === MISSING_VALUE;

    if (!label || (!isMissing && !numberPattern.test(displayValue))) {
      errors.push({
        line: number,
        message: describeUnexpectedLine(
          text,
          '"label: number", with "-" for a missing value and the unit in "unit:"',
        ),
      });
      return;
    }

    const value = isMissing ? null : Number(displayValue.replaceAll(',', ''));

    if (value === null && isFocus) {
      errors.push({ line: number, message: 'a missing value cannot be the highlighted row' });
    }
    if (type === 'bars' && value !== null && value < 0) {
      errors.push({ line: number, message: 'bars start at 0, use "trend" for negative numbers' });
    }

    checkLabelLength(label, number, errors);
    rows.push({ displayValue, isFocus, label, value });
  });

  if (headers.unit) {
    checkLabelLength(headers.unit.value, headers.unit.line, errors, MAX_UNIT_LENGTH);
  }
  if (lines.length > 0 && (lines.length < MIN_ROWS || lines.length > MAX_ROWS)) {
    errors.push({
      line: lines[0].number,
      message: `${lines.length} rows, a ${type} block needs ${MIN_ROWS} to ${MAX_ROWS}`,
    });
  }
  if (rows.length >= MIN_ROWS && rows.filter(row => row.value !== null).length < MIN_ROWS) {
    errors.push({ line: lines[0].number, message: `at least ${MIN_ROWS} rows need a number` });
  }

  return toParseResult(
    {
      ...meta,
      note: headers.note?.value,
      rows,
      type,
      unit: headers.unit?.value,
    },
    errors,
  );
};
