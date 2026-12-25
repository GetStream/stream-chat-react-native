/**
 * The only translation data bundled with the SDK, maintained by hand.
 *
 * Prose keys are not here: they pass their English copy inline at the call site. These keys have no
 * inline copy because they are formatter expressions passed around as prop values and resolved by
 * name at runtime (`timestampTranslationKey`), so the extractor never sees a literal call site.
 *
 * The leaf segment is the consuming component's name and stays PascalCase; every other namespace is
 * lower camelCase.
 *
 * `language.*` and `relativeTime.*` are typed into the catalog but not declared here. `language.*`
 * comes from `stream-chat` and is merged in by the `Streami18n` subclass in
 * `utils/i18n/Streami18n.ts`, underneath this file, so individual names stay overridable.
 * `relativeTime.*` needs no data: `@stream-io/i18n`'s `timestampFormatter(relativeCompact: true)`
 * passes its English inline. The SDK registers no i18next postProcessor, so there is no
 * `translationBuilderTopic.*`.
 *
 * `yarn build-translations` joins this file with the inline defaults to generate
 * `src/i18n/keys.ts`; `yarn i18n:export` writes the joined catalog as JSON.
 *
 * Four entries hide English inside a formatter expression, out of reach of
 * `dayjsLocaleConfigForLanguage`, so an integrator overrides the key itself:
 *
 * - `timestamp.ChannelPreviewStatus`, `timestamp.SearchResultTimestamp` and
 *   `timestamp.ThreadListItem` carry day words inside their own `calendarFormats` argument. A per-key `calendarFormats` replaces the locale's calendar
 *   wholesale: `getDateString` short-circuits to `t()` before the Day.js calendar path, and
 *   `timestampFormatter` parses the calendar config out of the translation value itself.
 * - `timestamp.UserActivityStatus` puts prose (`Last seen`) beside the interpolation.
 *
 * Adding a fifth fails a guard in `src/utils/__tests__/Streami18n.test.ts`.
 */
