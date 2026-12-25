import type React from 'react';
import { Text } from 'react-native';

import { act, cleanup, render, renderHook, screen } from '@testing-library/react-native';

import {
  clearClosingPortalLayout,
  closeOverlay,
  finalizeCloseOverlay,
  openOverlay,
  overlayStore,
  registerOverlayHostLayer,
  registerOverlaySharedValueController,
  scheduleActionOnClose,
  setClosingPortalLayout,
  setOverlayBottomH,
  setOverlayMessageH,
  useClosingPortalHostBlacklist,
  useClosingPortalHostBlacklistState,
  useIsTopOverlayHostLayer,
  useShouldTeleportToClosingPortal,
} from '../message-overlay-store';

const BASE_RECT = { h: 40, w: 100, x: 10, y: 20 };

type RegisteredLayout = {
  hostName: string;
  id: string;
};

const flushAnimationFrameQueue = () => {
  act(() => {
    jest.runAllTimers();
  });
};

// Runs `fn` and lets the async close-action flush (`await action()` per queued action) settle.
const actAndFlushPromises = async (fn: () => void) => {
  await act(async () => {
    fn();
    await Promise.resolve();
  });
};

const BlacklistRegistrar = ({
  enabled = true,
  hostNames,
}: {
  enabled?: boolean;
  hostNames: string[];
}) => {
  useClosingPortalHostBlacklist(hostNames, enabled);
  return null;
};

const BlacklistProbe = () => {
  const hostNames = useClosingPortalHostBlacklistState();

  return <Text testID='blacklist-state'>{hostNames.join(',') || 'empty'}</Text>;
};

describe('message overlay store portal hooks', () => {
  let registeredLayouts: RegisteredLayout[] = [];

  const rememberLayout = (hostName: string, id: string, layout = BASE_RECT) => {
    registeredLayouts.push({ hostName, id });
    act(() => {
      setClosingPortalLayout(hostName, id, layout);
    });
  };

  beforeEach(() => {
    jest.useFakeTimers();
    registeredLayouts = [];

    act(() => {
      finalizeCloseOverlay();
      overlayStore.next({
        closing: false,
        closingPortalHostBlacklist: [],
        id: undefined,
        messageId: undefined,
      });
    });
  });

  afterEach(() => {
    cleanup();

    act(() => {
      registeredLayouts.forEach(({ hostName, id }) => {
        clearClosingPortalLayout(hostName, id);
      });
      finalizeCloseOverlay();
      overlayStore.next({
        closing: false,
        closingPortalHostBlacklist: [],
        id: undefined,
        messageId: undefined,
      });
    });

    registeredLayouts = [];
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('returns true only for the top-most registration when the overlay is closing', () => {
    const first = renderHook(() => useShouldTeleportToClosingPortal('overlay-composer', 'first'));
    const second = renderHook(() => useShouldTeleportToClosingPortal('overlay-composer', 'second'));

    rememberLayout('overlay-composer', 'first');

    expect(first.result.current).toBe(false);
    expect(second.result.current).toBe(false);

    act(() => {
      openOverlay('message-1');
      closeOverlay();
    });
    flushAnimationFrameQueue();

    expect(first.result.current).toBe(true);
    expect(second.result.current).toBe(false);

    rememberLayout('overlay-composer', 'second', { ...BASE_RECT, x: 30, y: 50 });

    expect(first.result.current).toBe(false);
    expect(second.result.current).toBe(true);

    act(() => {
      clearClosingPortalLayout('overlay-composer', 'second');
    });

    expect(first.result.current).toBe(true);
    expect(second.result.current).toBe(false);

    first.unmount();
    second.unmount();
  });

  it('keeps running queued actions when one of them fails and does not rerun it on the next close', async () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const failingAction = jest.fn(() => Promise.reject(new Error('action failed')));
    const throwingAction = jest.fn(() => {
      throw new Error('sync action failed');
    });
    const followingAction = jest.fn();

    act(() => {
      openOverlay('message-1');
    });
    scheduleActionOnClose(failingAction);
    scheduleActionOnClose(throwingAction);
    scheduleActionOnClose(followingAction);

    await actAndFlushPromises(finalizeCloseOverlay);

    expect(failingAction).toHaveBeenCalledTimes(1);
    expect(throwingAction).toHaveBeenCalledTimes(1);
    expect(followingAction).toHaveBeenCalledTimes(1);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(2);

    const nextAction = jest.fn();

    act(() => {
      openOverlay('message-2');
    });
    scheduleActionOnClose(nextAction);

    await actAndFlushPromises(finalizeCloseOverlay);

    expect(nextAction).toHaveBeenCalledTimes(1);
    expect(failingAction).toHaveBeenCalledTimes(1);
    expect(throwingAction).toHaveBeenCalledTimes(1);

    consoleWarnSpy.mockRestore();
  });

  it('defers actions scheduled during a flush to the next close instead of running them twice', async () => {
    let resolveSlowAction: () => void = () => {};
    const slowAction = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSlowAction = resolve;
        }),
    );
    const laterAction = jest.fn();

    act(() => {
      openOverlay('message-1');
    });
    scheduleActionOnClose(slowAction);

    await actAndFlushPromises(finalizeCloseOverlay);
    expect(slowAction).toHaveBeenCalledTimes(1);

    // The overlay reopens and an action is scheduled while the first flush is still awaiting.
    act(() => {
      openOverlay('message-2');
    });
    scheduleActionOnClose(laterAction);

    await actAndFlushPromises(resolveSlowAction);
    expect(laterAction).not.toHaveBeenCalled();

    await actAndFlushPromises(finalizeCloseOverlay);

    expect(laterAction).toHaveBeenCalledTimes(1);
    expect(slowAction).toHaveBeenCalledTimes(1);
  });

  it('does not enter closing when closeOverlay is called without an active overlay id', () => {
    act(() => {
      closeOverlay();
    });
    flushAnimationFrameQueue();

    expect(overlayStore.getLatestValue()).toMatchObject({
      closing: false,
      id: undefined,
    });
  });

  it('does not teleport when closing is true but there is no active overlay id', () => {
    const result = renderHook(() =>
      useShouldTeleportToClosingPortal('overlay-composer', 'composer'),
    );

    rememberLayout('overlay-composer', 'composer');

    act(() => {
      overlayStore.next({
        closing: true,
        closingPortalHostBlacklist: [],
        id: undefined,
        messageId: undefined,
      });
    });

    expect(result.result.current).toBe(false);

    result.unmount();
  });

  it('restores the previous blacklist when the top blacklist registration disappears', () => {
    const { rerender } = render(
      <>
        <BlacklistRegistrar hostNames={['overlay-header']} />
        <BlacklistProbe />
      </>,
    );

    expect(screen.getByTestId('blacklist-state')).toHaveTextContent('overlay-header');

    rerender(
      <>
        <BlacklistRegistrar hostNames={['overlay-header']} />
        <BlacklistRegistrar hostNames={['overlay-composer']} />
        <BlacklistProbe />
      </>,
    );

    expect(screen.getByTestId('blacklist-state')).toHaveTextContent('overlay-composer');

    rerender(
      <>
        <BlacklistRegistrar hostNames={['overlay-header']} />
        <BlacklistRegistrar enabled={false} hostNames={['overlay-composer']} />
        <BlacklistProbe />
      </>,
    );

    expect(screen.getByTestId('blacklist-state')).toHaveTextContent('overlay-header');

    rerender(<BlacklistProbe />);

    expect(screen.getByTestId('blacklist-state')).toHaveTextContent('empty');
  });

  it('prevents teleporting blacklisted hosts even when they are top of stack and closing', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <>
        <BlacklistRegistrar hostNames={['overlay-composer']} />
        {children}
      </>
    );

    const blocked = renderHook(
      () => useShouldTeleportToClosingPortal('overlay-composer', 'blocked'),
      { wrapper },
    );
    const allowed = renderHook(
      () => useShouldTeleportToClosingPortal('overlay-header', 'allowed'),
      {
        wrapper,
      },
    );

    rememberLayout('overlay-composer', 'blocked');
    rememberLayout('overlay-header', 'allowed', { ...BASE_RECT, x: 90, y: 120 });

    act(() => {
      openOverlay('message-1');
      closeOverlay();
    });
    flushAnimationFrameQueue();

    expect(blocked.result.current).toBe(false);
    expect(allowed.result.current).toBe(true);

    blocked.unmount();
    allowed.unmount();
  });
});

