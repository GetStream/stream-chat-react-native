/** Whether `value` is an object literal or `Object.create(null)`, not an array or a class instance. */
export const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

/**
 * Merges `overrides` over `parent` through plain objects only, so class instances, functions and
 * arrays are replaced by reference. Only keys present in `parent` are read, `undefined` keeps the
 * parent's value and `null` turns it into `undefined`. Unchanged objects are returned as is.
 */
export const mergeOverrides = <T>(parent: T, overrides: unknown): T => {
  if (!isPlainObject(parent) || !isPlainObject(overrides)) {
    return parent;
  }
  let merged: Record<string, unknown> | undefined;
  for (const key of Object.keys(parent)) {
    const override = overrides[key];
    if (override === undefined) {
      continue;
    }
    const parentValue = parent[key];
    const value = isPlainObject(parentValue)
      ? mergeOverrides(parentValue, override)
      : override === null
        ? undefined
        : override;
    if (value !== parentValue) {
      merged ??= { ...parent };
      merged[key] = value;
    }
  }
  return (merged ?? parent) as T;
};
