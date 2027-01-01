'use client';

import React from 'react';

import { type DataBlockLanguage, getDataBlockExample } from '@/entities/data-block';
import { createMarkdownLinkByMode } from '@/entities/editor-core';
import {
  createAlignBlockMarkdown,
  createAttachmentEmbedMarkdown,
  createImageEmbedMarkdownGroup,
  createImageGalleryMarkdown,
  createMathEmbedMarkdown,
  createToggleBlockMarkdown,
  createUploadedVideoEmbedMarkdown,
  createYoutubeEmbedMarkdown,
} from '@/entities/editor-core/model/markdown-templates';
import {
  applyTextareaTransform,
  insertBlockTemplate,
  insertTemplate,
  prefixLine,
  toggleHeadingLine,
  wrapSelection,
  wrapSelectionAsBlock,
} from '@/entities/editor-core/model/selection-utils';
import { createSiteEmbedMarkdown } from '@/entities/editor-core/model/site-embed';
import type { FileEmbedApplyPayload } from '@/features/edit-markdown/file';
import type { ImageEmbedApplyPayload } from '@/features/edit-markdown/image';
import type { LinkEmbedMode } from '@/features/edit-markdown/link';
import type { MathEmbedApplyPayload } from '@/features/edit-markdown/math';
import type { SiteEmbedApplyPayload } from '@/features/edit-markdown/site-embed';
import type { VideoEmbedApplyPayload } from '@/features/edit-markdown/video';
import type { ClosePopover } from '@/shared/ui/popover/popover';

type ToolbarTextareaArgs = {
  onChange: (value: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
};

type ToolbarEditingHelpers = ToolbarTextareaArgs & {
  /** Inserts block syntax on its own lines so the parser recognizes it. */
  applyBlockTemplate: (template: string, cursorOffset?: number) => void;
  applyBlockWrap: (before: string, after: string, placeholder?: string) => void;
  applyHeading: (level: 1 | 2 | 3 | 4) => void;
  applyPrefix: (prefix: string) => void;
  applyTemplate: (template: string, cursorOffset?: number) => void;
  applyTextTransform: (transform: (textarea: HTMLTextAreaElement) => string) => void;
  applyWrap: (before: string, after: string, placeholder?: string) => void;
  getSelectedText: () => string;
};

/**
 * Builds textarea editing helpers shared by toolbar handlers and action groups.
 */
export const useMarkdownToolbarEditingHelpers = ({
  onChange,
  textareaRef,
}: ToolbarTextareaArgs): ToolbarEditingHelpers => {
  const getSelectedText = React.useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return '';

    return textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
  }, [textareaRef]);

  const applyTextTransform = React.useCallback(
    (transform: (textarea: HTMLTextAreaElement) => string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      applyTextareaTransform(textarea, onChange, transform);
    },
    [onChange, textareaRef],
  );

  const applyTemplate = React.useCallback(
    (template: string, cursorOffset?: number) => {
      applyTextTransform(textarea => insertTemplate(textarea, template, cursorOffset));
    },
    [applyTextTransform],
  );

  const applyBlockTemplate = React.useCallback(
    (template: string, cursorOffset?: number) => {
      applyTextTransform(textarea => insertBlockTemplate(textarea, template, cursorOffset));
    },
    [applyTextTransform],
  );

  const applyBlockWrap = React.useCallback(
    (before: string, after: string, placeholder?: string) => {
      applyTextTransform(textarea => wrapSelectionAsBlock(textarea, before, after, placeholder));
    },
    [applyTextTransform],
  );

  const applyWrap = React.useCallback(
    (before: string, after: string, placeholder?: string) => {
      applyTextTransform(textarea => wrapSelection(textarea, before, after, placeholder));
    },
    [applyTextTransform],
  );

  const applyPrefix = React.useCallback(
    (prefix: string) => {
      applyTextTransform(textarea => prefixLine(textarea, prefix));
    },
    [applyTextTransform],
  );

  const applyHeading = React.useCallback(
    (level: 1 | 2 | 3 | 4) => {
      applyTextTransform(textarea => toggleHeadingLine(textarea, level));
    },
    [applyTextTransform],
  );

  return {
    applyBlockTemplate,
    applyBlockWrap,
    applyHeading,
    applyPrefix,
    applyTemplate,
    applyTextTransform,
    applyWrap,
    getSelectedText,
    onChange,
    textareaRef,
  };
};

