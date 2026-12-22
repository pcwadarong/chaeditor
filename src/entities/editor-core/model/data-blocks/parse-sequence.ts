import {
  checkLabelLength,
  readDataBlockSource,
  toParseResult,
} from '@/entities/editor-core/model/data-blocks/read-source';
import type {
  DataBlockError,
  DataBlockParseResult,
  SequenceBlock,
} from '@/entities/editor-core/model/data-blocks/types';

const MIN_ACTORS = 2;
const MAX_ACTORS = 5;
const messagePattern = /^([^:]+?)\s*(-->|->)\s*([^:]+?)\s*:\s*(.+)$/;
const notePattern = /^([^:]+?)\s*:\s*(.+)$/;
const expectedLine = '"A -> B: label", "A --> B: label", or "A: note"';

/**
 * Parses the `actors:` header into column names.
 */
const parseActorList = (value: string, line: number, errors: DataBlockError[]) => {
  const actors = value.split(',').map(actor => actor.trim());

  actors.forEach((actor, index) => {
    if (!actor) {
      errors.push({ line, message: '"actors:" has an empty name' });
    } else if (actor.includes(':') || actor.includes('->')) {
      errors.push({ line, message: `actor "${actor}" cannot contain ":" or "->"` });
    } else if (actors.indexOf(actor) !== index) {
      errors.push({ line, message: `actor "${actor}" is listed twice` });
    }
  });

  return actors;
};

/**
 * Parses a `sequence` block: who sends what to whom.
 */
export const parseSequence = (body: string): DataBlockParseResult<SequenceBlock> => {
  const { describeUnexpectedLine, errors, headers, lines, meta } = readDataBlockSource({
    body,
    headerKeys: ['actors'],
  });
  const listedActors = headers.actors
    ? parseActorList(headers.actors.value, headers.actors.line, errors)
    : null;
  const firstUseByActor = new Map<string, number>();
  const messagingActors = new Set<string>();
  const steps: SequenceBlock['steps'] = [];

  /**
   * Records an actor and rejects names missing from `actors:`, which are usually typos.
   */
  const useActor = (actor: string, line: number) => {
    if (listedActors && !listedActors.includes(actor)) {
      errors.push({ line, message: `"${actor}" is not listed in "actors:"` });
    }
    if (!firstUseByActor.has(actor)) firstUseByActor.set(actor, line);
  };

  lines.forEach(({ isFocus, number, text }) => {
    const [, from, arrow, to, label] = text.match(messagePattern) ?? [];

    if (from) {
      // A leading ">" is what remains of Mermaid's "->>" and "-->>".
      if (from.includes('->') || to.includes('->') || to.startsWith('>')) {
        errors.push({ line: number, message: `expected ${expectedLine}` });
        return;
      }
      if (from === to) {
        errors.push({
          line: number,
          message: `"${from}" sends to itself, write a note instead: "${from}: ${label}"`,
        });
        return;
      }

      checkLabelLength(label, number, errors);
      [from, to].forEach(actor => {
        useActor(actor, number);
        messagingActors.add(actor);
      });
      steps.push({ from, isFocus, isResponse: arrow === '-->', label, to, type: 'message' });
      return;
    }

    const [, actor, note] = text.match(notePattern) ?? [];

    if (!actor || actor.includes('->')) {
      errors.push({ line: number, message: describeUnexpectedLine(text, expectedLine) });
      return;
    }

    checkLabelLength(note, number, errors);
    useActor(actor, number);

    const previousStep = steps.at(-1);

    if (previousStep?.type === 'note' && previousStep.actor === actor) {
      previousStep.lines.push({ isFocus, text: note });
    } else {
      steps.push({ actor, lines: [{ isFocus, text: note }], type: 'note' });
    }
  });

  const actors = listedActors ?? [...firstUseByActor.keys()];
  const actorsLine = headers.actors?.line ?? lines[0]?.number ?? 1;

  if (lines.length > 0 && (actors.length < MIN_ACTORS || actors.length > MAX_ACTORS)) {
    errors.push({
      line: actorsLine,
      message: `${actors.length} actors, a sequence needs ${MIN_ACTORS} to ${MAX_ACTORS}`,
    });
  }

  if (listedActors) {
    listedActors
      .filter(actor => actor && !firstUseByActor.has(actor))
      .forEach(actor => {
        errors.push({ line: actorsLine, message: `actor "${actor}" is listed but never used` });
      });
  } else {
    // Without "actors:", a misspelled header or name would silently become its own column.
    firstUseByActor.forEach((line, actor) => {
      if (messagingActors.has(actor)) return;

      errors.push({
        line,
        message: `"${actor}" never sends or receives a message, add it to "actors:" if this is intended`,
      });
    });
  }

  return toParseResult({ ...meta, actors, steps, type: 'sequence' }, errors);
};
