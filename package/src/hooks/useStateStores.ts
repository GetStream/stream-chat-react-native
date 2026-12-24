import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { StateStore } from '@stream-io/state-store';

const noop = () => undefined;

type StoreState = Record<string, unknown>;

type Stores<States extends readonly StoreState[]> = {
  readonly [Index in keyof States]: StateStore<States[Index]>;
};

const createGetSnapshot = <
  States extends readonly StoreState[],
  Selection extends Readonly<StoreState> | readonly unknown[],
>(
  stores: Stores<States> | undefined,
  selector: (states: States) => Selection,
) => {
  let cached: { selection: Selection; states: States } | undefined;

  return () => {
    if (!stores) return undefined;
    const states = stores.map((store) => store.getLatestValue()) as unknown as States;
    if (cached && StateStore.doSelectionsEqual(cached.states, states)) return cached.selection;

    const selected = selector(states);
    const selection =
      cached && StateStore.doSelectionsEqual(cached.selection, selected)
        ? cached.selection
        : selected;
    cached = { selection, states };
    return selection;
  };
};

/**
 * `useStateStore` for a list of stores whose length can change. Re-renders only when the selection
 * changes (shallow comparison).
 *
 * @param stores The stores to subscribe to. Keep the array stable: a new one re-subscribes.
 * @param selector Returns the selection from the states of the stores, in the same order. Keep it
 * stable: a new one selects again.
 * @returns The selection, or `undefined` while `stores` is `undefined`.
 */
export function useStateStores<
  States extends readonly StoreState[],
  Selection extends Readonly<StoreState> | readonly unknown[],
>(stores: Stores<States>, selector: (states: States) => Selection): Selection;
export function useStateStores<
  States extends readonly StoreState[],
  Selection extends Readonly<StoreState> | readonly unknown[],
>(
  stores: Stores<States> | undefined,
  selector: (states: States) => Selection,
): Selection | undefined;
export function useStateStores<
  States extends readonly StoreState[],
  Selection extends Readonly<StoreState> | readonly unknown[],
>(
  stores: Stores<States> | undefined,
  selector: (states: States) => Selection,
): Selection | undefined {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!stores) return noop;
      const unsubscribes = stores.map((store) => store.subscribe(onStoreChange));
      return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
    },
    [stores],
  );

  const getSnapshot = useMemo(() => createGetSnapshot(stores, selector), [selector, stores]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
