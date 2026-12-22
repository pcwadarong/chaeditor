import React from 'react';

import type { FlowBlock } from '@/entities/editor-core/model/data-blocks/types';
import {
  flowArrowClass,
  flowChipClass,
  flowListClass,
  flowStageClass,
} from '@/shared/ui/markdown/data-blocks/flow-block.panda';

/**
 * Renders a short chain of stage names that wraps instead of scrolling.
 */
export const FlowBlockView = ({ block: { stages } }: { block: FlowBlock }) => (
  <ol className={flowListClass} role="list">
    {stages.map((stage, index) => (
      <li className={flowStageClass} key={index}>
        <span className={flowChipClass}>{stage}</span>
        {index < stages.length - 1 ? (
          <svg
            aria-hidden
            className={flowArrowClass}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 16 16"
          >
            <path d="M2 8h12M10 4l4 4-4 4" />
          </svg>
        ) : null}
      </li>
    ))}
  </ol>
);
