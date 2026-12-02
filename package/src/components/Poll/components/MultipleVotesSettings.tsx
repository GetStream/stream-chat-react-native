import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import Animated, { StretchInY, StretchOutY } from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import { PollComposerState } from 'stream-chat';

import { useCreatePollContentContext, useTheme, useTranslationContext } from '../../../contexts';
import { useAnimationsContext } from '../../../contexts/animationsContext/AnimationsContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useMessageComposer } from '../../../contexts/messageInputContext/hooks/useMessageComposer';
import { useStableCallback } from '../../../hooks';
import { primitives } from '../../../theme';
import type { TextInputRef } from '../../../types/react-native-compat';
import { useRtlMirrorSwitchStyle } from '../../../utils/rtlMirrorSwitchStyle';
import { Button } from '../../ui';

const pollComposerStateSelector = (state: PollComposerState) => ({
  max_votes_allowed: state.data.max_votes_allowed,
});

const modalStateSelector = (state: { isClosing: boolean }) => ({
  isClosing: state.isClosing,
});

const MaxVotesTextInput = () => {
  const messageComposer = useMessageComposer();
  const { pollComposer } = messageComposer;
  const { handleFieldBlur, updateFields } = pollComposer;
  const { max_votes_allowed } = useStateStore(pollComposer.state, pollComposerStateSelector);
  const {
    theme: {
      poll: {
        createContent: { multipleAnswers },
      },
    },
  } = useTheme();
  const hasSelectedInitialValueRef = useRef(false);
  const inputRef = useRef<TextInputRef>(null);

  const styles = useStyles();

  const onChangeTextHandler = useCallback(
    async (newText: string) => {
      await updateFields({ data: { max_votes_allowed: newText } });
    },
    [updateFields],
  );

  const onBlurHandler = useCallback(async () => {
    await handleFieldBlur('max_votes_allowed');
  }, [handleFieldBlur]);

  useEffect(() => {
    if (hasSelectedInitialValueRef.current || max_votes_allowed.length === 0) {
      return;
    }

    hasSelectedInitialValueRef.current = true;

    const focusFrame = requestAnimationFrame(() => {
      inputRef.current?.focus();

      if (Platform.OS !== 'ios') {
        return;
      }

      requestAnimationFrame(() => {
        inputRef.current?.setNativeProps({
          selection: {
            end: max_votes_allowed.length,
            start: 0,
          },
        });
      });
    });

    return () => {
      cancelAnimationFrame(focusFrame);
    };
  }, [max_votes_allowed.length]);

  return (
    <TextInput
      autoFocus
      inputMode='numeric'
      onBlur={onBlurHandler}
      onChangeText={onChangeTextHandler}
      ref={inputRef}
      selectTextOnFocus
      style={[styles.input, multipleAnswers.input]}
      value={max_votes_allowed}
    />
  );
};

