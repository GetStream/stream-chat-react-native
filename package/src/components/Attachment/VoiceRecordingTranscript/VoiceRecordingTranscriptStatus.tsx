import React, { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { VOICE_TRANSCRIPT_STATUS } from 'stream-chat';

import { StatusRow } from './StatusRow';
import { TranscriptContainer } from './TranscriptContainer';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';

export type VoiceRecordingTranscriptStatusProps = {
  status: typeof VOICE_TRANSCRIPT_STATUS.Unavailable | typeof VOICE_TRANSCRIPT_STATUS.NoSpeech;
};

export const VoiceRecordingTranscriptStatus = ({ status }: VoiceRecordingTranscriptStatusProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      semantics,
      voiceRecordingTranscript: { statusText },
    },
  } = useTheme();
  const styles = useStyles();

  return (
    <TranscriptContainer testID='voice-recording-transcript-status'>
      <StatusRow iconColor={semantics.textTertiary}>
        <Text numberOfLines={1} style={[styles.text, statusText]}>
          {status === VOICE_TRANSCRIPT_STATUS.Unavailable
            ? t('attachment.voiceRecording.transcript.unavailable.text', 'Transcript unavailable')
            : t('attachment.voiceRecording.transcript.noSpeech.text', 'No speech detected')}
        </Text>
      </StatusRow>
    </TranscriptContainer>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        text: {
          color: semantics.textTertiary,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightTight,
        },
      }),
    [semantics],
  );
};
