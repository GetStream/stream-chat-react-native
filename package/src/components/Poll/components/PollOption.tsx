import { useCallback, useMemo } from 'react';

import type { ScrollViewProps } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScrollView } from 'react-native-gesture-handler';

import type {
  PollOptionResponseData as PollOptionClass,
  PollVoteResponseData,
  UserResponse,
} from 'stream-chat';

import type { PollVoteButtonProps } from './Button';

import type { PollContextValue } from '../../../contexts';
import {
  PollContextProvider,
  useOwnCapabilitiesContext,
  usePollContext,
  useTheme,
  useTranslationContext,
} from '../../../contexts';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';

import { primitives } from '../../../theme';
import { ProgressBar } from '../../ProgressControl/ProgressBar';
import { UserAvatarStack } from '../../ui/Avatar/AvatarStack';
import { useIsPollCreatedByCurrentUser } from '../hook/useIsPollCreatedByCurrentUser';
import { usePollState } from '../hooks/usePollState';
import { usePollTextTranslation } from '../hooks/usePollTextTranslation';
import { usePollVoteToggle } from '../hooks/usePollVoteToggle';

const pollVoteAccessibilityStates = {
  checked: { checked: true, selected: true },
  unchecked: { checked: false, selected: false },
} as const;

export type PollOptionProps = {
  option: PollOptionClass;
  showProgressBar?: boolean;
  forceIncoming?: boolean;
};

export type PollAllOptionsContentProps = PollContextValue & {
  additionalScrollViewProps?: Partial<ScrollViewProps>;
};

