import type { ComponentType } from 'react';
import { useMemo } from 'react';

import type { ReactionGroupResponse, ReactionResponse } from 'stream-chat';
import { convertTimestampToDate } from 'stream-chat';

import { useChatContext } from '../../../contexts';
import type { MessagesContextValue } from '../../../contexts/messagesContext/MessagesContext';
import { useMessagesContext } from '../../../contexts/messagesContext/MessagesContext';
import type { ReactionData } from '../../../utils/utils';

export type ReactionSummary = {
  own: boolean;
  type: string;
  count?: number;
  firstReactionAt?: Date | null;
  Icon?: ComponentType | null;
  lastReactionAt?: Date | null;
  latestReactedUserNames?: string[];
  unlistedReactedUserCount?: number;
};

export type ReactionsComparator = (a: ReactionSummary, b: ReactionSummary) => number;

export type MessageReactionsData = {
  /** Reactions to display in the list. */
  latest_reactions?: ReactionResponse[];
  /** Own reactions, to tell them apart visually. */
  own_reactions?: ReactionResponse[] | null;
  /** Summary of each reaction type on the message. */
  reaction_groups?: Record<string, ReactionGroupResponse> | null;
};

type UseProcessReactionsParams = MessageReactionsData &
  Partial<Pick<MessagesContextValue, 'supportedReactions'>> & {
    sortReactions?: ReactionsComparator;
  };

export const defaultReactionsSort: ReactionsComparator = (a, b) => {
  if (a.firstReactionAt && b.firstReactionAt) {
    return +a.firstReactionAt - +b.firstReactionAt;
  }

  return a.type.localeCompare(b.type, 'en');
};

const isOwnReaction = (
  reactionType: string,
  ownReactions?: MessageReactionsData['own_reactions'],
  latestReactions?: ReactionResponse[] | null,
  userID?: string,
) =>
  (ownReactions ? ownReactions.some((reaction) => reaction.type === reactionType) : false) ||
  (latestReactions
    ? latestReactions.some(
        (reaction) => reaction?.user?.id === userID && reaction.type === reactionType,
      )
    : false);

const isSupportedReaction = (reactionType: string, supportedReactions?: ReactionData[]) =>
  supportedReactions
    ? supportedReactions.some((reactionOption) => reactionOption.type === reactionType)
    : false;

const getEmojiByReactionType = (reactionType: string, supportedReactions?: ReactionData[]) =>
  supportedReactions ? supportedReactions.find(({ type }) => type === reactionType)?.Icon : null;

const getLatestReactedUserNames = (reactionType: string, latestReactions?: ReactionResponse[]) =>
  latestReactions
    ? latestReactions.flatMap((reaction) => {
        if (reactionType && reactionType === reaction.type) {
          const username = reaction.user?.name || reaction.user?.id;
          return username ? [username] : [];
        }
        return [];
      })
    : [];

/**
 * Turns the reaction data of a message into a sorted list of reactions with extra info.
 *
 * @param props The reaction data of the message, plus optional `sortReactions` and
 * `supportedReactions` overrides.
 * @returns `existingReactions` (sorted), `hasReactions` and `totalReactionCount`.
 */
export const useProcessReactions = (props: UseProcessReactionsParams) => {
  const { supportedReactions: contextSupportedReactions } = useMessagesContext();
  const { client } = useChatContext();

  const {
    latest_reactions,
    own_reactions,
    reaction_groups,
    sortReactions = defaultReactionsSort,
    supportedReactions = contextSupportedReactions,
  } = props;

  return useMemo(() => {
    if (!reaction_groups) {
      return { existingReactions: [], hasReactions: false, totalReactionCount: 0 };
    }
    const unsortedReactions = Object.entries(reaction_groups).flatMap(
      ([reactionType, { count, first_reaction_at, last_reaction_at }]) => {
        if (count === 0 || !isSupportedReaction(reactionType, supportedReactions)) {
          return [];
        }

        const latestReactedUserNames = getLatestReactedUserNames(reactionType, latest_reactions);

        return {
          count,
          firstReactionAt: convertTimestampToDate(first_reaction_at) ?? null,
          Icon: getEmojiByReactionType(reactionType, supportedReactions),
          lastReactionAt: convertTimestampToDate(last_reaction_at) ?? null,
          latestReactedUserNames,
          own: isOwnReaction(reactionType, own_reactions, latest_reactions, client.userId),
          type: reactionType,
          unlistedReactedUserCount: count - latestReactedUserNames.length,
        };
      },
    );

    return {
      existingReactions: unsortedReactions.sort(sortReactions),
      hasReactions: unsortedReactions.length > 0,
      totalReactionCount: unsortedReactions.reduce((total, { count }) => total + count, 0),
    };
  }, [
    client.userId,
    reaction_groups,
    own_reactions,
    latest_reactions,
    supportedReactions,
    sortReactions,
  ]);
};
