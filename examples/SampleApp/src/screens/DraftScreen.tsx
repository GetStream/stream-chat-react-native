import type React from 'react';

import { StyleSheet, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from 'stream-chat-react-native';

import { ChatScreenHeader } from '../components/ChatScreenHeader';
import { DraftsList } from '../components/DraftsList';
import { useLegacyColors } from '../theme/useLegacyColors';
import type { BottomTabNavigatorParamList } from '../types';

export type DraftsScreenProps = {
  navigation: NativeStackNavigationProp<BottomTabNavigatorParamList, 'DraftsScreen'>;
};

export const DraftsScreen: React.FC<DraftsScreenProps> = () => {
  useTheme();
  const { white_snow } = useLegacyColors();

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[
        styles.container,
        {
          backgroundColor: white_snow,
        },
      ]}
    >
      <ChatScreenHeader />
      <View style={styles.flex}>
        <DraftsList />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  emptyIndicatorContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  emptyIndicatorText: {
    fontSize: 14,
    paddingTop: 28,
  },
});
