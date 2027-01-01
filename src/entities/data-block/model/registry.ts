import { barsDefinition } from '@/entities/data-block/blocks/bars/definition';
import { branchDefinition } from '@/entities/data-block/blocks/branch/definition';
import { compareDefinition } from '@/entities/data-block/blocks/compare/definition';
import { flowDefinition } from '@/entities/data-block/blocks/flow/definition';
import { sequenceDefinition } from '@/entities/data-block/blocks/sequence/definition';
import { shareDefinition } from '@/entities/data-block/blocks/share/definition';
import { statsDefinition } from '@/entities/data-block/blocks/stats/definition';
import { stepsDefinition } from '@/entities/data-block/blocks/steps/definition';
import { svgDefinition } from '@/entities/data-block/blocks/svg/definition';
import { trendDefinition } from '@/entities/data-block/blocks/trend/definition';
import type { DataBlockDefinition, ParseResult } from '@/entities/data-block/model/types';

/** Every data block, in the order the syntax guide lists them. */
export const dataBlockDefinitions = [
  sequenceDefinition,
  stepsDefinition,
  flowDefinition,
  compareDefinition,
  branchDefinition,
  barsDefinition,
  trendDefinition,
  shareDefinition,
  statsDefinition,
  svgDefinition,
] as const;

type BlockOf<TDefinition> = TDefinition extends DataBlockDefinition<infer TBlock> ? TBlock : never;

export type DataBlock = BlockOf<(typeof dataBlockDefinitions)[number]>;
export type DataBlockLanguage = DataBlock['type'];
export type DataBlockParseResult<TBlock extends DataBlock = DataBlock> = ParseResult<TBlock>;

const findDefinition = (language: string) =>
  dataBlockDefinitions.find(definition => definition.language === language);

/** Fence language tags that render as data blocks. */
export const DATA_BLOCK_LANGUAGES: DataBlockLanguage[] = dataBlockDefinitions.map(
  definition => definition.language,
);

/** The reader's question each block answers, in guide order. */
export const DATA_BLOCK_QUESTIONS: { language: DataBlockLanguage; question: string }[] =
  dataBlockDefinitions.map(({ language, question }) => ({ language, question }));

/**
 * Returns the example of a block from the syntax guide, with its fences.
 */
export const getDataBlockExample = (language: DataBlockLanguage) =>
  findDefinition(language)?.guide.match(/^```[\s\S]*?^```/m)?.[0] ?? '';

/**
 * Checks whether a fence language tag belongs to a data block.
 */
export const isDataBlockLanguage = (language: string): language is DataBlockLanguage =>
  findDefinition(language) !== undefined;

/**
 * Parses the text inside a data block fence. Any bad line fails the whole block.
 */
export const parseDataBlock = (language: DataBlockLanguage, body: string): DataBlockParseResult => {
  const definition = findDefinition(language);

  if (!definition) throw new Error(`"${language}" is not a data block language`);

  return definition.parse(body);
};
