import React from 'react';
import { css } from 'styled-system/css';

import type { NumberedItem } from '@/entities/data-block/model/types';

/**
 * Title and description shared by `steps` and `compare` items and `branch` results.
 */
export const NumberedItemText = ({
  item,
}: {
  item: Pick<NumberedItem, 'description' | 'title'>;
}) => (
  <div className={itemTextClass}>
    <p className={itemTitleClass}>{item.title}</p>
    {item.description ? <p className={itemDescriptionClass}>{item.description}</p> : null}
  </div>
);

const itemTextClass = css({
  alignSelf: 'center',
  '@container (min-width: 32rem)': {
    mt: '[var(--data-block-text-offset, 0)]',
  },
});

const itemTitleClass = css({
  fontWeight: 'bold',
});

const itemDescriptionClass = css({
  mt: '1',
  color: 'textSubtle',
  fontSize: 'sm',
});
