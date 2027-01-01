/**
 * Returns the part of a Panda class that names its conditions and property, such as `hover:px` for
 * `hover:px_3`. Underscores inside `[...]` belong to an arbitrary selector or value.
 */
const getPropertyKey = (className: string) => {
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
 * Lists the classes that set the same property under the same conditions. When an element has two,
 * the stylesheet order of the host application decides which one applies.
 */
export const findOverlappingClasses = (className: string) => {
  const classesByProperty = new Map<string, string[]>();

  for (const name of new Set(className.split(/\s+/).filter(Boolean))) {
    const key = getPropertyKey(name);
    classesByProperty.set(key, [...(classesByProperty.get(key) ?? []), name]);
  }

  return [...classesByProperty.values()].filter(names => names.length > 1);
};
