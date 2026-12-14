import { useCallback, useMemo, useState } from 'react';
import { FlatList, type FlatListProps, StyleSheet, Text, View } from 'react-native';

import type { PollVoteResponseData } from 'stream-chat';
import { convertTimestampToDate } from 'stream-chat';

import type { PollButtonProps } from './Button';
import { PollInputDialog } from './PollInputDialog';

import type { PollContextValue } from '../../../contexts';
import {
  PollContextProvider,
  useChatContext,
  usePollContext,
  useTheme,
  useTranslationContext,
} from '../../../contexts';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { getDateString } from '../../../i18n/utils';
import { primitives } from '../../../theme';
import { Button } from '../../ui';
import { UserAvatar } from '../../ui/Avatar/UserAvatar';
import { usePollAnswersPagination } from '../hooks/usePollAnswersPagination';
import { usePollState } from '../hooks/usePollState';
import { usePollTextTranslation } from '../hooks/usePollTextTranslation';

export const AnswerListAddCommentButton = (props: PollButtonProps) => {
  const { t } = useTranslationContext();
  const { message, poll } = usePollContext();
  const { addComment, ownAnswer } = usePollState();
  const [showAddCommentDialog, setShowAddCommentDialog] = useState(false);
  const { onPress } = props;

  const styles = useStyles();

  const onPressHandler = useCallback(() => {
    if (onPress) {
      onPress({ message, poll });
      return;
    }

    setShowAddCommentDialog(true);
  }, [message, onPress, poll]);

  return (
    <View style={styles.inlineButton}>
      <Button
        variant={'secondary'}
        type={'ghost'}
        size={'lg'}
        label={
          ownAnswer
            ? t('poll.updateComment.label', 'Update your comment')
            : t('poll.addComment.label', 'Add a comment')
        }
        onPress={onPressHandler}
      />
      {showAddCommentDialog ? (
        <PollInputDialog
          closeDialog={() => setShowAddCommentDialog(false)}
          initialValue={ownAnswer?.answer_text ?? ''}
          onSubmit={addComment}
          placeholder={t('poll.addComment.placeholder', 'Your comment')}
          title={t('poll.addComment.label', 'Add a comment')}
          visible={showAddCommentDialog}
        />
      ) : null}
    </View>
  );
};

export type PollAnswersListProps = PollContextValue & {
  additionalFlatListProps?: Partial<FlatListProps<PollVoteResponseData>>;
};

export const PollAnswerListItem = ({ answer }: { answer: PollVoteResponseData }) => {
  const { client } = useChatContext();
  const { t, tDateTimeParser } = useTranslationContext();
  const { votingVisibility } = usePollState();
  const translate = usePollTextTranslation();

  const {
    theme: {
      poll: {
        answersList: { item: itemStyle },
      },
    },
  } = useTheme();
  const styles = useStyles();

  const dateString = useMemo(
    () =>
      getDateString({
        messageCreatedAt: convertTimestampToDate(answer.updated_at),
        t,
        tDateTimeParser,
        timestampTranslationKey: 'timestamp.PollVote',
      }),
    [answer.updated_at, t, tDateTimeParser],
  );

  const isMyAnswer = client.userId === answer.user?.id;

  const isAnonymous = useMemo(
    () => votingVisibility === 'anonymous' && !isMyAnswer,
    [votingVisibility, isMyAnswer],
  );

  const answerAuthorName = isMyAnswer ? t('common.you.label', 'You') : answer.user?.name;

  return (
    <View style={[styles.listItemWrapper, itemStyle.wrapper]}>
      <View style={[styles.listItemContainer, itemStyle.container]}>
        <Text style={[styles.listItemAnswerText, itemStyle.answerText]}>
          {translate(answer.answer_text ?? '', answer.answer_text_i18n)}
        </Text>
        <View style={[styles.listItemInfoContainer, itemStyle.infoContainer]}>
          <View style={[styles.listItemUserInfoContainer, itemStyle.userInfoContainer]}>
            {!isAnonymous && answer.user?.image ? (
              <UserAvatar user={answer.user} size='sm' showBorder />
            ) : null}
            <Text style={styles.listItemInfoUserName}>
              {isAnonymous ? t('common.anonymousUser.label', 'Anonymous') : answerAuthorName}
            </Text>
            <Text style={styles.listItemInfoDate}>{dateString}</Text>
          </View>
        </View>
      </View>
      {isMyAnswer ? <AnswerListAddCommentButton /> : null}
    </View>
  );
};

const renderPollAnswerListItem = ({ item }: { item: PollVoteResponseData }) => (
  <PollAnswerListItem answer={item} />
);

export const PollAnswersListContent = ({
  additionalFlatListProps,
}: Pick<PollAnswersListProps, 'additionalFlatListProps'>) => {
  const { hasNextPage, loadMore, pollAnswers } = usePollAnswersPagination();
  const {
    theme: {
      poll: {
        answersList: { container, contentContainer },
      },
    },
  } = useTheme();
  const styles = useStyles();

  return (
    <View style={[styles.container, container]}>
      <FlatList
        data={pollAnswers}
        keyExtractor={(item) => `poll_answer_${item.id}`}
        contentContainerStyle={[styles.contentContainer, contentContainer]}
        onEndReached={() => hasNextPage && loadMore()}
        renderItem={renderPollAnswerListItem}
        {...additionalFlatListProps}
      />
    </View>
  );
};

export const PollAnswersList = ({
  additionalFlatListProps,
  message,
  poll,
}: PollAnswersListProps) => {
  const { PollAnswersListContent: PollAnswersListContentComponent } = useComponentsContext();
  return (
    <PollContextProvider value={{ message, poll }}>
      <PollAnswersListContentComponent additionalFlatListProps={additionalFlatListProps} />
    </PollContextProvider>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        contentContainer: { gap: primitives.spacingMd, padding: primitives.spacingMd },
        container: {
          flex: 1,
          backgroundColor: semantics.backgroundCoreElevation1,
        },
        listItemAnswerText: {
          fontSize: primitives.typographyFontSizeMd,
          lineHeight: primitives.typographyLineHeightNormal,
          color: semantics.textPrimary,
        },
        listItemWrapper: {
          borderRadius: primitives.radiusLg,
          backgroundColor: semantics.backgroundCoreSurfaceCard,
        },
        listItemContainer: {
          padding: primitives.spacingMd,
          gap: primitives.spacingXs,
        },
        listItemInfoContainer: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        listItemInfoUserName: {
          color: semantics.chatTextUsername,
          fontSize: primitives.typographyFontSizeSm,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
        },
        listItemInfoDate: {
          fontSize: primitives.typographyFontSizeSm,
          color: semantics.textTertiary,
        },
        listItemUserInfoContainer: {
          gap: primitives.spacingXs,
          alignItems: 'center',
          flexDirection: 'row',
        },
        inlineButton: {
          borderColor: semantics.borderCoreDefault,
          borderTopWidth: 1,
        },
      }),
    [semantics],
  );
};
