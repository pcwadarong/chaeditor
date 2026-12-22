import React from 'react';
import { css } from 'styled-system/css';

/**
 * Names the colors of a chart. Hidden from screen readers, because every value already carries its
 * series name there.
 */
export const ChartLegend = ({
  items,
}: {
  items: { color: string; isFocus: boolean; name: string }[];
}) => (
  <div aria-hidden className={legendClass}>
    {items.map(({ color, isFocus, name }) => (
      <span className={legendItemClass} data-focus={isFocus || undefined} key={name}>
        <ChartSwatch color={color} />
        {name}
      </span>
    ))}
  </div>
);

export const ChartSwatch = ({ color }: { color: string }) => (
  <span aria-hidden className={swatchClass} style={{ background: color }} />
);

const legendClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  columnGap: '4',
  rowGap: '1',
  mb: '4',
  color: 'textSubtle',
  fontSize: 'sm',
});

const legendItemClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5',
  '&[data-focus]': {
    color: 'text',
    fontWeight: 'bold',
  },
});

const swatchClass = css({
  flexShrink: '0',
  width: '2.5',
  height: '2.5',
  borderRadius: '[3px]',
});
