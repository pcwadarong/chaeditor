import { type ChartBlock, parseChart } from '@/entities/data-block/model/parse-chart';
import type { DataBlockDefinition } from '@/entities/data-block/model/types';

export type TrendBlock = ChartBlock<'trend'>;

export const trendDefinition: DataBlockDefinition<TrendBlock> = {
  language: 'trend',
  question: 'Which way is one number moving over time?',
  guide: `\`\`\`trend
title: Reply rate recovered after the fix
unit: %
Oct 21: 58
Oct 22: 57.5
Oct 23: -
Oct 24: 61
Oct 25: 66
! Oct 26: 72.5
\`\`\`

- Lines follow the \`bars\` format, oldest first. Negative numbers are allowed.
- Use it for one number measured at even intervals, 4 times or more. Keep a date without a value as a line with \`-\`, so the gap shows.
- With fewer than 4 values, write a sentence. When the total of each period matters more than the direction, use \`bars\`.
- Write the size of the change in the text, such as "from 58% to 72.5%". When the change is too small to matter, write a sentence instead of a chart.
- One block draws one line. To compare two lines, write a Markdown table.`,
  parse: body => parseChart('trend', body),
};
