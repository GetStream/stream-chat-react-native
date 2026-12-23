const nativeStructuredClone = globalThis.structuredClone;

const installExpoLikeLazyGlobal = () => {
  let value: unknown;
  let valueSet = false;
  const setValue = (newValue: unknown) => {
    value = newValue;
    valueSet = true;
    Object.defineProperty(globalThis, 'structuredClone', {
      configurable: true,
      enumerable: true,
      value: newValue,
      writable: true,
    });
  };
  Object.defineProperty(globalThis, 'structuredClone', {
    configurable: true,
    enumerable: true,
    get() {
      if (!valueSet) {
        valueSet = true;
        const polyfill = require('@ungap/structured-clone').default;
        Object.defineProperty(polyfill, Symbol.for('expo.builtin'), { value: true });
        setValue(polyfill);
      }
      return value;
    },
    set: setValue,
  });
};

const loadPolyfills = () => {
  jest.isolateModules(() => {
    require('../polyfills');
  });
};

const expectDeepClone = (clone: typeof structuredClone) => {
  const source: Record<string, unknown> = {
    date: new Date(0),
    map: new Map([['a', { b: 1 }]]),
    nested: { list: [1, { two: 2 }] },
    set: new Set([1, 2]),
  };
  source.self = source;

  const copy = clone(source);

  expect(copy).not.toBe(source);
  expect(copy.self).toBe(copy);
  expect(copy.date).toBeInstanceOf(Date);
  expect((copy.date as Date).getTime()).toBe(0);
  expect(copy.map).toEqual(new Map([['a', { b: 1 }]]));
  expect(copy.set).toEqual(new Set([1, 2]));
  expect(copy.nested).toEqual({ list: [1, { two: 2 }] });
  expect(copy.nested).not.toBe(source.nested);
};

describe('polyfills', () => {
  afterEach(() => {
    Object.defineProperty(globalThis, 'structuredClone', {
      configurable: true,
      enumerable: true,
      value: nativeStructuredClone,
      writable: true,
    });
  });

  it('loads when structuredClone is a lazy global backed by @ungap/structured-clone', () => {
    installExpoLikeLazyGlobal();

    expect(loadPolyfills).not.toThrow();
    expect(
      (globalThis.structuredClone as unknown as Record<symbol, boolean>)[
        Symbol.for('expo.builtin')
      ],
    ).toBe(true);
    expectDeepClone(globalThis.structuredClone);
  });

  it('installs a working structuredClone when the runtime has none', () => {
    // @ts-expect-error simulating a runtime without structuredClone
    delete globalThis.structuredClone;

    loadPolyfills();

    expect(typeof globalThis.structuredClone).toBe('function');
    expectDeepClone(globalThis.structuredClone);
  });

  it('keeps an existing structuredClone', () => {
    const existing = jest.fn();
    globalThis.structuredClone = existing;

    loadPolyfills();

    expect(globalThis.structuredClone).toBe(existing);
  });
});
