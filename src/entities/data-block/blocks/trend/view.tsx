import React, { type CSSProperties } from 'react';

import type { TrendBlock } from '@/entities/data-block/blocks/trend/definition';
import {
  trendAxisClass,
  trendAxisLabelClass,
  trendCalloutClass,
  trendDotClass,
  trendEndLabelClass,
  trendEndLabelNameClass,
  trendEndLabelsClass,
  trendGridClass,
  trendGridlineClass,
  trendLineClass,
  trendPlotClass,
  trendTickClass,
} from '@/entities/data-block/blocks/trend/view.panda';
import type { ChartCell } from '@/entities/data-block/model/parse-chart';
import { getLineColors } from '@/entities/data-block/ui/chart-colors';
import { chartColorsClass } from '@/entities/data-block/ui/chart-colors.panda';
import { estimateTextWidth, formatChartValue } from '@/entities/data-block/ui/chart-format';
import { ChartSwatch } from '@/entities/data-block/ui/chart-legend';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

type TrendPoint = {
  cell: ChartCell & { value: number };
  index: number;
  x: number;
  y: number;
};

// Up to 7 labels all fit in a phone-width figure. Longer rows are thinned to about 5.
const MAX_UNTHINNED_TICKS = 7;
const THINNED_TICKS = 5;
// Names at the line ends take room from the ticks. About this many characters are left on a phone.
const NARROW_TICKS_WIDTH = 24;
const NARROWEST_TICKS_WIDTH = 18;
const MIN_TICKS = 2;

// The plot is 10rem high, so a label closer than this to an end would overlap that end's label.
const MIN_LABEL_GAP = 12;

// Height of a line's name at its end, in percent of the plot.
const END_LABEL_HEIGHT = 13;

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
 * Moves names at the line ends apart, keeping their order and staying near the plot.
 */
const spreadEndLabels = (ends: { index: number; y: number }[]) => {
  const sorted = [...ends].sort((left, right) => left.y - right.y);
  const positions = sorted.map(({ y }) => y);

  for (let index = 1; index < positions.length; index += 1) {
    positions[index] = Math.max(positions[index], positions[index - 1] + END_LABEL_HEIGHT);
  }

  // What was pushed past the bottom moves back up, taking its neighbors along.
  for (let index = positions.length - 1; index >= 0; index -= 1) {
    const limit = 100 - (positions.length - 1 - index) * END_LABEL_HEIGHT;

    positions[index] = Math.min(positions[index], limit);
  }

  return new Map(sorted.map(({ index }, position) => [index, positions[position]]));
};

/**
 * Renders lines over evenly spaced labels. The axis prints the real highest and lowest values,
 * and 0 when a line crosses it. A single line names its highlighted point, and several lines are
 * named at their ends.
 */
