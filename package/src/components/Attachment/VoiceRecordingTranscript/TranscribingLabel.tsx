import React from 'react';
import {
  type ColorValue,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native';

import { NativeShimmerView } from '../../UIComponents/NativeShimmerView';

export type TranscribingLabelProps = {
  /** The colour behind the label. The sweep is drawn in it, so it shows only over the text. */
  backgroundColor: ColorValue;
  text: string;
  textStyle?: StyleProp<TextStyle>;
};

/**
 * "Transcribing…" with the native shimmer sweeping across it. The shimmer paints behind its
 * children, so it is laid over the text with a transparent base.
 */
export const TranscribingLabel = ({ backgroundColor, text, textStyle }: TranscribingLabelProps) => (
  <View>
    <Text numberOfLines={1} style={textStyle}>
      {text}
    </Text>
    <NativeShimmerView
      baseColor='transparent'
      duration={1200}
      enabled
      gradientColor={backgroundColor}
      pointerEvents='none'
      style={[StyleSheet.absoluteFill, styles.shimmer]}
    />
  </View>
);

const styles = StyleSheet.create({
  // the native band starts and ends outside the view, over the icon beside it
  shimmer: { opacity: 0.8, overflow: 'hidden' },
});
