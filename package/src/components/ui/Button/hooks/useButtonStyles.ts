import { useMemo } from 'react';
import type { ColorValue } from 'react-native';

import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import type { ButtonProps } from '../Button';

export type ButtonStyleCategory =
  | 'primarySolid'
  | 'primaryOutline'
  | 'primaryGhost'
  | 'secondarySolid'
  | 'secondaryOutline'
  | 'secondaryGhost'
  | 'destructiveSolid'
  | 'destructiveOutline'
  | 'destructiveGhost';

export type ButtonStyle = {
  foregroundColor?: ColorValue;
  backgroundColor?: ColorValue;
  borderColor?: ColorValue;
  disabledForegroundColor?: ColorValue;
  disabledBackgroundColor?: ColorValue;
  disabledBorderColor?: ColorValue;
};

export type ButtonStylesConfig = Pick<ButtonProps, 'inverseTheme' | 'type' | 'variant'>;

/**
 * Returns the colors for a button variant and type.
 *
 * @param params.variant The button variant.
 * @param params.type The button type.
 * @param params.inverseTheme Whether the button sits on an inverse background.
 * @returns The button style for that combination.
 */
export const useButtonStyles = ({ inverseTheme = false, variant, type }: ButtonStylesConfig) => {
  const {
    theme: { semantics },
  } = useTheme();

  const category = variant.concat(type[0].toUpperCase() + type.slice(1)) as ButtonStyleCategory;

  const defaultButtonStyles: Record<ButtonStyleCategory, ButtonStyle> = useMemo(() => {
    return {
      primarySolid: {
        foregroundColor: semantics.buttonPrimaryTextOnAccent,
        backgroundColor: semantics.buttonPrimaryBg,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: semantics.backgroundUtilityDisabled,
        disabledBorderColor: undefined,
      },
      primaryOutline: {
        foregroundColor: semantics.buttonPrimaryText,
        backgroundColor: undefined,
        borderColor: semantics.buttonPrimaryBorder,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: semantics.borderUtilityDisabled,
      },
      primaryGhost: {
        foregroundColor: semantics.buttonPrimaryText,
        backgroundColor: undefined,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: undefined,
      },
      secondarySolid: {
        foregroundColor: semantics.buttonSecondaryTextOnAccent,
        backgroundColor: semantics.buttonSecondaryBg,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: semantics.backgroundUtilityDisabled,
        disabledBorderColor: undefined,
      },
      secondaryOutline: {
        foregroundColor: semantics.buttonSecondaryText,
        backgroundColor: undefined,
        borderColor: semantics.buttonSecondaryBorder,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: semantics.borderUtilityDisabled,
      },
      secondaryGhost: {
        foregroundColor: semantics.buttonSecondaryText,
        backgroundColor: undefined,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: undefined,
      },
      destructiveSolid: {
        foregroundColor: semantics.buttonDestructiveTextOnAccent,
        backgroundColor: semantics.buttonDestructiveBg,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: semantics.backgroundUtilityDisabled,
        disabledBorderColor: undefined,
      },
      destructiveOutline: {
        foregroundColor: semantics.buttonDestructiveText,
        backgroundColor: undefined,
        borderColor: semantics.buttonDestructiveBorder,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: semantics.borderUtilityDisabled,
      },
      destructiveGhost: {
        foregroundColor: semantics.buttonDestructiveText,
        backgroundColor: undefined,
        borderColor: undefined,
        disabledForegroundColor: semantics.textDisabled,
        disabledBackgroundColor: undefined,
        disabledBorderColor: undefined,
      },
    };
  }, [semantics]);

  const buttonStyle = defaultButtonStyles[category];

  return useMemo(() => {
    if (!inverseTheme || type === 'solid') return buttonStyle;
    const inverseColors = {
      destructive: {
        borderColor: semantics.buttonDestructiveBorderOnDark,
        foregroundColor: semantics.buttonDestructiveTextOnDark,
      },
      primary: {
        borderColor: semantics.buttonPrimaryBorderOnDark,
        foregroundColor: semantics.buttonPrimaryTextOnDark,
      },
      secondary: {
        borderColor: semantics.buttonSecondaryBorderOnDark,
        foregroundColor: semantics.buttonSecondaryTextOnDark,
      },
    }[variant];
    return {
      ...buttonStyle,
      borderColor: buttonStyle.borderColor ? inverseColors.borderColor : undefined,
      foregroundColor: inverseColors.foregroundColor,
    };
  }, [buttonStyle, inverseTheme, semantics, type, variant]);
};
