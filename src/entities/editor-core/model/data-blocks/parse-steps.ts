import {
  parseNumberedItem,
  readDataBlockSource,
  toParseResult,
} from '@/entities/editor-core/model/data-blocks/read-source';
import type {
  DataBlockParseResult,
  NumberedItem,
  StepsBlock,
} from '@/entities/editor-core/model/data-blocks/types';

const MIN_ITEMS = 2;
const MAX_ITEMS = 6;

/**
 * Parses a `steps` block: an ordered process with an optional loop back to the start.
 */
export const parseSteps = (body: string): DataBlockParseResult<StepsBlock> => {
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
