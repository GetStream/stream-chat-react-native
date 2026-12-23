import { StateStore } from '@stream-io/state-store';
import { act, renderHook } from '@testing-library/react-native';

import { useStateStores } from '../useStateStores';

type CountState = { count: number; label: string };

const createStore = (count: number) => new StateStore<CountState>({ count, label: '' });
const totalSelector = (states: readonly CountState[]) => ({
  total: states.reduce((total, { count }) => total + count, 0),
});

describe('useStateStores', () => {
  it('re-renders only when the selection changes', () => {
    const stores = [createStore(1), createStore(2)];
    const onRender = jest.fn();
    const { result } = renderHook(() => {
      onRender();
      return useStateStores(stores, totalSelector);
    });
    expect(result.current).toEqual({ total: 3 });
    const selection = result.current;

    act(() => stores[0].partialNext({ label: 'changed' }));
    expect(onRender).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(selection);

    act(() => stores[1].partialNext({ count: 5 }));
    expect(onRender).toHaveBeenCalledTimes(2);
    expect(result.current).toEqual({ total: 6 });
  });

  it('renders once when several stores change together', () => {
    const stores = [createStore(1), createStore(2)];
    const onRender = jest.fn();
    const { result } = renderHook(() => {
      onRender();
      return useStateStores(stores, totalSelector);
    });

    act(() => stores.forEach((store) => store.partialNext({ count: 10 })));
    expect(onRender).toHaveBeenCalledTimes(2);
    expect(result.current).toEqual({ total: 20 });
  });

  it('follows a list that grows, shrinks and empties, and leaves the old stores', () => {
    const [first, second] = [createStore(1), createStore(2)];
    const unsubscribed = jest.fn();
    const subscribe = second.subscribe.bind(second);
    jest.spyOn(second, 'subscribe').mockImplementation((handler) => {
      const unsubscribe = subscribe(handler);
      return () => {
        unsubscribed();
        unsubscribe();
      };
    });
    const { rerender, result } = renderHook(
      ({ stores }: { stores: StateStore<CountState>[] }) => useStateStores(stores, totalSelector),
      { initialProps: { stores: [first] } },
    );
    expect(result.current).toEqual({ total: 1 });

    rerender({ stores: [first, second] });
    expect(result.current).toEqual({ total: 3 });
    act(() => second.partialNext({ count: 4 }));
    expect(result.current).toEqual({ total: 5 });

    rerender({ stores: [first] });
    expect(result.current).toEqual({ total: 1 });
    expect(unsubscribed).toHaveBeenCalledTimes(1);

    rerender({ stores: [] });
    expect(result.current).toEqual({ total: 0 });
  });

  it('subscribes to nothing without stores', () => {
    const store = createStore(1);
    const subscribe = jest.spyOn(store, 'subscribe');
    const { rerender, result } = renderHook(
      ({ stores }: { stores: StateStore<CountState>[] | undefined }) =>
        useStateStores(stores, totalSelector),
      { initialProps: { stores: undefined as StateStore<CountState>[] | undefined } },
    );
    expect(result.current).toBeUndefined();
    expect(subscribe).not.toHaveBeenCalled();

    rerender({ stores: [store] });
    expect(result.current).toEqual({ total: 1 });
  });

  it('selects again with a new selector', () => {
    const stores = [createStore(1), createStore(2)];
    const { rerender, result } = renderHook(({ selector }) => useStateStores(stores, selector), {
      initialProps: { selector: totalSelector },
    });
    rerender({ selector: (states) => ({ total: states.length }) });
    expect(result.current).toEqual({ total: 2 });
  });
});
