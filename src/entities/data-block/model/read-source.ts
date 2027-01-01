import type {
  DataBlockError,
  DataBlockMeta,
  NumberedItem,
  ParseResult,
} from '@/entities/data-block/model/types';
import { markdownColorPresets } from '@/shared/lib/markdown/markdown-color-presets';

const MAX_LABEL_LENGTH = 120;
const MAX_CONTENT_LINES = 40;

type SourceLine = {
  isFocus: boolean;
  number: number;
  text: string;
};

type HeaderValue = {
  line: number;
  value: string;
};

type ReadSourceOptions<TKey extends string> = {
  body: string;
  /** Keys this block accepts besides `title` and `color`. */
  headerKeys?: readonly TKey[];
  /** Header keys that no content line can be mistaken for, so they may also follow the content. */
  trailingKeys?: readonly TKey[];
};

const sharedHeaderKeys = ['title', 'color'] as const;
const headerPattern = /^([a-z]+):\s*(.*)$/;

/**
 * Reports a label over the shared length limit.
 */
export const checkLabelLength = (
  value: string,
  line: number,
  errors: DataBlockError[],
  maxLength = MAX_LABEL_LENGTH,
) => {
  const length = Array.from(value).length;

  if (length > maxLength) {
    errors.push({
      line,
      message: `text is ${length} characters long, the limit is ${maxLength}`,
    });
  }
};

/**
 * Applies the rules every block shares: headers, comments, blank lines, focus marks, and limits.
 */
export const readDataBlockSource = <TKey extends string>({
  body,
  headerKeys: blockHeaderKeys = [],
  trailingKeys = [],
}: ReadSourceOptions<TKey>) => {
  type HeaderKey = TKey | (typeof sharedHeaderKeys)[number];

  const headerKeys: readonly HeaderKey[] = [...sharedHeaderKeys, ...blockHeaderKeys];
  const errors: DataBlockError[] = [];
  const headers: Partial<Record<HeaderKey, HeaderValue>> = {};
  const lines: SourceLine[] = [];
  let focusLine: number | null = null;

  body.split(/\r?\n/).forEach((rawLine, index) => {
    const number = index + 1;
    const trimmedLine = rawLine.trim();

    if (!trimmedLine || trimmedLine.startsWith('%%')) return;

    const [, rawKey, value = ''] = trimmedLine.match(headerPattern) ?? [];
    const allowedKeys: readonly HeaderKey[] = lines.length === 0 ? headerKeys : trailingKeys;
    const key = allowedKeys.find(candidate => candidate === rawKey);

    if (key) {
      if (headers[key]) {
        errors.push({ line: number, message: `"${key}:" is written twice` });
      } else if (!value) {
        errors.push({ line: number, message: `"${key}:" needs a value` });
      } else {
        checkLabelLength(value, number, errors);
        headers[key] = { line: number, value };
      }
      return;
    }

    const isFocus = trimmedLine.startsWith('!');

    if (isFocus && focusLine !== null) {
      errors.push({
        line: number,
        message: `only one line can start with "!", line ${focusLine} already does`,
      });
    }
    if (isFocus) focusLine ??= number;

    lines.push({ isFocus, number, text: trimmedLine.replace(/^!\s*/, '') });
  });

  const color = headers.color?.value.toLowerCase();
  const colorNames = markdownColorPresets.map(preset => preset.label);

  if (headers.color && color && !colorNames.includes(color)) {
    errors.push({
      line: headers.color.line,
      message: `unknown color "${headers.color.value}", use ${colorNames.join(', ')}`,
    });
  }

  const meta: DataBlockMeta = { color, title: headers.title?.value };

  if (lines.length === 0) {
    errors.push({ line: 1, message: 'the block has no content' });
  }
  if (lines.length > MAX_CONTENT_LINES) {
    errors.push({
      line: lines[MAX_CONTENT_LINES].number,
      message: `${lines.length} content lines, the limit is ${MAX_CONTENT_LINES}`,
    });
  }

  /**
   * Explains a content line that failed because a header was written too late.
   */
  const describeUnexpectedLine = (text: string, expected: string) => {
    const rawKey = text.match(headerPattern)?.[1];
    const isLateHeader = headerKeys.some(key => key === rawKey);

    return isLateHeader
      ? `"${rawKey}:" must come before the first content line`
      : `expected ${expected}`;
  };

  return { describeUnexpectedLine, errors, headers, lines, meta };
};

/**
 * Splits `Title | description`. Only the first `|` counts, so a description can contain more.
 */
export const parseItemText = ({
  content,
  errors,
  line,
}: {
  content: string;
  errors: DataBlockError[];
  line: number;
}): Pick<NumberedItem, 'description' | 'title'> => {
  const separatorIndex = content.indexOf('|');
  const title = (separatorIndex === -1 ? content : content.slice(0, separatorIndex)).trim();
  const description = separatorIndex === -1 ? '' : content.slice(separatorIndex + 1).trim();

  if (!title) errors.push({ line, message: 'the title before "|" is empty' });
  checkLabelLength(title, line, errors);
  checkLabelLength(description, line, errors);

  return { description: description || undefined, title };
};

/**
 * Parses `N. Title | description` and checks that the numbering has no gap.
 */
export const parseNumberedItem = ({
  errors,
  expectedNumber,
  line,
}: {
  errors: DataBlockError[];
  expectedNumber: number;
  line: SourceLine;
}): NumberedItem | null => {
  const [, writtenNumber, content] = line.text.match(/^(\d+)\.\s+(.+)$/) ?? [];

  if (!content) return null;

  if (Number(writtenNumber) !== expectedNumber) {
    errors.push({
      line: line.number,
      message: `expected number ${expectedNumber}, found ${writtenNumber}`,
    });
  }

  return { ...parseItemText({ content, errors, line: line.number }), isFocus: line.isFocus };
};

/**
 * Fails a block with its errors in line order.
 */
export const toFailure = (errors: DataBlockError[]) => ({
  errors: [...errors].sort((left, right) => left.line - right.line),
  ok: false as const,
});

/**
 * Returns the block only when every line parsed, so a reader never sees a partial diagram.
 */
export const toParseResult = <TBlock>(
  block: TBlock,
  errors: DataBlockError[],
): ParseResult<TBlock> => (errors.length > 0 ? toFailure(errors) : { block, ok: true });
