import type { Theme } from '@react-navigation/native';
import type {
  Channel,
  SearchSource,
  SharedLocationResponseData,
  Thread,
  UserResponse,
} from 'stream-chat';

export type DrawerNavigatorParamList = {
  HomeScreen: undefined;
  UserSelectorScreen: undefined;
};

export type StackNavigatorParamList = {
  ChannelFilesScreen: {
    channel: Channel;
  };
  ChannelImagesScreen: {
    channel: Channel;
  };
  ChannelListScreen: undefined;
  ChannelPinnedMessagesScreen: {
    channel: Channel;
  };
  ChannelScreen: {
    channel?: Channel;
    channelId?: string;
    messageId?: string;
  };
  MapScreen: SharedLocationResponseData;
  ChannelDetailsScreen: {
    channel: Channel;
  };
  MessagingScreen: undefined;
  NewDirectMessagingScreen: { initialUser?: UserResponse } | undefined;
  NewGroupChannelAddMemberScreen: undefined;
  NewGroupChannelAssignNameScreen: undefined;
  ScheduledMessagesScreen: {
    channel: Channel;
    thread?: Thread;
  };
  SearchSectionScreen: {
    sourceType: SearchSource['type'];
  };
  ThreadScreen: {
    channel: Channel;
    thread: Thread;
    targetedMessageId?: string;
  };
};

export type UserSelectorParamList = {
  AdvancedUserSelectorScreen: undefined;
  UserSelectorScreen: undefined;
};

export type BottomTabNavigatorParamList = {
  ChatScreen: undefined;
  DraftsScreen: undefined;
  RemindersScreen: undefined;
  ScheduledScreen: undefined;
  ThreadsScreen: undefined;
};

export type AppTheme = Theme & {
  colors: {
    background: string;
    backgroundFadeGradient: string;
    backgroundNavigation: string;
    backgroundSecondary: string;
    borderLight: string;
    danger: string;
    dateStampBackground: string;
    footnote: string;
    greyContentBackground: string;
    iconButtonBackground: string;
    success: string;
    text: string;
    textInverted: string;
    textLight: string;
    textSecondary: string;
  };
};

export type LoginConfig = {
  apiKey: string;
  userId: string;
  /** Static token. When omitted, tokens are fetched from `tokenUrl`. */
  userToken?: string;
  /** Token generator URL; `user_id` is appended. Defaults to `DEFAULT_TOKEN_URL`. */
  tokenUrl?: string;
  userImage?: string;
  userName?: string;
};
