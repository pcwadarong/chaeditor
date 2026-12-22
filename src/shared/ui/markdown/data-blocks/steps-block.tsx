import React, { type CSSProperties } from 'react';

import type { NumberedItem, StepsBlock } from '@/entities/editor-core/model/data-blocks/types';
import {
  itemDescriptionClass,
  itemTextClass,
  itemTitleClass,
  stepsCircleClass,
  stepsItemClass,
  stepsListClass,
  stepsLoopClass,
} from '@/shared/ui/markdown/data-blocks/steps-block.panda';

/**
 * Title and description shared by `steps` and `compare` items.
 */
export const NumberedItemText = ({ item }: { item: NumberedItem }) => (
  <div className={itemTextClass}>
    <p className={itemTitleClass}>{item.title}</p>
    {item.description ? <p className={itemDescriptionClass}>{item.description}</p> : null}
  </div>
);

/**
 * Renders an ordered process, with an optional line that says it loops back to the start.
 */
export const StepsBlockView = ({ block: { items, loop } }: { block: StepsBlock }) => (
  <>
    <ol
      className={stepsListClass}
      role="list"
      style={{ '--data-block-columns': items.length } as CSSProperties}
    >
      {items.map((item, index) => (
        <li className={stepsItemClass} key={index}>
          <span aria-hidden className={stepsCircleClass} data-focus={item.isFocus || undefined}>
            {index + 1}
          </span>
          <NumberedItemText item={item} />
        </li>
      ))}
    </ol>
    {loop ? (
      <p className={stepsLoopClass}>
        <svg
          aria-hidden
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          viewBox="0 0 16 16"
        >
          <path d="M5.5 3 2.5 6l3 3M2.5 6h7a3.5 3.5 0 0 1 0 7H6" />
        </svg>
        <span>{loop}</span>
      </p>
    ) : null}
  </>
);
