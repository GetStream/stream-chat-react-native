import type { PropsWithChildren } from 'react';
import React, { useContext, useMemo } from 'react';
import type { ViewProps } from 'react-native';

import type { AnimatedProps } from 'react-native-reanimated';

import type { DeepNull, DeepOverrides, Exact } from '../../types/types';
import { transitions as defaultTransitions } from '../../utils/animations/transitions';
import { mergeOverrides } from '../../utils/mergeOverrides';

/** A Reanimated layout transition, as accepted by an animated view's `layout` prop. */
export type LayoutTransition = NonNullable<AnimatedProps<ViewProps>['layout']>;

/**
 * The transitions of one part of the UI. `undefined` means the view doesn't animate.
 *
 * Fields are required, never optional, so every default lists them and overrides of them are merged.
 */
export type TransitionConfig = {
  layout: LayoutTransition | undefined;
};

export type Transitions = {
  /** The message list itself. */
  messageList: TransitionConfig;
  /** The container of the scheduled messages banner, above the composer. */
  scheduledMessagesBanner: TransitionConfig;
  /** The container of the scroll to bottom button. */
  scrollToBottomButton: TransitionConfig;
  /** The container the autocomplete suggestion list is positioned in. */
  suggestionList: TransitionConfig;
  /** The autocomplete suggestion list inside its container. */
  suggestionListContent: TransitionConfig;
  /** The outer container of the message composer. */
  composer: TransitionConfig;
  /**
   * The views inside the message composer: the input box, its header, the leading and trailing
   * views, the command chip, link previews and the audio recording lock indicator.
   */
  composerContent: TransitionConfig;
  /** The attachment previews in the message composer. */
  attachmentUploadPreviews: TransitionConfig;
  /** The notification list. */
  notificationList: TransitionConfig;
  /** The sections of the poll creation screen. */
  pollComposer: TransitionConfig;
  /** Each option on the poll creation screen. */
  pollComposerOption: TransitionConfig;
};

export type Animations = {
  transitions: Transitions;
};

/**
 * Overrides for `Animations`. Every key is optional, a missing or `undefined` value keeps the
 * parent's and `null` turns it off.
 */
export type AnimationOverrides = DeepOverrides<Animations>;

export const DEFAULT_ANIMATIONS: Animations = {
  transitions: {
    attachmentUploadPreviews: { layout: defaultTransitions.layout200 },
    composer: { layout: defaultTransitions.layout200 },
    composerContent: { layout: defaultTransitions.layout200 },
    messageList: { layout: defaultTransitions.layout200 },
    notificationList: { layout: defaultTransitions.layout200 },
    pollComposer: { layout: defaultTransitions.layout200 },
    pollComposerOption: { layout: defaultTransitions.springLayout200 },
    scheduledMessagesBanner: { layout: defaultTransitions.layout200 },
    scrollToBottomButton: { layout: defaultTransitions.layout200 },
    suggestionList: { layout: defaultTransitions.layout200 },
    suggestionListContent: { layout: defaultTransitions.layout200 },
  },
};

/** Overrides that turn every transition off. */
export const noTransitions: { transitions: DeepNull<Transitions> } = {
  transitions: {
    attachmentUploadPreviews: { layout: null },
    composer: { layout: null },
    composerContent: { layout: null },
    messageList: { layout: null },
    notificationList: { layout: null },
    pollComposer: { layout: null },
    pollComposerOption: { layout: null },
    scheduledMessagesBanner: { layout: null },
    scrollToBottomButton: { layout: null },
    suggestionList: { layout: null },
    suggestionListContent: { layout: null },
  },
};

// Keyed by parent and overrides, so providers that pass the same `overrides` object under the same
// parent (e.g. one per list item) share a single merged value.
const mergeCache = new WeakMap<Animations, WeakMap<AnimationOverrides, Animations>>();

const mergeAnimations = (parent: Animations, overrides: AnimationOverrides): Animations => {
  let mergedByOverrides = mergeCache.get(parent);
  if (!mergedByOverrides) {
    mergedByOverrides = new WeakMap();
    mergeCache.set(parent, mergedByOverrides);
  }
  const cached = mergedByOverrides.get(overrides);
  if (cached) {
    return cached;
  }
  const merged = mergeOverrides(parent, overrides);
  mergedByOverrides.set(overrides, merged);
  return merged;
};

const AnimationsContext = React.createContext<Animations>(DEFAULT_ANIMATIONS);

/**
 * Overrides animations for the tree below it. Nested providers merge, and the closest wins.
 *
 * `overrides` is read once at mount and must be stable.
 *
 * @example
 * ```tsx
 * const animationOverrides = { transitions: { composer: { layout: null } } };
 *
 * <WithAnimations overrides={animationOverrides}>
 *   <Channel channel={channel}>
 *     <MessageList />
 *     <MessageComposer />
 *   </Channel>
 * </WithAnimations>
 * ```
 */
export const WithAnimations = <T extends AnimationOverrides>({
  children,
  overrides,
}: PropsWithChildren<{ overrides: T & Exact<T, AnimationOverrides> }>) => {
  const parent = useContext(AnimationsContext);
  const merged = useMemo(
    () => mergeAnimations(parent, overrides),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally stable: overrides are set once at mount
    [],
  );
  return <AnimationsContext.Provider value={merged}>{children}</AnimationsContext.Provider>;
};

/** Returns the animations, with the closest `WithAnimations` overrides merged over the defaults. */
export const useAnimationsContext = () => useContext(AnimationsContext);
