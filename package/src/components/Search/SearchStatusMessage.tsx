import React, { useMemo } from 'react';
import { I18nManager, Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { components, primitives } from '../../theme';

// The icon draws in a 20 point viewBox, so its stroke is scaled down to be 2 points wide at 32.
const ICON_STROKE_WIDTH = (components.iconStrokeEmphasis * 20) / components.iconSizeLg;

export type SearchStatusMessageProps = {
  /** `idle` is the hint before typing, `no_results` an empty search, `failed` a failed one. */
  status: 'idle' | 'no_results' | 'failed';
  /** Whether a retry of the failed search runs. */
  isRetrying?: boolean;
  /** Runs the failed search again. "Try again" only shows when it is set. */
  retry?: () => void;
  /** The searched text, which the no results title quotes. */
  searchQuery?: string;
};

/** The centered message of the whole search. */
export const SearchStatusMessage = ({
  isRetrying,
  retry,
  searchQuery,
  status,
}: SearchStatusMessageProps) => {
  const { icons, SearchRetryButton } = useComponentsContext();
  const {
    theme: {
      search: { statusMessage },
      semantics,
    },
  } = useTheme();
  const { t } = useTranslationContext();
  const styles = useStyles();

  let title: string | undefined;
  let text: string;
  if (status === 'idle') {
    text = t('search.presearch.startTyping.text', 'Start typing to search');
  } else if (status === 'no_results') {
    title = t('search.noResults.title', 'No results for "{{ searchQuery }}"', { searchQuery });
    text = t('search.noResults.text', 'Check the spelling or try a different name.');
  } else {
    title = t('search.failed.title', "Couldn't load results");
    text = t('search.failed.text', 'Something went wrong. Please try again.');
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, statusMessage.container]}
      keyboardShouldPersistTaps='handled'
      onScrollBeginDrag={Keyboard.dismiss}
      testID={`search-status-${status}`}
    >
      <icons.MessageBubbleEmpty
        height={components.iconSizeLg}
        stroke={semantics.textTertiary}
        strokeWidth={ICON_STROKE_WIDTH}
        width={components.iconSizeLg}
      />
      <View style={[styles.content, statusMessage.content]}>
        <View style={[styles.textContainer, statusMessage.textContainer]}>
          {title ? <Text style={[styles.title, statusMessage.title]}>{title}</Text> : null}
          <Text style={[styles.text, statusMessage.text]}>{text}</Text>
        </View>
        {status === 'failed' && retry ? (
          <SearchRetryButton isRetrying={isRetrying} retry={retry} size='md' />
        ) : null}
      </View>
    </ScrollView>
  );
};

SearchStatusMessage.displayName = 'SearchStatusMessage{search.statusMessage}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          flexGrow: 1,
          gap: primitives.spacingSm,
          justifyContent: 'center',
          paddingHorizontal: primitives.spacingMd,
          paddingVertical: primitives.spacing3xl,
        },
        content: {
          alignItems: 'center',
          gap: primitives.spacingMd,
        },
        text: {
          color: semantics.textSecondary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightNormal,
          maxWidth: 200,
          textAlign: 'center',
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
        textContainer: {
          alignItems: 'center',
          gap: primitives.spacingXs,
        },
        title: {
          color: semantics.textPrimary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
          textAlign: 'center',
          writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
        },
      }),
    [semantics],
  );
};
