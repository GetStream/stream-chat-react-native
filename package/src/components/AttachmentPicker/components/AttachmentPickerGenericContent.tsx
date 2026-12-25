import type React from 'react';
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import type { IconProps } from '../../../icons';
import { primitives } from '../../../theme';
import { Button } from '../../ui';

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();

  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: semantics.backgroundCoreElevation1,
          paddingHorizontal: primitives.spacing2xl,
          paddingBottom: primitives.spacing3xl,
        },
        infoContainer: {
          flex: 1,
          gap: primitives.spacingSm,
          alignItems: 'center',
          justifyContent: 'center',
        },
        actionContainer: {
          gap: primitives.spacingMd,
          alignItems: 'center',
          justifyContent: 'center',
        },
        text: {
          fontSize: primitives.typographyFontSizeMd,
          color: semantics.textSecondary,
          textAlign: 'center',
          maxWidth: 200,
        },
      }),
    [semantics.backgroundCoreElevation1, semantics.textSecondary],
  );
};

export type AttachmentPickerContentProps = {
  height?: number;
  /**
   * Width available to the picker content, when it is narrower than the window (for example a
   * modal sheet centered on a tablet). The media picker derives its tile size from it; when
   * omitted, the window width minus the horizontal safe area is used.
   */
  width?: number;
};

export type AttachmentPickerGenericContentProps = AttachmentPickerContentProps & {
  Icon: React.ComponentType<IconProps>;
  onPress: () => void;
  buttonText?: string;
  description?: string;
};

export const AttachmentPickerGenericContent = (props: AttachmentPickerGenericContentProps) => {
  const { height, buttonText, Icon, description, onPress } = props;
  const styles = useStyles();

  const {
    theme: {
      semantics,
      attachmentPicker: {
        content: { actionContainer, container, text, infoContainer },
      },
    },
  } = useTheme();

  const ThemedIcon = useCallback(
    () => <Icon width={32} height={32} stroke={semantics.textTertiary} />,
    [Icon, semantics.textTertiary],
  );

  return (
    <View
      style={[
        styles.container,
        {
          height,
        },
        container,
      ]}
    >
      <View style={[styles.infoContainer, infoContainer]}>
        <ThemedIcon />
        <View style={[styles.actionContainer, actionContainer]}>
          <Text style={[styles.text, text]}>{description}</Text>
          <Button
            variant={'secondary'}
            type={'outline'}
            size={'md'}
            label={buttonText}
            onPress={onPress}
          />
        </View>
      </View>
    </View>
  );
};
