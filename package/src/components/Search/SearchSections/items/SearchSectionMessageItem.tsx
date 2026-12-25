import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { convertTimestampToDate } from 'stream-chat';

import { SearchResultRow, useSearchResultRowStyles } from './SearchResultRow';

import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../../hooks/useStableCallback';
import { getDateString } from '../../../../i18n/utils';
import { UserAvatar } from '../../../ui/Avatar/UserAvatar';
import { useOpenMessageSearchResult } from '../../hooks/useOpenMessageSearchResult';
import { useSearchResultChannelInfo } from '../../hooks/useSearchResultChannelInfo';
import { SearchHighlightedText } from '../../SearchHighlightedText';
import type { SearchedMessage } from '../../types';

export type SearchSectionMessageItemProps = {
  /** The found message, with the channel it is in. */
  item: SearchedMessage;
  /**
   * Whether words of the message that only start with a searched word are highlighted too. Set it for
   * a source that finds messages that way, such as `MessageSearchSource`. Defaults to false.
   */
  matchesWordStart?: boolean;
  /** Translation key of the timestamp format. */
  timestampTranslationKey?: string;
};

/** A found message with the searched words marked. Pressing it jumps to the message. */
export const SearchSectionMessageItem = React.memo(
  ({
    item,
    matchesWordStart = false,
    timestampTranslationKey = 'timestamp.SearchResultTimestamp',
  }: SearchSectionMessageItemProps) => {
    const { SearchResultChannelAvatar } = useComponentsContext();
    const { t, tDateTimeParser } = useTranslationContext();
    const styles = useSearchResultRowStyles();
    const { channel, created_at: createdAt, text: messageText, type, user } = item;
    const { directChatUser, name: channelName } = useSearchResultChannelInfo(channel);
    const openMessageResult = useOpenMessageSearchResult('SearchSectionMessageItem');
    const onPress = useStableCallback(() => openMessageResult(item));

    const time = useMemo(
      () =>
        getDateString({
          messageCreatedAt: convertTimestampToDate(createdAt),
          t,
          tDateTimeParser,
          timestampTranslationKey,
        }),
      [createdAt, t, tDateTimeParser, timestampTranslationKey],
    );
    const text = (messageText ?? '').replace(/\s+/g, ' ').trim();

    if (!channel) return null;

    const isSystemMessage = type === 'system';
    const senderName = user?.name || user?.id || '';
    const showsSender = !isSystemMessage && !!user;
    const accessibilityLabel = !showsSender
      ? t(
          'search.sections.systemMessageRow.accessibilityLabel',
          '{{ channel }}: {{ text }}, {{ time }}',
          {
            channel: channelName,
            text,
            time,
          },
        )
      : directChatUser
        ? t(
            'search.sections.directMessageRow.accessibilityLabel',
            '{{ sender }}: {{ text }}, {{ time }}',
            { sender: senderName, text, time },
          )
        : t(
            'search.sections.messageRow.accessibilityLabel',
            '{{ sender }} in {{ channel }}: {{ text }}, {{ time }}',
            { channel: channelName, sender: senderName, text, time },
          );

    return (
      <SearchResultRow
        accessibilityLabel={accessibilityLabel}
        avatar={
          showsSender ? (
            <UserAvatar showBorder size='xl' user={user} />
          ) : (
            <SearchResultChannelAvatar channel={channel} size='xl' />
          )
        }
        onPress={onPress}
        testID='search-section-message-item'
      >
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.title}>
            <SearchHighlightedText matchesWordStart text={showsSender ? senderName : channelName} />
            {showsSender && !directChatUser ? (
              <Text style={styles.channelName}>
                {' · '}
                <SearchHighlightedText matchesWordStart text={channelName} />
              </Text>
            ) : null}
          </Text>
          {time ? <Text style={styles.timestamp}>{time}</Text> : null}
        </View>
        <Text numberOfLines={1} style={styles.subtitle}>
          <SearchHighlightedText
            charsBeforeMatch={18}
            matchesWordStart={matchesWordStart}
            matchStyle={styles.match}
            text={text}
            wordsBeforeMatch={2}
          />
        </Text>
      </SearchResultRow>
    );
  },
);

SearchSectionMessageItem.displayName = 'SearchSectionMessageItem{search.resultItem}';
