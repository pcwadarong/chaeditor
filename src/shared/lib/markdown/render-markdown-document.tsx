import React from 'react';
import type { MarkdownAsync, MarkdownHooks } from 'react-markdown';

import type { MarkdownRendererHostAdapters } from '@/entities/editor-core';
import { collectMarkdownImages } from '@/entities/editor-core/model/collect-markdown-images';
import { getMarkdownOptions } from '@/shared/lib/markdown/markdown-config';
import { renderRichMarkdown } from '@/shared/lib/markdown/rich-markdown';
import {
  createRichMarkdownRendererRegistry,
  type PartialRichMarkdownRendererRegistry,
} from '@/shared/lib/markdown/rich-markdown-renderers';

type RenderMarkdownDocumentArgs = {
  adapters?: MarkdownRendererHostAdapters;
  /** `MarkdownAsync` on a server, `MarkdownHooks` in a browser. */
  Markdown: typeof MarkdownAsync | typeof MarkdownHooks;
  markdown: string;
  renderers?: PartialRichMarkdownRendererRegistry;
};

/**
 * Renders a whole document. Fragments finish in any order, so each one gets its own components that
 * already know which images it holds.
 */
export const renderMarkdownDocument = ({
  adapters,
  Markdown,
  markdown,
  renderers,
}: RenderMarkdownDocumentArgs) => {
  const items = collectMarkdownImages(markdown);
  const resolvedRenderers = createRichMarkdownRendererRegistry(renderers, adapters);

  return renderRichMarkdown({
    adapters,
    markdown,
    renderMarkdownFragment: (fragmentMarkdown, key, firstImageIndex) => (
      <Markdown
        key={key}
        {...getMarkdownOptions({
          adapters,
          fragment: { firstImageIndex, markdown: fragmentMarkdown },
          items,
          renderers: resolvedRenderers,
        })}
      >
        {fragmentMarkdown}
      </Markdown>
    ),
    renderers: resolvedRenderers,
  });
};
