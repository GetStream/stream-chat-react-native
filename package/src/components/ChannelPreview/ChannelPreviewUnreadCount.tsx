import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChannelPreviewProps } from './ChannelPreview';

import { useA11yLabel } from '../../a11y/hooks/useA11yLabel';
import type { ChannelsContextValue } from '../../contexts/channelsContext/ChannelsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { primitives } from '../../theme';
import { BadgeNotification } from '../ui/Badge';

export type ChannelPreviewUnreadCountProps = Pick<ChannelsContextValue, 'maxUnreadCount'> &
  Pick<ChannelPreviewProps, 'channel'> & {
    /**
     * Whether the user marked the channel unread without picking a message. Shows a dot when
     * `unread` is 0.
     */
    softUnread?: boolean;
    /** Number of unread messages on the channel. */
    unread?: number;
  };

export const ChannelPreviewUnreadCount = (props: ChannelPreviewUnreadCountProps) => {
  const { maxUnreadCount, softUnread, unread } = props;
  const labelParams = useMemo(() => ({ count: unread ?? 0 }), [unread]);
  const accessibilityLabel = useA11yLabel(
    'channelPreview.unreadCount.accessibilityLabel',
    labelParams,
  );
  const softUnreadAccessibilityLabel = useA11yLabel('channelPreview.softUnread.accessibilityLabel');

  if (!unread) {
    // a count wins over the dot
    return softUnread ? (
      <SoftUnreadIndicator accessibilityLabel={softUnreadAccessibilityLabel} />
    ) : null;
  }

  return (
    <BadgeNotification
      accessibilityLabel={accessibilityLabel}
      count={unread > maxUnreadCount ? maxUnreadCount : unread}
      size='sm'
      testID='channel-preview-unread-count'
      type='primary'
    />
  );
};

const SoftUnreadIndicator = ({ accessibilityLabel }: { accessibilityLabel?: string }) => {
  const {
    theme: {
      channelPreview: {
        softUnreadIndicator: { container, dot },
      },
      semantics,
    },
  } = useTheme();

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessible={accessibilityLabel !== undefined}
      style={[styles.container, container]}
      testID='channel-preview-soft-unread-indicator'
    >
      <View style={[styles.dot, { backgroundColor: semantics.badgeBgPrimary }, dot]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  dot: {
    borderRadius: primitives.radiusMax,
    height: 10,
    width: 10,
  },
});
