import type { RefObject } from 'react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useChatConfigContext } from '../../../contexts/chatConfigContext/ChatConfigContext';
import { useImageGalleryContext } from '../../../contexts/imageGalleryContext/ImageGalleryContext';
import { useStableCallback } from '../../../hooks';

import type {
  PlaybackStatus,
  VideoPayloadData,
  VideoProgressData,
  VideoType,
} from '../../../native';
import { isVideoPlayerAvailable, NativeHandlers } from '../../../native';

import type {
  ImageGalleryAsset,
  ImageGalleryState,
} from '../../../state-store/image-gallery-state-store';
import type { VideoPlayerState } from '../../../state-store/video-player';
import { ONE_SECOND_IN_MILLISECONDS } from '../../../utils/constants';
import { getUrlOfImageAttachment } from '../../../utils/getUrlOfImageAttachment';
import { defaultHandlePlaybackStarted, markPlayedMessage } from '../../../utils/markPlayedMessage';
import { Spinner } from '../../UIComponents/Spinner';
import { useAnimatedGalleryStyle } from '../hooks/useAnimatedGalleryStyle';
import { useImageGalleryVideoPlayer } from '../hooks/useImageGalleryVideoPlayer';

const oneEighth = 1 / 8;

export type AnimatedGalleryVideoType = {
  attachmentId: string;
  index: number;
  offsetScale: SharedValue<number>;
  scale: SharedValue<number>;
  screenHeight: number;
  photo: ImageGalleryAsset;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
};

const styles = StyleSheet.create({
  activityIndicator: {
    alignSelf: 'center',
  },
  videoPlayer: {
    height: '100%',
    width: '100%',
  },
});

const videoPlayerSelector = (state: VideoPlayerState) => ({
  currentPlaybackRate: state.currentPlaybackRate,
  isPlaying: state.isPlaying,
});

const AnimatedGalleryVideoComponent = (props: AnimatedGalleryVideoType) => {
  const [opacity, setOpacity] = useState<number>(1);
  const { autoPlayVideo, imageGalleryStateStore } = useImageGalleryContext();

  const {
    attachmentId,
    index,
    offsetScale,
    scale,
    screenHeight,
    style,
    photo,
    translateX,
    translateY,
  } = props;

  const shouldRenderSelector = useCallback(
    (state: ImageGalleryState) => ({
      shouldRender: Math.abs(state.currentIndex - index) < 2,
    }),
    [index],
  );
  const { shouldRender } = useStateStore(imageGalleryStateStore.state, shouldRenderSelector);

  const videoRef = useRef<VideoType>(null);

  const { handlePlaybackStarted = defaultHandlePlaybackStarted } = useChatConfigContext();

  const onPlaybackStarted = useStableCallback(() => {
    const { channel, messages } = imageGalleryStateStore.state.getLatestValue();
    const message = messages.find(({ id }) => id === photo.messageId);
    const attachment = message?.attachments?.find(
      (item) =>
        getUrlOfImageAttachment(item, imageGalleryStateStore.options.giphyVersion) === photo.uri,
    );
    if (!message || !attachment) {
      return true;
    }
    return handlePlaybackStarted({
      attachment,
      markPlayed: () => markPlayedMessage(channel, message.id),
      message,
      player: videoPlayer,
    });
  });

  const videoPlayer = useImageGalleryVideoPlayer({ id: attachmentId, onPlaybackStarted });

  useEffect(() => {
    if (videoRef.current && shouldRender) {
      videoPlayer.initPlayer({ playerRef: videoRef.current });
    }

    return () => {
      videoPlayer.playerRef = null;
      videoPlayer.onRemove();
    };
  }, [videoPlayer, shouldRender]);

  useEffect(() => {
    if (!autoPlayVideo) {
      return;
    }
    return imageGalleryStateStore.state.subscribeWithSelector(
      (state) => ({ isShown: state.currentIndex === index }),
      ({ isShown }) => {
        if (isShown) {
          videoPlayer.play();
        }
      },
    );
  }, [autoPlayVideo, imageGalleryStateStore, index, videoPlayer]);

  const { isPlaying, currentPlaybackRate } = useStateStore(videoPlayer.state, videoPlayerSelector);

  const onLoadStart = () => {
    setOpacity(1);
  };

  const onLoad = (payload: VideoPayloadData) => {
    setOpacity(0);

    videoPlayer.duration = payload.duration * ONE_SECOND_IN_MILLISECONDS;
  };

  const onEnd = () => {
    videoPlayer.stop();
  };

  const onProgress = (data: VideoProgressData) => {
    videoPlayer.position = data.currentTime * ONE_SECOND_IN_MILLISECONDS;
  };

  const onBuffer = ({ isBuffering }: { isBuffering: boolean }) => {
    if (isBuffering) {
      setOpacity(1);
    } else {
      setOpacity(0);
    }
  };

  const onPlayBackStatusUpdate = (playbackStatus: PlaybackStatus) => {
    if (!playbackStatus.isLoaded) {
      setOpacity(1);
      if (playbackStatus.error) {
        console.error(`Encountered a fatal error during playback: ${playbackStatus.error}`);
      }
    } else {
      setOpacity(0);
      videoPlayer.duration = playbackStatus.durationMillis;
      if (playbackStatus.isPlaying) {
        videoPlayer.progress = playbackStatus.positionMillis / playbackStatus.durationMillis;
      }

      if (playbackStatus.isBuffering) {
        setOpacity(1);
      }

      if (playbackStatus.didJustFinish && !playbackStatus.isLooping) {
        videoPlayer.stop();
      }
    }
  };

  const animatedStyles = useAnimatedGalleryStyle({
    currentIndexShared: imageGalleryStateStore.currentIndexShared,
    index,
    offsetScale,
    scale,
    screenHeight,
    translateX,
    translateY,
  });

  // Slides far from the current one render an empty view that keeps the spacing and holds no video.
  if (!shouldRender) {
    return (
      <View
        accessibilityLabel='Image Gallery Video Placeholder'
        style={[style, { transform: [{ scale: oneEighth }] }]}
      />
    );
  }

  return (
    <Animated.View accessibilityLabel='Image Gallery Video' style={[...animatedStyles, style]}>
      {isVideoPlayerAvailable() && NativeHandlers.Video ? (
        <NativeHandlers.Video
          onBuffer={onBuffer}
          onEnd={onEnd}
          onLoad={onLoad}
          onLoadStart={onLoadStart}
          onPlaybackStatusUpdate={onPlayBackStatusUpdate}
          onProgress={onProgress}
          paused={!isPlaying}
          repeat={true}
          resizeMode='contain'
          style={style}
          testID='video-player'
          uri={photo.uri}
          videoRef={videoRef as RefObject<VideoType>}
          rate={currentPlaybackRate}
        />
      ) : null}
      <Animated.View
        accessibilityLabel='Spinner'
        style={[
          styles.activityIndicator,
          {
            opacity,
            transform: [
              { scaleX: -1 },
              { translateY: -screenHeight * 4 },
              { scale: 1 / oneEighth },
            ],
          },
        ]}
      >
        <Spinner height={40} width={40} />
      </Animated.View>
    </Animated.View>
  );
};

export const AnimatedGalleryVideo = React.memo(
  AnimatedGalleryVideoComponent,
  (prevProps, nextProps) => {
    if (
      prevProps.photo.uri === nextProps.photo.uri &&
      prevProps.index === nextProps.index &&
      prevProps.screenHeight === nextProps.screenHeight
    ) {
      return true;
    }
    return false;
  },
);

AnimatedGalleryVideo.displayName = 'AnimatedGalleryVideo';
