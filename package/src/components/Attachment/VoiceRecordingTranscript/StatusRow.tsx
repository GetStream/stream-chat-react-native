import type React from 'react';
import { type ColorValue, StyleSheet, View } from 'react-native';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { components, primitives } from '../../../theme';

type StatusRowProps = {
  children: React.ReactNode;
  iconColor: ColorValue;
};

export const StatusRow = ({ children, iconColor }: StatusRowProps) => {
  const { icons } = useComponentsContext();
  const {
    theme: {
      voiceRecordingTranscript: { statusRow },
    },
  } = useTheme();

  return (
    <View style={[styles.statusRow, statusRow]}>
      <View accessibilityElementsHidden importantForAccessibility='no-hide-descendants'>
        <icons.Sparkle
          height={components.iconSizeSm}
          stroke={iconColor}
          width={components.iconSizeSm}
        />
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: primitives.spacingXxs,
  },
});