export const PollAllOptionsContent = ({
  additionalScrollViewProps,
}: Pick<PollAllOptionsContentProps, 'additionalScrollViewProps'>) => {
  const { t } = useTranslationContext();
  const { name, nameI18n, options } = usePollState();
  const translate = usePollTextTranslation();

  const {
    theme: {
      poll: {
        allOptions: { listContainer, titleContainer, titleText, wrapper },
      },
    },
  } = useTheme();
  const styles = useAllOptionStyles();

  return (
    <ScrollView
      contentContainerStyle={styles.allOptionsContentContainer}
      style={[styles.allOptionsWrapper, wrapper]}
      {...additionalScrollViewProps}
    >
      <View style={[styles.allOptionsTitleContainer, titleContainer]}>
        <Text style={styles.allOptionsTitleMeta}>{t('poll.question.label', 'Question')}</Text>
        <Text style={[styles.allOptionsTitleText, titleText]}>{translate(name, nameI18n)}</Text>
      </View>
      <View style={[styles.allOptionsListContainer, listContainer]}>
        {options?.map((option: PollOptionClass) => (
          <View key={`full_poll_options_${option.id}`} style={styles.optionWrapper}>
            <PollOption key={option.id} option={option} forceIncoming />
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export const PollAllOptions = ({
  additionalScrollViewProps,
  message,
  poll,
}: PollAllOptionsContentProps) => {
  const { PollAllOptionsContent: PollAllOptionsContentComponent } = useComponentsContext();
  return (
    <PollContextProvider value={{ message, poll }}>
      <PollAllOptionsContentComponent additionalScrollViewProps={additionalScrollViewProps} />
    </PollContextProvider>
  );
};

export const PollOption = ({ option, showProgressBar = true, forceIncoming }: PollOptionProps) => {
  const { latestVotesByOption, voteCountsByOption, voteCount } = usePollState();
  const { t } = useTranslationContext();
  const translate = usePollTextTranslation();
  const isPollCreatedByClient = useIsPollCreatedByCurrentUser();
  // `forceIncoming` marks the full-options surface, a neutral card rather than a bubble, so it wins
  // over poll ownership.
  const isIncoming = !isPollCreatedByClient || !!forceIncoming;
  const styles = useStyles({ isIncoming });

  const relevantVotes = useMemo(
    () => latestVotesByOption?.[option.id] || [],
    [latestVotesByOption, option.id],
  );

  const votes = voteCountsByOption[option.id] || 0;

  const {
    theme: {
      poll: {
        message: {
          option: { text, votesContainer, container, info, header, votesText },
        },
      },
      semantics,
    },
  } = useTheme();
  const unFilledColor = isIncoming
    ? semantics.chatPollProgressTrackIncoming
    : semantics.chatPollProgressTrackOutgoing;

  const filledColor = isIncoming
    ? semantics.chatPollProgressFillIncoming
    : semantics.chatPollProgressFillOutgoing;

  return (
    <View style={[styles.container, container]}>
      <VoteButton forceIncoming={forceIncoming} option={option} />
      <View style={[styles.info, info]}>
        <View style={[styles.header, header]}>
          <Text ellipsizeMode='tail' numberOfLines={2} style={[styles.text, text]}>
            {translate(option.text, option.text_i18n)}
          </Text>
          <View style={[styles.votesContainer, votesContainer]}>
            {relevantVotes.length > 0 ? (
              <UserAvatarStack
                users={relevantVotes
                  .map((vote: PollVoteResponseData) => vote.user)
                  .filter((user): user is UserResponse => Boolean(user))}
                overlap={0.2}
                maxVisible={3}
                avatarSize='xs'
              />
            ) : null}

            <Text
              accessibilityLabel={t('poll.votes.text', {
                count: votes,
                defaultValue_one: '{{count}} vote',
                defaultValue_other: '{{count}} votes',
              })}
              style={[styles.votesText, votesText]}
            >
              {votes}
            </Text>
          </View>
        </View>
        {showProgressBar ? (
          <View style={styles.progressBarContainer}>
            <ProgressBar
              progress={votes / voteCount}
              filledColor={filledColor}
              emptyColor={unFilledColor}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
};

export const VoteButton = ({ forceIncoming, onPress, option }: PollVoteButtonProps) => {
  const { icons } = useComponentsContext();
  const { message, poll } = usePollContext();
  const { isClosed, ownVotesByOptionId } = usePollState();
  const ownCapabilities = useOwnCapabilitiesContext();
  const {
    theme: { semantics },
  } = useTheme();
  const isPollCreatedByClient = useIsPollCreatedByCurrentUser();
  const isIncoming = !isPollCreatedByClient || !!forceIncoming;
  const styles = useStyles({ isIncoming });

  const {
    theme: {
      poll: {
        message: {
          option: { voteButtonContainer },
        },
      },
    },
  } = useTheme();

  const toggleVote = usePollVoteToggle();
  const translate = usePollTextTranslation();

  const onPressHandler = useCallback(() => {
    if (onPress) {
      onPress({ message, poll });
      return;
    }

    toggleVote(option.id);
  }, [message, onPress, option.id, poll, toggleVote]);

  const hasVote = !!ownVotesByOptionId[option.id];
  const accessibilityState = hasVote
    ? pollVoteAccessibilityStates.checked
    : pollVoteAccessibilityStates.unchecked;

  return ownCapabilities.castPollVote && !isClosed ? (
    <Pressable
      accessibilityLabel={translate(option.text, option.text_i18n)}
      accessibilityRole={poll.data?.enforce_unique_vote ? 'radio' : 'checkbox'}
      accessibilityState={accessibilityState}
      onPress={onPressHandler}
      testID={hasVote ? 'poll-vote-button-checked' : 'poll-vote-button'}
      style={({ pressed }) => [
        { opacity: pressed ? 0.5 : 1 },
        styles.voteContainer,
        {
          borderWidth: hasVote ? 0 : 1,
          backgroundColor: hasVote ? semantics.accentPrimary : 'transparent',
          borderColor: isIncoming
            ? semantics.chatBorderOnChatIncoming
            : semantics.chatBorderOnChatOutgoing,
        },
        voteButtonContainer,
      ]}
    >
      {hasVote ? <icons.Check height={20} stroke={semantics.textOnAccent} width={20} /> : null}
    </Pressable>
  ) : null;
};

const useStyles = ({ isIncoming }: { isIncoming: boolean }) => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      container: {
        flexDirection: 'row',
        gap: primitives.spacingXs,
        alignItems: 'center',
      },
      header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: primitives.spacingXs,
        minWidth: 0,
      },
      text: {
        color: isIncoming ? semantics.chatTextIncoming : semantics.chatTextOutgoing,
        flexGrow: 1,
        flexShrink: 1,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
        textAlign: 'left',
      },
      info: {
        flexGrow: 1,
        flexShrink: 1,
        gap: primitives.spacingXs,
        minWidth: 0,
      },
      votesContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        flexShrink: 0,
        gap: primitives.spacingXs,
        minHeight: 20,
      },
      votesText: {
        color: isIncoming ? semantics.chatTextIncoming : semantics.chatTextOutgoing,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
        textAlign: 'left',
      },
      progressBarContainer: {
        flex: 1,
      },
      voteContainer: {
        borderRadius: primitives.radiusMax,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        width: 24,
      },
    });
  }, [isIncoming, semantics]);
};

const useAllOptionStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      allOptionsContentContainer: {
        padding: primitives.spacingMd,
      },
      allOptionsListContainer: {
        borderRadius: primitives.radiusLg,
        padding: primitives.spacingMd,
        backgroundColor: semantics.backgroundCoreSurfaceCard,
        marginTop: primitives.spacing2xl,
      },
      allOptionsTitleContainer: {
        borderRadius: primitives.radiusLg,
        padding: primitives.spacingMd,
        backgroundColor: semantics.backgroundCoreSurfaceCard,
      },
      allOptionsTitleText: {
        fontSize: primitives.typographyFontSizeLg,
        lineHeight: primitives.typographyLineHeightRelaxed,
        fontWeight: primitives.typographyFontWeightSemiBold,
        color: semantics.textPrimary,
        paddingTop: primitives.spacingXs,
        textAlign: 'left',
      },
      allOptionsTitleMeta: {
        fontSize: primitives.typographyFontSizeSm,
        color: semantics.textTertiary,
        lineHeight: primitives.typographyLineHeightNormal,
        fontWeight: primitives.typographyFontWeightMedium,
        textAlign: 'left',
      },
      allOptionsWrapper: {
        flex: 1,
        backgroundColor: semantics.backgroundCoreElevation1,
      },
      optionWrapper: {
        paddingVertical: primitives.spacingMd,
      },
    });
  }, [semantics]);
};
