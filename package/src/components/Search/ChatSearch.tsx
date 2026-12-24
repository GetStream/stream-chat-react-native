import React from 'react';
import { StyleSheet, View } from 'react-native';

import { SearchContent } from './SearchContent';
import { SearchRoot, type SearchRootProps } from './SearchRoot';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';

export type ChatSearchProps = SearchRootProps;

/**
 * The search field above the children, such as a `ChannelList`, which the results cover once text is
 * typed. For another layout, place `SearchBar` and `SearchContent` in a `SearchRoot`.
 */
export const ChatSearch = ({ children, ...props }: ChatSearchProps) => {
  const { SearchBar } = useComponentsContext();
  const {
    theme: { search, semantics },
  } = useTheme();

  return (
    <SearchRoot {...props}>
      <View
        style={[
          styles.container,
          { backgroundColor: semantics.backgroundCoreApp },
          search.container,
        ]}
        testID='search'
      >
        <SearchBar />
        <SearchContent>{children}</SearchContent>
      </View>
    </SearchRoot>
  );
};

ChatSearch.displayName = 'ChatSearch{search}';

const styles = StyleSheet.create({
  container: { flex: 1 },
});
