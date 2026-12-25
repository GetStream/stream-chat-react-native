import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SearchExpandedSection, useTheme } from 'stream-chat-react-native';

import { useSearchResultNavigation } from '../hooks/useSearchResultNavigation';
import type { StackNavigatorParamList } from '../types';

export type SearchSectionScreenProps = {
  navigation: NativeStackNavigationProp<StackNavigatorParamList, 'SearchSectionScreen'>;
  route: RouteProp<StackNavigatorParamList, 'SearchSectionScreen'>;
};

/** Every result of one search section, opened with "See all". */
export const SearchSectionScreen: React.FC<SearchSectionScreenProps> = ({
  navigation,
  route: {
    params: { sourceType },
  },
}) => {
  const { bottom, top } = useSafeAreaInsets();
  const {
    theme: { semantics },
  } = useTheme();
  const { onChannelSelect, onStartChat, onThreadSelect } = useSearchResultNavigation();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: semantics.backgroundCoreElevation1, paddingTop: top },
      ]}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: semantics.backgroundCoreApp, paddingBottom: bottom },
        ]}
      >
        <SearchExpandedSection
          onBackPress={navigation.goBack}
          onChannelSelect={onChannelSelect}
          onStartChat={onStartChat}
          onThreadSelect={onThreadSelect}
          sourceType={sourceType}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});
