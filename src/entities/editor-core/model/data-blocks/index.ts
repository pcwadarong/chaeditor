import { parseCompare } from '@/entities/editor-core/model/data-blocks/parse-compare';
import { parseFlow } from '@/entities/editor-core/model/data-blocks/parse-flow';
import { parseSequence } from '@/entities/editor-core/model/data-blocks/parse-sequence';
import { parseSteps } from '@/entities/editor-core/model/data-blocks/parse-steps';
import type {
  DataBlockLanguage,
  DataBlockParseResult,
} from '@/entities/editor-core/model/data-blocks/types';

const dataBlockParsers: Record<DataBlockLanguage, (body: string) => DataBlockParseResult> = {
  compare: parseCompare,
  flow: parseFlow,
  sequence: parseSequence,
  steps: parseSteps,
};

/** Fence language tags that render as data blocks. */
export const DATA_BLOCK_LANGUAGES = Object.keys(dataBlockParsers) as DataBlockLanguage[];

/**
 * Checks whether a fence language tag belongs to a data block.
 */
export const isDataBlockLanguage = (language: string): language is DataBlockLanguage =>
  Object.hasOwn(dataBlockParsers, language);

/**
 * Parses the text inside a data block fence. Any bad line fails the whole block.
 */
export const parseDataBlock = (language: DataBlockLanguage, body: string): DataBlockParseResult =>
  dataBlockParsers[language](body);
