import type { PropsWithChildren } from 'react';
import React, { useContext, useMemo, useState } from 'react';

import type BottomSheet from '@gorhom/bottom-sheet';

import type { SelectedPickerType } from '../../state-store/attachment-picker-store';
import { AttachmentPickerStore } from '../../state-store/attachment-picker-store';
import type { MessageInputContextValue } from '../messageInputContext/MessageInputContext';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';

import { isTestEnvironment } from '../utils/isTestEnvironment';

export type AttachmentPickerIconProps = {
  numberOfImageUploads?: number;
  selectedPicker: SelectedPickerType;
};

/**
 * How the attachment picker relates to the composer it sits above. `'inline'` (the default) is
 * the SDK's bottom sheet, which occupies layout space above the composer. `'modal'` is for a
 * custom `AttachmentPicker` (see the `AttachmentPicker` component slot) that presents over the
 * composer instead, such as a native sheet: the composer does not reserve space for it. Set via
 * the `attachmentPickerPresentationStyle` prop on `Channel` (and `Thread`).
 */
export type AttachmentPickerPresentationStyle = 'inline' | 'modal';

export type AttachmentPickerContextValue = Pick<
  MessageInputContextValue,
  'attachmentSelectionBarHeight' | 'attachmentPickerBottomSheetHeight'
> & {
  /**
   * Space at the bottom of the `Channel` covered by something positioned over it, such as an
   * absolutely positioned tab bar. The `AttachmentPicker` and the composer above it are lifted by
   * this much. Set via the `bottomInset` prop on `Channel`.
   */
  bottomInset: number;
  /**
   * Ref the picker attaches its sheet to. `openPicker`/`closePicker` drive it through
   * `snapToIndex(0)`/`close`, so a custom `AttachmentPicker` (see the `AttachmentPicker`
   * component slot) must attach an object with those methods here. Opening already sets
   * `attachmentPickerStore.selectedPicker`; when the user dismisses the sheet themselves (a swipe,
   * a backdrop tap, the Android back button), the picker must clear it with
   * `attachmentPickerStore.setSelectedPicker(undefined)`.
   */
  bottomSheetRef: React.RefObject<BottomSheet | null>;
  closePicker: () => void;
  openPicker: () => void;
  /**
   * The distance from the top of the window to the top of the `Channel`, such as a header or a
   * native modal above it. Set via the `topInset` prop on `Channel`.
   */
  topInset: number;

  /**
   * Uses the native image picker in place of the in-app image gallery. The attachment picker and
   * its selection bar still render; set `shouldRenderAttachmentPicker` to false to hide them.
   */
  disableAttachmentPicker?: boolean;
  /**
   * Whether the attachment picker renders at all. Defaults to true.
   *
   * When false, `openAttachmentPicker` does nothing and the attach button is still shown, so hide
   * it or override its action with `handleAttachButtonPress`.
   */
  shouldRenderAttachmentPicker?: boolean;
  /**
   * Whether a custom `AttachmentPicker` presents inline above the composer or as a modal over
   * it. Defaults to `'inline'`, which reserves composer space for the picker. Set via the
   * `attachmentPickerPresentationStyle` prop on `Channel`.
   */
  attachmentPickerPresentationStyle?: AttachmentPickerPresentationStyle;
  attachmentPickerStore: AttachmentPickerStore;
  numberOfAttachmentPickerImageColumns?: number;
  numberOfAttachmentImagesToLoadPerCall?: number;
};

export const AttachmentPickerContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as AttachmentPickerContextValue,
);

export const AttachmentPickerProvider = ({
  children,
  value,
}: PropsWithChildren<{
  value?: Pick<AttachmentPickerContextValue, 'closePicker' | 'openPicker'> &
    Partial<Pick<AttachmentPickerContextValue, 'bottomInset' | 'topInset'>>;
}>) => {
  const { bottomInset = 0, topInset = 0, ...rest } = value ?? {};
  const [attachmentPickerStore] = useState(() => new AttachmentPickerStore());

  const combinedValue = useMemo(
    () => ({
      bottomInset,
      topInset,
      attachmentPickerStore,
      ...rest,
    }),
    [bottomInset, topInset, attachmentPickerStore, rest],
  );

  return (
    <AttachmentPickerContext.Provider
      value={combinedValue as unknown as AttachmentPickerContextValue}
    >
      {children}
    </AttachmentPickerContext.Provider>
  );
};

export const useAttachmentPickerContext = () => {
  const contextValue = useContext(
    AttachmentPickerContext,
  ) as unknown as AttachmentPickerContextValue;

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useAttachmentPickerContext hook was called outside the AttachmentPickerContext provider. Make sure you have configured Channel component correctly - https://getstream.io/chat/docs/sdk/react-native/core-components/channel/',
    );
  }

  return contextValue;
};
