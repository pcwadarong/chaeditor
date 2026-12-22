import {
  checkLabelLength,
  parseNumberedItem,
  readDataBlockSource,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type {
  DataBlockDefinition,
  DataBlockMeta,
  NumberedItem,
  ParseResult,
} from '@/entities/data-block/model/types';

export type CompareBlock = DataBlockMeta & {
  columns: { items: NumberedItem[]; name: string }[];
  type: 'compare';
};

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 3;
const MAX_ITEMS = 6;

/**
 * Parses a `compare` block: two or three paths, each a column of numbered steps.
 */
const parseCompare = (body: string): ParseResult<CompareBlock> => {
  const { describeUnexpectedLine, errors, lines, meta } = readDataBlockSource({
    body,
  });
  const columns: (CompareBlock['columns'][number] & { line: number })[] = [];

  lines.forEach(line => {
    const name = line.text.match(/^##\s+(.+)$/)?.[1];

    if (name) {
      if (line.isFocus) {
        errors.push({ line: line.number, message: 'only an item can start with "!"' });
      }
      checkLabelLength(name, line.number, errors);
      columns.push({ items: [], line: line.number, name });
      return;
    }

    const column = columns.at(-1);

    if (!column) {
      errors.push({
        line: line.number,
        message: describeUnexpectedLine(line.text, '"## Column name" before the first item'),
      });
      return;
    }

    const expectedNumber = column.items.length + 1;
    const item = parseNumberedItem({ errors, expectedNumber, line });

    if (item) {
      column.items.push(item);
      return;
    }

    errors.push({
      line: line.number,
      message: describeUnexpectedLine(
        line.text,
        `"${expectedNumber}. Title | description" or "## Column name"`,
      ),
    });
  });

  if (lines.length > 0 && (columns.length < MIN_COLUMNS || columns.length > MAX_COLUMNS)) {
    errors.push({
      line: lines[0].number,
      message: `${columns.length} columns, a compare block needs ${MIN_COLUMNS} or ${MAX_COLUMNS}`,
    });
  }

  columns.forEach(({ items, line, name }) => {
    if (items.length > 0 && items.length <= MAX_ITEMS) return;

    errors.push({
      line,
      message: `column "${name}" has ${items.length} items, it needs 1 to ${MAX_ITEMS}`,
    });
  });

  return toParseResult(
    {
      ...meta,
      columns: columns.map(({ items, name }) => ({ items, name })),
      type: 'compare',
    },
    errors,
  );
};

export const compareDefinition: DataBlockDefinition<CompareBlock> = {
  language: 'compare',
  question: 'How do two or three step-by-step paths differ?',
  guide: `\`\`\`compare
title: The same beans take 3 minutes or 12 hours
## Pour-over
1. Grind the beans | Medium
2. Pour the water | Hot, for 3 minutes
3. Drink | Right away
## Cold brew
1. Grind the beans | Coarse
2. Soak them | 12 hours in the fridge
3. Drink | Over ice, within a week
\`\`\`

- \`## Name\` starts a column. Write 2 or 3 columns with 1 to 6 items each. Items follow the \`steps\` format and restart from 1 in each column.
- Items are drawn as numbered steps, so use it only when their order matters. To compare properties such as price or limits, write a Markdown table.`,
  parse: parseCompare,
};
