import { isPlainObject, mergeOverrides } from '../mergeOverrides';

class Builder {
  constructor(public duration: number) {}
}

describe('isPlainObject', () => {
  it('accepts object literals and null-prototype objects only', () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(new Builder(200))).toBe(false);
    expect(isPlainObject(Builder)).toBe(false);
    expect(isPlainObject(null)).toBe(false);
    expect(isPlainObject(1)).toBe(false);
  });
});

describe('mergeOverrides', () => {
  const builder = new Builder(200);
  const parent = {
    a: { first: builder, second: builder },
    b: { first: builder },
    list: [1, 2, 3],
  };

  it('replaces only the overridden fields and keeps their siblings', () => {
    const custom = new Builder(300);
    const merged = mergeOverrides(parent, { a: { first: custom } });

    expect(merged.a.first).toBe(custom);
    expect(merged.a.second).toBe(builder);
    expect(merged.b).toBe(parent.b);
  });

  it('turns null into undefined and skips undefined', () => {
    const merged = mergeOverrides(parent, { a: { first: null, second: undefined } });

    expect(merged.a.first).toBeUndefined();
    expect(merged.a.second).toBe(builder);
  });

  it('replaces arrays instead of merging them', () => {
    const list = [9];
    expect(mergeOverrides(parent, { list }).list).toBe(list);
  });

  it('ignores keys the parent does not have', () => {
    const merged = mergeOverrides(parent, { a: { third: builder }, c: { first: builder } });

    expect(merged).toBe(parent);
    expect('c' in merged).toBe(false);
  });

  it('ignores a non-object override of an object', () => {
    expect(mergeOverrides(parent, { a: null })).toBe(parent);
  });

  it('returns the parent itself when nothing changes and never mutates it', () => {
    const snapshot = { ...parent, a: { ...parent.a } };

    expect(mergeOverrides(parent, { a: { first: builder } })).toBe(parent);
    mergeOverrides(parent, { a: { first: new Builder(300) } });
    expect(parent).toEqual(snapshot);
  });
});
