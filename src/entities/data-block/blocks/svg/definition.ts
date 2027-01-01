import { parseSvg } from '@/entities/data-block/blocks/svg/parse-svg';
import {
  getSvgText,
  hasVisibleShape,
  sanitizeSvg,
  type SvgNode,
} from '@/entities/data-block/blocks/svg/sanitize-svg';
import {
  readDataBlockSource,
  toFailure,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type {
  DataBlockDefinition,
  DataBlockError,
  DataBlockMeta,
  ParseResult,
} from '@/entities/data-block/model/types';

export type SvgBlock = DataBlockMeta & {
  /** Name of the drawing for screen readers. */
  label: string;
  note?: string;
  root: SvgNode;
  type: 'svg';
  /** Width in the `viewBox`, which is the largest size the drawing is shown at. */
  width: number;
};

const SVG_PLACEHOLDER = '<svg>';
const nameHeaderPattern = /^\s*(?:title|note):/m;

/**
 * Splits the drawing from the headers and replaces it with one line, so the shared reader applies
 * its rules to the headers without reading the drawing as content lines.
 */
const splitDrawing = (body: string) => {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex(line => line.trimStart().startsWith('<'));

  if (start === -1) return { drawing: null, headerBody: body };

  const lastTagLine = lines.reduce(
    (last, line, index) => (line.trimEnd().endsWith('>') ? index : last),
    start,
  );

  return {
    drawing: { line: start + 1, source: lines.slice(start, lastTagLine + 1).join('\n') },
    headerBody: lines
      .map((line, index) => {
        if (index === start) return SVG_PLACEHOLDER;

        return index > start && index <= lastTagLine ? '' : line;
      })
      .join('\n'),
  };
};

/**
 * Reads the width of the drawing from its `viewBox`.
 */
const readWidth = (viewBox: string | undefined, line: number, errors: DataBlockError[]) => {
  const numbers =
    viewBox
      ?.trim()
      .split(/[\s,]+/)
      .map(Number) ?? [];
  const [, , width, height] = numbers;

  if (numbers.length === 4 && numbers.every(Number.isFinite) && width > 0 && height > 0) {
    return width;
  }

  errors.push({ line, message: '<svg> needs a size, such as viewBox="0 0 360 200"' });

  return 0;
};

/**
 * Parses an `svg` block: a hand-drawn `<svg>` under a `title:` or a `note:`.
 *
 * Without either, the fence is code, as it was before this block existed.
 */
const parseSvgBlock = (body: string): ParseResult<SvgBlock> => {
  const { drawing, headerBody } = splitDrawing(body);

  if (!nameHeaderPattern.test(headerBody)) {
    return {
      errors: [
        {
          line: 1,
          message:
            'without "title:" or "note:" this stays code. Add one to draw it, or write ```xml for code',
        },
      ],
      isPlainCode: true,
      ok: false,
    };
  }

  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource({
    body: headerBody,
    headerKeys: ['note'],
    trailingKeys: ['note'],
  });
  const note = headers.note?.value;

  lines
    .filter(({ text }) => text !== SVG_PLACEHOLDER)
    .forEach(({ number, text }) => {
      errors.push({
        line: number,
        message: describeUnexpectedLine(text, 'one <svg> tag and nothing else'),
      });
    });

  const svg = drawing && parseSvg(drawing.source, drawing.line);

  if (!svg?.ok) return toFailure(svg ? [...errors, svg.error] : errors);

  const width = readWidth(svg.root.attributes.viewBox, svg.root.line, errors);
  const root = sanitizeSvg(svg.root);
  const innerTitle = root.children.find(
    (child): child is SvgNode => typeof child !== 'string' && child.tag === 'title',
  );

  if (!hasVisibleShape(root)) {
    errors.push({ line: svg.root.line, message: 'nothing to draw, add a shape or a text' });
  }

  return toParseResult(
    {
      ...meta,
      label: (innerTitle && getSvgText(innerTitle)) || meta.title || note || '',
      note,
      // The name is on the drawing already. Left here, browsers also show it as a tooltip.
      root: { ...root, children: root.children.filter(child => child !== innerTitle) },
      type: 'svg',
      width,
    },
    errors,
  );
};

export const svgDefinition: DataBlockDefinition<SvgBlock> = {
  language: 'svg',
  question: 'What does this shape, position, or movement look like?',
  guide: `\`\`\`svg
title: The desk gets more light next to the window
note: The dashed line is how far the sun reaches at noon
<svg viewBox="0 0 360 160">
  <rect class="box" x="20" y="20" width="320" height="120" />
  <line class="sub thick" x1="20" y1="45" x2="20" y2="115" />
  <text class="sub small" x="30" y="84">Window</text>
  <line class="dash sub" x1="170" y1="20" x2="170" y2="140" />
  <rect class="box sub" x="260" y="60" width="60" height="40" />
  <text class="sub small mid" x="290" y="84">Before</text>
  <path class="arrow" d="M250 80H160" />
  <rect class="box accent" x="90" y="60" width="60" height="40" />
  <text class="accent bold small mid" x="120" y="84">Desk</text>
</svg>
\`\`\`

- Use it only for what has to be seen to be understood: a shape, a position, coordinates, or the spacing of a movement over time. For an order use \`steps\` or \`sequence\`, and for comparing amounts use \`bars\`, before drawing your own.
- Write \`title:\`, \`note:\`, or both, then one \`<svg>\` tag. \`note:\` is printed under the drawing. Without either, the fence stays code. To show SVG code on purpose, use the language \`xml\`.
- Screen readers read \`title:\` as the name of the drawing, or \`note:\` without it. A \`<title>\` directly inside \`<svg>\` replaces that name.
- \`viewBox\` is required. Make it 360 wide, so the text stays readable on a phone. The drawing shrinks with the page and never grows past that width. Text does not wrap, so keep it inside the \`viewBox\`.
- Put only short names and numbers in the drawing. Write explanations in the text of the document.
- Choose colors and sizes only by name, in \`class\`. Names can be combined, and a name on \`<g>\` or \`<svg>\` applies to everything inside.
  - Shapes: \`box\` (outlined shape), \`line\`, \`arrow\` (arrowhead at the end), \`dash\`, \`thick\`. Without one of these a shape is filled.
  - Colors: none (dark gray lines and shapes, text in the text color), \`sub\` (lighter gray), \`accent\` (the color of the block). Use \`accent\` for the one thing to look at.
  - Text: \`bold\`, \`small\`, \`big\`, \`mid\` (centered on \`x\`), \`end\` (ends at \`x\`).
- \`fill\` and \`stroke\` with a color value work on shapes, but use them only to show a real color, such as wallpaper. They do not change in dark mode. The color of text cannot be set, so keep text off those shapes.
- Allowed tags: svg, g, path, rect, circle, ellipse, line, polyline, polygon, text, tspan, defs, marker, linearGradient, radialGradient, stop, clipPath, title, desc. Everything else is removed, including \`style\`, scripts, images, links, animations, fonts, line widths, and outside addresses.`,
  parse: parseSvgBlock,
};
