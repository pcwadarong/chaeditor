import React, { type ComponentType, type CSSProperties } from 'react';

import { BarsBlockView } from '@/entities/data-block/blocks/bars/view';
import { BranchBlockView } from '@/entities/data-block/blocks/branch/view';
import { CompareBlockView } from '@/entities/data-block/blocks/compare/view';
import { FlowBlockView } from '@/entities/data-block/blocks/flow/view';
import { SequenceBlockView } from '@/entities/data-block/blocks/sequence/view';
import { ShareBlockView } from '@/entities/data-block/blocks/share/view';
import { StatsBlockView } from '@/entities/data-block/blocks/stats/view';
import { StepsBlockView } from '@/entities/data-block/blocks/steps/view';
import { SvgBlockView } from '@/entities/data-block/blocks/svg/view';
import { TrendBlockView } from '@/entities/data-block/blocks/trend/view';
import type { DataBlock, DataBlockLanguage } from '@/entities/data-block/model/registry';
import type { DataBlockError } from '@/entities/data-block/model/types';
import {
  dataBlockErrorClass,
  dataBlockFrameClass,
  dataBlockTitleClass,
} from '@/entities/data-block/ui/data-block.panda';
import { markdownColorPresets } from '@/shared/lib/markdown/markdown-color-presets';

const dataBlockViews: {
  [TLanguage in DataBlockLanguage]: ComponentType<{
    block: Extract<DataBlock, { type: TLanguage }>;
  }>;
} = {
  bars: BarsBlockView,
  branch: BranchBlockView,
  compare: CompareBlockView,
  flow: FlowBlockView,
  sequence: SequenceBlockView,
  share: ShareBlockView,
  stats: StatsBlockView,
  steps: StepsBlockView,
  svg: SvgBlockView,
  trend: TrendBlockView,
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
export const MarkdownDataBlock = ({ block }: { block: DataBlock }) => {
  // TypeScript cannot link `block.type` to the view it picks, though the map above guarantees it.
  const BlockView = dataBlockViews[block.type] as ComponentType<{ block: DataBlock }>;

  return (
    <figure
      className={dataBlockFrameClass}
      data-markdown-data-block={block.type}
      style={getColorVariables(block.color)}
    >
      {block.title ? <figcaption className={dataBlockTitleClass}>{block.title}</figcaption> : null}
      <BlockView block={block} />
    </figure>
  );
};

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
