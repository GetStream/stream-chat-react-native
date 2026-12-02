import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';

import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';

import { textComposerStateSelector } from './utils/messageComposerSelectors';

import { useAnimationsContext } from '../../contexts/animationsContext/AnimationsContext';
import { useMessageComposer } from '../../contexts/messageInputContext/hooks/useMessageComposer';
import { primitives } from '../../theme';
import { GiphyChip } from '../ui/GiphyChip';

export const CommandChip = () => {
  const animations = useAnimationsContext();
  const messageComposer = useMessageComposer();
  const { textComposer, attachmentManager } = messageComposer;
  const { command } = useStateStore(textComposer.state, textComposerStateSelector);

  useEffect(() => {
    if (attachmentManager.state.getLatestValue().attachments.length > 0) {
      textComposer.clearCommand();
    }
  }, [textComposer, attachmentManager]);

  return command ? (
    <Animated.View
      entering={ZoomIn.duration(200)}
      exiting={ZoomOut.duration(200)}
      layout={animations.transitions.composerContent.layout}
      style={styles.giphyContainer}
    >
      <GiphyChip />
    </Animated.View>
  ) : null;
};

const styles = StyleSheet.create({
  giphyContainer: {
    padding: primitives.spacingSm,
    alignSelf: 'flex-end',
  },
});
