import React, { createElement, type ReactNode, useId } from 'react';

import type { SvgBlock } from '@/entities/data-block/blocks/svg/definition';
import {
  getSvgText,
  type SvgMark,
  type SvgNode,
} from '@/entities/data-block/blocks/svg/sanitize-svg';
import { svgDrawingClass } from '@/entities/data-block/blocks/svg/view.panda';
import { ChartNote } from '@/entities/data-block/ui/chart-note';

type Tone = 'accent' | 'sub' | 'text';

/** What an element takes from the `<g>` around it and CSS cannot pass down. */
type DrawingContext = {
  hasArrow: boolean;
  hasStroke: boolean;
  idPrefix: string;
  tone: Tone;
};

const ROOT_FONT_SIZE = 16;
// `--radii-md` in pixels. `rx` has no CSS property in older browsers.
const BOX_RADIUS = '6';
const outlineMarks: SvgMark[] = ['box', 'line', 'arrow', 'dash', 'thick'];
// These size the `<svg>` tag itself and mean nothing on the group inside it.
const viewportAttributes = ['viewBox', 'preserveAspectRatio', 'x', 'y', 'width', 'height'];
const tones: Tone[] = ['text', 'accent', 'sub'];

const getArrowId = (idPrefix: string, tone: Tone) => `${idPrefix}arrow-${tone}`;

const usesArrow = ({ children, marks }: SvgNode): boolean =>
  marks.includes('arrow') || children.some(child => typeof child !== 'string' && usesArrow(child));

/**
 * Renames an attribute for React and keeps its ids inside this drawing.
 */
const toProp = (name: string, value: string, idPrefix: string) => [
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
  name === 'id' ? `${idPrefix}${value}` : value.replace(/^url\(#(.+)\)$/, `url(#${idPrefix}$1)`),
];

const renderNode = (node: SvgNode | string, context: DrawingContext): ReactNode => {
  if (typeof node === 'string') return node;

  const { attributes, marks, tag } = node;
  const { idPrefix } = context;
  const ownTone = marks.find(mark => mark === 'accent' || mark === 'sub');
  const tone = ownTone ?? context.tone;
  const hasArrow = context.hasArrow || marks.includes('arrow');
  const hasOutlineMark = marks.some(mark => outlineMarks.includes(mark));
  const hasStroke = context.hasStroke || hasOutlineMark || 'stroke' in attributes;
  // A bare line has nothing to fill, so without a name it would be invisible.
  const isBareLine = !hasStroke && (tag === 'line' || tag === 'polyline');
  const hasArrowhead =
    hasArrow && ['line', 'path', 'polyline'].includes(tag) && !('marker-end' in attributes);
  const isSquareBox = tag === 'rect' && marks.includes('box') && !('rx' in attributes);

  const props = {
    ...(isSquareBox && { rx: BOX_RADIUS }),
    ...(hasArrowhead && { markerEnd: `url(#${getArrowId(idPrefix, tone)})` }),
    ...Object.fromEntries(
      Object.entries(attributes).map(([name, value]) => toProp(name, value, idPrefix)),
    ),
    'data-marks': marks.join(' ') || undefined,
    'data-outlined': hasOutlineMark || isBareLine || undefined,
    'data-tone': ownTone,
  };
  // React allows only one string inside `<title>`.
  if (tag === 'title') return createElement(tag, props, getSvgText(node));

  return createElement(
    tag,
    props,
    ...node.children.map(child => renderNode(child, { hasArrow, hasStroke, idPrefix, tone })),
  );
};

const isDescription = (child: SvgNode | string) =>
  typeof child !== 'string' && child.tag === 'desc';

/**
 * Moves what the author wrote on `<svg>` to a group inside it, so names, colors, and references go
 * through the same code as everywhere else. The arrowheads stay outside and keep their own colors.
 */
const toGroup = (root: SvgNode): SvgNode => ({
  ...root,
  attributes: Object.fromEntries(
    Object.entries(root.attributes).filter(([name]) => !viewportAttributes.includes(name)),
  ),
  children: root.children.filter(child => !isDescription(child)),
  tag: 'g',
});

/**
 * Renders a hand-drawn SVG from the allowed tags. Every id gets a prefix of its own, so drawings in
 * one document cannot use each other's gradients or arrowheads.
 */
export const SvgBlockView = ({ block: { label, note, root, width } }: { block: SvgBlock }) => {
  const idPrefix = `svg${useId().replace(/\W/g, '')}-`;
  const context: DrawingContext = { hasArrow: false, hasStroke: false, idPrefix, tone: 'text' };

  return (
    <>
      <svg
        aria-label={label}
        className={svgDrawingClass}
        preserveAspectRatio={root.attributes.preserveAspectRatio}
        role="img"
        // In `rem`, so the drawing grows together with the text around it.
        style={{ maxWidth: `${width / ROOT_FONT_SIZE}rem` }}
        viewBox={root.attributes.viewBox}
      >
        {/* A description counts for screen readers only as a direct child of `<svg>`. */}
        {root.children.filter(isDescription).map((child, index) => (
          <React.Fragment key={index}>{renderNode(child, context)}</React.Fragment>
        ))}
        {usesArrow(root) ? (
          <defs>
            {tones.map(tone => (
              <marker
                data-tone={tone}
                id={getArrowId(idPrefix, tone)}
                key={tone}
                markerHeight="6"
                markerWidth="6"
                orient="auto-start-reverse"
                refX="4.5"
                refY="3"
                viewBox="0 0 6 6"
              >
                <path d="M2 .5 4.5 3 2 5.5" data-outlined strokeWidth="1" />
              </marker>
            ))}
          </defs>
        ) : null}
        {renderNode(toGroup(root), context)}
      </svg>
      {note ? <ChartNote>{note}</ChartNote> : null}
    </>
  );
};
