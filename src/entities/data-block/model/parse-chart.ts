import { checkLabelLength, readDataBlockSource } from '@/entities/data-block/model/read-source';
import type { DataBlockError, DataBlockMeta } from '@/entities/data-block/model/types';

export type ChartCell = {
  /** The number exactly as written, so the block never reformats the author's figures. */
  displayValue: string;
  /** `null` marks a missing value. It is never drawn as 0. */
  value: number | null;
};

export type ChartRow = {
  /** One cell per series, or a single cell in a chart without `series:`. */
  cells: ChartCell[];
  isFocus: boolean;
  label: string;
};

export type ChartSeries = {
  isFocus: boolean;
  name: string;
};

export type ChartBlock<TType extends string> = DataBlockMeta & {
  note?: string;
  rows: ChartRow[];
  /** Empty when every row has one number. */
  series: ChartSeries[];
  type: TType;
  unit?: string;
};

type ReadChartOptions<TType extends string, TLayout extends string> = {
  body: string;
  /** Allowed `layout:` values. */
  layouts?: readonly TLayout[];
  maxRows?: number;
  /** Most names `series:` can have. The header is unknown to the block when omitted. */
  maxSeries?: number;
  type: TType;
};

const MIN_ROWS = 2;
const MAX_ROWS = 20;
const MIN_SERIES = 2;
const MAX_SERIES_NAME_LENGTH = 20;
const MAX_UNIT_LENGTH = 12;
// JavaScript numbers are exact up to 15 digits. Past that, a printed total can be wrong.
const MAX_DIGITS = 15;
const MISSING_VALUE = '-';
// The label is greedy so that a time such as "09:00: 12" keeps its own colon.
const rowPattern = /^(.+):\s*(\S.*)$/;
const numberPattern = /^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;

const isCellText = (text: string) => text === MISSING_VALUE || numberPattern.test(text);

/**
 * Rejects a `note:` that looks like data. Read as the note, a row labeled "note" would vanish from
 * the block without an error.
 */
export const checkNote = (
  note: { line: number; value: string } | undefined,
  errors: DataBlockError[],
) => {
  if (!note || (!note.value.includes('|') && !isCellText(note.value))) return;

  errors.push({
    line: note.line,
    message: '"note:" is the text under the block and cannot be data, use another label',
  });
};

const parseSeries = (
  header: { line: number; value: string } | undefined,
  maxSeries: number,
  errors: DataBlockError[],
): ChartSeries[] => {
  if (!header) return [];

  const { line, value } = header;
  const series = value.split(',').map(rawName => {
    const name = rawName.trim();

    return { isFocus: name.startsWith('!'), name: name.replace(/^!\s*/, '') };
  });
  const names = series.map(({ name }) => name);

  if (names.includes('')) errors.push({ line, message: '"series:" has an empty name' });
  if (new Set(names).size < names.length) {
    errors.push({ line, message: '"series:" has the same name twice' });
  }
  if (series.length < MIN_SERIES || series.length > maxSeries) {
    errors.push({
      line,
      message: `${series.length} series, this chart takes ${MIN_SERIES} to ${maxSeries}. Split the chart or write a table`,
    });
  }
  if (series.filter(({ isFocus }) => isFocus).length > 1) {
    errors.push({ line, message: 'only one series can start with "!"' });
  }
  names.forEach(name => checkLabelLength(name, line, errors, MAX_SERIES_NAME_LENGTH));

  return series;
};

/**
 * Reads the grammar every chart shares: `label: number` lines, or `label: number | number` lines
 * under a `series:` header. Each block adds its own rules and closes with `toParseResult`.
 */
