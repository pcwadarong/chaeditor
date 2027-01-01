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

export type NumberedItem = {
  description?: string;
  isFocus: boolean;
  title: string;
};

export type ParseResult<TBlock> =
  | { block: TBlock; ok: true }
  | {
      errors: DataBlockError[];
      /** The fence was never written as a block, so it shows as code without the errors. */
      isPlainCode?: boolean;
      ok: false;
    };

/**
 * Everything about a block except how it looks. Kept free of React so `chaeditor/core` can use it.
 */
export type DataBlockDefinition<TBlock extends DataBlockMeta & { type: string }> = {
  /** Section of the syntax guide: one fenced example, then the rules. */
  guide: string;
  /** Fence language tag. */
  language: TBlock['type'];
  /** Any bad line must fail the whole block. */
  parse: (body: string) => ParseResult<TBlock>;
  /** The reader's question this block answers. A new block needs a question no other block has. */
  question: string;
};
