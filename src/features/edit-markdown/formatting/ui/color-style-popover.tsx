'use client';

import React from 'react';
import { css } from 'styled-system/css';

import { markdownColorPresets } from '@/shared/lib/markdown/markdown-color-presets';
import { markdownKeySentenceClass } from '@/shared/lib/markdown/markdown-styles.panda';
import type { ClosePopover } from '@/shared/ui/popover/popover';
import { useMarkdownPrimitives } from '@/shared/ui/primitive-registry/markdown-primitive-registry';

export type ColorStylePopoverLabels = {
  getOptionAriaLabel?: (label: string) => string;
  keySentenceLabel?: string;
  panelLabel: string;
  triggerAriaLabel: string;
  triggerTooltip: string;
};

type ColorStylePopoverProps = {
  labels: ColorStylePopoverLabels;
  previewMode: 'background' | 'text';
  onApply: (colorHex: string, closePopover?: ClosePopover) => void;
  /** Applies the theme-aware highlight. The option is shown only when this is set. */
  onApplyKeySentence?: (closePopover?: ClosePopover) => void;
  onTriggerMouseDown?: React.MouseEventHandler<HTMLButtonElement>;
  triggerClassName?: string;
  triggerContent: React.ReactNode;
};

/**
 * Shared color popover used for text color and background color actions.
 */
export const ColorStylePopover = ({
  labels,
  previewMode,
  onApply,
  onApplyKeySentence,
  onTriggerMouseDown,
  triggerClassName,
  triggerContent,
}: ColorStylePopoverProps) => {
  const { Button, Popover: PrimitivePopover } = useMarkdownPrimitives();

  return (
    <PrimitivePopover
      onTriggerMouseDown={onTriggerMouseDown}
      panelLabel={labels.panelLabel}
      portalPlacement="start"
      renderInPortal
      triggerAriaLabel={labels.triggerAriaLabel}
      triggerClassName={triggerClassName}
      triggerContent={triggerContent}
      triggerTooltip={labels.triggerTooltip}
    >
      {({ closePopover }) => (
        <div className={colorGridClass}>
          {onApplyKeySentence ? (
            <Button
              className={keySentenceButtonClass}
              onClick={() => onApplyKeySentence(closePopover)}
              onMouseDown={event => event.preventDefault()}
              type="button"
              variant="ghost"
            >
              <span className={markdownKeySentenceClass}>
                {labels.keySentenceLabel ?? 'Key sentence'}
              </span>
            </Button>
          ) : null}
          {markdownColorPresets.map(option => (
            <Button
              aria-label={labels.getOptionAriaLabel?.(option.label) ?? `${option.label} color`}
              className={colorButtonClass}
              key={option.hex}
              onClick={() => onApply(option.hex, closePopover)}
              onMouseDown={event => event.preventDefault()}
              title={option.hex}
              type="button"
              variant="ghost"
            >
              <span
                aria-hidden
                className={colorSwatchClass}
                style={
                  previewMode === 'text'
                    ? { color: option.textColor }
                    : { backgroundColor: option.softBackgroundColor }
                }
              >
                A
              </span>
            </Button>
          ))}
        </div>
      )}
    </PrimitivePopover>
  );
};

const colorGridClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: '2',
  minWidth: '[11rem]',
});

const keySentenceButtonClass = css({
  gridColumn: '[1 / -1]',
  minHeight: '9',
  borderRadius: 'lg',
  borderColor: 'border',
});

const colorButtonClass = css({
  minWidth: '9',
  minHeight: '9',
  borderRadius: 'lg',
  borderColor: 'border',
  px: '0',
});

const colorSwatchClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '5',
  height: '5',
  borderRadius: 'md',
  fontSize: 'xs',
  fontWeight: 'bold',
  boxShadow: '[inset 0 0 0 1px rgba(15, 23, 42, 0.08)]',
});
