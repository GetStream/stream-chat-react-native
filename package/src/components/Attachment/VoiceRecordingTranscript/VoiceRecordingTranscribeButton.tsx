import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { TranscriptContainer } from './TranscriptContainer';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { components, primitives } from '../../../theme';

/** Grows the "Transcribe" target vertically: the design draws it 16 points tall. */
const TRANSCRIBE_HIT_SLOP = { bottom: 10, top: 10 };

export type VoiceRecordingTranscribeButtonProps = {
  onPress: () => void;
};

export const VoiceRecordingTranscribeButton = ({
  onPress,
}: VoiceRecordingTranscribeButtonProps) => {
  const { icons } = useComponentsContext();
  const { t } = useTranslationContext();
  const {
    theme: {
      semantics,
      voiceRecordingTranscript: { transcribeButton, transcribeButtonText },
    },
  } = useTheme();
  const styles = useStyles();
  const label = t('attachment.voiceRecording.transcript.transcribe.label', 'Transcribe');

  return (
    <TranscriptContainer>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole='button'
        hitSlop={TRANSCRIBE_HIT_SLOP}
        onPress={onPress}
        style={[styles.transcribeButton, transcribeButton]}
        testID='voice-recording-transcribe-button'
      >
        <icons.Sparkle
          height={components.iconSizeSm}
          stroke={semantics.textLink}
          width={components.iconSizeSm}
        />
        <Text style={[styles.label, transcribeButtonText]}>{label}</Text>
      </Pressable>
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
        label: {
          color: semantics.textLink,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightTight,
        },
        transcribeButton: {
          alignItems: 'center',
          alignSelf: 'flex-start',
          flexDirection: 'row',
          gap: primitives.spacingXxs,
        },
      }),
    [semantics],
  );
};