export const TrendBlockView = ({
  block: { note, rows, series, title, unit },
}: {
  block: TrendBlock;
}) => {
  const hasSeries = series.length > 0;
  const cells = rows
    .flatMap(row => row.cells)
    .filter((cell): cell is TrendPoint['cell'] => cell.value !== null);
  const highest = cells.reduce((top, cell) => (cell.value > top.value ? cell : top));
  const lowest = cells.reduce((low, cell) => (cell.value < low.value ? cell : low));
  const range = highest.value - lowest.value;
  const toPoint = ({ displayValue, value }: ChartCell, index: number): TrendPoint | null =>
    value === null
      ? null
      : {
          cell: { displayValue, value },
          index,
          x: ((index + 0.5) / rows.length) * 100,
          y: range === 0 ? 50 : ((highest.value - value) / range) * 100,
        };
  const colors = hasSeries ? getLineColors(series) : ['var(--data-block-primary)'];
  const lines = colors.map((color, seriesIndex) => {
    const points = rows.map((row, index) => toPoint(row.cells[seriesIndex], index));

    return {
      color,
      index: seriesIndex,
      isFocus: series[seriesIndex]?.isFocus ?? false,
      lastPoint: points.filter(point => point !== null).at(-1) ?? null,
      name: series[seriesIndex]?.name,
      points,
      runs: splitAtMissingValues(points),
    };
  });
  // The highlighted line is drawn last, so gray lines never cross over it.
  const paintedLines = [...lines].sort(
    (left, right) => Number(left.isFocus) - Number(right.isFocus),
  );
  const endLabelPositions = spreadEndLabels(
    lines.flatMap(({ index, lastPoint }) => (lastPoint ? [{ index, y: lastPoint.y }] : [])),
  );

  const [{ points }] = lines;
  const focusIndex = hasSeries ? -1 : rows.findIndex(({ isFocus }) => isFocus);
  const focusPoint = points[focusIndex];
  const focusNeighbors = [points[focusIndex - 1], points[focusIndex + 1]].filter(
    point => point != null,
  );
  // In a dip the line rises on both sides, so a callout above the point would cover it.
  const isCalloutBelow =
    focusPoint != null &&
    focusNeighbors.length > 0 &&
    focusNeighbors.every(point => point.y < focusPoint.y);
  const longestTickWord = Math.max(
    ...rows.flatMap(({ label }) => label.split(/\s+/).map(estimateTextWidth)),
  );
  const isTickRowFull =
    rows.length > MAX_UNTHINNED_TICKS ||
    (hasSeries && longestTickWord * rows.length > NARROW_TICKS_WIDTH);
  const thinnedTicks = hasSeries
    ? Math.min(
        THINNED_TICKS,
        Math.max(MIN_TICKS, Math.floor(NARROWEST_TICKS_WIDTH / (longestTickWord + 1))),
      )
    : THINNED_TICKS;
  const step = isTickRowFull ? Math.ceil(rows.length / thinnedTicks) : 1;
  const zeroY = range === 0 ? 0 : (highest.value / range) * 100;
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
  const describeLine = (seriesIndex: number) =>
    rows.map(row => `${row.label}: ${formatChartValue(row.cells[seriesIndex], unit)}`).join(', ');
  const description = hasSeries
    ? series.map(({ name }, index) => `${name}, ${describeLine(index)}`).join('. ')
    : describeLine(0);

  return (
    <div className={chartColorsClass}>
      <div className={trendGridClass} data-series={hasSeries || undefined}>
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
            {paintedLines.flatMap(({ color, index: seriesIndex, isFocus, runs }) =>
              runs.map((run, index) =>
                run.length > 1 ? (
                  <polyline
                    data-focus={isFocus || undefined}
                    key={`${seriesIndex}-${index}`}
                    points={run.map(({ x, y }) => `${x},${y}`).join(' ')}
                    style={{ stroke: color }}
                    vectorEffect="non-scaling-stroke"
                  />
                ) : null,
              ),
            )}
          </svg>
          {paintedLines.flatMap(({ color, index: seriesIndex, lastPoint, runs }) =>
            runs.flatMap(run =>
              run.map(point =>
                // Several lines keep only the dots that carry something: the end, and lone values.
                !hasSeries || point === lastPoint || run.length === 1 ? (
                  <span
                    aria-hidden
                    className={trendDotClass}
                    data-focus={point === focusPoint || undefined}
                    key={`${seriesIndex}-${point.index}`}
                    style={{ background: color, left: `${point.x}%`, top: `${point.y}%` }}
                  />
                ) : null,
              ),
            ),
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
              {step > 1 ? `${rows[focusIndex].label} · ` : null}
              {formatChartValue(focusPoint.cell, unit)}
            </span>
          ) : null}
        </div>
        {hasSeries ? (
          <div aria-hidden className={trendEndLabelsClass}>
            {lines.map(({ color, index, isFocus, lastPoint, name }) => (
              <span
                className={trendEndLabelClass}
                data-focus={isFocus || undefined}
                key={index}
                style={{ top: `${endLabelPositions.get(index)}%` }}
              >
                <ChartSwatch color={color} />
                <span className={trendEndLabelNameClass}>{name}</span>
                {/* An older value here would read as the latest one. */}
                {lastPoint?.index === rows.length - 1 ? (
                  <span>{formatChartValue(lastPoint.cell, unit)}</span>
                ) : null}
              </span>
            ))}
          </div>
        ) : null}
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
    </div>
  );
};
