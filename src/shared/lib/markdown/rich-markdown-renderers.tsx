import React from 'react';

import type { MarkdownRendererHostAdapters, MarkdownSegment } from '@/entities/editor-core';
import { LinkEmbedCard, type LinkEmbedCardProps } from '@/shared/ui/markdown/link-embed-card';
import { MarkdownAttachment } from '@/shared/ui/markdown/markdown-attachment';
import { MarkdownGallery } from '@/shared/ui/markdown/markdown-gallery';
import { MarkdownImage, type MarkdownImageProps } from '@/shared/ui/markdown/markdown-image';
import { MarkdownMath } from '@/shared/ui/markdown/markdown-math';
import { MarkdownMermaid, type MarkdownMermaidProps } from '@/shared/ui/markdown/markdown-mermaid';
import { MarkdownSiteEmbed } from '@/shared/ui/markdown/markdown-site-embed';
import {
  MarkdownSpoilerButton,
  type MarkdownSpoilerButtonProps,
} from '@/shared/ui/markdown/markdown-spoiler-button';
import { MarkdownVideo } from '@/shared/ui/markdown/markdown-video';

type RichMarkdownCustomSegment = Extract<
  MarkdownSegment,
  { type: 'attachment' | 'embed' | 'gallery' | 'math' | 'video' }
>;

export type RichMarkdownSegmentRendererArgs<TSegment extends RichMarkdownCustomSegment> = {
  key: string;
  segment: TSegment;
};

export type RichMarkdownRendererRegistry = {
  attachment: (
    args: RichMarkdownSegmentRendererArgs<Extract<MarkdownSegment, { type: 'attachment' }>>,
  ) => React.ReactNode;
  embed: (
    args: RichMarkdownSegmentRendererArgs<Extract<MarkdownSegment, { type: 'embed' }>>,
  ) => React.ReactNode;
  gallery: (
    args: RichMarkdownSegmentRendererArgs<Extract<MarkdownSegment, { type: 'gallery' }>>,
  ) => React.ReactNode;
  /** An image outside a gallery. `viewerItems` are all such images of the document. */
  image: (props: MarkdownImageProps) => React.ReactNode;
  /** A link written as a preview or a card. */
  linkPreview: (props: LinkEmbedCardProps) => React.ReactNode;
  math: (
    args: RichMarkdownSegmentRendererArgs<Extract<MarkdownSegment, { type: 'math' }>>,
  ) => React.ReactNode;
  mermaid: (props: MarkdownMermaidProps) => React.ReactNode;
  spoiler: (props: MarkdownSpoilerButtonProps) => React.ReactNode;
  video: (
    args: RichMarkdownSegmentRendererArgs<Extract<MarkdownSegment, { type: 'video' }>>,
  ) => React.ReactNode;
};

export type PartialRichMarkdownRendererRegistry = Partial<RichMarkdownRendererRegistry>;

/**
 * Returns the default renderers of the parts a host can replace.
 *
 * @returns The default renderer registry.
 */
export const createDefaultRichMarkdownRendererRegistry = (
  adapters?: MarkdownRendererHostAdapters,
): RichMarkdownRendererRegistry => ({
  attachment: ({ key, segment }) => (
    <MarkdownAttachment
      contentType={segment.contentType}
      fileName={segment.fileName}
      fileSize={segment.fileSize}
      href={segment.href}
      key={key}
      resolveAttachmentHref={adapters?.resolveAttachmentHref}
    />
  ),
  embed: ({ key, segment }) => (
    <MarkdownSiteEmbed
      figmaEmbedHost={adapters?.figmaEmbedHost}
      key={key}
      reference={segment.reference}
    />
  ),
  gallery: ({ key, segment }) => (
    <MarkdownGallery
      galleryId={key}
      imageViewerLabels={adapters?.imageViewerLabels}
      items={segment.items}
      key={key}
    />
  ),
  image: props => <MarkdownImage {...props} />,
  linkPreview: props => <LinkEmbedCard {...props} />,
  math: ({ key, segment }) => (
    <MarkdownMath formula={segment.formula} isBlock={segment.isBlock} key={key} />
  ),
  mermaid: props => <MarkdownMermaid {...props} />,
  spoiler: props => <MarkdownSpoilerButton {...props} />,
  video: ({ key, segment }) => (
    <MarkdownVideo
      key={key}
      provider={segment.provider}
      src={segment.src}
      videoId={segment.videoId}
    />
  ),
});

/**
 * Merges the default rich-markdown renderers with host overrides.
 *
 * @param overrides Partial renderer overrides from the host app.
 * @returns The merged renderer registry.
 */
export const createRichMarkdownRendererRegistry = (
  overrides?: PartialRichMarkdownRendererRegistry,
  adapters?: MarkdownRendererHostAdapters,
): RichMarkdownRendererRegistry => ({
  ...createDefaultRichMarkdownRendererRegistry(adapters),
  ...overrides,
});
