import React, { type CSSProperties } from 'react';

import type { StatsBlock } from '@/entities/data-block/blocks/stats/definition';
import {
  statsItemClass,
  statsListClass,
  statsTextClass,
  statsValueClass,
} from '@/entities/data-block/blocks/stats/view.panda';
import { estimateTextWidth } from '@/entities/data-block/ui/chart-format';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

const MIN_ITEM_WIDTH = 6;

/**
 * Renders a few results as large values, each with what it is compared with.
 */
export const StatsBlockView = ({ block: { items, note } }: { block: StatsBlock }) => (
  <>
    <ul
      className={statsListClass}
      role="list"
      style={
        {
          // One character of a value is about 1rem wide, so no value breaks over two lines.
          '--data-block-stat-width': `${Math.max(MIN_ITEM_WIDTH, ...items.map(({ value }) => estimateTextWidth(value)))}rem`,
        } as CSSProperties
      }
    >
      {items.map(({ description, isFocus, label, value }, index) => (
        <li className={statsItemClass} key={index}>
          <span className={statsTextClass}>{label}</span>
          <span className={statsValueClass} data-focus={isFocus || undefined}>
            {value}
          </span>
          {description ? <span className={statsTextClass}>{description}</span> : null}
        </li>
      ))}
    </ul>
    {note ? <ChartNote>{note}</ChartNote> : null}
  </>
);
