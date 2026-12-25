import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import Animated from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import type { SearchControllerState } from 'stream-chat';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useSearchContext } from '../../contexts/searchContext/SearchContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { transitions } from '../../utils/animations/transitions';
import { generateRandomId } from '../../utils/utils';
import { NotificationTargetProvider } from '../Notifications/NotificationTargetContext';

const searchControllerStateSelector = ({ isActive, searchQuery }: SearchControllerState) => ({
  hasSearchQuery: !!searchQuery,
  isActive,
});

export type SearchContentProps = PropsWithChildren;

/**
 * The results and the snackbars of search. Children, such as a `ChannelList`, stay mounted and are
 * covered by the results once text is typed. Render it inside a `SearchRoot`.
 */
export const SearchContent = ({ children }: SearchContentProps) => {
  const { searchController } = useSearchContext();
  const { NotificationList, SearchResults } = useComponentsContext();
  const {
    theme: { search, semantics },
  } = useTheme();
  const [notificationHostId] = useState(() => `search:${generateRandomId()}`);
  const { hasSearchQuery, isActive } = useStateStore(
    searchController.state,
    searchControllerStateSelector,
  );

  const hasChildren = React.Children.count(children) > 0;
  const showsResults = isActive && (hasSearchQuery || !hasChildren);

  return (
    <View style={styles.content} testID='search-content'>
      {hasChildren ? (
        <View
          accessibilityElementsHidden={showsResults}
          // Adding or removing its native view would cancel the exiting animation of the results.
          collapsable={false}
          importantForAccessibility={showsResults ? 'no-hide-descendants' : 'auto'}
          style={styles.content}
          testID='search-children'
        >
          {children}
        </View>
      ) : null}
      <NotificationTargetProvider hostId={notificationHostId} panel='search'>
        {showsResults ? (
          <Animated.View
            entering={transitions.fadeIn200}
            exiting={transitions.fadeOut200}
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: semantics.backgroundCoreApp },
              search.resultsContainer,
            ]}
          >
            <SearchResults />
          </Animated.View>
        ) : null}
        {isActive ? <NotificationList /> : null}
      </NotificationTargetProvider>
    </View>
  );
};

SearchContent.displayName = 'SearchContent{search}';

const styles = StyleSheet.create({
  content: { flex: 1 },
});
