import { type ChartBlock, readChart } from '@/entities/data-block/model/parse-chart';
import { toParseResult } from '@/entities/data-block/model/read-source';
import type { DataBlockDefinition, ParseResult } from '@/entities/data-block/model/types';

const layouts = ['row', 'column', 'stacked'] as const;

type BarsLayout = (typeof layouts)[number];

export type BarsBlock = ChartBlock<'bars'> & {
  layout: BarsLayout;
};

const MAX_STACKED_SERIES = 5;
// Four bars side by side are too thin for their numbers on a phone.
const MAX_GROUPED_SERIES = 3;
const MAX_COLUMNS = 12;

/**
 * Parses a `bars` block: one bar per line, or one group or stack per line with `series:`.
 */
const parseBars = (body: string): ParseResult<BarsBlock> => {
  const { chart, errors, headers, layout, numberedRows } = readChart({
    body,
    layouts,
    maxSeries: MAX_STACKED_SERIES,
    type: 'bars',
  });
  const { rows, series } = chart;
  const resolvedLayout = layout ?? (series.length > 0 ? 'column' : 'row');
  const isStacked = resolvedLayout === 'stacked';

  numberedRows.forEach(({ cells, line }) => {
    if (cells.some(({ value }) => value !== null && value < 0)) {
      errors.push({ line, message: 'bars start at 0, use "trend" for negative numbers' });
    }
    if (isStacked && cells.some(({ value }) => value === null)) {
      errors.push({ line, message: 'a stacked bar needs every number, or its total is wrong' });
    }
  });

  if (isStacked && !headers.series) {
    errors.push({
      line: headers.layout?.line ?? 1,
      message: '"layout: stacked" needs the names of the parts in "series:"',
    });
  }
  if (
    headers.series &&
    !isStacked &&
    series.length > MAX_GROUPED_SERIES &&
    series.length <= MAX_STACKED_SERIES
  ) {
    errors.push({
      line: headers.series.line,
      message: `${series.length} bars side by side, the limit is ${MAX_GROUPED_SERIES}. Use "layout: stacked" if they add up to a whole, or write a table`,
    });
  }
  if (resolvedLayout !== 'row' && rows.length > MAX_COLUMNS) {
    errors.push({
      line: numberedRows[0].line,
      message: `${rows.length} columns, the limit is ${MAX_COLUMNS}. Use "layout: row" or "trend"`,
    });
  }

  return toParseResult({ ...chart, layout: resolvedLayout }, errors);
};

export const barsDefinition: DataBlockDefinition<BarsBlock> = {
  language: 'bars',
  question: 'Which of these amounts is bigger, and by how much?',
  guide: `\`\`\`bars
title: Novels are the largest part of my reading
unit: pages
note: Pages read from Oct 1 to 31
! Novels: 1,240
Essays: 860
Comics: 415
Other: 96
\`\`\`

\`\`\`bars
title: I walked more than last year in every season
unit: km
series: Last year, ! This year
Spring: 42 | 58
Summer: 51 | 64
Fall: 48 | 79
Winter: 60 | 92
\`\`\`

- Each line is \`label: number\`, 2 to 20 lines. Write only the number, up to 15 digits. The unit goes in \`unit:\`, up to 12 characters.
- Write \`-\` for a missing value. Never write 0 for it.
- \`note:\` is shown under the chart. Use it for the period, what the numbers count, and a period that is not over yet. It can also be the last line. It is text only, without \`|\`.
- Put the largest first, unless the labels have an order of their own, such as months or age groups.
- \`layout: column\` stands the bars up, up to 12 lines. Use it when the labels are short and in time order. Bars lie down without it.
- \`series: A, B\` draws 2 or 3 bars per label, and each line has one number per name: \`label: number | number\`. All of them must measure the same thing in the same unit. For two different measures, write a Markdown table.
- \`layout: stacked\` with \`series:\` stacks 2 to 5 parts and prints the total. Use it only when the parts add up to a real total and the total matters.
- In any chart with \`series:\`, put \`! \` before one name in \`series:\` to highlight it, not before a line.
- One or two numbers need a sentence, not a chart.
- Bars start at 0, so negative numbers are an error.`,
  parse: parseBars,
};
