import { type ChartBlock, readChart } from '@/entities/data-block/model/parse-chart';
import { toParseResult } from '@/entities/data-block/model/read-source';
import type { DataBlockDefinition, ParseResult } from '@/entities/data-block/model/types';

export type TrendBlock = ChartBlock<'trend'>;

const MAX_SERIES = 5;
// Lines cross, so any two colors can meet. Only three stay apart for red-green color blindness.
const MAX_COLORED_SERIES = 3;

/**
 * Parses a `trend` block: one line over the labels, or up to five with `series:`.
 */
const parseTrend = (body: string): ParseResult<TrendBlock> => {
  const { chart, errors, headers } = readChart({ body, maxSeries: MAX_SERIES, type: 'trend' });
  const { series } = chart;

  if (
    headers.series &&
    series.length > MAX_COLORED_SERIES &&
    series.length <= MAX_SERIES &&
    !series.some(({ isFocus }) => isFocus)
  ) {
    errors.push({
      line: headers.series.line,
      message: `with ${series.length} series, put "!" before the one to look at. The others turn gray`,
    });
  }

  return toParseResult(chart, errors);
};

export const trendDefinition: DataBlockDefinition<TrendBlock> = {
  language: 'trend',
  question: 'Which way is a number moving over time?',
  guide: `\`\`\`trend
title: More free throws go in since I slowed down
unit: %
Oct 21: 58
Oct 22: 57.5
Oct 23: -
Oct 24: 61
Oct 25: 66
! Oct 26: 72.5
\`\`\`

\`\`\`trend
title: The tomato by the window grows faster
unit: cm
series: ! By the window, Inside the room
Week 1: 5 | 5
Week 2: 9 | 7
Week 3: 15 | 10
Week 4: 24 | 13
\`\`\`

- Lines follow the \`bars\` format, oldest first. Negative numbers are allowed.
- Use it for a number measured at even intervals, 4 times or more. Keep a date without a value as a line with \`-\`, so the gap shows.
- With fewer than 4 values, write a sentence. When the total of each period matters more than the direction, use \`bars\`.
- \`series: A, B\` draws 2 to 5 lines, and each line of text has one number per name. They must share one unit. With 4 or 5, one name must start with \`! \`, and the others turn gray.
- Write the size of the change in the text, such as "from 58% to 72.5%". When the change is too small to matter, write a sentence instead of a chart.`,
  parse: parseTrend,
};
