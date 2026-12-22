import React, { type CSSProperties } from 'react';
import { css, cx } from 'styled-system/css';

import type { BarsBlock } from '@/entities/data-block/blocks/bars/definition';
import {
  barsBarClass,
  barsFillClass,
  barsLabelClass,
  barsListClass,
  barsPartClass,
  barsPartValueClass,
  barsRowClass,
  barsStackClass,
  barsTrackClass,
  barsValueClass,
} from '@/entities/data-block/blocks/bars/view.panda';
import type { ChartRow } from '@/entities/data-block/model/parse-chart';
import { getGroupedColors, getPartColors } from '@/entities/data-block/ui/chart-colors';
import { chartColorsClass } from '@/entities/data-block/ui/chart-colors.panda';
import {
  estimateTextWidth,
  formatChartValue,
  sumCells,
} from '@/entities/data-block/ui/chart-format';
import { ChartLegend } from '@/entities/data-block/ui/chart-legend';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

const screenReaderClass = css({ srOnly: true });

// Characters that fit side by side in a phone-width figure, and in a 32rem one.
const NARROW_WIDTH = 49;
const WIDE_WIDTH = 78;
// Labels are printed larger than numbers.
const LABEL_SCALE = 1.2;

/**
 * Stands bars up only where their labels and numbers fit side by side.
 */
const getStanding = (layout: BarsBlock['layout'], rows: ChartRow[], valueTexts: string[][]) => {
  if (layout === 'row') return undefined;

  const columnWidth = Math.max(
    ...rows.map(({ label }, index) => {
      const longestWord = Math.max(...label.split(/\s+/).map(estimateTextWidth));
      const values = valueTexts[index].map(text => estimateTextWidth(text) + 1);

      return Math.max(longestWord * LABEL_SCALE + 1, Math.max(...values) * values.length);
    }),
  );
  const width = columnWidth * rows.length;

  if (width <= NARROW_WIDTH) return 'always';

  return width <= WIDE_WIDTH ? 'wide' : undefined;
};

/**
 * Flex growth of a part. Percentages, because growth values that add up to less than 1 leave a gap.
 */
const toShare = (value: number | null, total: number) =>
  total === 0 ? 0 : ((value ?? 0) / total) * 100;

/**
 * Renders bars from a zero baseline with every value printed. They lie down, stand up, sit side by
 * side, or stack.
 */
export const BarsBlockView = ({
  block: { layout, note, rows, series, unit },
}: {
  block: BarsBlock;
}) => {
  const isStacked = layout === 'stacked';
  const totals = rows.map(({ cells }) => sumCells(cells));
  const maxValue = Math.max(
    ...(isStacked
      ? totals.map(({ value }) => value)
      : rows.flatMap(({ cells }) => cells.map(({ value }) => value ?? 0))),
  );
  const toRatio = (value: number) => (maxValue === 0 ? 0 : value / maxValue);
  const barTexts = rows.map(({ cells }, index) =>
    (isStacked ? [totals[index]] : cells).map(cell => formatChartValue(cell, unit)),
  );
  // Every bar gives up the same space for its value, so bar lengths stay proportional.
  const valueSpace = `${Math.max(...barTexts.flat().map(estimateTextWidth)) + 2}ch`;
  const partColors = getPartColors(series.map(({ name }) => name));
  const barColors = isStacked
    ? partColors.map(({ background }) => background)
    : getGroupedColors(series);

  return (
    <div className={chartColorsClass}>
      {series.length > 0 ? (
        <ChartLegend items={series.map((item, index) => ({ ...item, color: barColors[index] }))} />
      ) : null}
      <ul
        className={barsListClass}
        data-kind={isStacked ? 'stacked' : series.length > 0 ? 'grouped' : undefined}
        data-standing={getStanding(layout, rows, barTexts)}
        role="list"
        style={{ '--data-block-value-space': valueSpace } as CSSProperties}
      >
        {rows.map(({ cells, isFocus, label }, rowIndex) => (
          <li className={barsRowClass} key={rowIndex}>
            <span className={barsLabelClass}>{label}</span>
            <span className={barsTrackClass}>
              {isStacked ? (
                <span className={barsBarClass}>
                  <span
                    className={cx(barsFillClass, barsStackClass)}
                    style={
                      { '--data-block-ratio': toRatio(totals[rowIndex].value) } as CSSProperties
                    }
                  >
                    {cells.map((cell, index) => (
                      <span
                        className={barsPartClass}
                        key={index}
                        style={{
                          ...partColors[index],
                          flexGrow: toShare(cell.value, totals[rowIndex].value),
                        }}
                      >
                        <span className={screenReaderClass}>{`${series[index].name}: `}</span>
                        <span className={barsPartValueClass}>{cell.displayValue}</span>
                      </span>
                    ))}
                  </span>
                  <span className={barsValueClass} data-focus>
                    {barTexts[rowIndex][0]}
                  </span>
                </span>
              ) : (
                cells.map(({ value }, index) => {
                  const isHighlighted = isFocus || series[index]?.isFocus || undefined;

                  return (
                    <span className={barsBarClass} key={index}>
                      {value === null ? null : (
                        <span
                          aria-hidden
                          className={barsFillClass}
                          style={
                            {
                              '--data-block-ratio': toRatio(value),
                              background:
                                barColors[index] ??
                                `var(--data-block-${isFocus ? 'primary' : 'muted-fill'})`,
                            } as CSSProperties
                          }
                        />
                      )}
                      <span className={barsValueClass} data-focus={isHighlighted}>
                        {series.length > 0 ? (
                          <span className={screenReaderClass}>{`${series[index].name}: `}</span>
                        ) : null}
                        {barTexts[rowIndex][index]}
                      </span>
                    </span>
                  );
                })
              )}
            </span>
          </li>
        ))}
      </ul>
      {note ? <ChartNote>{note}</ChartNote> : null}
    </div>
  );
};