/**
 * Applies aligned block markdown from the toolbar.
 */
export const useAlignHandler = ({
  applyBlockTemplate,
  applyBlockWrap,
  getSelectedText,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate' | 'applyBlockWrap' | 'getSelectedText'>) => {
  const applyAlign = React.useCallback(
    (align: 'center' | 'left' | 'right') => {
      const selectedText = getSelectedText();

      if (selectedText) {
        applyBlockWrap(`:::align ${align}\n`, '\n:::', 'Text');
        return;
      }

      const alignBlock = createAlignBlockMarkdown(align);

      applyBlockTemplate(alignBlock.text, alignBlock.cursorOffset);
    },
    [applyBlockTemplate, applyBlockWrap, getSelectedText],
  );

  return React.useCallback(
    (align: 'center' | 'left' | 'right', closePopover?: ClosePopover) => {
      applyAlign(align);
      closePopover?.({ restoreFocus: false });
    },
    [applyAlign],
  );
};

/**
 * Inserts an example data block and puts the cursor on its first line.
 */
export const useDataBlockHandler = ({
  applyBlockTemplate,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate'>) =>
  React.useCallback(
    (language: DataBlockLanguage, closePopover?: ClosePopover) => {
      const example = getDataBlockExample(language);

      applyBlockTemplate(example, example.indexOf('\n') + 1);
      closePopover?.({ restoreFocus: false });
    },
    [applyBlockTemplate],
  );

/**
 * Applies link markdown from the toolbar.
 */
export const useLinkHandler = ({
  applyTextTransform,
  getSelectedText,
}: Pick<ToolbarEditingHelpers, 'applyTextTransform' | 'getSelectedText'>) =>
  React.useCallback(
    (url: string, mode: LinkEmbedMode, closePopover?: ClosePopover) => {
      const selectedText = getSelectedText();
      const nextValue = createMarkdownLinkByMode({
        label: selectedText || url,
        mode,
        url,
      });

      applyTextTransform(currentTextarea =>
        insertTemplate(currentTextarea, nextValue, nextValue.length),
      );
      closePopover?.({ restoreFocus: false });
    },
    [applyTextTransform, getSelectedText],
  );

/**
 * Applies image markdown from the toolbar.
 */
export const useImageHandler = ({
  applyTextTransform,
}: Pick<ToolbarEditingHelpers, 'applyTextTransform'>) =>
  React.useCallback(
    (payload: ImageEmbedApplyPayload, closePopover?: ClosePopover) => {
      if (!payload?.items || payload.items.length === 0) {
        closePopover?.({ restoreFocus: false });
        return;
      }

      // A gallery is a ::: block; standalone images are inline markdown and can sit
      // anywhere in a line.
      applyTextTransform(currentTextarea =>
        payload.mode === 'gallery'
          ? insertBlockTemplate(currentTextarea, createImageGalleryMarkdown(payload.items))
          : insertTemplate(currentTextarea, createImageEmbedMarkdownGroup(payload.items)),
      );
      closePopover?.({ restoreFocus: false });
    },
    [applyTextTransform],
  );

/**
 * Applies file attachment markdown from the toolbar.
 */
export const useAttachmentHandler = ({
  applyBlockTemplate,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate'>) =>
  React.useCallback(
    (attachment: FileEmbedApplyPayload, closePopover?: ClosePopover) => {
      applyBlockTemplate(createAttachmentEmbedMarkdown(attachment));
      closePopover?.({ restoreFocus: false });
    },
    [applyBlockTemplate],
  );

/**
 * Applies math markdown from the toolbar.
 */
export const useMathHandler = ({
  applyBlockTemplate,
  applyTemplate,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate' | 'applyTemplate'>) =>
  React.useCallback(
    (payload: MathEmbedApplyPayload, closePopover?: ClosePopover) => {
      const markdown = createMathEmbedMarkdown({
        formula: payload.formula,
        isBlock: payload.isBlock,
      });

      // Block math comes padded with line breaks on both sides; drop them so only the
      // breaks the surrounding text needs are added.
      if (payload.isBlock) {
        applyBlockTemplate(markdown.trim());
      } else {
        applyTemplate(markdown);
      }
      closePopover?.({ restoreFocus: false });
    },
    [applyBlockTemplate, applyTemplate],
  );

/**
 * Applies inline text color markup from the toolbar.
 */
export const useTextColorHandler = ({ applyWrap }: Pick<ToolbarEditingHelpers, 'applyWrap'>) =>
  React.useCallback(
    (colorHex: string, closePopover?: ClosePopover) => {
      applyWrap(`<span style="color:${colorHex}">`, '</span>', 'Text');
      closePopover?.({ restoreFocus: false });
    },
    [applyWrap],
  );

/**
 * Applies inline background color markup from the toolbar.
 */
export const useBackgroundColorHandler = ({
  applyWrap,
}: Pick<ToolbarEditingHelpers, 'applyWrap'>) =>
  React.useCallback(
    (colorHex: string, closePopover?: ClosePopover) => {
      applyWrap(`<span style="background-color:${colorHex}">`, '</span>', 'Highlight');
      closePopover?.({ restoreFocus: false });
    },
    [applyWrap],
  );

/**
 * Applies the theme-aware key sentence highlight from the toolbar.
 */
export const useKeySentenceHandler = ({ applyWrap }: Pick<ToolbarEditingHelpers, 'applyWrap'>) =>
  React.useCallback(
    (closePopover?: ClosePopover) => {
      applyWrap('[', '](#md-mark:)', 'Key sentence');
      closePopover?.({ restoreFocus: false });
    },
    [applyWrap],
  );

/**
 * Applies embed markdown from the toolbar. YouTube URLs pasted into the embed modal
 * keep the `<Video>` syntax so every YouTube post uses one form.
 */
export const useSiteEmbedHandler = ({
  applyBlockTemplate,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate'>) =>
  React.useCallback(
    ({ reference }: SiteEmbedApplyPayload, closePopover?: ClosePopover) => {
      applyBlockTemplate(
        reference.provider === 'youtube'
          ? createYoutubeEmbedMarkdown(reference.videoId)
          : createSiteEmbedMarkdown(reference),
      );
      closePopover?.({ restoreFocus: false });
    },
    [applyBlockTemplate],
  );

/**
 * Applies uploaded or YouTube video markdown from the toolbar.
 */
export const useVideoHandler = ({
  applyBlockTemplate,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate'>) =>
  React.useCallback(
    (payload: VideoEmbedApplyPayload, closePopover?: ClosePopover) => {
      if (payload.provider === 'upload') {
        if (!payload.src) return;

        applyBlockTemplate(createUploadedVideoEmbedMarkdown(payload.src));
        closePopover?.({ restoreFocus: false });
        return;
      }

      if (!payload.videoId) return;

      applyBlockTemplate(createYoutubeEmbedMarkdown(payload.videoId));
      closePopover?.({ restoreFocus: false });
    },
    [applyBlockTemplate],
  );

/**
 * Applies toggle block markdown from the toolbar.
 */
export const useToggleHandler = ({
  applyBlockTemplate,
  getSelectedText,
  textareaRef,
}: Pick<ToolbarEditingHelpers, 'applyBlockTemplate' | 'getSelectedText' | 'textareaRef'>) =>
  React.useCallback(
    (level: 1 | 2 | 3 | 4) => {
      if (!textareaRef.current) return;

      const selectedText = getSelectedText();
      const toggleBlock = createToggleBlockMarkdown(level, selectedText);

      applyBlockTemplate(toggleBlock.text, toggleBlock.cursorOffset);
    },
    [applyBlockTemplate, getSelectedText, textareaRef],
  );
