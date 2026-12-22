import {
  CORE_NOTIFICATION_TYPE,
  MessageComposer,
  ScheduledMessageBlockReason,
  ScheduledMessageCompositionEndReason,
} from 'stream-chat';
import type { CoreNotificationType, Notification } from 'stream-chat';

import type { StreamTFunction } from '../../i18n/types';
import { asDynamicKey } from '../../i18n/utils';
import { getScheduleErrorText } from '../ScheduledMessages/utils/scheduleErrors';

type NotificationTranslator = (options: {
  notification: Notification;
  t: StreamTFunction;
}) => string;

/** The channel of the composer a notification came from, when a composer emitted it. */
const getNotificationComposerChannel = (notification: Notification) => {
  const composer = notification.origin.context?.composer;
  return composer instanceof MessageComposer ? composer.channel : undefined;
};

const normalizeReason = (notification?: Notification) => {
  const reason = notification?.metadata?.reason;
  if (typeof reason !== 'string' || !reason.length) return undefined;

  return reason.toLowerCase();
};

const withReasonFallback = ({
  fallbackTranslationKey,
  notification,
  reasonTranslationKey,
  t,
}: {
  fallbackTranslationKey: string;
  notification?: Notification;
  reasonTranslationKey: string;
  t: StreamTFunction;
}) => {
  const reason = normalizeReason(notification);
  if (!reason) return t(asDynamicKey(fallbackTranslationKey));

  return t(asDynamicKey(reasonTranslationKey), { reason });
};

const translateScheduledMessageBlocked: NotificationTranslator = ({ notification, t }) => {
  switch (notification.metadata?.reason) {
    case ScheduledMessageBlockReason.Command:
      return t(
        'notifications.scheduledMessageBlocked.command.error',
        "Commands can't be scheduled",
      );
    default:
      return t('notifications.scheduledMessageBlocked.error', 'This message cannot be scheduled');
  }
};

const translateScheduledMessageCompositionEnded: NotificationTranslator = ({ notification, t }) => {
  switch (notification.metadata?.reason) {
    case ScheduledMessageCompositionEndReason.Sent:
      return t(
        'notifications.scheduledMessageCompositionEnded.sent.error',
        'This message was already sent',
      );
    case ScheduledMessageCompositionEndReason.Deleted:
      return t(
        'notifications.scheduledMessageCompositionEnded.deleted.error',
        'This scheduled message was deleted',
      );
    case ScheduledMessageCompositionEndReason.Failed:
      return t(
        'notifications.scheduledMessageCompositionEnded.failed.error',
        'This scheduled message failed to send',
      );
    default:
      return t(
        'notifications.scheduledMessageCompositionEnded.error',
        'The scheduled message can no longer be edited',
      );
  }
};

const translateAttachmentUploadBlocked = ({
  notification,
  t,
}: {
  notification?: Notification;
  t: StreamTFunction;
}) => {
  const rawReason = notification?.metadata?.reason;
  let reason = t(
    'notifications.attachmentUploadBlocked.reason.unsupportedFileType.text',
    'unsupported file type',
  );
  if (typeof rawReason !== 'string')
    reason = t('notifications.attachmentUploadBlocked.reason.unknownError.text', 'unknown error');
  if (rawReason === 'size_limit')
    reason = t('notifications.attachmentUploadBlocked.reason.sizeLimit.text', 'size limit');

  return t(
    'notifications.attachmentUploadBlocked.error',
    'Attachment upload blocked due to {{reason}}',
    { reason },
  );
};

const translateAttachmentUploadFailed = ({
  notification,
  t,
}: {
  notification?: Notification;
  t: StreamTFunction;
}) =>
  withReasonFallback({
    fallbackTranslationKey: 'notifications.attachmentUploadFailed.error',
    notification,
    reasonTranslationKey: 'notifications.attachmentUploadFailed.withReason.error',
    t,
  });

const translatePollCreateFailed = ({
  notification,
  t,
}: {
  notification?: Notification;
  t: StreamTFunction;
}) =>
  withReasonFallback({
    fallbackTranslationKey: 'notifications.pollCreateFailed.error',
    notification,
    reasonTranslationKey: 'notifications.pollCreateFailed.withReason.error',
    t,
  });

const translatePollEndFailed = ({
  notification,
  t,
}: {
  notification?: Notification;
  t: StreamTFunction;
}) =>
  withReasonFallback({
    fallbackTranslationKey: 'poll.endVote.error',
    notification,
    reasonTranslationKey: 'notifications.pollEndFailed.withReason.error',
    t,
  });

const translateCommandDisabled = ({
  notification,
  t,
}: {
  notification?: Notification;
  t: StreamTFunction;
}) => {
  const reason = normalizeReason(notification);

  if (reason === 'editing') {
    return t(
      'notifications.commandUnavailable.whileEditing.error',
      'Command not available while editing',
    );
  }

  if (reason === 'quoted_message') {
    return t(
      'notifications.commandUnavailable.whileReplying.error',
      'Command not available while replying',
    );
  }

  return t('notifications.commandUnavailable.error', 'Command not available');
};

