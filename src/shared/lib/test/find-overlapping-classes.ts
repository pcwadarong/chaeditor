import { getClassPropertyKey } from '@/shared/lib/styles/override-classes';

/**
 * Lists the classes that set the same property under the same conditions. When an element has two,
 * the stylesheet order of the host application decides which one applies.
 */
export const findOverlappingClasses = (className: string) => {
  const classesByProperty = new Map<string, string[]>();

  for (const name of new Set(className.split(/\s+/).filter(Boolean))) {
    const key = getClassPropertyKey(name);
    classesByProperty.set(key, [...(classesByProperty.get(key) ?? []), name]);
  }

  return [...classesByProperty.values()].filter(names => names.length > 1);
};