describe('message overlay host layer stack', () => {
  const createController = () => ({
    incrementCloseCorrectionY: jest.fn(),
    reset: jest.fn(),
    resetCloseCorrectionY: jest.fn(),
    setBottomH: jest.fn(),
    setMessageH: jest.fn(),
    setTopH: jest.fn(),
  });

  afterEach(() => {
    cleanup();
  });

  it('routes the overlay geometry to the most recently registered controller and hands it back once that one unregisters', () => {
    const rootController = createController();
    const nestedController = createController();
    const unregisterRoot = registerOverlaySharedValueController(rootController);
    const unregisterNested = registerOverlaySharedValueController(nestedController);

    setOverlayMessageH(BASE_RECT);

    expect(nestedController.setMessageH).toHaveBeenCalledWith(BASE_RECT);
    expect(rootController.setMessageH).not.toHaveBeenCalled();

    unregisterNested();
    setOverlayMessageH(BASE_RECT);

    expect(rootController.setMessageH).toHaveBeenCalledWith(BASE_RECT);
    expect(nestedController.setMessageH).toHaveBeenCalledTimes(1);

    unregisterRoot();
  });

  it('keeps routing to the top controller when a controller below it unregisters', () => {
    const rootController = createController();
    const nestedController = createController();
    const unregisterRoot = registerOverlaySharedValueController(rootController);
    const unregisterNested = registerOverlaySharedValueController(nestedController);

    unregisterRoot();
    setOverlayBottomH(BASE_RECT);

    expect(nestedController.setBottomH).toHaveBeenCalledWith(BASE_RECT);
    expect(rootController.setBottomH).not.toHaveBeenCalled();

    unregisterNested();
  });

  it('reports only the most recently registered host layer as the top one', () => {
    const root = renderHook(() => useIsTopOverlayHostLayer('root-layer'));
    const nested = renderHook(() => useIsTopOverlayHostLayer('nested-layer'));
    const withoutLayer = renderHook(() => useIsTopOverlayHostLayer(undefined));

    expect(root.result.current).toBe(true);
    expect(nested.result.current).toBe(true);

    let unregisterRoot = () => {};
    let unregisterNested = () => {};

    act(() => {
      unregisterRoot = registerOverlayHostLayer('root-layer');
    });

    expect(root.result.current).toBe(true);
    expect(nested.result.current).toBe(false);

    act(() => {
      unregisterNested = registerOverlayHostLayer('nested-layer');
    });

    expect(root.result.current).toBe(false);
    expect(nested.result.current).toBe(true);
    expect(withoutLayer.result.current).toBe(true);

    act(() => {
      unregisterNested();
    });

    expect(root.result.current).toBe(true);
    expect(nested.result.current).toBe(false);

    act(() => {
      unregisterRoot();
    });

    root.unmount();
    nested.unmount();
    withoutLayer.unmount();
  });
});
