import { fromMarkdown } from 'mdast-util-from-markdown';

import {
  type DataBlockLanguage,
  isDataBlockLanguage,
  parseDataBlock,
} from '@/entities/data-block/model/registry';
import type { DataBlockError } from '@/entities/data-block/model/types';

/** A data block problem located in the whole document. `line` is 1-based. */
export type MarkdownDataBlockError = DataBlockError & {
  language: DataBlockLanguage;
};

type MarkdownRoot = ReturnType<typeof fromMarkdown>;
type MarkdownNode = MarkdownRoot | MarkdownRoot['children'][number];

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

  return collectErrors(fromMarkdown(markdown));
};