export const readChart = <TType extends string, TLayout extends string = never>({
  body,
  layouts = [],
  maxRows = MAX_ROWS,
  maxSeries = 0,
  type,
}: ReadChartOptions<TType, TLayout>) => {
  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource<
    'layout' | 'note' | 'series' | 'unit'
  >({
    body,
    headerKeys: [
      'unit',
      'note',
      ...(layouts.length > 0 ? (['layout'] as const) : []),
      ...(maxSeries > 0 ? (['series'] as const) : []),
    ],
    trailingKeys: ['note'],
  });
  const series = parseSeries(headers.series, maxSeries, errors);
  const cellCount = Math.max(series.length, 1);
  const layout = layouts.find(candidate => candidate === headers.layout?.value);
  const rows: (ChartRow & { line: number })[] = [];

  lines.forEach(({ isFocus, number, text }) => {
    const [, rawLabel, rawValues = ''] = text.match(rowPattern) ?? [];
    const label = rawLabel?.trim();
    const values = rawValues.split('|').map(value => value.trim());

    if (!label || !values.every(isCellText)) {
      errors.push({
        line: number,
        message: describeUnexpectedLine(
          text,
          series.length > 0
            ? `"label: ${series.map(() => 'number').join(' | ')}", with "-" for a missing value and the unit in "unit:"`
            : '"label: number", with "-" for a missing value and the unit in "unit:"',
        ),
      });
      return;
    }
    if (values.length !== cellCount) {
      errors.push({
        line: number,
        message:
          series.length > 0
            ? `${values.length} numbers for ${series.length} series`
            : maxSeries > 0
              ? `${values.length} numbers in one line need their names in "series:"`
              : `${values.length} numbers in one line, a ${type} block takes one`,
      });
      return;
    }

    if (values.some(value => value.replace(/\D/g, '').length > MAX_DIGITS)) {
      errors.push({ line: number, message: `a number can have up to ${MAX_DIGITS} digits` });
      return;
    }

    const cells = values.map(displayValue => ({
      displayValue,
      value: displayValue === MISSING_VALUE ? null : Number(displayValue.replaceAll(',', '')),
    }));

    if (isFocus && series.length > 0) {
      errors.push({
        line: number,
        message: 'with "series:", put "!" before a series name instead of a line',
      });
    } else if (isFocus && cells[0].value === null) {
      errors.push({ line: number, message: 'a missing value cannot be the highlighted row' });
    }

    checkLabelLength(label, number, errors);
    rows.push({ cells, isFocus, label, line: number });
  });

  checkNote(headers.note, errors);
  if (headers.unit) {
    checkLabelLength(headers.unit.value, headers.unit.line, errors, MAX_UNIT_LENGTH);
  }
  if (headers.layout && !layout) {
    errors.push({
      line: headers.layout.line,
      message: `unknown layout "${headers.layout.value}", use ${layouts.join(', ')}`,
    });
  }
  if (lines.length > 0 && (lines.length < MIN_ROWS || lines.length > maxRows)) {
    errors.push({
      line: lines[0].number,
      message: `${lines.length} rows, a ${type} block needs ${MIN_ROWS} to ${maxRows}`,
    });
  }
  if (rows.length >= MIN_ROWS && rows.length === lines.length) {
    const countNumbers = (index: number) =>
      rows.filter(({ cells }) => cells[index].value !== null).length;

    if (series.length === 0 && countNumbers(0) < MIN_ROWS) {
      errors.push({ line: lines[0].number, message: `at least ${MIN_ROWS} rows need a number` });
    }
    series.forEach(({ name }, index) => {
      if (countNumbers(index) === 0) {
        errors.push({ line: lines[0].number, message: `series "${name}" has no number` });
      }
    });
  }

  return {
    chart: {
      ...meta,
      note: headers.note?.value,
      rows: rows.map(({ cells, isFocus, label }) => ({ cells, isFocus, label })),
      series,
      type,
      unit: headers.unit?.value,
    } satisfies ChartBlock<TType>,
    errors,
    headers,
    layout,
    /** Rows with their line numbers, for rules that point at a line. */
    numberedRows: rows,
  };
};
