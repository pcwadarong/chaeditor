import { dataBlockDefinitions } from '@/entities/data-block/model/registry';

const questionRows = dataBlockDefinitions.map(
  ({ language, question }) => `| ${question} | \`${language}\` |`,
);
const sections = dataBlockDefinitions.map(({ guide, language }) => `## ${language}\n\n${guide}\n`);

/**
 * Data block syntax, written to be pasted alone into a model prompt.
 * Every fenced example is parsed by a unit test, so the guide cannot drift from the parsers.
 */
export const DATA_BLOCK_SYNTAX_GUIDE = `# Data blocks

A data block is a fenced code block that chaeditor draws as a diagram. Pick one by the question the reader has. If plain text or a table answers it, do not use a block.

| Reader's question | Block |
| --- | --- |
${questionRows.join('\n')}

## Rules for every block

- Write one item per line. Labels can be in any language. Do not use Markdown or HTML inside a block. \`svg\` is the one block that holds a tag instead of lines, so \`! \`, \`%%\`, and the line limit do not apply to its drawing.
- \`title: text\` is optional and goes before the first content line, like every other \`key: value\` header.
- \`color: name\` is optional and sets the color of the block: red, orange, yellow, green, blue, purple, or gray. Without it, the block uses the theme color. Use one color for one meaning across a document. Charts that give each part its own color ignore it.
- Start one line with \`! \` to highlight it. Only one line per block, and not in \`flow\`. Charts with \`series:\` highlight a name instead of a line.
- Blank lines are ignored. A line starting with \`%%\` is a comment.
- A text can be up to 120 characters. A block can have up to 40 content lines.
- If one line is wrong, the whole block is shown as source text with an error.

${sections.join('\n')}`;
