import type { DataBlockError } from '@/entities/data-block/model/types';

export type SvgSourceElement = {
  attributes: Record<string, string>;
  children: (SvgSourceElement | string)[];
  line: number;
  tag: string;
};

type ParseSvgResult =
  | { error: DataBlockError; ok: false }
  /** `lastLine` is the line the tag closes on. */
  | { lastLine: number; ok: true; root: SvgSourceElement };

const MAX_DEPTH = 30;
// In order: what is skipped (comments, prolog, scripts, and styles), a closing tag, an opening tag
// with quoted attributes, and text. Scripts and styles go here because they can contain "<".
const tokenPattern =
  /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(script|style)\b(?:[^>]*[^>/])?>[\s\S]*?<\/\1\s*>|<\/([\w:.-]+)\s*>|<([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/iy;
const attributePattern = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const namedEntities = new Map([
  ['amp', '&'],
  ['apos', "'"],
  ['gt', '>'],
  ['lt', '<'],
  ['quot', '"'],
]);

const decodeEntities = (text: string) =>
  text.replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (entity, decimal, hex, name) => {
    if (name) return namedEntities.get(name) ?? entity;

    const code = decimal ? Number(decimal) : Number.parseInt(hex, 16);

    return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });

const readAttributes = (source: string) =>
  Object.fromEntries(
    Array.from(source.matchAll(attributePattern), ([, name, double, single]) => [
      name,
      decodeEntities(double ?? single),
    ]),
  );

const describeBrokenTag = (rest: string) => {
  const tag = rest.match(/^<([A-Za-z][\w:.-]*)/)?.[1];

  return tag
    ? `<${tag}> is not complete, write every attribute as name="value" and end it with ">"`
    : 'unexpected "<", write "&lt;" for the character';
};

/**
 * Reads one `<svg>` tag into plain objects and stops where it closes. `firstLine` is the line
 * `source` starts at.
 *
 * Written by hand because `DOMParser` is missing on the server, and the server and the browser must
 * give the same drawing.
 */
export const parseSvg = (source: string, firstLine: number): ParseSvgResult => {
  const openElements: SvgSourceElement[] = [];
  let root: SvgSourceElement | null = null;
  let line = firstLine;
  let index = 0;

  const fail = (message: string, errorLine = line): ParseSvgResult => ({
    error: { line: errorLine, message },
    ok: false,
  });

  while (index < source.length) {
    tokenPattern.lastIndex = index;
    const token = tokenPattern.exec(source);

    if (!token) return fail(describeBrokenTag(source.slice(index)));

    const [raw, , closingTag, openingTag, attributeSource = '', selfClosing, text] = token;
    const parent = openElements.at(-1);

    if (closingTag) {
      if (parent?.tag !== closingTag) {
        return fail(
          parent
            ? `expected </${parent.tag}>, found </${closingTag}>`
            : `unexpected </${closingTag}>`,
        );
      }
      openElements.pop();
    } else if (openingTag) {
      const element = {
        attributes: readAttributes(attributeSource),
        children: [],
        line,
        tag: openingTag,
      };

      if (!root && openingTag !== 'svg') return fail(`expected <svg>, found <${openingTag}>`);

      root ??= element;
      parent?.children.push(element);
      if (!selfClosing) openElements.push(element);
      if (openElements.length > MAX_DEPTH) {
        return fail(`tags are nested more than ${MAX_DEPTH} deep`);
      }
    } else if (text) {
      if (parent) parent.children.push(decodeEntities(text));
      else if (text.trim()) return fail('expected <svg>, found text');
    }

    line += raw.split('\n').length - 1;
    index += raw.length;

    if (root && openElements.length === 0) {
      const [restOfLine] = source.slice(index).split('\n', 1);

      return restOfLine.replace(/<!--.*?-->/g, '').trim()
        ? fail('only one <svg> tag fits in a block')
        : { lastLine: line, ok: true, root };
    }
  }

  const unclosed = openElements.at(-1);

  return unclosed
    ? fail(`<${unclosed.tag}> is never closed`, unclosed.line)
    : fail('expected one <svg> tag');
};
