import { css } from 'styled-system/css';
import type { SystemStyleObject } from 'styled-system/types';

import {
  CHAEDITOR_THEME_DEFAULTS,
  CHAEDITOR_THEME_VARIABLES,
} from '@/entities/editor-core/model/theme-contract';

/* The full `SystemStyleObject` is too large a union for TypeScript to spread into a recipe. */
type DisabledStyle = Pick<SystemStyleObject, '_disabled'>;

/**
 * Shared focus-visible ring for interactive primitives.
 */
export const focusVisibleRingStyles = {
  outlineColor: 'focusRing',
  outlineOffset: '[2px]',
  outlineStyle: 'solid',
  outlineWidth: '[2px]',
} as const;

/**
 * Shared disabled state for form-like primitives.
 *
 * Spread it at the top level of a style. Panda does not read plain objects from other files, so
 * `_disabled` has to stay inside this `css.raw` call for its rules to reach the stylesheet.
 * `_disabled` also matches `aria-disabled="true"`.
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

/**
 * Shared hover background for primary actions. Hosts can override it through the
 * public theme variable contract, while the package falls back to the current
 * primary token if no host value is provided.
 */
export const primaryHoverBackground =
  `[var(${CHAEDITOR_THEME_VARIABLES.primaryHover},var(--colors-primary))]` as const;

export const overlayBackdropColor =
  `[var(${CHAEDITOR_THEME_VARIABLES.overlayBackdrop},${CHAEDITOR_THEME_DEFAULTS.light.overlayBackdrop})]` as const;

export const overlayBackdropStyleValue = `var(${CHAEDITOR_THEME_VARIABLES.overlayBackdrop},${CHAEDITOR_THEME_DEFAULTS.light.overlayBackdrop})`;
