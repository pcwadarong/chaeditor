'use client';

import React from 'react';
import { css } from 'styled-system/css';

import { DATA_BLOCK_QUESTIONS, type DataBlockLanguage } from '@/entities/data-block';
import { DataBlockIcon } from '@/shared/ui/icons/app-icons';
import type { ClosePopover } from '@/shared/ui/popover/popover';
import { useMarkdownPrimitives } from '@/shared/ui/primitive-registry/markdown-primitive-registry';

export type DataBlockPopoverLabels = {
  panelLabel: string;
  /** The reader's question each block answers. Blocks left out keep the English text. */
  questions: Partial<Record<DataBlockLanguage, string>>;
  triggerAriaLabel: string;
  triggerTooltip: string;
};

type DataBlockPopoverProps = {
  labels?: Partial<DataBlockPopoverLabels>;
  onApply: (language: DataBlockLanguage, closePopover?: ClosePopover) => void;
  onTriggerMouseDown?: React.MouseEventHandler<HTMLButtonElement>;
  triggerClassName?: string;
};

/**
 * Lists every data block with the question it answers, so a writer can pick one without knowing
 * the names.
 */
export const DataBlockPopover = ({
  labels,
  onApply,
  onTriggerMouseDown,
  triggerClassName,
}: DataBlockPopoverProps) => {
  const { Button, Popover: PrimitivePopover } = useMarkdownPrimitives();

  return (
    <PrimitivePopover
      onTriggerMouseDown={onTriggerMouseDown}
      panelClassName={panelClass}
      panelLabel={labels?.panelLabel ?? 'Choose a data block'}
      portalPlacement="start"
      renderInPortal
      triggerAriaLabel={labels?.triggerAriaLabel ?? 'Data block'}
      triggerClassName={triggerClassName}
      triggerContent={<DataBlockIcon aria-hidden color="text" size="sm" />}
      triggerTooltip={labels?.triggerTooltip ?? 'Data block'}
    >
      {({ closePopover }) => (
        <div className={listClass}>
          {DATA_BLOCK_QUESTIONS.map(({ language, question }) => (
            <Button
              className={optionClass}
              key={language}
              onClick={() => onApply(language, closePopover)}
              onMouseDown={event => event.preventDefault()}
              size="sm"
              tone="white"
              type="button"
              variant="ghost"
            >
              <span className={optionTextClass}>
                <span className={nameClass}>{language}</span>{' '}
                <span className={questionClass}>{labels?.questions?.[language] ?? question}</span>
              </span>
            </Button>
          ))}
        </div>
      )}
    </PrimitivePopover>
  );
};

const panelClass = css({
  width: '[min(22rem, calc(100vw - 1rem))]',
});

const listClass = css({
  display: 'grid',
  gap: '1',
});

const optionClass = css({
  justifyContent: 'flex-start',
  width: 'full',
  height: 'auto',
  px: '3',
  py: '2',
  borderRadius: 'lg',
  whiteSpace: 'normal',
});

const optionTextClass = css({
  display: 'grid',
  gap: '0.5',
  textAlign: 'left',
  lineHeight: 'snug',
});

const nameClass = css({
  fontSize: 'sm',
  fontWeight: 'bold',
});

const questionClass = css({
  color: 'textSubtle',
  fontSize: 'xs',
  fontWeight: 'normal',
  wordBreak: 'keep-all',
});