export const runtimeDefaults = {
  'duration.messageReminder': '{{ milliseconds | durationFormatter(withSuffix: true) }}',
  'timestamp.ChannelPreviewStatus':
    '{{ timestamp | timestampFormatter(calendar: true; calendarFormats: {"lastDay":"[Yesterday]", "lastWeek":"dddd", "nextDay":"[Tomorrow]", "nextWeek":"dddd [at] LT", "sameDay":"LT", "sameElse":"L"}) }}',
  'timestamp.FileAttachmentListSection': '{{ timestamp | timestampFormatter(format: MMMM YYYY) }}',
  'timestamp.ImageGalleryHeader': '{{ timestamp | timestampFormatter(calendar: true) }}',
  'timestamp.InlineDateSeparator': '{{ timestamp | timestampFormatter(calendar: true) }}',
  'timestamp.MessageSystem': '{{ timestamp | timestampFormatter(calendar: true) }}',
  'timestamp.MessageTimestamp': '{{ timestamp | timestampFormatter(format: LT) }}',
  'timestamp.PollVote': '{{ timestamp | timestampFormatter(relativeCompact: true) }}',
  'timestamp.ScheduledMessageDate': '{{ timestamp | timestampFormatter(format: ddd, MMM D) }}',
  'timestamp.ScheduledMessageTime': '{{ timestamp | timestampFormatter(format: HH:mm) }}',
  'timestamp.ScheduledMessageWeekday': '{{ timestamp | timestampFormatter(format: dddd) }}',
  'timestamp.SearchResultTimestamp':
    '{{ timestamp | timestampFormatter(calendar: true; calendarFormats: {"lastDay":"[Yesterday]", "lastWeek":"ddd", "sameDay":"LT", "sameElse":"D MMM"}) }}',
  'timestamp.StickyHeader': '{{ timestamp | timestampFormatter(calendar: true) }}',
  'timestamp.ThreadListItem':
    '{{ timestamp | timestampFormatter(calendar: true; calendarFormats: {"lastDay":"[Yesterday]", "lastWeek":"dddd", "nextDay":"[Tomorrow]", "nextWeek":"dddd [at] LT", "sameDay":"LT", "sameElse":"L"}) }}',
  'timestamp.UserActivityStatus': 'Last seen {{ timestamp | fromNowFormatter }}',

  // Screen-reader labels and lookup-table entries. These reach `t()` as runtime values (from a JSX
  // prop, a ternary branch, or a table keyed by something other than the copy), so no call site
  // can carry an inline default.
  'attachment.gallery.doubleTapToOpen.accessibilityLabel': 'Double tap to open',
  'attachment.gallery.image.accessibilityLabel': 'Gallery image',
  'attachment.gallery.video.accessibilityLabel': 'Gallery video',
  'attachmentPicker.image.deselect.accessibilityLabel': 'Deselect image',
  'attachmentPicker.image.select.accessibilityLabel': 'Select image',
  'attachmentPicker.typeButton.camera.accessibilityLabel': 'Open camera',
  'attachmentPicker.typeButton.commands.accessibilityLabel': 'Open commands',
  'attachmentPicker.typeButton.files.accessibilityLabel': 'Open file picker',
  'attachmentPicker.typeButton.images.accessibilityLabel': 'Open photo picker',
  'attachmentPicker.typeButton.poll.accessibilityLabel': 'Open poll creation',
  'attachmentPicker.typeButton.videoRecorder.accessibilityLabel': 'Open video recorder',
  'attachmentPicker.video.deselect.accessibilityLabel': 'Deselect video',
  'attachmentPicker.video.select.accessibilityLabel': 'Select video',
  'autoCompleteInput.mention.channel.description': 'Notify everyone in this channel',
  'autoCompleteInput.mention.here.description': 'Notify every online member in this channel',
  'autoCompleteInput.suggestions.commandsAvailable.accessibilityLabel':
    'Command suggestions available',
  'autoCompleteInput.suggestions.emojisAvailable.accessibilityLabel': 'Emoji suggestions available',
  'autoCompleteInput.suggestions.mentionsAvailable.accessibilityLabel':
    'Mention suggestions available',
  'avatar.accessibilityLabel': 'Avatar of {{name}}',
  'avatar.channel.direct.accessibilityLabel': 'Direct chat with {{name}}',
  'avatar.channel.group.accessibilityLabel_one': 'Channel with {{count}} member',
  'avatar.channel.group.accessibilityLabel_other': 'Channel with {{count}} members',
  'channelDetails.addMembers.accessibilityLabel': 'Add members',
  'channelDetails.editChannel.accessibilityLabel': 'Edit channel',
  'channelDetails.editChannel.upload.accessibilityLabel': 'Upload channel image',
  'channelDetails.editImageSheet.close.accessibilityLabel': 'Close edit picture sheet',
  'channelDetails.header.back.accessibilityLabel': 'Back',
  'channelDetails.navigation.files.label': 'Files',
  'channelDetails.navigation.photosAndVideos.label': 'Photos & Videos',
  'channelDetails.navigation.pinnedMessages.label': 'Pinned Messages',
  'channelDetails.navigation.scheduledMessages.label': 'Scheduled Messages',
  'channelPreview.deliveryStatus.delivered.accessibilityLabel': 'Delivered, sent by you',
  'channelPreview.deliveryStatus.read.accessibilityLabel': 'Read, sent by you',
  'channelPreview.deliveryStatus.sent.accessibilityLabel': 'Sent by you',
  'channelPreview.doubleTapToOpen.accessibilityLabel': 'Double tap to open',
  'channelPreview.lastMessage.accessibilityLabel': 'Last message {{date}}',
  'channelPreview.muted.accessibilityLabel': 'Muted',
  'channelPreview.pinned.accessibilityLabel': 'Pinned',
  'channelPreview.softUnread.accessibilityLabel': 'Marked as unread',
  'channelPreview.unreadCount.accessibilityLabel_one': '{{count}} unread message',
  'channelPreview.unreadCount.accessibilityLabel_other': '{{count}} unread messages',
  'common.close.accessibilityLabel': 'Close',
  'common.messageOverlay.swipeHint.accessibilityLabel':
    'Swipe right to go through different actions',
  'imageGallery.footer.grid.accessibilityLabel': 'Grid Icon',
  'imageGallery.footer.share.accessibilityLabel': 'Share Button',
  'imageGallery.header.hideOverlay.accessibilityLabel': 'Hide Overlay',
  'imageGallery.position.accessibilityLabel': '{{position}} of {{count}}',
  'imageGallery.videoControl.playPause.accessibilityLabel': 'Play Pause Button',
  'message.content.contextMenuHint.accessibilityLabel':
    'Double tap and hold to activate contextual menu',
  'message.content.fromSender.accessibilityLabel': 'Message from {{sender}}',
  'message.content.fromYou.accessibilityLabel': 'Message from you',
  // No longer rendered: the clustered list labels its count with `total` instead. Kept so existing
  // overrides still type-check; remove in the next major.
  'message.reactionList.more.accessibilityLabel_one': 'and {{count}} more reaction',
  'message.reactionList.more.accessibilityLabel_other': 'and {{count}} more reactions',
  'message.reactionList.total.accessibilityLabel_one': '{{count}} reaction',
  'message.reactionList.total.accessibilityLabel_other': '{{count}} reactions',
  'message.reactionList.viewHint.accessibilityLabel': 'Double tap to view reactions',
  'message.reactionList.youReacted.accessibilityLabel': 'you reacted',
  'message.status.delivered.accessibilityLabel': 'Delivered',
  'message.status.read.accessibilityLabel': 'Read',
  'message.status.sending.accessibilityLabel': 'Sending',
  'message.status.sent.accessibilityLabel': 'Sent',
  'messageInput.addAttachment.accessibilityLabel': 'Add attachment',
  'messageInput.audioRecorder.delete.accessibilityLabel': 'Delete voice recording',
  'messageInput.audioRecorder.pause.accessibilityLabel': 'Pause voice recording',
  'messageInput.audioRecorder.resume.accessibilityLabel': 'Resume voice recording',
  'messageInput.audioRecorder.send.accessibilityLabel': 'Send voice recording',
  'messageInput.audioRecorder.start.accessibilityLabel': 'Start voice recording',
  'messageInput.audioRecorder.stop.accessibilityLabel': 'Stop voice recording',
  'messageInput.closeAttachments.accessibilityLabel': 'Close attachments',
  'messageInput.removeAttachment.accessibilityLabel': 'Remove Attachment',
  'messageInput.saveEdit.accessibilityLabel': 'Save edited message',
  'messageInput.sendMessage.accessibilityLabel': 'Send message',
  'messageList.dismissUnread.accessibilityLabel': 'Dismiss unread messages',
  'messageList.scrollToBottom.accessibilityLabel': 'Scroll to bottom',
  'messageList.scrollToBottom.withCount.accessibilityLabel_one':
    'Scroll to bottom, {{count}} new message',
  'messageList.scrollToBottom.withCount.accessibilityLabel_other':
    'Scroll to bottom, {{count}} new messages',
  'messageMenu.actionList.accessibilityLabel': 'Message actions',
  'messageMenu.reactionPicker.moreReactions.accessibilityLabel': 'Open more reactions',
  'notifications.attachmentUploadFailed.error': 'Error uploading attachment',
  'notifications.attachmentUploadFailed.withReason.error':
    'Attachment upload failed due to {{reason}}',
  'notifications.pollCreateFailed.error': 'Failed to create the poll',
  'notifications.pollCreateFailed.withReason.error': 'Failed to create the poll due to {{reason}}',
  'notifications.pollEndFailed.withReason.error': 'Failed to end the poll due to {{reason}}',
  'poll.createPoll.close.accessibilityLabel': 'Close poll creation',
  'poll.createPoll.maxVotes.decrease.accessibilityLabel': 'Decrease maximum votes',
  'poll.createPoll.maxVotes.increase.accessibilityLabel': 'Increase maximum votes',
  'poll.createPoll.submit.accessibilityLabel': 'Create poll',
  'poll.endVote.error': 'Failed to end the poll',
  'poll.modalHeader.close.accessibilityLabel': 'Close poll',
  'reply.removeEdit.accessibilityLabel': 'Remove edit',
  'reply.removeReply.accessibilityLabel': 'Remove reply',
  'scheduledMessages.confirm.accessibilityLabel': 'Schedule',
  'search.bar.exit.accessibilityLabel': 'Exit search',
  'search.sections.back.accessibilityLabel': 'Back to all results',
  'search.sections.seeAll.accessibilityLabel': 'See all {{section}}',
  'search.sections.tryAgain.accessibilityLabel': 'Try again: {{section}}',
  'uiComponents.bottomSheetModal.opened.accessibilityLabel':
    'Bottom sheet opened. Activate the close action or use the escape gesture to dismiss.',
};
