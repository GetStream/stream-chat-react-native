import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import { primitives } from '../../../theme';
import { BottomSheetModal } from '../../UIComponents/BottomSheetModal';
import { StreamBottomSheetModalFlatList } from '../../UIComponents/StreamBottomSheetModalFlatList';

const keyExtractor = () => 'full-transcript';

export type FullTranscriptSheetProps = {
  onClose: () => void;
  text: string;
  visible: boolean;
};

export const FullTranscriptSheet = ({ onClose, text, visible }: FullTranscriptSheetProps) => {
  const { t } = useTranslationContext();
  const {
    theme: {
      voiceRecordingTranscript: { fullTranscriptSheet },
    },
  } = useTheme();
  const styles = useStyles();

  const data = useMemo(() => [text], [text]);
  const renderText = useCallback(
    ({ item }: { item: string }) => (
      <Text style={[styles.text, fullTranscriptSheet.text]}>{item}</Text>
    ),
    [fullTranscriptSheet.text, styles.text],
  );

  return (
    <BottomSheetModal height={424} lazy onClose={onClose} visible={visible}>
      <Text
        accessibilityRole='header'
        numberOfLines={1}
        style={[styles.title, fullTranscriptSheet.title]}
      >
        {t('attachment.voiceRecording.transcript.title', 'Transcript')}
      </Text>
      <StreamBottomSheetModalFlatList
        contentContainerStyle={[styles.contentContainer, fullTranscriptSheet.contentContainer]}
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderText}
        testID='full-transcript-sheet-scroll'
      />
    </BottomSheetModal>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        contentContainer: {
          paddingBottom: primitives.spacingMd,
          paddingHorizontal: primitives.spacingMd,
        },
        text: {
          color: semantics.textPrimary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightNormal,
          writingDirection: 'auto',
        },
        title: {
          color: semantics.textPrimary,
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
          paddingBottom: primitives.spacingSm,
          paddingHorizontal: primitives.spacingSm,
          paddingTop: primitives.spacingXs,
          textAlign: 'center',
        },
      }),
    [semantics],
  );
};
