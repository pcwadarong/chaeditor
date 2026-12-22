import React, { type CSSProperties } from 'react';

import type { BarsBlock } from '@/entities/data-block/blocks/bars/definition';
import {
  barsFillClass,
  barsLabelClass,
  barsListClass,
  barsRowClass,
  barsTrackClass,
  barsValueClass,
} from '@/entities/data-block/blocks/bars/view.panda';
import { estimateTextWidth, formatChartValue } from '@/entities/data-block/ui/chart-format';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

/**
 * Renders horizontal bars from a zero baseline with the value printed at each bar end.
 */
export const BarsBlockView = ({ block: { note, rows, unit } }: { block: BarsBlock }) => {
  const maxValue = Math.max(...rows.map(row => row.value ?? 0));
  const valueTexts = rows.map(row => formatChartValue(row, unit));
  // Every bar gives up the same space for its value, so bar lengths stay proportional.
  const valueSpace = `${Math.max(...valueTexts.map(estimateTextWidth)) + 2}ch`;

  return (
    <>
      <ul
        className={barsListClass}
        role="list"
        style={{ '--data-block-value-space': valueSpace } as CSSProperties}
      >
        {rows.map((row, index) => (
          <li className={barsRowClass} key={index}>
            <span className={barsLabelClass}>{row.label}</span>
            <span className={barsTrackClass}>
              {row.value === null ? null : (
                <span
                  aria-hidden
                  className={barsFillClass}
                  data-focus={row.isFocus || undefined}
                  style={
                    {
                      '--data-block-ratio': maxValue === 0 ? 0 : row.value / maxValue,
                    } as CSSProperties
                  }
                />
              )}
              <span className={barsValueClass} data-focus={row.isFocus || undefined}>
                {valueTexts[index]}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {note ? <ChartNote>{note}</ChartNote> : null}
    </>
  );
};
