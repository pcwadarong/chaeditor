import { type ChartBlock, readChart } from '@/entities/data-block/model/parse-chart';
import { toParseResult } from '@/entities/data-block/model/read-source';
import type { DataBlockDefinition, ParseResult } from '@/entities/data-block/model/types';

const layouts = ['donut', 'bar'] as const;

export type ShareBlock = ChartBlock<'share'> & {
  layout: (typeof layouts)[number];
};

const MAX_PARTS = 5;
// Leaves room for percentages that were rounded one by one.
const PERCENT_TOLERANCE = 1;

/**
 * Parses a `share` block: the parts of one whole, one `label: number` per line.
 */
const parseShare = (body: string): ParseResult<ShareBlock> => {
  const { chart, errors, layout, numberedRows } = readChart({
    body,
    layouts,
    maxRows: MAX_PARTS,
    type: 'share',
  });
  const errorCount = errors.length;

  numberedRows.forEach(({ cells: [{ value }], line }) => {
    if (value === null || value < 0) {
      errors.push({ line, message: 'every part needs a number of 0 or more' });
    }
  });

  // A total is only worth checking once every part is readable.
  if (errors.length === errorCount && numberedRows.length > 0) {
    const total = numberedRows.reduce((sum, { cells }) => sum + (cells[0].value ?? 0), 0);

    if (total === 0) {
      errors.push({ line: numberedRows[0].line, message: 'the parts add up to 0' });
    } else if (chart.unit === '%' && Math.abs(total - 100) > PERCENT_TOLERANCE) {
      errors.push({
        line: numberedRows[0].line,
        message: `the parts add up to ${Number(total.toFixed(2))}%, not 100%. Add the missing part, or use "bars"`,
      });
    }
  }

  return toParseResult({ ...chart, layout: layout ?? 'donut' }, errors);
};

export const shareDefinition: DataBlockDefinition<ShareBlock> = {
  language: 'share',
  question: 'How much of the whole does each part take?',
  guide: `\`\`\`share
title: Almost half of the visits start from search
unit: %
! Search: 46
Recommendations: 28
Shared links: 17
Other: 9
\`\`\`

- Each line is \`label: number\`, 2 to 5 parts of one whole. 4 or fewer are easier to tell apart. Merge the small ones into \`Other\`, and put it last.
- Numbers can be percentages or amounts. With \`unit: %\` they must add up to 100. With any other unit, the percentage is added for you.
- Put the largest first. \`note:\` works as in \`bars\`.
- \`layout: bar\` draws one flat bar instead of a donut. It takes less height.
- When readers can pick more than one answer, the parts are not one whole. Use \`bars\`.
- To compare shares between groups or periods, write a table or use \`bars\` with \`layout: stacked\`.`,
  parse: parseShare,
};
