import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { primitives } from '../../theme';
import { Button } from '../ui/Button/Button';

// The space that makes the touch area of each size 48 points tall.
const TOUCH_AREA_SPACING = { md: primitives.spacingXxs, sm: primitives.spacingXs };

export type SearchRetryButtonProps = {
  /** Runs the failed search again. */
  retry: () => void;
  accessibilityLabelParams?: Record<string, unknown>;
  accessibilityLabelKey?: string;
  /** Whether a retry runs, which disables the button. */
  isRetrying?: boolean;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
};

/** The "Try again" button of a failed search. */
export const SearchRetryButton = ({
  accessibilityLabelKey,
  accessibilityLabelParams,
  isRetrying = false,
  retry,
  size = 'sm',
  style,
}: SearchRetryButtonProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      search: { retryButton },
    },
  } = useTheme();

  return (
    <Button
      accessibilityLabelKey={accessibilityLabelKey}
      accessibilityLabelParams={accessibilityLabelParams}
      disabled={isRetrying}
      hitSlop={TOUCH_AREA_SPACING[size]}
      label={t('common.tryAgain.label', 'Try again')}
      onPress={retry}
      size={size}
      style={[styles.button, { marginVertical: TOUCH_AREA_SPACING[size] }, style, retryButton]}
      testID='search-retry-button'
      type='outline'
      variant='secondary'
    />
  );
};

SearchRetryButton.displayName = 'SearchRetryButton{search.retryButton}';

const styles = StyleSheet.create({
  button: { width: 'auto' },
});
