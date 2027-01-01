import { css } from 'styled-system/css';
import type { SystemStyleObject } from 'styled-system/types';

import {
  CHAEDITOR_THEME_DEFAULTS,
  CHAEDITOR_THEME_VARIABLES,
} from '@/entities/editor-core/model/theme-contract';

/* The full `SystemStyleObject` is too large a union for TypeScript to spread into a recipe. */
type DisabledStyle = Pick<SystemStyleObject, '_disabled'>;
type FocusVisibleStyle = Pick<SystemStyleObject, '_focusVisible'>;

/**
 * Shared focus ring for interactive primitives.
 *
 * Spread it at the top level of a style, or pass it to `css()` next to another `_focusVisible`.
 * Panda does not read plain objects from other files, so the condition has to stay inside this
 * `css.raw` call for its rules to reach the stylesheet.
 */
export const focusVisibleStyle: FocusVisibleStyle = css.raw({
  _focusVisible: {
    outlineColor: 'focusRing',
    outlineOffset: '[2px]',
    outlineStyle: 'solid',
    outlineWidth: '[2px]',
  },
});

/**
 * Shared focus ring for fields, which also color their border. Used like `focusVisibleStyle`.
 */
export const focusVisibleFieldStyle: FocusVisibleStyle = css.raw({
  _focusVisible: {
    borderColor: 'primary',
    outlineColor: 'focusRing',
    outlineOffset: '[2px]',
    outlineStyle: 'solid',
    outlineWidth: '[2px]',
  },
});

/**
 * Shared disabled state for form-like primitives.
 *
 * Spread it at the top level of a style, for the same reason as `focusVisibleStyle`. `_disabled` also matches `aria-disabled="true"`.
 */
export const disabledFieldStyle: DisabledStyle = css.raw({
  _disabled: {
    cursor: 'not-allowed',
    opacity: 0.56,
  },
});

/**
 * Shared disabled state for button-like primitives. Used like `disabledFieldStyle`.
 */
export const disabledButtonStyle: DisabledStyle = css.raw({
  _disabled: {
    cursor: 'not-allowed',
    opacity: 0.48,
    pointerEvents: 'none',
  },
});

export const overlayBackdropColor =
  `[var(${CHAEDITOR_THEME_VARIABLES.overlayBackdrop},${CHAEDITOR_THEME_DEFAULTS.light.overlayBackdrop})]` as const;

export const overlayBackdropStyleValue = `var(${CHAEDITOR_THEME_VARIABLES.overlayBackdrop},${CHAEDITOR_THEME_DEFAULTS.light.overlayBackdrop})`;
