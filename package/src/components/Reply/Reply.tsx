import React, { useContext, useMemo } from 'react';
import type { ImageProps, TextStyle, ViewStyle } from 'react-native';
import { I18nManager, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { LocalMessage, MessageComposerState } from 'stream-chat';
import {
  getAttachmentPreviewUrl,
  isFileAttachment,
  isImageAttachment,
  isVideoAttachment,
} from 'stream-chat';

import { ReplyMessageView } from './ReplyMessageView';

import { useAnnounceOnShow } from '../../a11y/hooks/useAnnounceOnShow';
import { useChatContext } from '../../contexts/chatContext/ChatContext';
import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import {
  MessageComposerContext,
  type MessageComposerContextValue,
} from '../../contexts/messageComposerContext/MessageComposerContext';
import type { MessageContextValue } from '../../contexts/messageContext/MessageContext';
import { useMessageContext } from '../../contexts/messageContext/MessageContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { primitives } from '../../theme';
import { FileTypes } from '../../types/types';
import { checkQuotedMessageEquality } from '../../utils/utils';
import { FileIcon } from '../Attachment/FileIcon';
import { AttachmentRemoveControl } from '../MessageInput/components/AttachmentPreview/AttachmentRemoveControl';
import { VideoPlayIndicator } from '../ui/VideoPlayIndicator';

const messageComposerStateStoreSelector = (state: MessageComposerState) => ({
  quotedMessage: state.quotedMessage,
});

const ANNOUNCEMENT_TEXT_MAX_LENGTH = 120;

const RightContent = React.memo(
  (props: Pick<ReplyPropsWithContext, 'ImageComponent' | 'message'>) => {
    const { ImageComponent, message } = props;
    const attachments = message?.attachments;
    const styles = useStyles();

    if (!attachments || attachments.length > 1) {
      return null;
    }

    const attachment = attachments?.[0];
    const uri = getAttachmentPreviewUrl(attachment, attachment?.image_url, attachment?.thumb_url);

    if (
      attachment &&
      (isImageAttachment(attachment) ||
        attachment.type === FileTypes.Giphy ||
        attachment.type === FileTypes.Imgur)
    ) {
      return (
        <View style={[styles.contentWrapper, styles.contentBorder]}>
          <ImageComponent source={{ uri }} style={StyleSheet.absoluteFill} />
        </View>
      );
    }
    if (attachment && isVideoAttachment(attachment)) {
      return (
        <View style={[styles.contentWrapper, styles.contentBorder]}>
          <View style={styles.attachmentContainer}>
            <Image source={{ uri: attachment.thumb_url }} style={StyleSheet.absoluteFill} />
            <VideoPlayIndicator size='sm' />
          </View>
        </View>
      );
    }

    if (attachment?.type === FileTypes.VoiceRecording) {
      return null;
    }

    if (attachment && isFileAttachment(attachment)) {
      return <FileIcon mimeType={attachment.custom?.mime_type} />;
    }

    return null;
  },
);

export type ReplyPropsWithContext = { ImageComponent: React.ComponentType<ImageProps> } & Pick<
  MessageContextValue,
  'message'
> & {
    quotedMessage?: LocalMessage | null;
    isMyMessage: boolean;
    isParentMessageMine?: boolean;
    onDismiss?: () => void;
    /** `editScheduled` is the composer's edit of a scheduled message. */
    mode: 'reply' | 'edit' | 'editScheduled';
    /** Replaces the title the mode gives, e.g. `Message to Maya Ross`. */
    title?: string;
    // Style overrides passed by `MessageContent`.
    styles?: {
      container?: ViewStyle;
      leftContainer?: ViewStyle;
      rightContainer?: ViewStyle;
      title?: TextStyle;
      subtitleContainer?: ViewStyle;
      dismissWrapper?: ViewStyle;
    };
  };

export const ReplyWithContext = (props: ReplyPropsWithContext) => {
  const { t } = useTranslationContext();
  const {
    isMyMessage,
    isParentMessageMine = isMyMessage,
    ImageComponent,
    message: messageFromContext,
    mode,
    onDismiss,
    quotedMessage,
    styles: stylesProp,
    title: titleProp,
  } = props;
  const {
    theme: {
      reply: {
        wrapper,
        container,
        leftContainer,
        rightContainer,
        title: titleStyle,
        dismissWrapper,
      },
    },
  } = useTheme();
  const styles = useStyles({ isMyMessage: isParentMessageMine });

  const title = useMemo(
    () =>
      titleProp ??
      (mode === 'edit'
        ? t('message.editMessage.label', 'Edit Message')
        : mode === 'editScheduled'
          ? t('scheduledMessages.editScheduledMessage.label', 'Edit scheduled message')
          : isMyMessage
            ? t('common.you.label', 'You')
            : quotedMessage?.user?.name
              ? t('reply.replyTo.title', 'Reply to {{name}}', { name: quotedMessage?.user?.name })
              : t('message.reply.label', 'Reply')),
    [mode, isMyMessage, quotedMessage?.user?.name, t, titleProp],
  );

  if (!quotedMessage) {
    return null;
  }

  return (
    <View
      accessibilityLabel={title}
      accessibilityRole='text'
      style={[!messageFromContext?.quoted_message ? styles.wrapper : null, wrapper]}
    >
      <View
        style={[styles.container, container, stylesProp?.container]}
        testID={messageFromContext?.quoted_message ? 'quoted-message' : 'reply-composer-preview'}
      >
        <View style={[styles.leftContainer, leftContainer, stylesProp?.leftContainer]}>
          <Text numberOfLines={1} style={[styles.title, titleStyle, stylesProp?.title]}>
            {title}
          </Text>

          {/* Paints for the surface it sits on, so it takes the parent message's ownership. */}
          <ReplyMessageView message={quotedMessage} isMyMessage={isParentMessageMine} />
        </View>
        <View style={[styles.rightContainer, rightContainer, stylesProp?.rightContainer]}>
          <RightContent ImageComponent={ImageComponent} message={quotedMessage} />
        </View>
      </View>
      {onDismiss ? (
        <View style={[styles.dismissWrapper, dismissWrapper, stylesProp?.dismissWrapper]}>
          <AttachmentRemoveControl
            accessibilityLabelKey={
              mode === 'edit' || mode === 'editScheduled'
                ? 'reply.removeEdit.accessibilityLabel'
                : 'reply.removeReply.accessibilityLabel'
            }
            onPress={onDismiss}
          />
        </View>
      ) : null}
    </View>
  );
};

const areEqual = (prevProps: ReplyPropsWithContext, nextProps: ReplyPropsWithContext) => {
  const {
    styles: prevStyles,
    isMyMessage: prevIsMyMessage,
    isParentMessageMine: prevIsParentMessageMine,
    mode: prevMode,
    quotedMessage: prevQuotedMessage,
    onDismiss: prevOnDismiss,
    title: prevTitle,
  } = prevProps;
  const {
    styles: nextStyles,
    isMyMessage: nextIsMyMessage,
    isParentMessageMine: nextIsParentMessageMine,
    mode: nextMode,
    quotedMessage: nextQuotedMessage,
    onDismiss: nextOnDismiss,
    title: nextTitle,
  } = nextProps;

  if (prevStyles !== nextStyles) {
    return false;
  }

  const isMyMessageEqual = prevIsMyMessage === nextIsMyMessage;

  if (!isMyMessageEqual) {
    return false;
  }

  const isParentMessageMineEqual = prevIsParentMessageMine === nextIsParentMessageMine;

  if (!isParentMessageMineEqual) {
    return false;
  }

  const modeEqual = prevMode === nextMode;
  if (!modeEqual) {
    return false;
  }

  if (prevTitle !== nextTitle) {
    return false;
  }

  const onDismissEqual = prevOnDismiss === nextOnDismiss;

  if (!onDismissEqual) {
    return false;
  }

  const messageEqual =
    prevQuotedMessage &&
    nextQuotedMessage &&
    checkQuotedMessageEquality(prevQuotedMessage, nextQuotedMessage);

  if (!messageEqual) {
    return false;
  }

  return true;
};

export const MemoizedReply = React.memo(ReplyWithContext, areEqual) as typeof ReplyWithContext;

export type ReplyProps = Partial<ReplyPropsWithContext> &
  Pick<ReplyPropsWithContext, 'mode' | 'onDismiss'>;

/**
 * Announces the edit/reply state to screen readers. Mounted only for the composer header preview,
 * so in-message quoted replies skip the translation and announcer subscriptions.
 */
const ReplyComposerAnnouncer = ({
  message,
  mode,
}: {
  message: ReplyPropsWithContext['quotedMessage'];
  mode: ReplyPropsWithContext['mode'];
}) => {
  const { t } = useTranslationContext();
  const truncatedText = useMemo(() => {
    const raw = message?.text?.trim();
    if (!raw) return undefined;
    return raw.length > ANNOUNCEMENT_TEXT_MAX_LENGTH
      ? `${raw.slice(0, ANNOUNCEMENT_TEXT_MAX_LENGTH).trimEnd()}…`
      : raw;
  }, [message?.text]);
  const announcement = useMemo(() => {
    if (mode === 'edit' || mode === 'editScheduled') {
      return truncatedText
        ? t('reply.editingMessage.withText.accessibilityLabel', 'Editing message: {{text}}', {
            text: truncatedText,
          })
        : t('reply.editingMessage.accessibilityLabel', 'Editing message');
    }
    const name = message?.user?.name;
    if (!name) return undefined;
    return truncatedText
      ? t('reply.replying.withUserAndText.accessibilityLabel', 'Replying to {{user}}: {{text}}', {
          text: truncatedText,
          user: name,
        })
      : t('reply.replying.withUser.accessibilityLabel', 'Replying to {{user}}', { user: name });
  }, [mode, message?.user?.name, truncatedText, t]);

  useAnnounceOnShow(true, announcement);
  return null;
};

export const Reply = (props: ReplyProps) => {
  const { isMyMessage: isMyMessageFromContext, message: messageFromContext } = useMessageContext();
  const { client } = useChatContext();
  const { ImageComponent } = useComponentsContext();

  // Read without throwing, as the schedule sheets show a preview outside any `Channel` too.
  const { messageComposer } = useContext(
    MessageComposerContext,
  ) as Partial<MessageComposerContextValue>;
  const { quotedMessage: quotedMessageFromComposer } =
    useStateStore(messageComposer?.state, messageComposerStateStoreSelector) ?? {};

  const quotedMessage = messageFromContext
    ? (messageFromContext.quoted_message as ReplyPropsWithContext['quotedMessage'])
    : quotedMessageFromComposer;

  // `mode='edit'` passes the edited message as `props.quotedMessage` and leaves the composer's
  // quoted message empty, so ownership considers both.
  const isMyMessage = client.user?.id === (props.quotedMessage ?? quotedMessage)?.user?.id;
  const isParentMessageMine = messageFromContext ? !!isMyMessageFromContext : undefined;

  // Only the composer header passes `onDismiss`, which marks the composer preview.
  const isComposerPreview = !!props.onDismiss;

  return (
    <>
      {isComposerPreview ? (
        // Edit passes the message as `quotedMessage`; reply uses the composer's quoted message.
        <ReplyComposerAnnouncer message={props.quotedMessage ?? quotedMessage} mode={props.mode} />
      ) : null}
      <MemoizedReply
        ImageComponent={ImageComponent}
        isMyMessage={isMyMessage}
        isParentMessageMine={isParentMessageMine}
        message={messageFromContext}
        quotedMessage={quotedMessage}
        {...props}
      />
    </>
  );
};

const useStyles = ({ isMyMessage = false }: { isMyMessage?: boolean } = {}) => {
  const {
    theme: { semantics },
  } = useTheme();
  const isRTL = I18nManager.isRTL;

  return useMemo(
    () =>
      StyleSheet.create({
        attachmentContainer: {
          alignItems: 'center',
          flex: 1,
          justifyContent: 'center',
        },
        container: {
          borderRadius: primitives.radiusLg,
          flexDirection: isRTL ? 'row-reverse' : 'row',
          padding: primitives.spacingXs,
          backgroundColor: isMyMessage ? semantics.chatBgOutgoing : semantics.chatBgIncoming,
        },
        contentWrapper: {
          borderRadius: primitives.radiusMd,
          borderWidth: 1,
          height: 40,
          overflow: 'hidden',
          width: 40,
        },
        contentBorder: {
          borderColor: semantics.borderCoreOpacitySubtle,
        },
        dismissWrapper: {
          position: 'absolute',
          right: 0,
          top: 0,
        },
        leftContainer: {
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: primitives.spacingXs,
          gap: primitives.spacingXxxs,
          alignItems: 'flex-start',
          ...(Platform.OS === 'android'
            ? {
                borderLeftColor: isMyMessage
                  ? semantics.chatReplyIndicatorOutgoing
                  : semantics.chatReplyIndicatorIncoming,
                borderLeftWidth: 2,
              }
            : isRTL
              ? {
                  borderRightColor: isMyMessage
                    ? semantics.chatReplyIndicatorOutgoing
                    : semantics.chatReplyIndicatorIncoming,
                  borderRightWidth: 2,
                }
              : {
                  borderLeftColor: isMyMessage
                    ? semantics.chatReplyIndicatorOutgoing
                    : semantics.chatReplyIndicatorIncoming,
                  borderLeftWidth: 2,
                }),
        },
        rightContainer: {},
        title: {
          color: isMyMessage ? semantics.chatTextOutgoing : semantics.chatTextIncoming,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightSemiBold,
          includeFontPadding: false,
          lineHeight: primitives.typographyLineHeightTight,
          textAlign: isRTL ? 'right' : 'left',
        },
        wrapper: {
          padding: primitives.spacingXxs,
        },
      }),
    [isMyMessage, isRTL, semantics],
  );
};
