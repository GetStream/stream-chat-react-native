import React from 'react';
import { Text, View } from 'react-native';

import type { ChannelResponse } from 'stream-chat';

import { SearchResultRow, useSearchResultRowStyles } from './SearchResultRow';

import { useChatContext } from '../../../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../../hooks/useStableCallback';
import { useOpenChannelSearchResult } from '../../hooks/useOpenChannelSearchResult';
import { useSearchResultChannelInfo } from '../../hooks/useSearchResultChannelInfo';
import { SearchHighlightedText } from '../../SearchHighlightedText';

export type SearchSectionChannelItemProps = {
  /** The channel data the search returned. */
  item: ChannelResponse;
};

/** A found channel, drawn without loading it. Pressing it opens the channel. */
export const SearchSectionChannelItem = React.memo(({ item }: SearchSectionChannelItemProps) => {
  const { client } = useChatContext();
  const { SearchResultChannelAvatar } = useComponentsContext();
  const { t } = useTranslationContext();
  const styles = useSearchResultRowStyles();
  const { directChatUser, memberCount, name } = useSearchResultChannelInfo(item);
  const openChannelResult = useOpenChannelSearchResult();
  const onPress = useStableCallback(() => openChannelResult(client.channel(item.type, item.id)));

  const subtitle = directChatUser
    ? t('search.sections.channelRow.directMessage.text', 'Direct message')
    : t('search.sections.channelRow.members.text', {
        count: memberCount,
        defaultValue_one: '{{ count }} member',
        defaultValue_other: '{{ count }} members',
      });

  return (
    <SearchResultRow
      accessibilityLabel={`${name}, ${subtitle}`}
      avatar={<SearchResultChannelAvatar channel={item} size='xl' />}
      onPress={onPress}
      testID='search-section-channel-item'
    >
      <View style={styles.titleRow}>
        <Text numberOfLines={1} style={styles.title}>
          <SearchHighlightedText matchesWordStart text={name} />
        </Text>
      </View>
      <Text numberOfLines={1} style={styles.subtitle}>
        {subtitle}
      </Text>
    </SearchResultRow>
  );
});

SearchSectionChannelItem.displayName = 'SearchSectionChannelItem{search.resultItem}';
