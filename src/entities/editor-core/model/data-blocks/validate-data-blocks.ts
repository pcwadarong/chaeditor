import {
  isDataBlockLanguage,
  parseDataBlock,
} from '@/entities/editor-core/model/data-blocks/index';
import type {
  DataBlockError,
  DataBlockLanguage,
} from '@/entities/editor-core/model/data-blocks/types';
import { getFenceBoundary } from '@/entities/editor-core/model/markdown-inline';

/** A data block problem located in the whole document. `line` is 1-based. */
export type MarkdownDataBlockError = DataBlockError & {
  language: DataBlockLanguage;
};

type OpenFence = {
  bodyLines: string[];
  boundary: NonNullable<ReturnType<typeof getFenceBoundary>>;
  language: string;
  line: number;
};

/**
 * Lists every data block in a document that would fall back to its source text.
 * Meant for checking model-written markdown before it is saved or for asking for a fix.
 */
export const validateDataBlocks = (markdown: string): MarkdownDataBlockError[] => {
  const errors: MarkdownDataBlockError[] = [];
  let openFence: OpenFence | null = null;

  const closeFence = ({ bodyLines, language, line }: OpenFence) => {
    if (!isDataBlockLanguage(language)) return;

    const result = parseDataBlock(language, bodyLines.join('\n'));

    if (result.ok) return;

    errors.push(...result.errors.map(error => ({ ...error, language, line: line + error.line })));
  };

  markdown.split(/\r?\n/).forEach((text, index) => {
    const boundary = getFenceBoundary(text, openFence?.boundary ?? null);

    if (boundary && openFence) {
      closeFence(openFence);
      openFence = null;
    } else if (boundary) {
      const language = text.trim().slice(boundary.size).trim().split(/\s/)[0];

      openFence = { bodyLines: [], boundary, language, line: index + 1 };
    } else {
      openFence?.bodyLines.push(text);
    }
  });

  // Markdown treats an unclosed fence as running to the end of the document.
  if (openFence) closeFence(openFence);

  return errors;
};
