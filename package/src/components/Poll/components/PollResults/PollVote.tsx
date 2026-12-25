import { useMemo } from 'react';

import { StyleSheet, Text, View } from 'react-native';

import type { PollVoteResponseData as PollVoteClass } from 'stream-chat';
import { convertTimestampToDate } from 'stream-chat';

import { useTheme, useTranslationContext } from '../../../../contexts';
import { getDateString } from '../../../../i18n/utils';
import { primitives } from '../../../../theme';
import { UserAvatar } from '../../../ui/Avatar/UserAvatar';

import { usePollState } from '../../hooks/usePollState';

export const PollVote = ({ vote }: { vote: PollVoteClass }) => {
  const { t, tDateTimeParser } = useTranslationContext();
  const { votingVisibility } = usePollState();
  const {
    theme: {
      poll: {
        results: {
          vote: { container, dateText, userName },
        },
      },
    },
  } = useTheme();
  const styles = useStyles();

  const dateString = useMemo(
    () =>
      getDateString({
        messageCreatedAt: convertTimestampToDate(vote.created_at),
        t,
        tDateTimeParser,
        timestampTranslationKey: 'timestamp.PollVote',
      }),
    [vote.created_at, t, tDateTimeParser],
  );

  const isAnonymous = useMemo(() => votingVisibility === 'anonymous', [votingVisibility]);

  return (
    <View style={[styles.voteContainer, container]}>
      <View style={styles.userContainer}>
        {!isAnonymous && vote.user ? <UserAvatar user={vote.user} size='md' showBorder /> : null}
        <Text style={[styles.voteUserName, userName]}>
          {isAnonymous
            ? t('common.anonymousUser.label', 'Anonymous')
            : (vote.user?.name ?? vote.user?.id)}
        </Text>
      </View>
      <Text style={[styles.voteDate, dateText]}>{dateString}</Text>
    </View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      voteContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: primitives.spacingXs,
      },
      voteDate: {
        fontSize: primitives.typographyFontSizeMd,
        lineHeight: primitives.typographyLineHeightNormal,
        color: semantics.textTertiary,
        textAlign: 'left',
      },
      voteUserName: {
        fontSize: primitives.typographyFontSizeMd,
        lineHeight: primitives.typographyLineHeightNormal,
        color: semantics.textPrimary,
        paddingStart: primitives.spacingXs,
        textAlign: 'left',
      },
      userContainer: {
        flexDirection: 'row',
        alignItems: 'center',
      },
    });
  }, [semantics]);
};