export const MultipleVotesSettings = () => {
  const animations = useAnimationsContext();
  const [allowMaxVotesPerPerson, setAllowMaxVotesPerPerson] = useState<boolean>(false);
  const { t } = useTranslationContext();
  const { icons } = useComponentsContext();
  const { modalStateStore } = useCreatePollContentContext();
  const { isClosing = false } = useStateStore(modalStateStore, modalStateSelector) ?? {};
  const messageComposer = useMessageComposer();
  const { pollComposer } = messageComposer;
  const { updateFields } = pollComposer;
  const { max_votes_allowed } = useStateStore(pollComposer.state, pollComposerStateSelector);
  const {
    theme: {
      poll: {
        createContent: { multipleAnswers },
      },
    },
  } = useTheme();
  const styles = useStyles();

  const decrementDisabled = Number(max_votes_allowed) <= 2;
  const incrementDisabled = Number(max_votes_allowed) >= 10;

  const decrementMaxVotes = useStableCallback(async () => {
    const numericValue = Number(pollComposer.state.getLatestValue().data.max_votes_allowed.trim());
    if (Number.isInteger(numericValue)) {
      await updateFields({ data: { max_votes_allowed: String(numericValue - 1) } });
    }
  });

  const incrementMaxVotes = useStableCallback(async () => {
    const numericValue = Number(pollComposer.state.getLatestValue().data.max_votes_allowed.trim());
    if (Number.isInteger(numericValue)) {
      await updateFields({ data: { max_votes_allowed: String(numericValue + 1) } });
    }
  });

  const onMaxVotesPerPersonHandler = useStableCallback(async (value: boolean) => {
    const currentValue = pollComposer.state.getLatestValue().data.max_votes_allowed;
    setAllowMaxVotesPerPerson(value);
    await updateFields({
      data: {
        max_votes_allowed: value ? (currentValue === '' ? '2' : currentValue) : '',
      },
    });
  });

  return (
    <Animated.View
      layout={animations.transitions.pollComposer.layout}
      entering={StretchInY.duration(200)}
      exiting={isClosing ? undefined : StretchOutY.duration(200)}
      style={[styles.settingsWrapper, multipleAnswers.settingsWrapper]}
    >
      <View style={[styles.optionCard, multipleAnswers.optionCard]}>
        <View style={[styles.optionCardContent, multipleAnswers.optionCardContent]}>
          <Text style={[styles.title, multipleAnswers.title]}>
            {t('poll.createPoll.maxVotes.label', 'Limit votes per person')}
          </Text>
          <Text style={[styles.description, multipleAnswers.description]}>
            {t('poll.createPoll.maxVotes.description', 'Choose between 2–10 options')}
          </Text>
        </View>
        <Switch
          onValueChange={onMaxVotesPerPersonHandler}
          value={allowMaxVotesPerPerson}
          style={[styles.optionCardSwitch, multipleAnswers.optionCardSwitch]}
        />
      </View>
      {allowMaxVotesPerPerson ? (
        <Animated.View
          entering={StretchInY.duration(200)}
          exiting={isClosing ? undefined : StretchOutY.duration(200)}
          style={[styles.row, multipleAnswers.row]}
        >
          <Button
            accessibilityLabelKey='poll.createPoll.maxVotes.decrease.accessibilityLabel'
            variant='secondary'
            type='outline'
            size='md'
            iconOnly
            LeadingIcon={icons.Minus}
            onPress={decrementMaxVotes}
            disabled={decrementDisabled}
            style={decrementDisabled ? styles.buttonDisabled : styles.buttonEnabled}
            testID='max-votes-decrement'
          />
          <MaxVotesTextInput />
          <Button
            accessibilityLabelKey='poll.createPoll.maxVotes.increase.accessibilityLabel'
            variant='secondary'
            type='outline'
            size='md'
            iconOnly
            LeadingIcon={icons.Plus}
            onPress={incrementMaxVotes}
            disabled={incrementDisabled}
            style={incrementDisabled ? styles.buttonDisabled : styles.buttonEnabled}
            testID='max-votes-increment'
          />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  const rtlMirrorSwitchStyle = useRtlMirrorSwitchStyle();

  return useMemo(() => {
    return StyleSheet.create({
      title: {
        color: semantics.textPrimary,
        fontSize: primitives.typographyFontSizeMd,
        fontWeight: primitives.typographyFontWeightSemiBold,
        lineHeight: primitives.typographyLineHeightNormal,
        textAlign: 'left',
      },
      description: {
        color: semantics.textTertiary,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightNormal,
        textAlign: 'left',
      },
      optionCardContent: {
        gap: primitives.spacingXxs,
        flex: 1,
        alignItems: 'flex-start',
      },
      optionCard: {
        alignItems: 'center',
        justifyContent: 'space-between',
        flexDirection: 'row',
      },
      optionCardSwitch: { width: 64, ...rtlMirrorSwitchStyle },
      settingsWrapper: {
        gap: primitives.spacingMd,
      },
      row: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXs,
      },
      input: {
        color: semantics.textPrimary,
        fontSize: primitives.typographyFontSizeMd,
        minWidth: 32,
        paddingHorizontal: 0,
        paddingVertical: primitives.spacingMd,
        textAlign: 'center',
      },
      buttonEnabled: {
        borderColor: semantics.borderCoreOnSurface,
      },
      buttonDisabled: {
        borderColor: semantics.borderUtilityDisabledOnSurface,
      },
    });
  }, [rtlMirrorSwitchStyle, semantics]);
};
