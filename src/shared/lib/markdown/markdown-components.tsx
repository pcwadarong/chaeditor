import React, {
  type AnchorHTMLAttributes,
  Children,
  isValidElement,
  type JSX,
  type ReactNode,
} from 'react';
import type { Components } from 'react-markdown';
import { cx } from 'styled-system/css';

import { isDataBlockLanguage, parseDataBlock } from '@/entities/data-block';
import { MarkdownDataBlock, MarkdownDataBlockErrors } from '@/entities/data-block/ui/data-block';
import type { MarkdownRendererHostAdapters } from '@/entities/editor-core';
import {
  collectMarkdownImages,
  type MarkdownImageViewerItem,
} from '@/entities/editor-core/model/collect-markdown-images';
import {
  getLinkText,
  getMarkdownLinkRenderMode,
  isEmbedKeyword,
} from '@/shared/lib/markdown/link-embed';
import { getMarkdownColorPreset } from '@/shared/lib/markdown/markdown-color-presets';
import { parseMarkdownInlineDirective } from '@/shared/lib/markdown/markdown-inline-directives';
import {
  markdownBlockquoteClass,
  markdownCodeBlockCodeClass,
  markdownCodeBlockFrameClass,
  markdownCodeBlockHeaderClass,
  markdownCodeBlockLanguageClass,
  markdownCodeBlockPreClass,
  markdownColoredTextClass,
  markdownH1Class,
  markdownH2Class,
  markdownH3Class,
  markdownH4Class,
  markdownHighlightedTextClass,
  markdownHorizontalRuleClass,
  markdownImageClass,
  markdownInlineCodeClass,
  markdownKeySentenceClass,
  markdownLinkClass,
  markdownListItemClass,
  markdownOrderedListClass,
  markdownParagraphClass,
  markdownTableClass,
  markdownTableScrollClass,
  markdownTrafficLightClass,
  markdownTrafficLightGreenClass,
  markdownTrafficLightRedClass,
  markdownTrafficLightRowClass,
  markdownTrafficLightYellowClass,
  markdownUnderlineClass,
  markdownUnorderedListClass,
} from '@/shared/lib/markdown/markdown-styles.panda';
import {
  createRichMarkdownRendererRegistry,
  type PartialRichMarkdownRendererRegistry,
} from '@/shared/lib/markdown/rich-markdown-renderers';
import { normalizeHttpUrl } from '@/shared/lib/url/normalize-http-url';
import { MarkdownMath } from '@/shared/ui/markdown/markdown-math';

export type MarkdownViewerConfig = {
  adapters?: MarkdownRendererHostAdapters;
  /** The part of the document these components render. Without it, `items` are its images. */
  fragment?: { firstImageIndex: number; markdown: string };
  /** Images of the whole document, in order. */
  items?: MarkdownImageViewerItem[];
  renderers?: PartialRichMarkdownRendererRegistry;
};

/**
 * Checks whether a URL points to an external destination.
 */
