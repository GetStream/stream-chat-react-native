import { useMemo } from 'react';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { PollState } from 'stream-chat';

import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { getTranslatedText } from '../../../utils/i18n/getTranslatedText';

export type UseChannelPreviewPollLabelProps = {
  pollId: string;
};

const selector = (nextValue: PollState) => ({
  latest_votes_by_option: nextValue.latest_votes_by_option,
  options: nextValue.options,
});

/**
 * The preview label for the latest vote on a poll, such as "You voted: Option".
 *
 * @param params.pollId ID of the poll.
 * @returns The label, or `undefined` when the poll has no votes.
 */
export const useChannelPreviewPollLabel = ({ pollId }: UseChannelPreviewPollLabelProps) => {
  const { client } = useChatContext();
  const { t, userLanguage } = useTranslationContext();
  const poll = client.polls.fromState(pollId);
  const pollState = useStateStore(poll?.state, selector) ?? ({} as PollState);
  const { latest_votes_by_option: latestVotesByOption, options: pollOptions } = pollState;

  const latestVotes = useMemo(
    () =>
      latestVotesByOption
        ? Object.values(latestVotesByOption)
            .flatMap((votes) => votes?.[0] ?? [])
            .sort((a, b) => b.created_at - a.created_at)
        : [],
    [latestVotesByOption],
  );

  return useMemo(() => {
    if (!(latestVotes && latestVotes.length && latestVotes[0].user)) return;
    {
      const option = pollOptions?.find((option) => option.id === latestVotes[0].option_id);
      const voteUser = latestVotes[0].user;
      const optionText = option
        ? (getTranslatedText(option.text_i18n, userLanguage) ?? option.text)
        : undefined;
      if (voteUser.id === client.user?.id) {
        return t('channelPreview.pollVote.byYou.label', 'You voted: {{ option }}', {
          option: optionText,
        });
      } else {
        return t('channelPreview.pollVote.withUser.label', '{{ user }} voted: {{ option }}', {
          user: voteUser.name || voteUser.id,
          option: optionText,
        });
      }
    }
  }, [latestVotes, pollOptions, client.user?.id, t, userLanguage]);
};
