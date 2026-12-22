import type { ColorValue } from 'react-native';

import type { LocalMessage } from 'stream-chat';

import { isAudioAttachmentPaddingRemoved } from './isAudioAttachmentPaddingRemoved';

import type { Theme } from '../../../contexts/themeContext/utils/theme';

/** The card colour behind an audio attachment, shared by the player and its transcript. */
export const getAudioAttachmentBackgroundColor = ({
  isMyMessage,
  message,
  messageHasOnlySingleAttachment,
  semantics,
}: {
  isMyMessage: boolean;
  message: LocalMessage;
  messageHasOnlySingleAttachment: boolean;
  semantics: Theme['semantics'];
}): ColorValue => {
  if (messageHasOnlySingleAttachment || isAudioAttachmentPaddingRemoved(message)) {
    return 'transparent';
  }
  return isMyMessage ? semantics.chatBgAttachmentOutgoing : semantics.chatBgAttachmentIncoming;
};
