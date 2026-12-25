import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { SearchSource } from 'stream-chat';

import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { primitives } from '../../../theme';
import { NativeShimmerView } from '../../UIComponents/NativeShimmerView';

export type SearchSectionSkeletonProps = {
  rows: number;
  /** The type of the loading source, which decides the shape of the rows. */
  type: SearchSource['type'];
};

const SearchUserSkeleton = () => {
  const {
    theme: {
      channelListSkeleton: { animationTime },
      search: { userSkeleton },
      semantics,
    },
  } = useTheme();
  const shimmer = (
    <NativeShimmerView
      baseColor={semantics.backgroundCoreSurfaceDefault}
      duration={animationTime}
      gradientColor={semantics.skeletonLoadingHighlight}
      style={StyleSheet.absoluteFill}
    />
  );

  return (
    <View style={[styles.container, userSkeleton.container]} testID='search-user-skeleton'>
      <View style={[styles.avatar, userSkeleton.avatar]}>{shimmer}</View>
      <View style={[styles.content, userSkeleton.content]}>
        <View style={[styles.title, userSkeleton.title]}>{shimmer}</View>
        <View style={[styles.subtitle, userSkeleton.subtitle]}>{shimmer}</View>
      </View>
    </View>
  );
};

SearchUserSkeleton.displayName = 'SearchUserSkeleton{search.userSkeleton}';

/** The rows of a source that is loading. */
export const SearchSectionSkeleton = ({ rows, type }: SearchSectionSkeletonProps) => {
  const { Skeleton } = useComponentsContext();
  const Row = type === 'users' ? SearchUserSkeleton : Skeleton;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      testID='search-section-skeleton'
    >
      {Array.from({ length: rows }, (_, index) => (
        <Row key={index} />
      ))}
    </View>
  );
};

SearchSectionSkeleton.displayName = 'SearchSectionSkeleton{search.sectionSkeleton}';

const styles = StyleSheet.create({
  avatar: {
    borderRadius: primitives.radiusMax,
    height: 32,
    overflow: 'hidden',
    width: 32,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: primitives.spacingSm,
    marginHorizontal: primitives.spacingXxs,
    minHeight: 48,
    paddingHorizontal: primitives.spacingSm,
    paddingVertical: primitives.spacingXs,
  },
  content: {
    flex: 1,
    gap: primitives.spacingXxs,
  },
  subtitle: {
    borderRadius: primitives.radiusMax,
    height: 12,
    overflow: 'hidden',
    width: 80,
  },
  title: {
    borderRadius: primitives.radiusMax,
    height: 16,
    maxWidth: '100%',
    overflow: 'hidden',
    width: 200,
  },
});
