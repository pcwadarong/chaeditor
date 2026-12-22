import React, { type CSSProperties, type ReactNode } from 'react';

import type { DataBlock, DataBlockError } from '@/entities/editor-core/model/data-blocks/types';
import { markdownColorPresets } from '@/shared/lib/markdown/markdown-color-presets';
import { CompareBlockView } from '@/shared/ui/markdown/data-blocks/compare-block';
import {
  dataBlockErrorClass,
  dataBlockFrameClass,
  dataBlockTitleClass,
} from '@/shared/ui/markdown/data-blocks/data-block.panda';
import { FlowBlockView } from '@/shared/ui/markdown/data-blocks/flow-block';
import { SequenceBlockView } from '@/shared/ui/markdown/data-blocks/sequence-block';
import { StepsBlockView } from '@/shared/ui/markdown/data-blocks/steps-block';

/**
 * Picks the view for a parsed block.
 */
const renderDataBlockBody = (block: DataBlock): ReactNode => {
  switch (block.type) {
    case 'compare':
      return <CompareBlockView block={block} />;
    case 'flow':
      return <FlowBlockView block={block} />;
    case 'sequence':
      return <SequenceBlockView block={block} />;
    case 'steps':
      return <StepsBlockView block={block} />;
  }
};

/**
 * Presets whose own shade cannot carry a white number at 4.5:1. Orange and yellow stay bright and
 * take a dark number, because a shade deep enough for white turns brown. `ink` is for small text.
 */
const shadesByColor: Record<string, { fill: string; ink: string; onFill: string }> = {
  green: { fill: '#15803D', ink: '#15803D', onFill: '#fff' },
  orange: { fill: '#F97316', ink: '#C2410C', onFill: '#18181b' },
  yellow: { fill: '#FACC15', ink: '#A16207', onFill: '#18181b' },
};

/**
 * Derives the block colors from a toolbar color preset. Tints are opaque because lifelines run
 * behind them.
 */
const getColorVariables = (color?: string) => {
  const preset = markdownColorPresets.find(({ label }) => label === color);

  if (!preset) return undefined;

  const { fill, ink, onFill } = shadesByColor[preset.label] ?? {
    fill: preset.textColor,
    ink: preset.textColor,
    onFill: '#fff',
  };
  const tint = (percent: number) =>
    `color-mix(in srgb, ${preset.textColor} ${percent}%, var(--colors-surface))`;

  return {
    '--data-block-accent': `color-mix(in srgb, ${ink} var(--data-block-accent-share), var(--colors-text))`,
    '--data-block-chip': tint(8),
    '--data-block-fill': fill,
    '--data-block-on-fill': onFill,
    '--data-block-primary': preset.textColor,
    '--data-block-soft': tint(16),
  } as CSSProperties;
};

/**
 * Renders a parsed data block. Has no client-only code, so the async renderer can use it.
 */
export const MarkdownDataBlock = ({ block }: { block: DataBlock }) => (
  <figure
    className={dataBlockFrameClass}
    data-markdown-data-block={block.type}
    style={getColorVariables(block.color)}
  >
    {block.title ? <figcaption className={dataBlockTitleClass}>{block.title}</figcaption> : null}
    {renderDataBlockBody(block)}
  </figure>
);

/**
 * Shows why a data block fell back to its source text.
 */
export const MarkdownDataBlockErrors = ({
  errors,
  language,
}: {
  errors: DataBlockError[];
  language: string;
}) => (
  <div className={dataBlockErrorClass} data-markdown-data-block-error={language}>
    {errors.map(({ line, message }) => (
      <p key={`${line}-${message}`}>{`${language}: line ${line}: ${message}`}</p>
    ))}
  </div>
);
