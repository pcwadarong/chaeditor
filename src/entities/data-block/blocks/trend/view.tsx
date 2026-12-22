import React, { type CSSProperties } from 'react';

import type { TrendBlock } from '@/entities/data-block/blocks/trend/definition';
import {
  trendAxisClass,
  trendAxisLabelClass,
  trendCalloutClass,
  trendDotClass,
  trendGridClass,
  trendGridlineClass,
  trendLineClass,
  trendPlotClass,
  trendTickClass,
} from '@/entities/data-block/blocks/trend/view.panda';
import type { ChartRow } from '@/entities/data-block/model/parse-chart';
import { formatChartValue } from '@/entities/data-block/ui/chart-format';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

type TrendPoint = {
  row: ChartRow;
  x: number;
  y: number;
};

// Up to 7 labels all fit in a phone-width figure. Longer rows are thinned to about 5.
const MAX_UNTHINNED_TICKS = 7;
const THINNED_TICKS = 5;

// The plot is 10rem high, so a label closer than this to an end would overlap that end's label.
const MIN_LABEL_GAP = 12;

const isClearOfAxisEnds = (y: number) => y >= MIN_LABEL_GAP && y <= 100 - MIN_LABEL_GAP;

/**
 * Splits points into runs, so a missing value leaves a gap instead of a joined line.
 */
const splitAtMissingValues = (points: (TrendPoint | null)[]) =>
  points.reduce<TrendPoint[][]>(
    (runs, point) => {
      if (point) runs.at(-1)?.push(point);
      else runs.push([]);

      return runs;
    },
    [[]],
  );

/**
 * Centers a tick under its point. Thinned ticks borrow the width of the skipped neighbors, and the
 * first and last ones grow inward because they have no neighbor outside the plot.
 */
const getTickPlacement = (index: number, rowCount: number, step: number): CSSProperties => {
  const center = index * 2 + 2;
  const reach = Math.min(step, center - 1, rowCount * 2 + 1 - center);

  if (step > 1 && index === 0) return { gridColumn: `1 / ${step + 2}`, textAlign: 'left' };
  if (step > 1 && index === rowCount - 1) {
    return { gridColumn: `${rowCount * 2 - step} / ${rowCount * 2 + 1}`, textAlign: 'right' };
  }

  return { gridColumn: `${center - reach} / ${center + reach}` };
};

/**
 * Renders a line over evenly spaced labels. The axis prints the real highest and lowest
 * values, and 0 when the line crosses it.
 */
export const TrendBlockView = ({ block: { note, rows, title, unit } }: { block: TrendBlock }) => {
  const numericRows = rows.filter(row => row.value !== null);
  const valueOf = (row: ChartRow) => row.value ?? 0;
  const highest = numericRows.reduce((top, row) => (valueOf(row) > valueOf(top) ? row : top));
  const lowest = numericRows.reduce((low, row) => (valueOf(row) < valueOf(low) ? row : low));
  const range = valueOf(highest) - valueOf(lowest);
  const points = rows.map((row, index): TrendPoint | null =>
    row.value === null
      ? null
      : {
          row,
          x: ((index + 0.5) / rows.length) * 100,
          y: range === 0 ? 50 : ((valueOf(highest) - row.value) / range) * 100,
        },
  );
  const focusIndex = points.findIndex(point => point?.row.isFocus);
  const focusPoint = points[focusIndex];
  const focusNeighbors = [points[focusIndex - 1], points[focusIndex + 1]].filter(
    point => point != null,
  );
  // In a dip the line rises on both sides, so a callout above the point would cover it.
  const isCalloutBelow =
    focusPoint != null &&
    focusNeighbors.length > 0 &&
    focusNeighbors.every(point => point.y < focusPoint.y);
  const step = rows.length > MAX_UNTHINNED_TICKS ? Math.ceil(rows.length / THINNED_TICKS) : 1;
  const zeroY = range === 0 ? 0 : (valueOf(highest) / range) * 100;
  const axisLines =
    range === 0
      ? [{ label: formatChartValue(highest, unit), y: 50 }]
      : [
          { label: formatChartValue(highest, unit), y: 0 },
          // Without a zero line, a reader cannot tell growth from decline.
          ...(zeroY > 0 && zeroY < 100
            ? [{ label: isClearOfAxisEnds(zeroY) ? '0' : null, y: zeroY }]
            : []),
          { label: formatChartValue(lowest, unit), y: 100 },
        ];
  const description = rows.map(row => `${row.label}: ${formatChartValue(row, unit)}`).join(', ');

  return (
    <>
      <div className={trendGridClass}>
        <div aria-hidden className={trendAxisClass}>
          {axisLines.map(({ label, y }) => (
            <span className={trendAxisLabelClass} key={y} style={{ top: `${y}%` }}>
              {label}
            </span>
          ))}
        </div>
        <div className={trendPlotClass}>
          {axisLines.map(({ y }) => (
            <span aria-hidden className={trendGridlineClass} key={y} style={{ top: `${y}%` }} />
          ))}
          <svg
            aria-label={title ? `${title}. ${description}` : description}
            className={trendLineClass}
            preserveAspectRatio="none"
            role="img"
            viewBox="0 0 100 100"
          >
            {splitAtMissingValues(points).map((run, index) =>
              run.length > 1 ? (
                <polyline
                  key={index}
                  points={run.map(({ x, y }) => `${x},${y}`).join(' ')}
                  vectorEffect="non-scaling-stroke"
                />
              ) : null,
            )}
          </svg>
          {points.map((point, index) =>
            point ? (
              <span
                aria-hidden
                className={trendDotClass}
                data-focus={point.row.isFocus || undefined}
                key={index}
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              />
            ) : null,
          )}
          {focusPoint ? (
            <span
              aria-hidden
              className={trendCalloutClass}
              style={{
                left: `${focusPoint.x}%`,
                top: `${focusPoint.y}%`,
                transform: `translate(-${focusPoint.x}%, ${isCalloutBelow ? '0.6rem' : 'calc(-100% - 0.6rem)'})`,
              }}
            >
              {step > 1 ? `${focusPoint.row.label} · ` : null}
              {formatChartValue(focusPoint.row, unit)}
            </span>
          ) : null}
        </div>
        <div
          aria-hidden
          className={trendTickClass}
          data-callout-above={isCalloutBelow || undefined}
          style={{ gridTemplateColumns: `repeat(${rows.length * 2}, minmax(0, 1fr))` }}
        >
          {rows.map((row, index) =>
            index % step === 0 ? (
              <span key={index} style={getTickPlacement(index, rows.length, step)}>
                {row.label}
              </span>
            ) : null,
          )}
        </div>
      </div>
      {note ? <ChartNote>{note}</ChartNote> : null}
    </>
  );
};
