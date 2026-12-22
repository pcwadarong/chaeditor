import React, { type CSSProperties } from 'react';

import type { CompareBlock } from '@/entities/data-block/blocks/compare/definition';
import {
  compareColumnClass,
  compareColumnsClass,
  compareItemClass,
  compareListClass,
  compareNameClass,
} from '@/entities/data-block/blocks/compare/view.panda';
import { NumberBadge } from '@/entities/data-block/ui/number-badge';
import { NumberedItemText } from '@/entities/data-block/ui/numbered-item-text';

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
