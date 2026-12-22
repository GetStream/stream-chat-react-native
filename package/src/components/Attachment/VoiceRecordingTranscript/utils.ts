import type { Attachment } from 'stream-chat';

export const TRANSCRIPT_CHARACTER_LIMIT = 400;

const ELLIPSIS = '…';

/**
 * Cuts a transcript that is longer than `limit` characters at the last whole word within the limit,
 * and ends it with an ellipsis. A single word longer than the limit is cut at the limit.
 */
export const truncateTranscript = (
  text: string,
  limit: number = TRANSCRIPT_CHARACTER_LIMIT,
): { isTruncated: boolean; text: string } => {
  const trimmed = text.trim();
  if (trimmed.length <= limit) return { isTruncated: false, text: trimmed };

  const head = trimmed.slice(0, limit);
  // the word at the limit ends there when the next character is a space
  const endsOnWord = /\s/.test(trimmed[limit]);
  const lastSpace = head.search(/\s\S*$/);
  const cut = endsOnWord || lastSpace <= 0 ? head : head.slice(0, lastSpace);

  return { isTruncated: true, text: `${cut.trimEnd()}${ELLIPSIS}` };
};

/**
 * Whether two attachments show the same transcript, for `React.memo` comparators: the server
 * writes a voice recording's transcript after the message was sent.
 */
export const isVoiceTranscriptEqual = (
  prevAttachment: Pick<Attachment, 'voice_transcript'>,
  nextAttachment: Pick<Attachment, 'voice_transcript'>,
) => {
  const prev = prevAttachment.voice_transcript;
  const next = nextAttachment.voice_transcript;
  return (
    prev === next ||
    (prev?.status === next?.status && prev?.text === next?.text && prev?.error === next?.error)
  );
};
