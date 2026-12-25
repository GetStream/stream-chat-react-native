import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { ChannelPreviewProps } from './ChannelPreview';

import type { LastMessageType } from './hooks/useChannelPreviewData';

import { useA11yLabel } from '../../a11y/hooks/useA11yLabel';
import type { ChannelsContextValue } from '../../contexts/channelsContext/ChannelsContext';
import { useChannelsContext } from '../../contexts/channelsContext/ChannelsContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useSwipeRegistryContext } from '../../contexts/swipeableContext/SwipeRegistryContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useStableCallback } from '../../hooks';
import { primitives } from '../../theme';

export type ChannelPreviewViewPropsWithContext = Pick<ChannelPreviewProps, 'channel'> &
  Pick<
    ChannelsContextValue,
    'maxUnreadCount' | 'onSelect' | 'mutedStatusPosition' | 'pinnedStatusPosition'
  > & {
    /**
     * Formats the date of the latest message. Defaults to the `timestamp.ChannelPreviewStatus`
     * translation: the time today, "Yesterday", the weekday within the last week, else the date.
     *
     * @param date The date of the latest message.
     * @returns The formatted date string.
     */
    formatLatestMessageDate?: (date: Date) => string;
    /** If the channel is muted. */
    muted?: boolean;
    /** If the channel is pinned for the current user. */
    pinned?: boolean;
    /**
     * Whether the user marked the channel unread without picking a message
     * (`channel.state.softUnread`). Shows a dot unless `unread` is above 0. False while muted.
     */
    softUnread?: boolean;
    /** Number of unread messages on the channel. */
    unread?: number;
    lastMessage?: LastMessageType;
  };

const ChannelPreviewViewWithContext = (props: ChannelPreviewViewPropsWithContext) => {
  const {
    channel,
    formatLatestMessageDate,
    maxUnreadCount,
    muted,
    onSelect,
    pinned,
    softUnread,
    unread,
    mutedStatusPosition,
    pinnedStatusPosition,
    lastMessage,
  } = props;
  const {
    ChannelPreviewAvatar,
    ChannelPreviewMessage,
    ChannelPreviewMutedStatus,
    ChannelPreviewPinnedStatus,
    ChannelPreviewStatus,
    ChannelPreviewTitle,
    ChannelPreviewUnreadCount,
  } = useComponentsContext();

  const {
    theme: {
      channelPreview: {
        container,
        contentContainer,
        lowerRow,
        statusContainer,
        upperRow,
        titleContainer,
        wrapper,
      },
      semantics,
    },
  } = useTheme();
  const styles = useStyles();
  const swipeRegistry = useSwipeRegistryContext();
  const accessibilityHint = useA11yLabel('channelPreview.doubleTapToOpen.accessibilityLabel');

  const onPress = useStableCallback(() => {
    if (swipeRegistry?.hasOpen()) {
      swipeRegistry?.closeAll();
      return;
    }
    if (onSelect) {
      onSelect(channel);
    }
  });

  return (
    <View style={[styles.wrapper, wrapper]}>
      <Pressable
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        style={({ pressed }) => [
          styles.container,
          {
            backgroundColor:
              pressed && !swipeRegistry?.hasOpen()
                ? semantics.backgroundUtilityPressed
                : 'transparent',
          },
          container,
        ]}
        testID='channel-preview-button'
      >
        <ChannelPreviewAvatar channel={channel} size='xl' />
        <View
          style={[styles.contentContainer, contentContainer]}
          testID={`channel-preview-content-${channel.id}`}
        >
          <View style={[styles.upperRow, upperRow]}>
            <View style={[styles.titleContainer, titleContainer]}>
              <ChannelPreviewTitle channel={channel} />
              {muted && mutedStatusPosition === 'inlineTitle' ? (
                <ChannelPreviewMutedStatus />
              ) : null}
              {pinned && pinnedStatusPosition === 'inlineTitle' ? (
                <ChannelPreviewPinnedStatus />
              ) : null}
            </View>

            <View style={[styles.statusContainer, statusContainer]}>
              <ChannelPreviewStatus
                channel={channel}
                formatLatestMessageDate={formatLatestMessageDate}
                lastMessage={lastMessage}
              />
              <ChannelPreviewUnreadCount
                channel={channel}
                maxUnreadCount={maxUnreadCount}
                softUnread={softUnread}
                unread={unread}
              />
            </View>
          </View>

          <View style={[styles.lowerRow, lowerRow]}>
            <ChannelPreviewMessage channel={channel} lastMessage={lastMessage} />
            {muted && mutedStatusPosition === 'trailingBottom' ? (
              <ChannelPreviewMutedStatus />
            ) : null}
            {pinned && pinnedStatusPosition === 'trailingBottom' ? (
              <ChannelPreviewPinnedStatus />
            ) : null}
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export type ChannelPreviewViewProps = Partial<Omit<ChannelPreviewViewPropsWithContext, 'channel'>> &
  Pick<ChannelPreviewViewPropsWithContext, 'channel'>;

const MemoizedChannelPreviewViewWithContext = React.memo(
  ChannelPreviewViewWithContext,
) as typeof ChannelPreviewViewWithContext;

/** Displays one channel row in the channel list. */
export const ChannelPreviewView = (props: ChannelPreviewViewProps) => {
  const { maxUnreadCount, onSelect, mutedStatusPosition, pinnedStatusPosition } =
    useChannelsContext();
  return (
    <MemoizedChannelPreviewViewWithContext
      {...{
        maxUnreadCount,
        onSelect,
        mutedStatusPosition,
        pinnedStatusPosition,
      }}
      {...props}
    />
  );
};

ChannelPreviewView.displayName = 'ChannelPreviewView{channelPreview}';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      container: {
        alignItems: 'center',
        flexDirection: 'row',
        padding: primitives.spacingSm,
        borderRadius: primitives.radiusLg,
        gap: primitives.spacingMd,
      },
      contentContainer: { flex: 1, gap: primitives.spacingXxs },
      upperRow: {
        gap: primitives.spacingMd,
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
      },
      lowerRow: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
      },
      innerRow: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXxs,
      },
      statusContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXs,
      },
      titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: primitives.spacingXxs,
        flexShrink: 1,
      },
      wrapper: {
        flex: 1,
        padding: primitives.spacingXxs,
        borderBottomWidth: 1,
        borderBottomColor: semantics.borderCoreSubtle,
      },
    });
  }, [semantics]);
};
