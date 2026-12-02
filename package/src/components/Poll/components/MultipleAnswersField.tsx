import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import Animated from 'react-native-reanimated';

import { MultipleVotesSettings } from './MultipleVotesSettings';

import { useTheme, useTranslationContext } from '../../../contexts';
import { useAnimationsContext } from '../../../contexts/animationsContext/AnimationsContext';
import { useMessageComposer } from '../../../contexts/messageInputContext/hooks/useMessageComposer';
import { primitives } from '../../../theme';
import { useRtlMirrorSwitchStyle } from '../../../utils/rtlMirrorSwitchStyle';
export const MultipleAnswersField = () => {
  const animations = useAnimationsContext();
  const [allowMultipleVotes, setAllowMultipleVotes] = useState<boolean>(false);
  const { t } = useTranslationContext();
  const messageComposer = useMessageComposer();
  const { pollComposer } = messageComposer;
  const { updateFields } = pollComposer;

  const {
    theme: {
      poll: {
        createContent: { multipleAnswers },
      },
    },
  } = useTheme();

  const styles = useStyles();

  const onEnforceUniqueVoteHandler = useCallback(
    async (value: boolean) => {
      setAllowMultipleVotes(value);
      await updateFields({ data: { enforce_unique_vote: !value } });
    },
    [updateFields],
  );

  return (
    <Animated.View
      layout={animations.transitions.pollComposer.layout}
      style={[styles.multipleAnswersWrapper, multipleAnswers.wrapper]}
    >
      <View style={[styles.optionCard, multipleAnswers.optionCard]}>
        <View style={[styles.optionCardContent, multipleAnswers.optionCardContent]}>
          <Text style={[styles.title, multipleAnswers.title]}>
            {t('poll.createPoll.multipleVotes.label', 'Multiple votes')}
          </Text>
          <Text style={[styles.description, multipleAnswers.description]}>
            {t('poll.createPoll.multipleVotes.description', 'Select more than one option')}
          </Text>
        </View>
        <Switch
          onValueChange={onEnforceUniqueVoteHandler}
          value={allowMultipleVotes}
          style={[styles.optionCardSwitch, multipleAnswers.optionCardSwitch]}
        />
      </View>
      {allowMultipleVotes ? <MultipleVotesSettings /> : null}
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
      multipleAnswersWrapper: {
        backgroundColor: semantics.backgroundCoreSurfaceCard,
        padding: primitives.spacingMd,
        borderRadius: primitives.radiusLg,
        gap: primitives.spacingMd,
      },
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
    });
  }, [rtlMirrorSwitchStyle, semantics]);
};
