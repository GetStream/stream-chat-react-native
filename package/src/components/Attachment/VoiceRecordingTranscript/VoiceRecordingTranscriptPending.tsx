import React, { useMemo } from 'react';
import { type ColorValue, StyleSheet } from 'react-native';

import { StatusRow } from './StatusRow';
import { TranscribingLabel } from './TranscribingLabel';
import { TranscriptContainer } from './TranscriptContainer';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';

export type VoiceRecordingTranscriptPendingProps = {
  /** The colour behind the transcript. The shimmer sweeps in it, so it shows only over the text. */
  backgroundColor: ColorValue;
  isMyMessage: boolean;
};

export const VoiceRecordingTranscriptPending = ({
  backgroundColor,
  isMyMessage,
}: VoiceRecordingTranscriptPendingProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      semantics,
      voiceRecordingTranscript: { statusText },
    },
  } = useTheme();
  const styles = useStyles({ isMyMessage });

  return (
    <TranscriptContainer testID='voice-recording-transcript-pending'>
      <StatusRow iconColor={semantics.textSecondary}>
        <TranscribingLabel
          backgroundColor={backgroundColor}
          text={t('attachment.voiceRecording.transcript.pending.text', 'Transcribing…')}
          textStyle={[styles.text, statusText]}
        />
      </StatusRow>
    </TranscriptContainer>
  );
};

const useStyles = ({ isMyMessage }: { isMyMessage: boolean }) => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        text: {
          color: isMyMessage
            ? semantics.messageBubbleTextTranscribingBaseOutgoing
            : semantics.messageBubbleTextTranscribingBaseIncoming,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightTight,
        },
      }),
    [isMyMessage, semantics],
  );
};
