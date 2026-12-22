import { fromMarkdown } from 'mdast-util-from-markdown';

import {
  isDataBlockLanguage,
  parseDataBlock,
} from '@/entities/editor-core/model/data-blocks/index';
import type {
  DataBlockError,
  DataBlockLanguage,
} from '@/entities/editor-core/model/data-blocks/types';
import { parseRichMarkdownSegments } from '@/entities/editor-core/model/rich-markdown-segments';

/** A data block problem located in the whole document. `line` is 1-based. */
export type MarkdownDataBlockError = DataBlockError & {
  language: DataBlockLanguage;
};

type MarkdownRoot = ReturnType<typeof fromMarkdown>;
type MarkdownNode = MarkdownRoot | MarkdownRoot['children'][number];

const leadingHtmlAliasPattern = /^([\s>]*)<(?=[bh]r\s*\/?>)/i;

/**
 * Keeps tags the renderer handles itself, such as `<Video />` and `<br />`, from opening an HTML
 * block, which would hide a fence on the next line. Swapping one character keeps line numbers.
 */
const neutralizeRendererTags = (markdown: string) =>
  markdown
    .split('\n')
    .map(line => {
      const isCustomTag =
        line.startsWith('<') &&
        parseRichMarkdownSegments(line).every(segment => segment.type !== 'markdown');

      return isCustomTag ? `&${line.slice(1)}` : line.replace(leadingHtmlAliasPattern, '$1&');
    })
    .join('\n');

/**
 * Lists every data block in a document that would fall back to its source text.
 * Meant for checking model-written markdown before it is saved or for asking for a fix.
 *
 * Fences are found with the parser `react-markdown` uses. Scanning lines instead would disagree
 * with the renderer inside quotes and lists, and approve blocks that show an error on screen.
 */
export const validateDataBlocks = (markdown: string): MarkdownDataBlockError[] => {
  const collectErrors = (node: MarkdownNode): MarkdownDataBlockError[] => {
    if ('children' in node) return node.children.flatMap(collectErrors);
    if (node.type !== 'code' || !node.lang || !isDataBlockLanguage(node.lang)) return [];

    const { lang: language, position, value } = node;
    const result = parseDataBlock(language, value);
    const fenceLine = position?.start.line ?? 0;

    return result.ok
      ? []
      : result.errors.map(error => ({ ...error, language, line: fenceLine + error.line }));
  };

  return collectErrors(fromMarkdown(neutralizeRendererTags(markdown)));
};
