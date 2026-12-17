import {
  DefaultAttachmentData,
  DefaultChannelData,
  DefaultEventData,
  DefaultMemberData,
  DefaultMessageData,
  DefaultPollData,
  DefaultPollOptionData,
  DefaultReactionData,
  DefaultThreadData,
  DefaultUserData,
} from 'stream-chat-react-native';

declare module 'stream-chat' {
  /* eslint-disable @typescript-eslint/no-empty-object-type */

  interface CustomAttachmentData extends DefaultAttachmentData {
    id?: string;
  }

  interface CustomChannelData extends DefaultChannelData {}

  /** The sample app's `movies` and `restaurants` collections share one shape. */
  interface CustomCollectionData {
    title?: string;
    image?: string;
    year?: number;
    genre?: string;
    rating?: number;
    city?: string;
    cuisine?: string;
    price?: string;
  }

  interface CustomEventData extends DefaultEventData {}

  interface CustomMemberData extends DefaultMemberData {}

  interface CustomUserData extends DefaultUserData {}

  interface CustomMessageData extends DefaultMessageData {
    ai_generated?: boolean;
  }

  interface CustomPollOptionData extends DefaultPollOptionData {}

  interface CustomPollData extends DefaultPollData {}

  interface CustomReactionData extends DefaultReactionData {}

  interface CustomThreadData extends DefaultThreadData {}

  /* eslint-enable @typescript-eslint/no-empty-object-type */
}
