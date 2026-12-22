import React from 'react';

import type { ShareBlock } from '@/entities/data-block/blocks/share/definition';
import {
  shareBarClass,
  shareCenterClass,
  shareCenterLabelClass,
  shareCenterValueClass,
  shareDonutClass,
  shareDonutLayoutClass,
  shareLegendAmountClass,
  shareLegendClass,
  shareLegendItemClass,
  shareLegendValueClass,
  shareRingClass,
} from '@/entities/data-block/blocks/share/view.panda';
import { getPartColors } from '@/entities/data-block/ui/chart-colors';
import { chartColorsClass } from '@/entities/data-block/ui/chart-colors.panda';
import { estimateTextWidth, formatChartValue } from '@/entities/data-block/ui/chart-format';
import { ChartSwatch } from '@/entities/data-block/ui/chart-legend';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

// The donut hole fits about this much small text.
const MAX_CENTER_LABEL_WIDTH = 14;
const GAP_PERCENT = 0.8;
const MIN_ARC_PERCENT = 0.4;

const formatPercent = (percent: number) =>
  `${percent > 0 && percent < 1 ? Math.max(percent, 0.1).toFixed(1) : Math.round(percent)}%`;

/**
 * Renders the parts of one whole as a donut or a flat bar. The list beside it holds every name and
 * number in the order of the parts, so no reader depends on color.
 */
export const ShareBlockView = ({ block: { layout, note, rows, unit } }: { block: ShareBlock }) => {
  const isPercent = unit === '%';
  const total = rows.reduce((sum, { cells }) => sum + (cells[0].value ?? 0), 0);
  const colors = getPartColors(rows.map(({ label }) => label));
  const parts = rows.map(({ cells: [cell], isFocus, label }, index) => {
    const percent = ((cell.value ?? 0) / total) * 100;

    return {
      amount: isPercent ? null : formatChartValue(cell, unit),
      color: colors[index].background,
      isFocus,
      label,
      percent,
      percentText: isPercent ? `${cell.displayValue}%` : formatPercent(percent),
    };
  });
  const centerPart =
    parts.find(({ isFocus }) => isFocus) ??
    parts.reduce((largest, part) => (part.percent > largest.percent ? part : largest));

  const legend = (
    <ul
      className={shareLegendClass}
      data-amounts={!isPercent || undefined}
      data-layout={layout}
      role="list"
    >
      {parts.map(({ amount, color, isFocus, label, percentText }, index) => (
        <li className={shareLegendItemClass} data-focus={isFocus || undefined} key={index}>
          <ChartSwatch color={color} />
          <span>{label}</span>
          <span className={shareLegendValueClass}>
            {amount ? <span className={shareLegendAmountClass}>{amount} </span> : null}
            {percentText}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={chartColorsClass}>
      {layout === 'bar' ? (
        <>
          <div aria-hidden className={shareBarClass}>
            {parts.map(({ color, percent }, index) =>
              percent > 0 ? (
                <span key={index} style={{ background: color, flex: `${percent} 1 0` }} />
              ) : null,
            )}
          </div>
          {legend}
        </>
      ) : (
        <div className={shareDonutLayoutClass}>
          <div aria-hidden className={shareDonutClass}>
            <svg className={shareRingClass} viewBox="0 0 100 100">
              {parts.map(({ color, percent }, index) => {
                const start = parts.slice(0, index).reduce((sum, part) => sum + part.percent, 0);
                const arc =
                  percent === 100 ? 100 : Math.max(percent - GAP_PERCENT, MIN_ARC_PERCENT);

                return percent > 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    key={index}
                    pathLength={100}
                    r="42"
                    style={{
                      stroke: color,
                      strokeDasharray: `${arc} ${100 - arc}`,
                      strokeDashoffset: -start,
                    }}
                  />
                ) : null;
              })}
            </svg>
            <span className={shareCenterClass}>
              <span className={shareCenterValueClass}>{centerPart.percentText}</span>
              {estimateTextWidth(centerPart.label) <= MAX_CENTER_LABEL_WIDTH ? (
                <span className={shareCenterLabelClass}>{centerPart.label}</span>
              ) : null}
            </span>
          </div>
          {legend}
        </div>
      )}
      {note ? <ChartNote>{note}</ChartNote> : null}
    </div>
  );
};
