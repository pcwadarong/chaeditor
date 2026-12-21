import React from 'react';
import { css } from 'styled-system/css';

import {
  resolveSiteEmbedFrame,
  type SiteEmbedReference,
} from '@/entities/editor-core/model/site-embed';

type MarkdownSiteEmbedProps = {
  /** Value sent as Figma's required `embed-host` parameter. */
  figmaEmbedHost?: string;
  reference: SiteEmbedReference;
};

const PROVIDER_LABELS: Record<SiteEmbedReference['provider'], string> = {
  behance: 'Behance',
  codepen: 'CodePen',
  figma: 'Figma',
};

/**
 * Renders a CodePen, Figma, or Behance iframe from a validated reference.
 *
 * A private Figma file, a Behance project with embedding turned off, or a blocked
 * CodePen request all show an empty frame without any error the page can detect,
 * so the original page link is always rendered below the frame.
 *
 * @param props Site embed reference and Figma embed host.
 * @returns The embed frame with its source link, or null for an invalid reference.
 */
export const MarkdownSiteEmbed = ({ figmaEmbedHost, reference }: MarkdownSiteEmbedProps) => {
  const frame = resolveSiteEmbedFrame(reference, { figmaEmbedHost });

  if (!frame) return null;

  return (
    <figure className={figureClass}>
      <div
        className={frameClass}
        style={frame.height ? { height: frame.height } : { aspectRatio: frame.aspectRatio }}
      >
        <iframe
          allow="clipboard-write; fullscreen"
          allowFullScreen
          className={iframeClass}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          src={frame.src}
          title={frame.title}
        />
      </div>
      <figcaption className={captionClass}>
        <a className={sourceLinkClass} href={frame.originalUrl} rel="noreferrer" target="_blank">
          View on {PROVIDER_LABELS[reference.provider]}
        </a>
      </figcaption>
    </figure>
  );
};

const figureClass = css({
  display: 'grid',
  gap: '2',
  margin: '0',
  width: 'full',
});

const frameClass = css({
  position: 'relative',
  width: 'full',
  overflow: 'hidden',
  borderRadius: 'xl',
  border: '[1px solid var(--colors-border)]',
  background: 'surfaceMuted',
});

const iframeClass = css({
  position: 'absolute',
  inset: '0',
  width: 'full',
  height: 'full',
  border: '[0]',
});

const captionClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  fontSize: 'xs',
});

const sourceLinkClass = css({
  color: 'muted',
  textDecoration: 'underline',
  textUnderlineOffset: '[2px]',
  _hover: {
    color: 'text',
  },
});
