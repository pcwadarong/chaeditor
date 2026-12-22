import React, { type CSSProperties } from 'react';

import type { CompareBlock } from '@/entities/editor-core/model/data-blocks/types';
import {
  compareColumnClass,
  compareColumnsClass,
  compareItemClass,
  compareListClass,
  compareNameClass,
} from '@/shared/ui/markdown/data-blocks/compare-block.panda';
import { NumberBadge } from '@/shared/ui/markdown/data-blocks/number-badge';
import { NumberedItemText } from '@/shared/ui/markdown/data-blocks/steps-block';

/**
 * Renders two or three paths side by side, stacked in narrow figures.
 */
export const CompareBlockView = ({ block: { columns } }: { block: CompareBlock }) => (
  <div
    className={compareColumnsClass}
    style={{ '--data-block-columns': columns.length } as CSSProperties}
  >
    {columns.map(({ items, name }, columnIndex) => (
      <section aria-label={name} className={compareColumnClass} key={columnIndex}>
        <p className={compareNameClass}>{name}</p>
        <ol className={compareListClass} role="list">
          {items.map((item, index) => (
            <li className={compareItemClass} key={index}>
              <NumberBadge isFocus={item.isFocus} number={index + 1} />
              <NumberedItemText item={item} />
            </li>
          ))}
        </ol>
      </section>
    ))}
  </div>
);
