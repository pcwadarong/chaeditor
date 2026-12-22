import {
  checkLabelLength,
  readDataBlockSource,
  toParseResult,
} from '@/entities/data-block/model/read-source';
import type {
  DataBlockDefinition,
  DataBlockMeta,
  ParseResult,
} from '@/entities/data-block/model/types';

export type FlowBlock = DataBlockMeta & {
  stages: string[];
  type: 'flow';
};

const MIN_STAGES = 2;
const MAX_STAGES = 7;

/**
 * Parses a `flow` block: one line of stage names joined by `->`.
 */
const parseFlow = (body: string): ParseResult<FlowBlock> => {
  const { errors, lines, meta } = readDataBlockSource({ body });
  const stages = (lines[0]?.text ?? '').split(/\s+->\s+/).map(stage => stage.trim());

  lines
    .filter(line => line.isFocus)
    .forEach(({ number }) => {
      errors.push({ line: number, message: 'a flow cannot highlight a stage, remove "!"' });
    });

  if (lines.length > 1) {
    errors.push({ line: lines[1].number, message: 'write all stages on one line' });
  }

  if (lines.length > 0) {
    const [{ number }] = lines;

    if (stages.some(stage => !stage || stage.includes('->'))) {
      errors.push({ line: number, message: 'expected "Stage -> Stage -> Stage"' });
    } else if (stages.length < MIN_STAGES || stages.length > MAX_STAGES) {
      errors.push({
        line: number,
        message: `${stages.length} stages, a flow needs ${MIN_STAGES} to ${MAX_STAGES}`,
      });
    }

    stages.forEach(stage => checkLabelLength(stage, number, errors));
  }

  return toParseResult({ ...meta, stages, type: 'flow' }, errors);
};

export const flowDefinition: DataBlockDefinition<FlowBlock> = {
  language: 'flow',
  question: 'What are the stage names, in order?',
  guide: `\`\`\`flow
Browse -> Move in -> Live -> Move out -> Browse again
\`\`\`

- One line, 2 to 7 stages joined by \` -> \`. Use \`steps\` when a stage needs a description.`,
  parse: parseFlow,
};
