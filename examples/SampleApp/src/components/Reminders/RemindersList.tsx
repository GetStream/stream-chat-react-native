import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { ReminderResponseData } from 'stream-chat';
import { useChatContext, useQueryReminders, useTheme } from 'stream-chat-react-native';

import { ReminderItem } from './ReminderItem';

import { useLegacyColors } from '../../theme/useLegacyColors';

const tabs = [
  { key: 'all', title: 'All' },
  { key: 'overdue', title: 'Overdue' },
  { key: 'upcoming', title: 'Upcoming' },
  { key: 'scheduled', title: 'Scheduled' },
  { key: 'saved-for-later', title: 'Saved for Later' },
];

type TabItemType = {
  key: string;
  title: string;
};

const renderItem = ({ item }: { item: ReminderResponseData }) => <ReminderItem {...item} />;

export const RemindersList = () => {
  const [selectedTab, setSelectedTab] = useState<TabItemType>(tabs[0]);
  useTheme();
  const { accent_blue, grey_gainsboro } = useLegacyColors();
  const { client } = useChatContext();

  const { data, isLoading, loadNext } = useQueryReminders();

  useEffect(() => {
    client.reminders.paginator.filters = {};
    // v10 sort shape: `SortParamRequest[]`, not the v9 `{ field: direction }` object.
    client.reminders.paginator.sort = [{ direction: 1, field: 'remind_at' }];
    // The paginator does not self-load, so without this the list stays empty until a filter chip
    // is tapped — `onChangeTab` was the only caller of `queryNextReminders`.
    client.reminders.queryNextReminders();
  }, [client.reminders, client.reminders.paginator]);

  const onChangeTab = useCallback(
    async (tab: TabItemType) => {
      setSelectedTab(tab);
      if (tab.key === 'all') {
        client.reminders.paginator.filters = {};
      } else if (tab.key === 'overdue') {
        client.reminders.paginator.filters = {
          remind_at: { $lte: new Date() },
        };
      } else if (tab.key === 'upcoming') {
        client.reminders.paginator.filters = {
          remind_at: { $gt: new Date() },
        };
      } else if (tab.key === 'scheduled') {
        client.reminders.paginator.filters = {
          remind_at: { $exists: true },
        };
      } else if (tab.key === 'saved-for-later') {
        client.reminders.paginator.filters = {
          remind_at: { $eq: null },
        };
      }
      await client.reminders.queryNextReminders();
    },
    [client.reminders],
  );

  const renderEmptyComponent = useCallback(
    () => (
      <Text style={styles.emptyContainer}>
        {selectedTab.key === 'all' ? 'No reminders available' : `No ${selectedTab.title} reminders`}
      </Text>
    ),
    [selectedTab],
  );

  const renderFooter = useCallback(() => {
    if (isLoading) {
      return (
        <ActivityIndicator size={'small'} color={accent_blue} style={{ marginVertical: 16 }} />
      );
    }
    return undefined;
  }, [accent_blue, isLoading]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          contentContainerStyle={styles.container}
          showsHorizontalScrollIndicator={false}
        >
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => onChangeTab(tab)}
              style={[
                styles.tab,
                { backgroundColor: selectedTab === tab ? accent_blue : grey_gainsboro },
              ]}
            >
              <Text style={styles.tabText}>{tab.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        style={{ flexGrow: 1 }}
        data={data}
        keyExtractor={(item) => item.message_id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmptyComponent}
        onEndReached={loadNext}
        ListFooterComponent={renderFooter}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  tabBar: {
    marginVertical: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    margin: 4,
    justifyContent: 'center',
    borderRadius: 16,
  },
  tabText: {
    fontWeight: '500',
    fontSize: 14,
    color: 'white',
  },
  emptyContainer: {
    textAlign: 'center',
  },
});
