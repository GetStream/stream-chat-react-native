import React, { useContext } from 'react';

import type { SharedValue } from 'react-native-reanimated';

import type { Streami18n } from '../../utils/i18n/Streami18n';
import type { AccessibilityConfig } from '../accessibilityContext/AccessibilityContext';
import type { ImageGalleryProviderProps } from '../imageGalleryContext/ImageGalleryContext';
import type { DeepPartial } from '../themeContext/ThemeContext';
import type { Theme } from '../themeContext/utils/theme';
import { DEFAULT_BASE_CONTEXT_VALUE } from '../utils/defaultBaseContextValue';

import { isTestEnvironment } from '../utils/isTestEnvironment';

export type Overlay = 'alert' | 'gallery' | 'none';

export type OverlayContextValue = {
  overlay: Overlay;
  overlayOpacity: SharedValue<number>;
  setOverlay: React.Dispatch<React.SetStateAction<Overlay>>;
  style?: DeepPartial<Theme>;
};

export const OverlayContext = React.createContext(
  DEFAULT_BASE_CONTEXT_VALUE as OverlayContextValue,
);

export type OverlayProviderProps = ImageGalleryProviderProps & {
  /**
   * Opt-in accessibility configuration. Disabled by default; `accessibility={{ enabled: true }}`
   * turns on screen-reader announcements, gesture alternatives and semantic a11y attributes.
   */
  accessibility?: AccessibilityConfig;
  /** The `Streami18n` instance that enables internationalization. */
  i18nInstance?: Streami18n;
  value?: Partial<OverlayContextValue>;
};

export const useOverlayContext = () => {
  const contextValue = useContext(OverlayContext);

  if (contextValue === DEFAULT_BASE_CONTEXT_VALUE && !isTestEnvironment()) {
    throw new Error(
      'The useOverlayContext hook was called outside the OverlayContext Provider. Make sure you have configured OverlayProvider component correctly - https://getstream.io/chat/docs/sdk/react-native/core-components/overlay-provider/',
    );
  }

  return contextValue;
};
