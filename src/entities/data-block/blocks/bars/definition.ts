import { type ChartBlock, parseChart } from '@/entities/data-block/model/parse-chart';
import type { DataBlockDefinition } from '@/entities/data-block/model/types';

export type BarsBlock = ChartBlock<'bars'>;

export const barsDefinition: DataBlockDefinition<BarsBlock> = {
  language: 'bars',
  question: 'Which of these amounts is bigger, and by how much?',
  guide: `\`\`\`bars
title: Payment questions are the largest group
unit: tickets
note: Tickets opened from Oct 1 to 31
! Payment: 1,240
Delivery: 860
Account: 415
Other: 96
\`\`\`

- Each line is \`label: number\`, 2 to 20 lines. Write only the number. The unit goes in \`unit:\`, up to 12 characters.
- Write \`-\` for a missing value. Never write 0 for it.
- \`note:\` is shown under the chart. Use it for the period, what the numbers count, and a period that is not over yet.
- Put the largest first, unless the labels have an order of their own, such as months or age groups.
- Every line must measure the same thing in the same unit. For two measures per label, write a Markdown table.
- One or two numbers need a sentence, not a chart.
- Bars start at 0, so negative numbers are an error.`,
  parse: body => parseChart('bars', body),
};
