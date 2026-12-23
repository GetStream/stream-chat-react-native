import React, { useCallback, useMemo, useRef } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';
import type { FocusEvent } from 'react-native';

import { Pressable } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState } from 'stream-chat';

import { getMaxQueryLength, limitQuery } from './utils/queryLength';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../contexts/searchContext/SearchContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../hooks/useStableCallback';
import { components, primitives } from '../../theme';
import type { TextInputRef } from '../../types/react-native-compat';
import { transitions } from '../../utils/animations/transitions';
import { Button } from '../ui/Button/Button';
import { Input, type InputProps } from '../ui/Input/Input';

const searchControllerStateSelector = ({ isActive, searchQuery }: SearchControllerState) => ({
  isActive,
  searchQuery,
});

export type SearchBarProps = {
  /** Disables the search field. Defaults to false. */
  disabled?: boolean;
  /** Props for the search field. */
  inputProps?: Partial<Omit<InputProps, 'onChangeText' | 'value'>>;
  /** Placeholder of the search field. Defaults to the translated "Search". */
  placeholder?: string;
};

/** The search field, with a button that clears it and one that leaves search. */
export const SearchBar = ({ disabled = false, inputProps, placeholder }: SearchBarProps) => {
  const { icons } = useComponentsContext();
  const { searchController } = useSearchContext();
  const {
    theme: {
      search: { bar },
      semantics,
    },
  } = useTheme();
  const { t } = useTranslationContext();
  const inputRef = useRef<TextInputRef>(null);
  const { isActive, searchQuery } = useStateStore(
    searchController.state,
    searchControllerStateSelector,
  );

  const handleChangeText = useStableCallback((text: string) => {
    if (!text) {
      searchController.clear();
      return;
    }
    searchController.activate();
    const query = limitQuery(text, getMaxQueryLength(searchController.sources));
    if (query === searchController.searchQuery) return;
    void searchController.search(query);
  });

  const handleFocus = useStableCallback((event: FocusEvent) => {
    searchController.activate();
    inputProps?.onFocus?.(event);
  });

  const handleClear = useStableCallback(() => {
    searchController.clear();
    inputRef.current?.focus();
  });

  const handleExit = useStableCallback(() => {
    inputRef.current?.blur();
    searchController.exit();
  });

  const searchIconColor =
    isActive || searchQuery ? semantics.inputTextIconActive : semantics.inputTextIcon;
  const StartIcon = useCallback(
    () => (
      <icons.Search
        height={components.iconSizeMd}
        stroke={searchIconColor}
        width={components.iconSizeMd}
      />
    ),
    [icons, searchIconColor],
  );

  const ClearButton = useCallback(
    () => (
      <Pressable
        accessibilityLabel={t('search.bar.clear.accessibilityLabel', 'Clear search')}
        accessibilityRole='button'
        onPress={handleClear}
        style={styles.clearButton}
        testID='search-clear-button'
      >
        <icons.XCircle
          height={components.iconSizeMd}
          stroke={semantics.buttonSecondaryText}
          width={components.iconSizeMd}
        />
      </Pressable>
    ),
    [handleClear, icons, semantics.buttonSecondaryText, t],
  );

  const containerStyle = useMemo(
    () => [styles.input, searchQuery ? styles.filledInput : undefined, bar.input],
    [bar.input, searchQuery],
  );

  const EndButton = searchQuery ? ClearButton : undefined;
  // `Input` swaps its icons in RTL on top of the row being mirrored, so they are passed swapped.
  const { isRTL } = I18nManager;

  return (
    <View style={[styles.container, bar.container]} testID='search-bar'>
      <View style={styles.inputWrapper}>
        <Input
          accessibilityLabel={t('search.bar.input.accessibilityLabel', 'Search')}
          autoCapitalize='none'
          autoCorrect={false}
          LeadingIcon={isRTL ? EndButton : StartIcon}
          placeholder={placeholder ?? t('search.bar.input.placeholder', 'Search')}
          returnKeyType='search'
          testID='search-bar-input'
          variant='outline'
          {...inputProps}
          containerLayout={transitions.layout200}
          containerStyle={containerStyle}
          editable={!disabled}
          helperText={false}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          ref={inputRef}
          TrailingIcon={isRTL ? StartIcon : EndButton}
          value={searchQuery}
        />
      </View>
      {isActive ? (
        <Animated.View
          entering={transitions.fadeIn200}
          exiting={transitions.fadeOut200}
          style={styles.cancelContainer}
        >
          <Button
            accessibilityLabelKey='search.bar.exit.accessibilityLabel'
            label={t('common.cancel.label', 'Cancel')}
            onPress={handleExit}
            size='md'
            style={[styles.cancelButton, bar.cancelButton]}
            testID='search-cancel-button'
            type='ghost'
            variant='primary'
          />
        </Animated.View>
      ) : null}
    </View>
  );
};

SearchBar.displayName = 'SearchBar{search.bar}';

const styles = StyleSheet.create({
  cancelButton: {
    width: 'auto',
  },
  cancelContainer: {
    marginEnd: -primitives.spacingXs,
    marginStart: primitives.spacingXxs,
  },
  clearButton: {
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
    width: components.buttonHitTargetMinWidth,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingEnd: primitives.spacingMd,
    paddingStart: primitives.spacingMd,
    paddingVertical: primitives.spacingXs,
  },
  filledInput: {
    paddingEnd: primitives.spacingNone,
  },
  input: {
    borderRadius: components.inputRadiusSearchInput,
    paddingEnd: primitives.spacingMd,
    paddingStart: primitives.spacingMd,
    paddingVertical: primitives.spacingNone,
  },
  inputWrapper: {
    flex: 1,
  },
});