/**
 * A translator for every notification `stream-chat` itself emits.
 *
 * `Record<CoreNotificationType, ...>` makes a new core identifier fail to compile until it is
 * mapped, and rejects an entry for one that does not exist.
 *
 * The translation keys are literal strings at the call site: integrators' dictionaries use them,
 * and `build-translations` cannot see a key resolved from a map.
 */
const coreNotificationTranslators: Record<CoreNotificationType, NotificationTranslator> = {
  [CORE_NOTIFICATION_TYPE.attachmentFileMissing]: ({ t }) =>
    t('notifications.attachmentFileMissing.error', 'File is required for upload attachment'),
  [CORE_NOTIFICATION_TYPE.attachmentIdMissing]: ({ t }) =>
    t('notifications.attachmentIdMissing.error', 'Local upload attachment missing local id'),
  [CORE_NOTIFICATION_TYPE.attachmentUploadBlocked]: translateAttachmentUploadBlocked,
  [CORE_NOTIFICATION_TYPE.attachmentUploadFailed]: translateAttachmentUploadFailed,
  [CORE_NOTIFICATION_TYPE.attachmentUploadInProgress]: ({ t }) =>
    t('notifications.attachmentUploadInProgress.error', 'Wait until all attachments have uploaded'),
  [CORE_NOTIFICATION_TYPE.commandDisabled]: translateCommandDisabled,
  [CORE_NOTIFICATION_TYPE.commandNotReady]: ({ t }) =>
    t('notifications.commandNotReady.error', 'Command not ready to be sent'),
  [CORE_NOTIFICATION_TYPE.locationCreateFailed]: ({ t }) =>
    t('notifications.locationShareFailed.error', 'Failed to share location'),
  [CORE_NOTIFICATION_TYPE.messageJumpFailed]: ({ t }) =>
    t('notifications.messageJumpFailed.error', 'Failed to jump to the message'),
  [CORE_NOTIFICATION_TYPE.messageJumpToLatestFailed]: ({ t }) =>
    t('notifications.messageJumpToLatestFailed.error', 'Failed to jump to the latest message'),
  // The composer's send and update failures.
  [CORE_NOTIFICATION_TYPE.messageSendFailed]: ({ t }) =>
    t('common.sendMessageFailed.error', 'Send message request failed'),
  [CORE_NOTIFICATION_TYPE.messageUpdateFailed]: ({ t }) =>
    t('common.editMessageFailed.error', 'Edit message request failed'),
  [CORE_NOTIFICATION_TYPE.messageUpdateWindowExpired]: ({ t }) =>
    t('message.editWindowExpired.text', 'You can no longer edit this message'),
  [CORE_NOTIFICATION_TYPE.messageTranscribeFailed]: ({ t }) =>
    t('notifications.messageTranscribeFailed.error', 'Could not transcribe the voice message'),
  [CORE_NOTIFICATION_TYPE.pollCastVoteLimit]: ({ t }) =>
    t(
      'notifications.voteLimitReached.error',
      'Reached the vote limit. Remove an existing vote first.',
    ),
  [CORE_NOTIFICATION_TYPE.pollCreateFailed]: translatePollCreateFailed,
  [CORE_NOTIFICATION_TYPE.scheduledMessageBlocked]: translateScheduledMessageBlocked,
  [CORE_NOTIFICATION_TYPE.scheduledMessageCompositionEnded]:
    translateScheduledMessageCompositionEnded,
  [CORE_NOTIFICATION_TYPE.scheduledMessageCreateFailed]: ({ notification, t }) =>
    getScheduleErrorText(
      t,
      notification.originalError,
      'schedule',
      getNotificationComposerChannel(notification),
    ),
  [CORE_NOTIFICATION_TYPE.scheduledMessageUpdateFailed]: ({ notification, t }) =>
    getScheduleErrorText(
      t,
      notification.originalError,
      'update',
      getNotificationComposerChannel(notification),
    ),
};

/**
 * Translators for notifications this SDK emits itself, which core does not know about.
 *
 * Not exhaustiveness-checked, as there is no union to check against, so keep it to identifiers that
 * are actually emitted.
 */
const sdkNotificationTranslators: Record<string, NotificationTranslator> = {
  'api:poll:end:failed': translatePollEndFailed,
  'api:poll:end:success': ({ t }) => t('notifications.pollEnded.text', 'Poll ended'),
  'browser:audio:playback:error': ({ notification, t }) =>
    notification.message ||
    t('notifications.recordingPlaybackFailed.error', 'Error reproducing the recording'),
  'channel:jumpToFirstUnread:failed': ({ t }) =>
    t('channel.jumpToFirstUnreadFailed.error', 'Failed to jump to the first unread message'),
};

const notificationTranslatorsByType: Record<string, NotificationTranslator> = {
  ...coreNotificationTranslators,
  ...sdkNotificationTranslators,
};

export const getNotificationDisplayMessage = ({
  notification,
  t,
}: {
  notification: Notification;
  t: StreamTFunction;
}) => {
  const translator = notification.type
    ? notificationTranslatorsByType[notification.type]
    : undefined;

  // An unrecognized identifier renders `message` verbatim. It is untranslated English, but a newer
  // core or an integrator's own identifier must not produce an empty toast.
  return translator ? translator({ notification, t }) : notification.message;
};
