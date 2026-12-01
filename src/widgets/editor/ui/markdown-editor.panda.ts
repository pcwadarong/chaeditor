import { css, cva } from 'styled-system/css';

export const rootRecipe = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '0',
  },
  variants: {
    layout: {
      card: { gap: '4' },
      fill: { height: 'full', minHeight: '0' },
    },
  },
});

export const toolbarWrapRecipe = cva({
  base: {
    minWidth: '0',
    overflowX: 'auto',
    overflowY: 'hidden',
  },
  variants: {
    layout: {
      card: {},
      fill: {
        flex: 'none',
        px: { base: '2', md: '4' },
        py: '1',
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: 'border',
        '& [role="toolbar"]': { pb: '0', gap: '1' },
        '& [role="toolbar"] > *': { gap: '1' },
      },
    },
  },
});

export const bodyRecipe = cva({
  base: {
    display: 'grid',
    minWidth: '0',
  },
  variants: {
    layout: {
      card: { gap: '4' },
      fill: {
        flex: '1',
        minHeight: '0',
        gridTemplateRows: 'minmax(0, 1fr)',
      },
    },
    split: {
      false: { gridTemplateColumns: 'minmax(0, 1fr)' },
      true: {
        gridTemplateColumns: {
          base: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
        },
      },
    },
  },
});

/** Keeps the scrollbar at the edge while a single pane gathers its lines to a readable width. */
const soloPadding = '[max(1rem, calc((100% - 61.25rem) / 2))]';

const cardPaneStyles = {
  height: '[min(70vh,36rem)]',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border',
  borderRadius: '2xl',
  p: '4',
  resize: {
    base: 'none',
    md: 'vertical',
  },
} as const;

export const editorPaneRecipe = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '0',
    minHeight: '0',
    backgroundColor: 'surface',
    overflow: 'hidden',
    overscrollBehaviorY: 'contain',
  },
  variants: {
    layout: {
      card: {
        ...cardPaneStyles,
        _focusWithin: {
          outline: '[2px solid var(--colors-primary)]',
          outlineOffset: '[2px]',
        },
      },
      fill: {},
    },
    solo: { false: {}, true: {} },
  },
  compoundVariants: [
    { css: { '&& > *': { px: '6' } }, layout: 'fill', solo: false },
    { css: { '&& > *': { px: soloPadding } }, layout: 'fill', solo: true },
  ],
});

export const editorHeaderClass = css({
  flex: 'none',
  minWidth: '0',
});

export const previewPaneRecipe = cva({
  base: {
    minWidth: '0',
    minHeight: '0',
    backgroundColor: 'surface',
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
  },
  variants: {
    layout: {
      card: cardPaneStyles,
      fill: { pt: '4', pb: '16' },
    },
    solo: { false: {}, true: {} },
  },
  compoundVariants: [
    {
      css: {
        px: '6',
        borderLeftWidth: { base: '0', md: '1px' },
        borderLeftStyle: 'solid',
        borderLeftColor: 'border',
      },
      layout: 'fill',
      solo: false,
    },
    { css: { px: soloPadding }, layout: 'fill', solo: true },
  ],
});

export const editorTextareaRecipe = cva({
  base: {
    flex: '1',
    width: 'full',
    minHeight: '0',
    borderWidth: '0',
    borderRadius: '[0px]',
    backgroundColor: 'transparent',
    resize: 'none',
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    fontFamily: 'mono',
    _hover: {
      borderColor: 'transparent',
    },
    _focusVisible: {
      outline: 'none',
    },
  },
  variants: {
    layout: {
      card: { px: '0', py: '0' },
      fill: {
        // The shared textarea shell also sets these, so raise specificity instead of relying on
        // the order atomic classes happen to be emitted in.
        '&&': {
          pt: '4',
          pb: '16',
          borderWidth: '0',
          borderRadius: '[0px]',
          resize: 'none',
          _focusVisible: {
            outline: '[none]',
            boxShadow: '[inset 2px 0 0 var(--colors-primary)]',
          },
        },
      },
    },
  },
});

export const emptyPreviewClass = css({
  margin: '0',
  fontSize: 'sm',
  color: 'muted',
});

export const mobilePaneTabListClass = css({
  display: {
    base: 'flex',
    md: 'none',
  },
  gap: '2',
});

export const mobilePaneTabRecipe = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    minWidth: '0',
    flex: '1',
    borderRadius: 'full',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'border',
    backgroundColor: 'surface',
    px: '4',
    py: '2.5',
    fontSize: 'sm',
    fontWeight: 'semibold',
    color: 'muted',
    transition: 'common',
  },
  variants: {
    active: {
      true: {
        borderColor: 'primary',
        color: 'text',
      },
      false: {},
    },
  },
});

export const tabIconClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
});
