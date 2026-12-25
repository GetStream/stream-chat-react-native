import type { PropsWithChildren } from 'react';
import type React from 'react';
import { FlatList, Text } from 'react-native';
import { FlatList as GestureHandlerFlatList } from 'react-native-gesture-handler';

import { render, renderHook } from '@testing-library/react-native';

import type { ComponentOverrides, ResolvedComponents } from '../ComponentsContext';
import { useComponentsContext, WithComponents } from '../ComponentsContext';
import { DEFAULT_COMPONENTS } from '../defaultComponents';

const CustomMessage = () => <Text>custom message</Text>;
const CustomSendButton = () => <Text>custom send button</Text>;
const InnerMessage = () => <Text>inner message</Text>;
const CustomMute = () => <Text>custom mute</Text>;

const outerOverrides: ComponentOverrides = { Message: CustomMessage, SendButton: CustomSendButton };
const innerOverrides: ComponentOverrides = { Message: InnerMessage };
const iconOverrides: ComponentOverrides = { icons: { Mute: CustomMute } };
// Typed assignments: a plain (or gesture-handler) FlatList must satisfy the
// `AttachmentMediaPickerList` slot, whose default is Gorhom's `BottomSheetFlatList`.
const rnFlatListOverrides: ComponentOverrides = { AttachmentMediaPickerList: FlatList };
const gestureHandlerFlatListOverrides: ComponentOverrides = {
  AttachmentMediaPickerList: GestureHandlerFlatList,
};

const Outer = ({ children }: PropsWithChildren) => (
  <WithComponents overrides={outerOverrides}>{children}</WithComponents>
);

const Nested = ({ children }: PropsWithChildren) => (
  <WithComponents overrides={outerOverrides}>
    <WithComponents overrides={innerOverrides}>{children}</WithComponents>
  </WithComponents>
);

const WithIcon = ({ children }: PropsWithChildren) => (
  <WithComponents overrides={iconOverrides}>{children}</WithComponents>
);

const WithRNFlatList = ({ children }: PropsWithChildren) => (
  <WithComponents overrides={rnFlatListOverrides}>{children}</WithComponents>
);

const WithGestureHandlerFlatList = ({ children }: PropsWithChildren) => (
  <WithComponents overrides={gestureHandlerFlatListOverrides}>{children}</WithComponents>
);

const renderTwoConsumers = (wrapper?: React.ComponentType<PropsWithChildren>) =>
  renderHook(() => ({ first: useComponentsContext(), second: useComponentsContext() }), {
    wrapper,
  });

describe('useComponentsContext', () => {
  it('shares the defaults between consumers without a provider', () => {
    const { result } = renderTwoConsumers();

    expect(result.current.first).toBe(DEFAULT_COMPONENTS);
    expect(result.current.second).toBe(result.current.first);
  });

  it('shares one object between consumers under the same provider', () => {
    const { result } = renderTwoConsumers(Outer);

    expect(result.current.second).toBe(result.current.first);
    expect(result.current.first.Message).toBe(CustomMessage);
    expect(result.current.first.SendButton).toBe(CustomSendButton);
    expect(result.current.first.TypingIndicator).toBe(DEFAULT_COMPONENTS.TypingIndicator);
  });

  it('returns the same object across re-renders', () => {
    const { rerender, result } = renderHook(() => useComponentsContext(), { wrapper: Outer });
    const first = result.current;

    rerender({});

    expect(result.current).toBe(first);
  });

  it('merges nested providers with the closest one winning', () => {
    const { result } = renderHook(() => useComponentsContext(), { wrapper: Nested });

    expect(result.current.Message).toBe(InnerMessage);
    expect(result.current.SendButton).toBe(CustomSendButton);
    expect(result.current.TypingIndicator).toBe(DEFAULT_COMPONENTS.TypingIndicator);
  });

  it('accepts a plain react-native FlatList as the AttachmentMediaPickerList override', () => {
    const { result } = renderHook(() => useComponentsContext(), { wrapper: WithRNFlatList });

    expect(result.current.AttachmentMediaPickerList).toBe(FlatList);
  });

  it('accepts a gesture-handler FlatList as the AttachmentMediaPickerList override', () => {
    const { result } = renderHook(() => useComponentsContext(), {
      wrapper: WithGestureHandlerFlatList,
    });

    expect(result.current.AttachmentMediaPickerList).toBe(GestureHandlerFlatList);
  });

  it('keeps the other default icons when one icon is overridden', () => {
    const { result } = renderHook(() => useComponentsContext(), { wrapper: WithIcon });

    expect(result.current.icons.Mute).toBe(CustomMute);
    expect(result.current.icons).toEqual({ ...DEFAULT_COMPONENTS.icons, Mute: CustomMute });
    expect(DEFAULT_COMPONENTS.icons.Mute).not.toBe(CustomMute);
  });

  it('shares one merged object between providers with the same overrides and parent', () => {
    const seen: ResolvedComponents[] = [];
    const Consumer = () => {
      seen.push(useComponentsContext());
      return null;
    };

    render(
      <>
        <WithComponents overrides={outerOverrides}>
          <Consumer />
        </WithComponents>
        <WithComponents overrides={outerOverrides}>
          <Consumer />
        </WithComponents>
        <WithComponents overrides={{ ...outerOverrides }}>
          <Consumer />
        </WithComponents>
      </>,
    );

    const [first, second, third] = seen;
    expect(second).toBe(first);
    expect(third).not.toBe(first);
    expect(third.Message).toBe(CustomMessage);
  });
});
