import React from 'react';
import { MarkdownAsync } from 'react-markdown';
import { cx } from 'styled-system/css';

import type { MarkdownRendererHostAdapters } from '@/entities/editor-core';
import { collectMarkdownImages } from '@/entities/editor-core/model/collect-markdown-images';
import { getMarkdownOptions } from '@/shared/lib/markdown/markdown-config';
import {
  markdownBodyClass,
  markdownEmptyTextClass,
  markdownNumberedHeadingsClass,
} from '@/shared/lib/markdown/markdown-styles.panda';
import { renderRichMarkdown } from '@/shared/lib/markdown/rich-markdown';
import type { PartialRichMarkdownRendererRegistry } from '@/shared/lib/markdown/rich-markdown-renderers';

type MarkdownRendererProps = {
  adapters?: MarkdownRendererHostAdapters;
  emptyText?: string;
  locale?: string;
  markdown: string | null;
  /** Puts a number badge before each `h2`. Defaults to `false`. */
  numberedHeadings?: boolean;
  renderers?: PartialRichMarkdownRendererRegistry;
};

/**
 * Renders a markdown string into SSR-friendly React nodes.
 */
export const MarkdownRenderer = async ({
  adapters,
  emptyText,
  locale,
  markdown,
  numberedHeadings = false,
  renderers,
}: MarkdownRendererProps) => {
  if (!markdown) return emptyText ? <p className={markdownEmptyTextClass}>{emptyText}</p> : null;

  const markdownOptions = getMarkdownOptions({
    adapters,
    items: collectMarkdownImages(markdown),
  });

  return (
    <div
      className={cx(markdownBodyClass, numberedHeadings && markdownNumberedHeadingsClass)}
      lang={locale}
    >
      {renderRichMarkdown({
        adapters,
        markdown,
        renderMarkdownFragment: (fragmentMarkdown, key) => (
          <MarkdownAsync key={key} {...markdownOptions}>
            {fragmentMarkdown}
          </MarkdownAsync>
        ),
        renderers,
      })}
    </div>
  );
};
