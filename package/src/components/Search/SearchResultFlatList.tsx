import React, { useCallback, useEffect, useRef } from 'react';
import {
  type FlatListProps,
  Keyboard,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { FlatList } from 'react-native-gesture-handler';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchSource, SearchSourceState } from 'stream-chat';

import { useLoadMoreSearchResults } from './hooks/useLoadMoreSearchResults';
import { getSearchResultKey } from './utils/getSearchResultKey';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useStableCallback } from '../../hooks/useStableCallback';

const LOAD_MORE_THRESHOLD = 0.2;

const itemsSelector = ({ items }: SearchSourceState) => ({ items });

/** The row component of each source `type`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SearchResultItemComponents = Record<string, React.ComponentType<{ item: any }>>;

export type SearchResultFlatListProps = {
  /** Renders one result. */
  itemComponent: SearchResultItemComponents[string];
  source: SearchSource;
  /** Extra props for the underlying FlatList. */
  additionalFlatListProps?: Partial<FlatListProps<unknown>>;
};

/** Every loaded result of a source, with more loaded at the end of the list. */
export const SearchResultFlatList = ({
  additionalFlatListProps,
  itemComponent: ItemComponent,
  source,
}: SearchResultFlatListProps) => {
  const { SearchSourceResultListFooter } = useComponentsContext();
  const {
    theme: {
      search: { resultList },
    },
  } = useTheme();
  const { items } = useStateStore(source.state, itemsSelector);
  const listRef = useRef<React.ComponentRef<typeof FlatList>>(null);
  const shownQueryRef = useRef(source.searchQuery);
  const metricsRef = useRef({ contentHeight: 0, height: 0, offset: 0 });

  // The results of a new text replace the old ones in the same list, which keeps its scroll offset.
  useEffect(() => {
    if (shownQueryRef.current === source.searchQuery) return;
    shownQueryRef.current = source.searchQuery;
    listRef.current?.scrollToOffset({ animated: false, offset: 0 });
  }, [items, source]);

  const isNearEnd = useStableCallback(() => {
    const { contentHeight, height, offset } = metricsRef.current;
    return contentHeight - offset - height <= height * LOAD_MORE_THRESHOLD;
  });
  const loadMore = useLoadMoreSearchResults({ isNearEnd, source });

  const onLayout = useStableCallback((event: LayoutChangeEvent) => {
    metricsRef.current.height = event.nativeEvent.layout.height;
    additionalFlatListProps?.onLayout?.(event);
  });
  const onContentSizeChange = useStableCallback((width: number, height: number) => {
    metricsRef.current.contentHeight = height;
    additionalFlatListProps?.onContentSizeChange?.(width, height);
  });
  const onScroll = useStableCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    metricsRef.current.offset = event.nativeEvent.contentOffset.y;
    additionalFlatListProps?.onScroll?.(event);
  });

  const onScrollBeginDrag = useStableCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    // The native `on-drag` mode hides the keyboard without an animation on iOS 27.
    if (!additionalFlatListProps?.keyboardDismissMode) Keyboard.dismiss();
    additionalFlatListProps?.onScrollBeginDrag?.(event);
  });

  const renderItem = useCallback(
    ({ item }: { item: unknown }) => <ItemComponent item={item} />,
    [ItemComponent],
  );

  return (
    <FlatList
      contentContainerStyle={resultList.contentContainer}
      data={items}
      keyboardShouldPersistTaps='handled'
      keyExtractor={getSearchResultKey}
      ListFooterComponent={SearchSourceResultListFooter}
      onEndReached={loadMore}
      onEndReachedThreshold={LOAD_MORE_THRESHOLD}
      renderItem={renderItem}
      scrollEventThrottle={100}
      style={resultList.container}
      testID='search-result-list'
      {...additionalFlatListProps}
      onContentSizeChange={onContentSizeChange}
      onLayout={onLayout}
      onScroll={onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      ref={listRef}
    />
  );
};

SearchResultFlatList.displayName = 'SearchResultFlatList{search.resultList}';
