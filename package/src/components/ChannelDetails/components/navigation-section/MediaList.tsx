import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, type FlatListProps, StyleSheet, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import {
  formatMessage,
  type MessageResponse,
  type MessageSearchSource,
  type SearchSourceState,
} from 'stream-chat';

import { type MediaItemPressParams } from './MediaItem';
import { MediaListLoadingSkeleton } from './MediaListLoadingSkeleton';

import { useChannelDetailsContext } from '../../../../contexts/channelDetailsContext/channelDetailsContext';
import {
  ChannelMediaListProvider,
  useChannelMediaListContext,
} from '../../../../contexts/channelMediaListContext/ChannelMediaListContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useImageGalleryContext } from '../../../../contexts/imageGalleryContext/ImageGalleryContext';
import { useOverlayContext } from '../../../../contexts/overlayContext/OverlayContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { getNotificationErrorOptions } from '../../../../hooks/actions/useChannelActions';
import { useWindowContentWidth } from '../../../../hooks/useWindowContentWidth';
import { isVideoPlayerAvailable } from '../../../../native';
import { primitives } from '../../../../theme';
import { FileTypes } from '../../../../types/types';
import { getUrlOfImageAttachment } from '../../../../utils/getUrlOfImageAttachment';
import { openUrlSafely } from '../../../Attachment/utils/openUrlSafely';
import { useNotificationApi } from '../../../Notifications/hooks/useNotificationApi';
import { NotificationList } from '../../../Notifications/NotificationList';
import { NotificationTargetProvider } from '../../../Notifications/NotificationTargetContext';
import { EmptyList } from '../../../UIComponents/EmptyList';
import { type MediaTile, useMediaList } from '../../hooks/useMediaList';

export type MediaListProps = {
  /** Additional props passed to the underlying `FlatList`. */
  additionalFlatListProps?: Partial<FlatListProps<MediaTile>>;
  /** Overrides the default `MessageSearchSource` (image and video attachments, newest first). */
  searchSource?: MessageSearchSource;
};

const NUMBER_OF_COLUMNS = 3;
const GRID_GAP = primitives.spacingXxxs;

const keyExtractor = (item: MediaTile, index: number) => `${item.message.id}-${index}`;

const listStateSelector = (state: SearchSourceState<MessageResponse>) => ({
  error: state.lastQueryError,
  hasNext: state.hasNext,
  loading: state.isLoading,
  messages: state.items,
});

const MediaListContent = ({ additionalFlatListProps }: MediaListProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      channelDetails: { mediaList },
    },
  } = useTheme();
  const styles = useStyles();
  const width = useWindowContentWidth();
  const { icons, MediaItem } = useComponentsContext();

  const { addNotification } = useNotificationApi();

  const { channel } = useChannelDetailsContext();
  const { searchSource } = useChannelMediaListContext();
  const { imageGalleryStateStore } = useImageGalleryContext();
  const { setOverlay } = useOverlayContext();
  const { error, hasNext, loading, messages } = useStateStore(
    searchSource.state,
    listStateSelector,
  );

  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      searchSource.search();
    }
  }, [searchSource]);

  const [isEmpty, setIsEmpty] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    if (!messages || isEmpty !== undefined) {
      return;
    }
    if (messages.length === 0) {
      setIsEmpty(true);
    } else {
      setIsEmpty(false);
    }
  }, [isEmpty, messages]);

  useEffect(() => {
    if (!error) {
      return;
    }
    addNotification({
      message: t('channelDetails.mediaList.load.error', 'Failed to load media'),
      options: {
        ...getNotificationErrorOptions(error),
        severity: 'error',
        type: 'api:channel:query-media:failed',
      },
      origin: { context: { channel }, emitter: 'ChannelMediaList' },
    });
  }, [error, addNotification, channel, t]);

  const tiles = useMediaList(messages);

  const tileSize = useMemo(
    () => (width - GRID_GAP * (NUMBER_OF_COLUMNS - 1)) / NUMBER_OF_COLUMNS,
    [width],
  );

  // Opens the gallery over every loaded message, so the viewer can swipe across all the media in
  // the list, with the tapped attachment selected.
  const handlePressItem = useCallback(
    ({ attachment, requesterNode }: MediaItemPressParams) => {
      const url = getUrlOfImageAttachment(attachment);
      if (!url) {
        return;
      }
      if (attachment.type === FileTypes.Video && !isVideoPlayerAvailable()) {
        // Without a video player (possible with customizations), fall back to opening the URL.
        openUrlSafely(url);
        return;
      }
      imageGalleryStateStore.openImageGallery({
        channel,
        messages: messages?.map((message) => formatMessage(message)) ?? [],
        requesterNode,
        selectedAttachmentUrl: url,
      });
      setOverlay('gallery');
    },
    [channel, imageGalleryStateStore, messages, setOverlay],
  );

  const renderItem = useCallback(
    ({ item }: { item: MediaTile }) => (
      <MediaItem
        attachment={item.attachment}
        message={item.message}
        onPress={handlePressItem}
        size={tileSize}
      />
    ),
    [handlePressItem, tileSize, MediaItem],
  );

  const loadMore = useCallback(() => {
    // `hasNext` starts true, so `messages` is checked to avoid searching on the initial load.
    if (hasNext && !!messages) {
      searchSource.search();
    }
  }, [hasNext, messages, searchSource]);

  const emptyState =
    loading || isEmpty === undefined ? (
      <MediaListLoadingSkeleton />
    ) : (
      <EmptyList
        icon={icons.Picture}
        subtitle={t(
          'channelDetails.mediaList.empty.description',
          'Share a photo or video to see it here',
        )}
        title={t('channelDetails.mediaList.empty.title', 'No photos or videos')}
      />
    );

  const loadingMoreIndicator = <>{loading && tiles.length > 0 && <ActivityIndicator />}</>;

  return (
    <View style={[styles.container, mediaList.container]}>
      <FlatList
        columnWrapperStyle={tiles.length > 0 ? styles.columnWrapper : undefined}
        contentContainerStyle={[styles.listContent, mediaList.listContent]}
        data={tiles}
        keyExtractor={keyExtractor}
        ListEmptyComponent={emptyState}
        ListFooterComponent={loadingMoreIndicator}
        numColumns={NUMBER_OF_COLUMNS}
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
        renderItem={renderItem}
        style={[styles.list, mediaList.list]}
        testID='media-list'
        {...additionalFlatListProps}
      />
      <NotificationList />
    </View>
  );
};

export const MediaList = ({ searchSource, ...props }: MediaListProps) => {
  const { channel } = useChannelDetailsContext();
  const notificationHostId = channel?.cid ? `media-list:${channel.cid}` : undefined;

  if (!notificationHostId) {
    return null;
  }

  return (
    <ChannelMediaListProvider channel={channel} searchSource={searchSource}>
      <NotificationTargetProvider hostId={notificationHostId} panel='channel-details'>
        <MediaListContent {...props} />
      </NotificationTargetProvider>
    </ChannelMediaListProvider>
  );
};

const useStyles = () => {
  return useMemo(
    () =>
      StyleSheet.create({
        columnWrapper: {
          gap: GRID_GAP,
        },
        container: {
          flex: 1,
        },
        list: {
          flex: 1,
        },
        listContent: {
          flexGrow: 1,
          gap: GRID_GAP,
        },
      }),
    [],
  );
};
