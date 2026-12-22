import {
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

export type StepsBlock = DataBlockMeta & {
  items: NumberedItem[];
  loop?: string;
  type: 'steps';
};

const MIN_ITEMS = 2;
const MAX_ITEMS = 6;

/**
 * Parses a `steps` block: an ordered process with an optional loop back to the start.
 */
const parseSteps = (body: string): ParseResult<StepsBlock> => {
  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource({
    body,
    headerKeys: ['loop'],
    trailingKeys: ['loop'],
  });
  const items: NumberedItem[] = [];

  lines.forEach((line, index) => {
    const item = parseNumberedItem({ errors, expectedNumber: index + 1, line });

    if (item) {
      items.push(item);
      return;
    }

    errors.push({
      line: line.number,
      message: describeUnexpectedLine(
        line.text,
        `"${index + 1}. Title" or "${index + 1}. Title | description"`,
      ),
    });
  });

  if (lines.length > 0 && (lines.length < MIN_ITEMS || lines.length > MAX_ITEMS)) {
    errors.push({
      line: lines[0].number,
      message: `${lines.length} steps, a steps block needs ${MIN_ITEMS} to ${MAX_ITEMS}`,
    });
  }

  return toParseResult({ ...meta, items, loop: headers.loop?.value, type: 'steps' }, errors);
};

export const stepsDefinition: DataBlockDefinition<StepsBlock> = {
  language: 'steps',
  question: 'What happens in which order, and why at each stage?',
  guide: `\`\`\`steps
title: The soil tells you when to water
1. Touch the soil | Check if it is dry one knuckle deep
2. Water it | Pour until water comes out below
3. Give it air | Let the surface dry by the window
! 4. Write it down | Note how many days the soil took to dry
loop: The noted days tell you when to touch the soil again
\`\`\`

- Each line is \`N. Title | description\`. The description is optional. Number from 1 without gaps, 2 to 6 steps.
- \`loop: text\` is optional. It means the last step leads back to the first.`,
  parse: parseSteps,
};
