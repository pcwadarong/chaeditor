import { checkNote } from '@/entities/data-block/model/parse-chart';
import {
  checkLabelLength,
  readDataBlockSource,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type {
  DataBlockDefinition,
  DataBlockMeta,
  ParseResult,
} from '@/entities/data-block/model/types';

export type StatsBlock = DataBlockMeta & {
  items: { description?: string; isFocus: boolean; label: string; value: string }[];
  note?: string;
  type: 'stats';
};

const MIN_ITEMS = 2;
const MAX_ITEMS = 4;
const MAX_VALUE_LENGTH = 12;
const MAX_TEXT_LENGTH = 40;
// A colon with a space ends the label, so "09:00 orders: 12" and "Opens: 9:30" both keep theirs.
const itemPattern = /^(.+?):(?:\s+|(?!.*:\s))(\S.*)$/;

/**
 * Parses a `stats` block: a few results to read first, one `label: value | description` per line.
 */
const parseStats = (body: string): ParseResult<StatsBlock> => {
  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource({
    body,
    headerKeys: ['note'],
    trailingKeys: ['note'],
  });
  const items: StatsBlock['items'] = [];

  lines.forEach(({ isFocus, number, text }) => {
    const [content, ...descriptionParts] = text.split('|');
    const [, label, value] = content.trim().match(itemPattern) ?? [];
    const description = descriptionParts.join('|').trim();

    if (!label || !value) {
      errors.push({
        line: number,
        message: describeUnexpectedLine(text, '"label: value | description"'),
      });
      return;
    }

    checkLabelLength(label, number, errors, MAX_TEXT_LENGTH);
    checkLabelLength(value, number, errors, MAX_VALUE_LENGTH);
    checkLabelLength(description, number, errors, MAX_TEXT_LENGTH);
    items.push({ description: description || undefined, isFocus, label: label.trim(), value });
  });

  checkNote(headers.note, errors);
  if (lines.length > 0 && (lines.length < MIN_ITEMS || lines.length > MAX_ITEMS)) {
    errors.push({
      line: lines[0].number,
      message: `${lines.length} items, a stats block needs ${MIN_ITEMS} to ${MAX_ITEMS}`,
    });
  }

  return toParseResult({ ...meta, items, note: headers.note?.value, type: 'stats' }, errors);
};

export const statsDefinition: DataBlockDefinition<StatsBlock> = {
  language: 'stats',
  question: 'What were the few results that matter most?',
  guide: `\`\`\`stats
title: Results after two weeks
! First screen: 1.3s | was 4.1s
Conversion: 4.2% | was 3.0%
Tickets: 860 | was 1,240
\`\`\`

- Each line is \`label: value | description\`, 2 to 4 lines. The value keeps its unit and can be up to 12 characters. The label and the description can be up to 40.
- Use the description for what the number is compared with, such as the value before. A number alone does not say if it is good.
- \`note:\` works as in \`bars\`.
- Use it once, near the top of a document. A single result needs a sentence.`,
  parse: parseStats,
};
