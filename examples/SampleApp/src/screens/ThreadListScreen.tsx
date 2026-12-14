import type React from 'react';
import { StyleSheet } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import type { NavigationProp } from '@react-navigation/native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThreadList, useTheme } from 'stream-chat-react-native';

import { ChatScreenHeader } from '../components/ChatScreenHeader';

import { useLegacyColors } from '../theme/useLegacyColors';
import type { BottomTabNavigatorParamList, StackNavigatorParamList } from '../types';

const styles = StyleSheet.create({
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

export type ThreadsScreenProps = {
  navigation: NativeStackNavigationProp<BottomTabNavigatorParamList, 'ThreadsScreen'>;
};

export const ThreadListScreen: React.FC<ThreadsScreenProps> = () => {
  useTheme();
  const { white_snow } = useLegacyColors();
  const navigation = useNavigation<NavigationProp<StackNavigatorParamList>>();
  const isFocused = useIsFocused();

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
      <ThreadList
        isFocused={isFocused}
        onThreadSelect={(thread) => {
          navigation.navigate('ThreadScreen', {
            channel: thread.channel,
            thread,
          });
        }}
      />
    </SafeAreaView>
  );
};
