import type { SvgSourceElement } from '@/entities/data-block/blocks/svg/parse-svg';

const svgMarks = [
  'box',
  'line',
  'arrow',
  'dash',
  'thick',
  'accent',
  'sub',
  'bold',
  'small',
  'big',
  'mid',
  'end',
] as const;

/** A style name written in `class`. */
export type SvgMark = (typeof svgMarks)[number];

export type SvgNode = {
  attributes: Record<string, string>;
  children: (SvgNode | string)[];
  marks: SvgMark[];
  tag: string;
};

const shapeTags = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'];
const textTags = ['text', 'tspan'];
const definitionTags = ['defs', 'marker', 'linearGradient', 'radialGradient', 'stop', 'clipPath'];
const allowedTags = new Set([
  'svg',
  'g',
  'title',
  'desc',
  ...shapeTags,
  ...textTags,
  ...definitionTags,
]);
const textParents = new Set([...textTags, 'title', 'desc']);

const paintAttributes = ['fill', 'stroke', 'stop-color'];
// Line widths, dashes, and fonts are missing on purpose. Their names in `class` set them.
const allowedAttributes = new Set([
  ...paintAttributes,
  ...['id', 'transform', 'opacity', 'fill-opacity', 'stroke-opacity', 'stop-opacity'],
  ...['x', 'y', 'x1', 'y1', 'x2', 'y2', 'dx', 'dy', 'width', 'height', 'd', 'points', 'pathLength'],
  ...['cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'fr', 'offset', 'rotate'],
  ...['viewBox', 'preserveAspectRatio', 'fill-rule', 'clip-rule', 'clip-path', 'clipPathUnits'],
  ...['text-anchor', 'dominant-baseline'],
  ...['gradientUnits', 'gradientTransform', 'spreadMethod'],
  ...['marker-start', 'marker-mid', 'marker-end'],
  ...['markerWidth', 'markerHeight', 'markerUnits', 'refX', 'refY', 'orient'],
]);
const textColorAttributes = new Set([
  'fill',
  'stroke',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
]);

const colorPattern =
  /^(?:[a-z]+|#[\da-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([\w\s.,%/+-]*\))$/i;
const localReferencePattern = /^url\(\s*(['"]?)#([^\s()'"#]+)\1\s*\)$/;
const idPattern = /^[^\s()'"#]+$/;

/**
 * Returns the value to keep, or `null`. A `url()` can only point at an id, never at an address.
 */
const sanitizeValue = (name: string, rawValue: string) => {
  const value = rawValue.trim();

  if (/url\s*\(/i.test(value)) {
    const id = value.match(localReferencePattern)?.[2];

    return id ? `url(#${id})` : null;
  }
  if (paintAttributes.includes(name)) return colorPattern.test(value) ? value : null;
  if (name === 'id') return idPattern.test(value) ? value : null;

  return value;
};

/**
 * Keeps the allowed tags and attributes and drops the rest without an error, so a drawing exported
 * from another tool still works. A dropped tag takes its content with it.
 */
export const sanitizeSvg = ({ attributes, children, tag }: SvgSourceElement): SvgNode => {
  const isText = textTags.includes(tag);
  const names = new Set(attributes.class?.split(/\s+/));

  // One color per element, so the order of the names does not matter.
  if (names.has('accent')) names.delete('sub');

  return {
    attributes: Object.fromEntries(
      Object.entries(attributes).flatMap(([name, rawValue]) => {
        if (!allowedAttributes.has(name) || (isText && textColorAttributes.has(name))) return [];

        const value = sanitizeValue(name, rawValue);

        return value === null ? [] : [[name, value]];
      }),
    ),
    children: children.flatMap<SvgNode | string>(child => {
      if (typeof child === 'string') return textParents.has(tag) ? [child] : [];

      return allowedTags.has(child.tag) ? [sanitizeSvg(child)] : [];
    }),
    marks: svgMarks.filter(mark => names.has(mark)),
    tag,
  };
};

/**
 * Checks whether anything is left to see. Shapes inside definitions do not count.
 */
export const hasVisibleShape = ({ children, tag }: SvgNode): boolean => {
  if (definitionTags.includes(tag)) return false;
  if (shapeTags.includes(tag) || tag === 'text') return true;

  return children.some(child => typeof child !== 'string' && hasVisibleShape(child));
};

/**
 * Joins the text inside an element into one line.
 */
export const getSvgText = ({ children }: SvgNode): string =>
  children
    .map(child => (typeof child === 'string' ? child : getSvgText(child)))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
