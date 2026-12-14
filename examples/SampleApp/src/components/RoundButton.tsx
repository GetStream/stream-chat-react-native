import type { PropsWithChildren } from 'react';
import type React from 'react';
import { Platform, StyleSheet, TouchableOpacity } from 'react-native';

import { useLegacyColors } from '../theme/useLegacyColors';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
    ...Platform.select({
      android: {
        elevation: 4,
      },
      default: {
        shadowOffset: {
          height: 2,
          width: 0,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
    }),
  },
});

type RoundButtonProps = PropsWithChildren<{
  disabled?: boolean;
  onPress?: () => void;
}>;

export const RoundButton: React.FC<RoundButtonProps> = (props) => {
  const { children, disabled, onPress } = props;
  const { black, icon_background } = useLegacyColors();

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: icon_background,
          shadowColor: black,
        },
      ]}
    >
      {children}
    </TouchableOpacity>
  );
};
