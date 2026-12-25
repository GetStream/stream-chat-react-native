import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { Attachment, LocalMessage } from 'stream-chat';

import { useChannelContext } from '../../../contexts/channelContext/ChannelContext';
import { useChatContext } from '../../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import type {
  Alignment,
  MessageContextValue,
} from '../../../contexts/messageContext/MessageContext';
import { useMessageContext } from '../../../contexts/messageContext/MessageContext';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';

import { primitives } from '../../../theme';
import { getPlayedCount, isEditedMessage, MessageStatusTypes } from '../../../utils/utils';
import { useShouldUseOverlayStyles } from '../hooks/useShouldUseOverlayStyles';

type MessageFooterComponentProps = {
  date?: string | Date;
  formattedDate?: string | Date;
};

// The sender name is shown only in group channels, so a channel of 2 members counts as a DM.
// `memberCount` changes far less often than the `members` map (presence, watchers, adds/removes).
const isDirectChannelSelector = (state: { memberCount: number }) => ({
  isDirectChannel: state.memberCount === 2,
});

type MessageFooterPropsWithContext = Pick<
  MessageContextValue,
  'alignment' | 'message' | 'showMessageStatus' | 'lastGroupMessage'
> &
  MessageFooterComponentProps;

const MessageFooterWithContext = (props: MessageFooterPropsWithContext) => {
  const { alignment, date, formattedDate, lastGroupMessage, message, showMessageStatus } = props;
  const { channel } = useChannelContext();
  const { isMessageAIGenerated } = useChatContext();
  const { isDirectChannel } = useStateStore(channel.state, isDirectChannelSelector) ?? {
    isDirectChannel: false,
  };
  const { MessageMark, MessageStatus, MessageTimestamp } = useComponentsContext();
  const styles = useStyles();

  const {
    theme: {
      messageItemView: {
        footer: { container, name, editedText },
      },
    },
  } = useTheme();
  const { t } = useTranslationContext();

  const isAIGenerated = useMemo(
    () => isMessageAIGenerated(message),
    [message, isMessageAIGenerated],
  );

  const playedCount =
    channel.config.markTypes.includes('played') && message.type !== 'deleted'
      ? getPlayedCount(message)
      : 0;

  if (lastGroupMessage === false && message.status === MessageStatusTypes.RECEIVED) {
    // Earlier messages in a group show only the mark.
    return playedCount > 0 ? (
      <View
        accessible
        accessibilityRole='text'
        style={[styles.container, container]}
        testID='message-status-time'
      >
        <MessageMark isDirectChannel={isDirectChannel} playedCount={playedCount} />
      </View>
    ) : null;
  }

  const isEdited = isEditedMessage(message) && !isAIGenerated;

  return (
    <View
      accessible
      accessibilityRole='text'
      style={[styles.container, container]}
      testID='message-status-time'
    >
      {!isDirectChannel && alignment === 'left' && message.user?.name ? (
        <Text numberOfLines={1} ellipsizeMode='tail' style={[styles.name, name]}>
          {message.user.name}
        </Text>
      ) : null}
      {playedCount > 0 ? (
        <MessageMark isDirectChannel={isDirectChannel} playedCount={playedCount} showSeparator />
      ) : null}
      {showMessageStatus ? <MessageStatus /> : null}
      <MessageTimestamp formattedDate={formattedDate} timestamp={date} />
      {isEdited ? (
        <Text style={[styles.editedText, editedText]}>{t('message.edited.text', 'Edited')}</Text>
      ) : null}
    </View>
  );
};

const areEqual = (
  prevProps: MessageFooterPropsWithContext,
  nextProps: MessageFooterPropsWithContext,
) => {
  const {
    alignment: prevAlignment,
    date: prevDate,
    formattedDate: prevFormattedDate,
    lastGroupMessage: prevLastGroupMessage,
    message: prevMessage,
    showMessageStatus: prevShowMessageStatus,
  } = prevProps;
  const {
    alignment: nextAlignment,
    date: nextDate,
    formattedDate: nextFormattedDate,
    lastGroupMessage: nextLastGroupMessage,
    message: nextMessage,
    showMessageStatus: nextShowMessageStatus,
  } = nextProps;

  const alignmentEqual = prevAlignment === nextAlignment;
  if (!alignmentEqual) {
    return false;
  }

  const lastGroupMessageEqual = prevLastGroupMessage === nextLastGroupMessage;
  if (!lastGroupMessageEqual) {
    return false;
  }

  const isPrevMessageTypeDeleted = prevMessage.type === 'deleted';
  const isNextMessageTypeDeleted = nextMessage.type === 'deleted';

  const messageEqual =
    isPrevMessageTypeDeleted === isNextMessageTypeDeleted &&
    prevMessage.reply_count === nextMessage.reply_count &&
    prevMessage.status === nextMessage.status &&
    prevMessage.type === nextMessage.type &&
    prevMessage.text === nextMessage.text &&
    prevMessage.pinned === nextMessage.pinned &&
    getPlayedCount(prevMessage) === getPlayedCount(nextMessage);
  if (!messageEqual) {
    return false;
  }

  const showMessageStatusEqual = prevShowMessageStatus === nextShowMessageStatus;
  if (!showMessageStatusEqual) {
    return false;
  }

  const dateEqual = prevDate === nextDate;
  if (!dateEqual) {
    return false;
  }

  const formattedDateEqual = prevFormattedDate === nextFormattedDate;
  if (!formattedDateEqual) {
    return false;
  }

  return true;
};

const MemoizedMessageFooter = React.memo(
  MessageFooterWithContext,
  areEqual,
) as typeof MessageFooterWithContext;

export type MessageFooterProps = MessageFooterComponentProps & {
  alignment?: Alignment;
  lastGroupMessage?: boolean;
  message?: LocalMessage;
  otherAttachments?: Attachment[];
  showMessageStatus?: boolean;
};

export const MessageFooter = (props: MessageFooterProps) => {
  const { alignment, lastGroupMessage, message, showMessageStatus } = useMessageContext();

  return (
    <MemoizedMessageFooter
      {...{
        alignment,
        lastGroupMessage,
        message,
        showMessageStatus,
      }}
      {...props}
    />
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  const shouldUseOverlayStyles = useShouldUseOverlayStyles();
  return useMemo(() => {
    return StyleSheet.create({
      container: {
        maxWidth: '100%',
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: primitives.spacingXxs,
        gap: primitives.spacingXxs,
      },
      name: {
        flexShrink: 1,
        color: shouldUseOverlayStyles ? semantics.textOnAccent : semantics.chatTextUsername,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightSemiBold,
        lineHeight: primitives.typographyLineHeightTight,
      },
      editedText: {
        color: shouldUseOverlayStyles ? semantics.textOnAccent : semantics.chatTextTimestamp,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
      },
    });
  }, [
    shouldUseOverlayStyles,
    semantics.chatTextTimestamp,
    semantics.chatTextUsername,
    semantics.textOnAccent,
  ]);
};
