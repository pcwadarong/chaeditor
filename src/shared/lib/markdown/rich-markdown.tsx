import React, { Fragment } from 'react';
import { css } from 'styled-system/css';

import type { MarkdownRendererHostAdapters } from '@/entities/editor-core';
import { collectMarkdownImages } from '@/entities/editor-core/model/collect-markdown-images';
import {
  normalizeMarkdownHtmlAliases,
  preprocessMarkdownInlineSyntax,
} from '@/entities/editor-core/model/markdown-inline';
import {
  parseRichMarkdownSegments,
  type RichMarkdownRenderArgs,
} from '@/entities/editor-core/model/rich-markdown-segments';
import {
  markdownH1Style,
  markdownH2Style,
  markdownH3Style,
  markdownH4Style,
} from '@/shared/lib/markdown/markdown-styles.panda';
import {
  createRichMarkdownRendererRegistry,
  type PartialRichMarkdownRendererRegistry,
} from '@/shared/lib/markdown/rich-markdown-renderers';
import { ChevronRightIcon } from '@/shared/ui/icons/app-icons';

type RenderRichMarkdownArgs = RichMarkdownRenderArgs & {
  adapters?: MarkdownRendererHostAdapters;
  /** Number of images before this markdown. Nested blocks pass it on. Defaults to `0`. */
  firstImageIndex?: number;
  renderers?: PartialRichMarkdownRendererRegistry;
};

/**
 * Converts parsed markdown fragments and custom segments into React nodes.
 *
 * @param markdown Raw markdown string.
 * @param renderMarkdownFragment Renderer for plain markdown fragments. Its third argument is the
 * index of the fragment's first image in the whole document.
 * @param adapters Optional host adapters used by segment renderers.
 * @param renderers Optional custom renderer overrides.
 * @returns A list of rendered React nodes.
 */
export const renderRichMarkdown = ({
  adapters,
  firstImageIndex = 0,
  markdown,
  renderMarkdownFragment,
  renderers,
}: RenderRichMarkdownArgs) => {
  const resolvedRenderers = createRichMarkdownRendererRegistry(renderers, adapters);
  let nextImageIndex = firstImageIndex;

  /**
   * Returns the index of the first image in `content` and moves past the images it holds.
   */
  const takeImageIndex = (content: string) => {
    const imageIndex = nextImageIndex;

    nextImageIndex += collectMarkdownImages(content).length;

    return imageIndex;
  };

  return parseRichMarkdownSegments(normalizeMarkdownHtmlAliases(markdown)).map((segment, index) => {
    const key = `rich-markdown-${index}`;

    if (segment.type === 'markdown') {
      return (
        <Fragment key={key}>
          {renderMarkdownFragment(
            preprocessMarkdownInlineSyntax(segment.markdown),
            key,
            takeImageIndex(segment.markdown),
          )}
        </Fragment>
      );
    }

    if (segment.type === 'video') {
      return resolvedRenderers.video({ key, segment });
    }

    if (segment.type === 'embed') {
      return resolvedRenderers.embed({ key, segment });
    }

    if (segment.type === 'attachment') {
      return resolvedRenderers.attachment({ key, segment });
    }

    if (segment.type === 'math') {
      return resolvedRenderers.math({ key, segment });
    }

    if (segment.type === 'gallery') {
      return resolvedRenderers.gallery({ key, segment });
    }

    if (segment.type === 'subtext') {
      return (
        <p className={subtextClass} key={key}>
          {segment.content}
        </p>
      );
    }

    if (segment.type === 'align') {
      return (
        <div className={alignedBlockClass} key={key} style={{ textAlign: segment.align }}>
          {renderRichMarkdown({
            adapters,
            firstImageIndex: takeImageIndex(segment.content),
            markdown: segment.content,
            renderMarkdownFragment,
            renderers: resolvedRenderers,
          })}
        </div>
      );
    }

    if (segment.type !== 'toggle') {
      return null;
    }

    const summaryClassName =
      segment.headingLevel === 1
        ? toggleSummaryH1Class
        : segment.headingLevel === 2
          ? toggleSummaryH2Class
          : segment.headingLevel === 3
            ? toggleSummaryH3Class
            : segment.headingLevel === 4
              ? toggleSummaryH4Class
              : toggleListSummaryClass;

    return (
      <details className={toggleClass} key={key}>
        <summary className={summaryClassName}>
          <span className={toggleChevronWrapClass} data-toggle-chevron="true">
            <ChevronRightIcon aria-hidden className={toggleChevronClass} color="text" size={18} />
          </span>
          <span>{segment.title}</span>
        </summary>
        <div className={toggleContentClass}>
          {renderRichMarkdown({
            adapters,
            firstImageIndex: takeImageIndex(segment.content),
            markdown: segment.content,
            renderMarkdownFragment,
            renderers: resolvedRenderers,
          })}
        </div>
      </details>
    );
  });
};

const subtextClass = css({
  m: '0',
  fontSize: 'sm',
  lineHeight: 'relaxed',
  color: 'muted',
});

const alignedBlockClass = css({
  '& > * + *': {
    mt: '5',
  },
});

const toggleClass = css({
  '& summary::-webkit-details-marker': {
    display: 'none',
  },
  '&[open] [data-toggle-chevron="true"]': {
    transform: 'rotate(90deg)',
  },
});

const toggleSummaryStyle = css.raw({
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '3',
  width: 'full',
  listStyle: 'none',
  px: '0',
  py: '1.5',
  _marker: {
    display: 'none',
  },
});

/* A closed heading stays looser than the plain H1 and H2, which use `tight`. */
const toggleSummaryLineHeightStyle = css.raw({ lineHeight: 'snug' });

const toggleSummaryH1Class = css(toggleSummaryStyle, markdownH1Style, toggleSummaryLineHeightStyle);

const toggleSummaryH2Class = css(toggleSummaryStyle, markdownH2Style, toggleSummaryLineHeightStyle);

const toggleSummaryH3Class = css(toggleSummaryStyle, markdownH3Style);

const toggleSummaryH4Class = css(toggleSummaryStyle, markdownH4Style);

const toggleListSummaryClass = css(toggleSummaryStyle, markdownH4Style, { py: '1' });

const toggleChevronClass = css({
  flex: 'none',
  opacity: 1,
  transformOrigin: 'center',
  transition: 'transform',
});

const toggleChevronWrapClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 'none',
  width: '5',
  height: '5',
  color: 'text',
  transformOrigin: 'center',
  transition: 'transform',
});

const toggleContentClass = css({
  pl: '[1.75rem]',
  pb: '3',
  '& > * + *': {
    mt: '4',
  },
});
