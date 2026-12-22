export type DataBlockLanguage = 'compare' | 'flow' | 'sequence' | 'steps';

/** A parse problem. `line` is 1-based and counts from the first line inside the fence. */
export type DataBlockError = {
  line: number;
  message: string;
};

/** Headers every block accepts. `color` is a preset name, and the theme color applies without it. */
export type DataBlockMeta = {
  color?: string;
  title?: string;
};

export type SequenceMessage = {
  from: string;
  isFocus: boolean;
  isResponse: boolean;
  label: string;
  to: string;
  type: 'message';
};

export type SequenceNote = {
  actor: string;
  lines: { isFocus: boolean; text: string }[];
  type: 'note';
};

export type SequenceBlock = DataBlockMeta & {
  actors: string[];
  steps: (SequenceMessage | SequenceNote)[];
  type: 'sequence';
};

export type NumberedItem = {
  description?: string;
  isFocus: boolean;
  title: string;
};

export type StepsBlock = DataBlockMeta & {
  items: NumberedItem[];
  loop?: string;
  type: 'steps';
};

export type FlowBlock = DataBlockMeta & {
  stages: string[];
  type: 'flow';
};

export type CompareBlock = DataBlockMeta & {
  columns: { items: NumberedItem[]; name: string }[];
  type: 'compare';
};

export type DataBlock = CompareBlock | FlowBlock | SequenceBlock | StepsBlock;

export type DataBlockParseResult<TBlock extends DataBlock = DataBlock> =
  | { block: TBlock; ok: true }
  | { errors: DataBlockError[]; ok: false };
