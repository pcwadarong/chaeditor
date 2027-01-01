'use client';

import React, { useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';

import {
  type EmbedUrlReference,
  extractEmbedUrlReference,
} from '@/entities/editor-core/model/site-embed';
import { overrideClasses } from '@/shared/lib/styles/override-classes';
import { EmbedIcon } from '@/shared/ui/icons/app-icons';
import { MarkdownSiteEmbed } from '@/shared/ui/markdown/markdown-site-embed';
import { MarkdownVideo } from '@/shared/ui/markdown/markdown-video';
import type { ClosePopover } from '@/shared/ui/popover/popover';
import { useMarkdownPrimitives } from '@/shared/ui/primitive-registry/markdown-primitive-registry';

export type SiteEmbedApplyPayload = {
  reference: EmbedUrlReference;
};

type SiteEmbedModalProps = {
  /** Forwarded to the preview so it matches the rendered post. */
  figmaEmbedHost?: string;
  onApply: (payload: SiteEmbedApplyPayload, closePopover?: ClosePopover) => void;
  onTriggerMouseDown?: React.MouseEventHandler<HTMLButtonElement>;
  triggerClassName?: string;
};

const SUPPORTED_SITES_LABEL = 'CodePen, Figma, Behance, or YouTube';

/**
 * Renders the toolbar modal that turns a pasted CodePen, Figma, Behance, or YouTube
 * URL into embed markdown.
 *
 * @param props Apply handler and trigger props.
 * @returns The embed trigger and modal UI.
 */
export const SiteEmbedModal = ({
  figmaEmbedHost,
  onApply,
  onTriggerMouseDown,
  triggerClassName,
}: SiteEmbedModalProps) => {
  const { Button, Input, Modal, Tooltip } = useMarkdownPrimitives();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');

  const reference = useMemo(() => extractEmbedUrlReference(embedUrl), [embedUrl]);
  const helperMessage = reference
    ? 'The embed is ready to insert.'
    : embedUrl.trim()
      ? `This URL is not supported. Paste a ${SUPPORTED_SITES_LABEL} URL.`
      : `Supports ${SUPPORTED_SITES_LABEL} URLs.`;

  const handleOpen = () => {
    triggerRef.current?.blur();
    setIsOpen(true);
  };

  /**
   * Returns focus to the trigger after Escape, Cancel, or a backdrop click. The trigger
   * is blurred on open, so the dialog has no element of its own to restore. Waits a
   * frame because the trigger remounts inside its tooltip once the modal closes.
   */
  const restoreTriggerFocus = () => {
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  const handleClose = () => {
    setIsOpen(false);
    restoreTriggerFocus();
  };

  const handleApply = () => {
    if (!reference) return;

    onApply({ reference });
    setEmbedUrl('');
    setIsOpen(false);
  };

  const triggerButton = (
    <button
      aria-label="Embed"
      className={overrideClasses(embedTriggerClass, triggerClassName)}
      onClick={handleOpen}
      onMouseDown={onTriggerMouseDown}
      ref={triggerRef}
      type="button"
    >
      <EmbedIcon aria-hidden color="text" size="sm" />
    </button>
  );

  return (
    <>
      {isOpen ? (
        triggerButton
      ) : (
        <Tooltip content="Embed" preferredPlacement="top">
          {triggerButton}
        </Tooltip>
      )}

      <Modal
        ariaDescribedBy="markdown-toolbar-embed-modal-description"
        ariaLabelledBy="markdown-toolbar-embed-modal-title"
        closeAriaLabel="Close embed insert modal"
        initialFocusRef={inputRef}
        isOpen={isOpen}
        onClose={handleClose}
      >
        <section className={modalFrameClass}>
          <header className={headerTextGroupClass}>
            <h2 className={titleClass} id="markdown-toolbar-embed-modal-title">
              Insert embed
            </h2>
            <p className={descriptionClass} id="markdown-toolbar-embed-modal-description">
              Paste a {SUPPORTED_SITES_LABEL} URL. Figma files must be shared with anyone who has
              the link.
            </p>
          </header>

          <div className={bodyClass}>
            <section className={previewFrameClass}>
              {reference?.provider === 'youtube' ? (
                <MarkdownVideo provider="youtube" videoId={reference.videoId} />
              ) : reference ? (
                <MarkdownSiteEmbed figmaEmbedHost={figmaEmbedHost} reference={reference} />
              ) : (
                <div className={previewPlaceholderClass}>
                  Paste a supported URL to preview it here.
                </div>
              )}
            </section>

            <section className={fieldClass}>
              <label className={fieldLabelClass} htmlFor="markdown-toolbar-embed-url">
                Embed URL
              </label>
              <Input
                id="markdown-toolbar-embed-url"
                onChange={event => setEmbedUrl(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleApply();
                  }
                }}
                placeholder="https://codepen.io/user/pen/..."
                ref={inputRef}
                type="url"
                value={embedUrl}
              />
              <p aria-live="polite" className={helperTextClass} role="status">
                {helperMessage}
              </p>
            </section>
          </div>

          <footer className={footerClass}>
            <Button onClick={handleClose} size="sm" variant="ghost">
              Cancel
            </Button>
            <Button disabled={!reference} onClick={handleApply} size="sm">
              Insert
            </Button>
          </footer>
        </section>
      </Modal>
    </>
  );
};

const embedTriggerClass = css({
  appearance: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '10',
  minWidth: '10',
  borderRadius: 'full',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'transparent',
  backgroundColor: 'transparent',
  color: 'text',
  transition: 'common',
  cursor: 'pointer',
  _hover: {
    backgroundColor: 'surfaceMuted',
  },
  _focusVisible: {
    outline: '[2px solid var(--colors-focus-ring)]',
    outlineOffset: '[2px]',
  },
});

const modalFrameClass = css({
  display: 'grid',
  gap: '6',
  // The shared Modal frame caps its height and hides overflow, so the content
  // scrolls itself; a tall preview would otherwise push Insert off screen.
  minHeight: '0',
  overflowY: 'auto',
  width: 'full',
  maxWidth: '4xl',
  paddingX: '8',
  paddingTop: '8',
  paddingBottom: '6',
  backgroundColor: 'surface',
});

const headerTextGroupClass = css({
  display: 'grid',
  gap: '2',
  maxWidth: 'xl',
});

const titleClass = css({
  margin: '0',
  fontSize: '4xl',
  fontWeight: 'bold',
  color: 'text',
  letterSpacing: '[-0.02em]',
});

const descriptionClass = css({
  margin: '0',
  fontSize: 'sm',
  color: 'muted',
});

const bodyClass = css({
  display: 'grid',
  gap: '5',
  paddingY: '5',
  borderTopWidth: '1px',
  borderTopStyle: 'solid',
  borderTopColor: 'border',
  borderBottomWidth: '1px',
  borderBottomStyle: 'solid',
  borderBottomColor: 'border',
});

const previewFrameClass = css({
  display: 'grid',
  minHeight: '60',
});

const previewPlaceholderClass = css({
  display: 'grid',
  placeItems: 'center',
  paddingX: '6',
  borderRadius: '2xl',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border',
  backgroundColor: 'surfaceMuted',
  textAlign: 'center',
  fontSize: 'sm',
  color: 'muted',
});

const fieldClass = css({
  display: 'grid',
  gap: '2',
});

const fieldLabelClass = css({
  fontSize: 'sm',
  fontWeight: 'bold',
  color: 'text',
});

const helperTextClass = css({
  margin: '0',
  fontSize: 'xs',
  color: 'muted',
});

const footerClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '3',
});
