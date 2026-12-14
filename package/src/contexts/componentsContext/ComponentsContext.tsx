import type { PropsWithChildren } from 'react';
import React, { useContext, useMemo } from 'react';

// Type-only: erased at build time, so this does not reintroduce the runtime cycle that
// `getDefaults()` breaks by `require`-ing `defaultComponents` lazily.
import type { DEFAULT_COMPONENTS, IconsMap, OptionalComponentOverrides } from './defaultComponents';

/**
 * The overridable UI components, derived from `DEFAULT_COMPONENTS` in `defaultComponents.ts`, so a
 * new default is overridable automatically. Every key is optional.
 *
 * `icons` is a partial map: overriding one icon keeps the other defaults.
 */
export type ComponentOverrides = Omit<Partial<typeof DEFAULT_COMPONENTS>, 'icons'> &
  OptionalComponentOverrides & {
    icons?: Partial<IconsMap>;
  };

/**
 * The component overrides merged over the defaults. Unlike `ComponentOverrides`, every key is
 * defined, including each entry of `icons`.
 */
export type ResolvedComponents = Required<Omit<ComponentOverrides, 'icons'>> & {
  icons: IconsMap;
};

// `undefined` means no `WithComponents` above, and the defaults apply.
const ComponentsContext = React.createContext<ResolvedComponents | undefined>(undefined);

// Required lazily to break a circular import: `defaultComponents` imports components, which import
// `useComponentsContext` from this file.
let cachedDefaults: ResolvedComponents | undefined;
const getDefaults = (): ResolvedComponents => {
  if (!cachedDefaults) {
    cachedDefaults = (require('./defaultComponents') as { DEFAULT_COMPONENTS: ResolvedComponents })
      .DEFAULT_COMPONENTS;
  }
  return cachedDefaults;
};

// Keyed by parent and overrides, so providers that pass the same `overrides` object under the same
// parent (e.g. one per list item) share a single merged value.
const mergeCache = new WeakMap<
  ResolvedComponents,
  WeakMap<ComponentOverrides, ResolvedComponents>
>();

const mergeComponents = (
  parent: ResolvedComponents,
  overrides: ComponentOverrides,
): ResolvedComponents => {
  let mergedByOverrides = mergeCache.get(parent);
  if (!mergedByOverrides) {
    mergedByOverrides = new WeakMap();
    mergeCache.set(parent, mergedByOverrides);
  }
  const cached = mergedByOverrides.get(overrides);
  if (cached) {
    return cached;
  }
  const merged = {
    ...parent,
    ...overrides,
    // `icons` is merged one level deeper so overriding one icon keeps the rest.
    icons: { ...parent.icons, ...overrides.icons },
  } as ResolvedComponents;
  mergedByOverrides.set(overrides, merged);
  return merged;
};

/**
 * Overrides UI components for the tree below it. Nested providers merge, and the closest wins.
 *
 * `overrides` is read once at mount and must be stable.
 *
 * @example
 * ```tsx
 * <WithComponents overrides={{ Message: MyCustomMessage, SendButton: MyCustomSendButton }}>
 *   <Channel channel={channel}>
 *     <MessageList />
 *     <MessageInput />
 *   </Channel>
 * </WithComponents>
 * ```
 */
export const WithComponents = ({
  children,
  overrides,
}: PropsWithChildren<{ overrides: ComponentOverrides }>) => {
  const parent = useContext(ComponentsContext) ?? getDefaults();
  const merged = useMemo(
    () => mergeComponents(parent, overrides),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally stable: overrides are set once at mount
    [],
  );
  return <ComponentsContext.Provider value={merged}>{children}</ComponentsContext.Provider>;
};

/**
 * Returns every overridable component, with the user's overrides merged over the defaults.
 */
export const useComponentsContext = (): ResolvedComponents =>
  useContext(ComponentsContext) ?? getDefaults();
