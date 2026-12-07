import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { Attachment, LocalMessage } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../hooks/useStableCallback';
import { primitives } from '../../../theme';

export type VoiceRecordingTranscriptViewFullButtonProps = {
  attachment: Attachment;
  message: LocalMessage;
};

export const VoiceRecordingTranscriptViewFullButton = ({
  attachment,
}: VoiceRecordingTranscriptViewFullButtonProps) => {
  const { FullTranscriptSheet } = useComponentsContext();
  const { t } = useTranslationContext();
  const {
    theme: {
      voiceRecordingTranscript: { viewFullTranscriptText },
    },
  } = useTheme();
  const styles = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const open = useStableCallback(() => setIsOpen(true));
  const close = useStableCallback(() => setIsOpen(false));

  return (
    <>
      <Pressable
        accessibilityRole='button'
        onPress={open}
        style={styles.button}
        testID='voice-recording-transcript-view-full'
      >
        <Text style={[styles.label, viewFullTranscriptText]}>
          {t('attachment.voiceRecording.transcript.viewFull.label', 'View full transcript')}
        </Text>
      </Pressable>
      {isOpen ? (
        <FullTranscriptSheet
          onClose={close}
          text={(attachment.voice_transcript?.text ?? '').trim()}
          visible
        />
      ) : null}
    </>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        button: {
          alignSelf: 'flex-start',
        },
        label: {
          color: semantics.textLink,
          fontSize: primitives.typographyFontSizeXs,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightTight,
        },
      }),
    [semantics],
  );
};
