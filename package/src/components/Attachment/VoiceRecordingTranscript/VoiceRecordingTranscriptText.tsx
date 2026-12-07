import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Attachment, LocalMessage } from 'stream-chat';

import { TranscriptContainer } from './TranscriptContainer';
import { truncateTranscript } from './utils';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { components, primitives } from '../../../theme';

export type VoiceRecordingTranscriptTextProps = {
  attachment: Attachment;
  isMyMessage: boolean;
  message: LocalMessage;
};

export const VoiceRecordingTranscriptText = ({
  attachment,
  isMyMessage,
  message,
}: VoiceRecordingTranscriptTextProps) => {
  const { icons, VoiceRecordingTranscriptViewFullButton } = useComponentsContext();
  const { t } = useTranslationContext();
  const {
    theme: {
      semantics,
      voiceRecordingTranscript: { header, headerTitle, text: textTheme },
    },
  } = useTheme();

  const fullText = attachment.voice_transcript?.text ?? '';
  const { isTruncated, text } = useMemo(() => truncateTranscript(fullText), [fullText]);
  const styles = useStyles({ isMyMessage });
  const color = isMyMessage
    ? semantics.messageBubbleTextOutgoing
    : semantics.messageBubbleTextIncoming;

  return (
    <TranscriptContainer testID='voice-recording-transcript'>
      <View accessible accessibilityRole='text'>
        <View style={[styles.header, header]}>
          <View accessibilityElementsHidden importantForAccessibility='no-hide-descendants'>
            <icons.Sparkle
              height={components.iconSizeSm}
              stroke={color}
              width={components.iconSizeSm}
            />
          </View>
          <Text numberOfLines={1} style={[styles.headerTitle, headerTitle]}>
            {t('attachment.voiceRecording.transcript.title', 'Transcript')}
          </Text>
        </View>
        <Text style={[styles.text, textTheme]}>{text}</Text>
      </View>
      {isTruncated ? (
        <VoiceRecordingTranscriptViewFullButton attachment={attachment} message={message} />
      ) : null}
    </TranscriptContainer>
  );
};

const useStyles = ({ isMyMessage }: { isMyMessage: boolean }) => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    const color = isMyMessage
      ? semantics.messageBubbleTextOutgoing
      : semantics.messageBubbleTextIncoming;
    return StyleSheet.create({
      header: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXxs,
        marginBottom: primitives.spacingXxs,
      },
      headerTitle: {
        color,
        flex: 1,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightSemiBold,
        lineHeight: primitives.typographyLineHeightTight,
      },
      text: {
        color,
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
      },
    });
  }, [isMyMessage, semantics]);
};
