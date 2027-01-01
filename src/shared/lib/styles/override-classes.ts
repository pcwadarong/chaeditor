/**
 * Returns the part of a Panda class that names its conditions and property, such as `hover:px` for
 * `hover:px_3`. Underscores inside `[...]` belong to an arbitrary selector or value.
 */
export const getClassPropertyKey = (className: string) => {
  let depth = 0;

  for (let index = 0; index < className.length; index += 1) {
    const character = className[index];

    if (character === '[') depth += 1;
    else if (character === ']') depth -= 1;
    else if (character === '_' && depth === 0) return className.slice(0, index);
  }

  return className;
};

/**
 * Joins the classes of a primitive with the ones its caller passes, and leaves out each base class
 * whose property the caller also sets.
 *
 * `cx` would keep both, and then the stylesheet order of the host application picks the winner.
 * Classes that are not from Panda pass through untouched. A shorthand does not replace its
 * longhands: `p_0` leaves `px_3` in place, so callers set `px` and `py`.
 *
 * @example
 * overrideClasses('px_3 c_text', 'px_0'); // 'c_text px_0'
 */
export const overrideClasses = (base = '', override = '') => {
  const overrideNames = override.split(/\s+/).filter(Boolean);
  if (overrideNames.length === 0) return base;

  const overriddenKeys = new Set(overrideNames.map(getClassPropertyKey));
  const baseNames = base
    .split(/\s+/)
    .filter(name => name && !overriddenKeys.has(getClassPropertyKey(name)));

  return [...baseNames, ...overrideNames].join(' ');
};
