import type { PropsWithChildren } from 'react';
import type React from 'react';

import { LinearTransition } from 'react-native-reanimated';

import { renderHook } from '@testing-library/react-native';

import { transitions } from '../../../utils/animations/transitions';
import type { AnimationOverrides } from '../AnimationsContext';
import {
  DEFAULT_ANIMATIONS,
  noTransitions,
  useAnimationsContext,
  WithAnimations,
} from '../AnimationsContext';

const withOverrides =
  (...overridesChain: AnimationOverrides[]) =>
  ({ children }: PropsWithChildren) =>
    overridesChain.reduceRight<React.ReactNode>(
      (tree, overrides) => <WithAnimations overrides={overrides}>{tree}</WithAnimations>,
      children,
    );

describe('AnimationsContext', () => {
  it('returns the defaults without a provider', () => {
    const { result } = renderHook(() => useAnimationsContext());

    expect(result.current).toBe(DEFAULT_ANIMATIONS);
    expect(result.current.transitions.composer.layout).toBe(transitions.layout200);
    expect(result.current.transitions.pollComposerOption.layout).toBe(transitions.springLayout200);
  });

  it('turns a transition off with null and keeps the other defaults', () => {
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides({ transitions: { composer: { layout: null } } }),
    });

    expect(result.current.transitions.composer.layout).toBeUndefined();
    expect(result.current.transitions.composerContent).toBe(
      DEFAULT_ANIMATIONS.transitions.composerContent,
    );
    expect(result.current.transitions.messageList).toBe(DEFAULT_ANIMATIONS.transitions.messageList);
  });

  it('keeps the parent value when an override is undefined', () => {
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides({ transitions: { composer: { layout: undefined } } }),
    });

    expect(result.current.transitions.composer.layout).toBe(transitions.layout200);
  });

  it('ignores keys that have no default', () => {
    const overrides = {
      transitions: { composer: { layout: null }, composr: { layout: null } },
    };
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides(overrides),
    });

    expect(result.current.transitions.composer.layout).toBeUndefined();
    expect('composr' in result.current.transitions).toBe(false);
  });

  it('returns the parent value itself when nothing is overridden', () => {
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides({ transitions: { composer: {} } }),
    });

    expect(result.current).toBe(DEFAULT_ANIMATIONS);
  });

  it('passes a custom transition through as is', () => {
    const springy = LinearTransition.springify().damping(18);
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides({ transitions: { composerContent: { layout: springy } } }),
    });

    expect(result.current.transitions.composerContent.layout).toBe(springy);
  });

  it('merges nested providers with the closest one winning', () => {
    const springy = LinearTransition.springify();
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides(
        { transitions: { composer: { layout: null }, messageList: { layout: null } } },
        { transitions: { composer: { layout: springy } } },
      ),
    });

    expect(result.current.transitions.composer.layout).toBe(springy);
    expect(result.current.transitions.messageList.layout).toBeUndefined();
    expect(result.current.transitions.notificationList.layout).toBe(transitions.layout200);
  });

  it('turns every transition off with noTransitions', () => {
    const { result } = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides(noTransitions),
    });

    for (const config of Object.values(result.current.transitions)) {
      expect(config.layout).toBeUndefined();
    }
  });

  it('shares one merged value between providers with the same overrides and parent', () => {
    const overrides: AnimationOverrides = { transitions: { composer: { layout: null } } };
    const first = renderHook(() => useAnimationsContext(), { wrapper: withOverrides(overrides) });
    const second = renderHook(() => useAnimationsContext(), { wrapper: withOverrides(overrides) });
    const differentObject = renderHook(() => useAnimationsContext(), {
      wrapper: withOverrides({ transitions: { composer: { layout: null } } }),
    });

    expect(first.result.current).toBe(second.result.current);
    expect(differentObject.result.current).not.toBe(first.result.current);
    expect(differentObject.result.current).toEqual(first.result.current);
  });

  it('reads overrides only once at mount', () => {
    let overrides: AnimationOverrides = { transitions: { composer: { layout: null } } };
    const { rerender, result } = renderHook(() => useAnimationsContext(), {
      wrapper: ({ children }: PropsWithChildren) => (
        <WithAnimations overrides={overrides}>{children}</WithAnimations>
      ),
    });
    const initial = result.current;

    overrides = { transitions: { messageList: { layout: null } } };
    rerender({});

    expect(result.current).toBe(initial);
    expect(result.current.transitions.messageList.layout).toBe(transitions.layout200);
  });

  // Checked by `yarn test:typecheck`: each `@ts-expect-error` fails the build if the line compiles.
  it('rejects unknown keys at the type level, also outside fresh object literals', () => {
    const valid = {
      transitions: {
        composer: { layout: null },
        messageList: { layout: LinearTransition.duration(100) },
      },
    };
    const unknownUseCase = {
      transitions: { composer: { layout: null }, composr: { layout: null } },
    };
    const unknownField = { transitions: { composer: { layout: null, layot: null } } };
    const unknownNamespace = { transitions: { composer: { layout: null } }, transitons: {} };

    const elements = [
      <WithAnimations key='valid' overrides={valid} />,
      <WithAnimations
        key='inline'
        overrides={{ transitions: { suggestionList: { layout: null } } }}
      />,
      <WithAnimations key='preset' overrides={noTransitions} />,
      // @ts-expect-error `composr` is not a use case.
      <WithAnimations key='unknownUseCase' overrides={unknownUseCase} />,
      // @ts-expect-error `layot` is not a transition field.
      <WithAnimations key='unknownField' overrides={unknownField} />,
      // @ts-expect-error `transitons` is not a namespace.
      <WithAnimations key='unknownNamespace' overrides={unknownNamespace} />,
    ];

    expect(elements).toHaveLength(6);
  });
});
