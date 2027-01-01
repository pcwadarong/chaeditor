'use client';

import React from 'react';

import type {
  MarkdownToolbarProps,
  ToolbarActionItem,
  ToolbarCustomItem,
} from '@/features/edit-markdown/toolbar/contracts/markdown-toolbar.types';
import {
  createMarkdownToolbarSections,
  createToolbarTokenOptions,
} from '@/features/edit-markdown/toolbar/contracts/markdown-toolbar-composition';
import {
  createBlockSyntaxActions,
  createHeadingActions,
  createInlineFormatActions,
  createTextStructureActions,
  createToggleActions,
} from '@/features/edit-markdown/toolbar/shell/markdown-toolbar-action-groups';
import {
  createDataBlockItem,
  createEmbedItems,
  createHighlightItems,
} from '@/features/edit-markdown/toolbar/shell/markdown-toolbar-custom-items';
import { createMarkdownToolbarItemRegistry } from '@/features/edit-markdown/toolbar/shell/markdown-toolbar-item-registry';
import { resolveMarkdownToolbarUiRegistry } from '@/features/edit-markdown/toolbar/shell/markdown-toolbar-ui-registry';
import {
  useAlignHandler,
  useAttachmentHandler,
  useBackgroundColorHandler,
  useDataBlockHandler,
  useImageHandler,
  useKeySentenceHandler,
  useLinkHandler,
  useMarkdownToolbarEditingHelpers,
  useMathHandler,
  useSiteEmbedHandler,
  useTextColorHandler,
  useToggleHandler,
  useVideoHandler,
} from '@/features/edit-markdown/toolbar/shell/use-markdown-toolbar-handlers';

/**
 * Builds textarea actions and section data for the markdown toolbar.
 */
export const useMarkdownToolbar = ({
  adapters,
  contentType,
  onChange,
  textareaRef,
  uiRegistry,
  popoverTriggerClassName,
}: MarkdownToolbarProps & {
  popoverTriggerClassName: string;
}) => {
  const toolbarLabels = uiRegistry?.labels;
  const toolbarUiRegistry = React.useMemo(
    () => resolveMarkdownToolbarUiRegistry(uiRegistry),
    [uiRegistry],
  );
  const {
    applyBlockTemplate,
    applyBlockWrap,
    applyHeading,
    applyPrefix,
    applyTemplate,
    applyTextTransform,
    applyWrap,
    getSelectedText,
  } = useMarkdownToolbarEditingHelpers({
    onChange,
    textareaRef,
  });
  const handleAlignApply = useAlignHandler({
    applyBlockTemplate,
    applyBlockWrap,
    getSelectedText,
  });
  const handleDataBlockApply = useDataBlockHandler({ applyBlockTemplate });
  const handleLinkApply = useLinkHandler({
    applyTextTransform,
    getSelectedText,
  });
  const handleImageApply = useImageHandler({
    applyTextTransform,
  });
  const handleAttachmentApply = useAttachmentHandler({
    applyBlockTemplate,
  });
  const handleMathApply = useMathHandler({
    applyBlockTemplate,
    applyTemplate,
  });
  const handleTextColorApply = useTextColorHandler({
    applyWrap,
  });
  const handleKeySentenceApply = useKeySentenceHandler({ applyWrap });
  const handleBackgroundColorApply = useBackgroundColorHandler({
    applyWrap,
  });
  const handleVideoApply = useVideoHandler({
    applyBlockTemplate,
  });
  const handleSiteEmbedApply = useSiteEmbedHandler({
    applyBlockTemplate,
  });
  const handleToggleApply = useToggleHandler({
    applyBlockTemplate,
    getSelectedText,
    textareaRef,
  });

  const headingActions = React.useMemo<ToolbarActionItem[]>(
    () => createHeadingActions(applyHeading),
    [applyHeading],
  );

  const headingPopoverOptions = React.useMemo(
    () => createToolbarTokenOptions(headingActions),
    [headingActions],
  );

  const inlineFormatActions = React.useMemo<ToolbarActionItem[]>(
    () => createInlineFormatActions(applyWrap),
    [applyWrap],
  );

  const textStructureActions = React.useMemo<ToolbarActionItem[]>(
    () => createTextStructureActions(applyPrefix),
    [applyPrefix],
  );

  const blockSyntaxActions = React.useMemo<ToolbarActionItem[]>(
    () =>
      createBlockSyntaxActions({
        applyBlockTemplate,
        applyBlockWrap,
        applyPrefix,
        applyTemplate,
        applyWrap,
      }),
    [applyBlockTemplate, applyBlockWrap, applyPrefix, applyTemplate, applyWrap],
  );

  const toggleActions = React.useMemo<ToolbarActionItem[]>(
    () => createToggleActions(handleToggleApply),
    [handleToggleApply],
  );

  const togglePopoverOptions = React.useMemo(
    () => createToolbarTokenOptions(toggleActions),
    [toggleActions],
  );

  /**
   * Resolves the token popover implementation from the host registry or defaults.
   */
  const highlightItems = React.useMemo<ToolbarCustomItem[]>(
    () =>
      createHighlightItems({
        handleAlignApply,
        handleBackgroundColorApply,
        handleKeySentenceApply,
        handleTextColorApply,
        labels: toolbarLabels,
        popoverTriggerClassName,
        toolbarUiRegistry,
      }),
    [
      handleAlignApply,
      handleBackgroundColorApply,
      handleKeySentenceApply,
      handleTextColorApply,
      popoverTriggerClassName,
      toolbarLabels,
      toolbarUiRegistry,
    ],
  );

  const dataBlockItem = React.useMemo<ToolbarCustomItem>(
    () =>
      createDataBlockItem({
        handleDataBlockApply,
        labels: toolbarLabels,
        popoverTriggerClassName,
        toolbarUiRegistry,
      }),
    [handleDataBlockApply, popoverTriggerClassName, toolbarLabels, toolbarUiRegistry],
  );

  const embedItems = React.useMemo<ToolbarCustomItem[]>(
    () =>
      createEmbedItems({
        adapters,
        contentType,
        handleAttachmentApply,
        handleImageApply,
        handleLinkApply,
        handleMathApply,
        handleSiteEmbedApply,
        handleVideoApply,
        labels: toolbarLabels,
        popoverTriggerClassName,
        toolbarUiRegistry,
      }),
    [
      adapters,
      contentType,
      handleAttachmentApply,
      handleImageApply,
      handleLinkApply,
      handleMathApply,
      handleSiteEmbedApply,
      handleVideoApply,
      popoverTriggerClassName,
      toolbarLabels,
      toolbarUiRegistry,
    ],
  );

  const toolbarSections = React.useMemo(
    () =>
      createMarkdownToolbarSections({
        itemRegistry: createMarkdownToolbarItemRegistry({
          adapters,
          blockSyntaxActions,
          dataBlockItem,
          embedItems,
          headingPopoverOptions,
          highlightItems,
          inlineFormatActions,
          popoverTriggerClassName,
          textStructureActions,
          togglePopoverOptions,
          toolbarLabels,
          toolbarUiRegistry,
        }),
      }),
    [
      adapters,
      blockSyntaxActions,
      dataBlockItem,
      embedItems,
      headingPopoverOptions,
      highlightItems,
      inlineFormatActions,
      popoverTriggerClassName,
      textStructureActions,
      toolbarLabels,
      togglePopoverOptions,
      toolbarUiRegistry,
    ],
  );

  return {
    toolbarSections,
  };
};