const isExternalHref = (href?: string) => Boolean(href && /^https?:\/\//.test(href));

/**
 * Extracts a display language label from a code block node.
 */
const getCodeBlockLanguage = (children: ReactNode) => {
  const firstChild = Children.toArray(children)[0];
  if (!isValidElement<JSX.IntrinsicElements['code']>(firstChild)) return 'text';

  const codeProps = firstChild.props as JSX.IntrinsicElements['code'] & Record<string, unknown>;
  const language = codeProps['data-language'];
  if (typeof language === 'string' && language.length > 0) return language;

  const className = codeProps.className;
  if (typeof className !== 'string') return 'text';

  return className.replace('language-', '') || 'text';
};

/**
 * Creates an accessibility label for a scrollable code block.
 */
const getCodeBlockAriaLabel = (children: ReactNode) =>
  `Code block: ${getCodeBlockLanguage(children)}`;

/**
 * Collects the raw code string from nested code block children.
 */
const getCodeBlockText = (children: ReactNode): string => {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (!children) return '';
  if (Array.isArray(children)) return children.map(getCodeBlockText).join('');
  if (isValidElement<{ children?: ReactNode }>(children)) {
    return getCodeBlockText(children.props.children);
  }

  return '';
};

/**
 * Checks whether the current code node represents a fenced code block.
 */
const isBlockCode = ({
  className,
  node,
  props,
}: {
  className?: string;
  node?: { meta?: string | null; properties?: Record<string, unknown> } | null;
  props?: Record<string, unknown>;
}) => {
  if (className && className.length > 0) return true;

  const rawStyle = props?.style ?? node?.properties?.style;
  const styleText =
    typeof rawStyle === 'string'
      ? rawStyle
      : rawStyle && typeof rawStyle === 'object'
        ? Object.entries(rawStyle)
            .map(([key, value]) => `${key}:${String(value)}`)
            .join(';')
        : '';
  const dataMeta = props?.['data-meta'] ?? props?.['dataMeta'] ?? node?.properties?.['data-meta'];

  return Boolean(
    /display\s*:\s*grid/i.test(styleText) ||
    (typeof dataMeta === 'string' && dataMeta.length > 0) ||
    (typeof node?.meta === 'string' && node.meta.length > 0),
  );
};

/**
 * Resolves the viewer item of an image without relying on render-time mutation. The same image can
 * appear twice, so its position in the document decides, and the address alone is the fallback.
 */
const resolveMarkdownImageIndex = ({
  fragment,
  fragmentItems,
  sourceOffset,
  src,
  viewerItems,
}: {
  fragment?: MarkdownViewerConfig['fragment'];
  fragmentItems: MarkdownImageViewerItem[];
  sourceOffset?: number;
  src?: string;
  viewerItems: MarkdownImageViewerItem[];
}) => {
  const resolvedSrc = typeof src === 'string' ? src.trim() : '';

  if (!resolvedSrc) return 0;

  const fragmentIndex = fragmentItems.findIndex(item => item.sourceOffset === sourceOffset);
  const imageIndex = (fragment?.firstImageIndex ?? 0) + fragmentIndex;

  if (fragmentIndex >= 0 && viewerItems[imageIndex]?.src === resolvedSrc) return imageIndex;

  return Math.max(
    viewerItems.findIndex(item => item.src === resolvedSrc),
    0,
  );
};

/**
 * Maps Markdown AST nodes to the service-specific React components.
 */
export const createMarkdownComponents = ({
  adapters,
  fragment,
  items = [],
  renderers,
}: MarkdownViewerConfig = {}): Components => {
  const viewerItems = items.filter(item => item.src.trim().length > 0);
  const fragmentItems = fragment ? collectMarkdownImages(fragment.markdown) : viewerItems;
  const resolvedRenderers = createRichMarkdownRendererRegistry(renderers, adapters);

  return {
    a: ({ href, children, title, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => {
      const inlineDirective = parseMarkdownInlineDirective(href);

      if (inlineDirective?.type === 'color') {
        const preset = getMarkdownColorPreset(inlineDirective.value);

        return (
          <span
            className={markdownColoredTextClass}
            style={{ color: preset?.textColor ?? inlineDirective.value }}
          >
            {children}
          </span>
        );
      }

      if (inlineDirective?.type === 'background') {
        const preset = getMarkdownColorPreset(inlineDirective.value);

        return (
          <span
            className={markdownHighlightedTextClass}
            style={{
              backgroundColor: preset?.softBackgroundColor ?? `${inlineDirective.value}29`,
            }}
          >
            {children}
          </span>
        );
      }

      if (inlineDirective?.type === 'style') {
        const textPreset = inlineDirective.color
          ? getMarkdownColorPreset(inlineDirective.color)
          : null;
        const backgroundPreset = inlineDirective.background
          ? getMarkdownColorPreset(inlineDirective.background)
          : null;

        return (
          <span
            className={cx(
              inlineDirective.background ? markdownHighlightedTextClass : undefined,
              inlineDirective.color ? markdownColoredTextClass : undefined,
            )}
            style={{
              backgroundColor: inlineDirective.background
                ? (backgroundPreset?.softBackgroundColor ?? `${inlineDirective.background}29`)
                : undefined,
              color: inlineDirective.color
                ? (textPreset?.textColor ?? inlineDirective.color)
                : undefined,
            }}
          >
            {children}
          </span>
        );
      }

      if (inlineDirective?.type === 'spoiler') {
        return resolvedRenderers.spoiler({ children });
      }

      if (inlineDirective?.type === 'mark') {
        return <mark className={markdownKeySentenceClass}>{children}</mark>;
      }

      if (inlineDirective?.type === 'underline') {
        return <u className={markdownUnderlineClass}>{children}</u>;
      }

      if (inlineDirective?.type === 'math') {
        return <MarkdownMath formula={inlineDirective.formula} />;
      }

      const normalizedHref = normalizeHttpUrl(href);
      const linkText = getLinkText(children);
      const renderMode = isEmbedKeyword(children) ? 'embed' : getMarkdownLinkRenderMode(title);

      if (normalizedHref && renderMode === 'preview') {
        return resolvedRenderers.linkPreview({
          fallbackLabel: linkText || normalizedHref,
          fetchLinkPreviewMeta: adapters?.fetchLinkPreviewMeta,
          url: normalizedHref,
          variant: 'preview',
        });
      }

      if (normalizedHref && (renderMode === 'card' || renderMode === 'embed')) {
        return resolvedRenderers.linkPreview({
          fallbackLabel: renderMode === 'embed' ? normalizedHref : linkText || normalizedHref,
          fetchLinkPreviewMeta: adapters?.fetchLinkPreviewMeta,
          url: normalizedHref,
          variant: 'card',
        });
      }

      return (
        <a
          href={href}
          className={markdownLinkClass}
          rel={isExternalHref(href) ? 'noreferrer noopener' : undefined}
          target={isExternalHref(href) ? '_blank' : undefined}
          title={title}
          {...props}
        >
          {children}
        </a>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className={markdownBlockquoteClass}>{children}</blockquote>
    ),
    code: ({ children, className, node, style, ...props }) => {
      const codeProps = {
        ...props,
        style,
      };

      if (isBlockCode({ className, node, props: codeProps })) {
        return (
          <code
            className={cx(markdownCodeBlockCodeClass, className)}
            style={style as React.CSSProperties | undefined}
            {...props}
          >
            {children}
          </code>
        );
      }

      return (
        <code className={cx(markdownInlineCodeClass, className)} {...props}>
          {children}
        </code>
      );
    },
    h1: ({ children }) => <h1 className={markdownH1Class}>{children}</h1>,
    h2: ({ children }) => <h2 className={markdownH2Class}>{children}</h2>,
    h3: ({ children }) => <h3 className={markdownH3Class}>{children}</h3>,
    h4: ({ children }) => <h4 className={markdownH4Class}>{children}</h4>,
    hr: () => <hr className={markdownHorizontalRuleClass} />,
    img: ({ alt, node, src, ...props }) => {
      const resolvedSrc = typeof src === 'string' ? src : undefined;

      return resolvedRenderers.image({
        alt: alt ?? '',
        className: markdownImageClass,
        imageIndex: resolveMarkdownImageIndex({
          fragment,
          fragmentItems,
          sourceOffset: node?.position?.start?.offset,
          src: resolvedSrc,
          viewerItems,
        }),
        imageViewerLabels: adapters?.imageViewerLabels,
        src: resolvedSrc,
        viewerItems,
        ...props,
      });
    },
    li: ({ children, className, ...props }) => (
      <li className={cx(markdownListItemClass, className)} {...props}>
        {children}
      </li>
    ),
    ol: ({ children, className, ...props }) => (
      <ol className={cx(markdownOrderedListClass, className)} {...props}>
        {children}
      </ol>
    ),
    p: ({ children, className, ...props }) => (
      <p className={cx(markdownParagraphClass, className)} {...props}>
        {children}
      </p>
    ),
    pre: ({ children, className, ...props }) => {
      const language = getCodeBlockLanguage(children);

      if (language === 'mermaid') {
        return resolvedRenderers.mermaid({ chart: getCodeBlockText(children).trim() });
      }

      const dataBlock = isDataBlockLanguage(language)
        ? parseDataBlock(language, getCodeBlockText(children))
        : null;

      if (dataBlock?.ok) return <MarkdownDataBlock block={dataBlock.block} />;

      const codeBlock = (
        <div className={markdownCodeBlockFrameClass}>
          <div className={markdownCodeBlockHeaderClass}>
            <div aria-hidden className={markdownTrafficLightRowClass}>
              <span className={cx(markdownTrafficLightClass, markdownTrafficLightRedClass)} />
              <span className={cx(markdownTrafficLightClass, markdownTrafficLightYellowClass)} />
              <span className={cx(markdownTrafficLightClass, markdownTrafficLightGreenClass)} />
            </div>
            <span className={markdownCodeBlockLanguageClass}>{language}</span>
          </div>
          <pre
            aria-label={getCodeBlockAriaLabel(children)}
            className={
              className ? `${markdownCodeBlockPreClass} ${className}` : markdownCodeBlockPreClass
            }
            tabIndex={0}
            {...props}
          >
            {children}
          </pre>
        </div>
      );

      return dataBlock && !dataBlock.isPlainCode ? (
        <>
          <MarkdownDataBlockErrors errors={dataBlock.errors} language={language} />
          {codeBlock}
        </>
      ) : (
        codeBlock
      );
    },
    table: ({ children }) => (
      <div aria-label="Markdown table" className={markdownTableScrollClass} tabIndex={0}>
        <table className={markdownTableClass}>{children}</table>
      </div>
    ),
    th: ({ children, className, ...props }) => (
      <th className={className} suppressHydrationWarning {...props}>
        {children}
      </th>
    ),
    ul: ({ children, className, ...props }) => (
      <ul className={cx(markdownUnorderedListClass, className)} {...props}>
        {children}
      </ul>
    ),
  };
};
