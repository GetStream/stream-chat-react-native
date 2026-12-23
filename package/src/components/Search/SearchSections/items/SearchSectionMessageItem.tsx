import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import { convertTimestampToDate } from 'stream-chat';
import type { SearchControllerState } from 'stream-chat';

import { SearchResultRow, useSearchResultRowStyles } from './SearchResultRow';

import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../../../contexts/searchContext/SearchContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../../hooks/useStableCallback';
import { getDateString } from '../../../../i18n/utils';
import { UserAvatar } from '../../../ui/Avatar/UserAvatar';
import { useOpenMessageSearchResult } from '../../hooks/useOpenMessageSearchResult';
import { useSearchResultChannelInfo } from '../../hooks/useSearchResultChannelInfo';
import type { SearchedMessage } from '../../types';
import { getHighlightedText } from '../../utils/getHighlightedText';

const SNIPPET_OPTIONS = { charsBeforeMatch: 18, wordsBeforeMatch: 2 };

const searchQuerySelector = ({ searchQuery }: SearchControllerState) => ({ searchQuery });

export type SearchSectionMessageItemProps = {
  /** The found message, with the channel it is in. */
  item: SearchedMessage;
  /** Translation key of the timestamp format. */
  timestampTranslationKey?: string;
};

/** A found message with the searched words marked. Pressing it jumps to the message. */
export const SearchSectionMessageItem = React.memo(
  ({
    item,
    timestampTranslationKey = 'timestamp.SearchResultTimestamp',
  }: SearchSectionMessageItemProps) => {
    const { SearchResultChannelAvatar } = useComponentsContext();
    const { t, tDateTimeParser } = useTranslationContext();
    const { searchController } = useSearchContext();
    const styles = useSearchResultRowStyles();
    const { channel, created_at: createdAt, text: messageText, type, user } = item;
    const { searchQuery } = useStateStore(searchController.state, searchQuerySelector);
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
    const textParts = useMemo(
      () => getHighlightedText(text, searchQuery, SNIPPET_OPTIONS),
      [searchQuery, text],
    );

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
            {showsSender ? senderName : channelName}
            {showsSender && !directChatUser ? (
              <Text style={styles.channelName}>{` · ${channelName}`}</Text>
            ) : null}
          </Text>
          {time ? <Text style={styles.timestamp}>{time}</Text> : null}
        </View>
        <Text numberOfLines={1} style={styles.subtitle}>
          {textParts.map((part, index) =>
            part.isMatch ? (
              <Text key={index} style={styles.match}>
                {part.text}
              </Text>
            ) : (
              part.text
            ),
          )}
        </Text>
      </SearchResultRow>
    );
  },
);

SearchSectionMessageItem.displayName = 'SearchSectionMessageItem{search.resultItem}';
