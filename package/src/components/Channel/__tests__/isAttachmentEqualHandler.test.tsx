import type React from 'react';

import { Text } from 'react-native';

import { act, cleanup, render, waitFor } from '@testing-library/react-native';
import type { Attachment, Channel as ChannelType, StreamChat } from 'stream-chat';

import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import { OverlayProvider } from '../../../contexts/overlayContext/OverlayProvider';
import { getOrCreateChannelApi } from '../../../mock-builders/api/getOrCreateChannel';

import { useMockedApis } from '../../../mock-builders/api/useMockedApis';
import dispatchMessageUpdateEvent from '../../../mock-builders/event/messageUpdated';
import { toChannelResponse } from '../../../mock-builders/event/utils';
import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMember } from '../../../mock-builders/generator/member';
import { generateMessage } from '../../../mock-builders/generator/message';
import { convertDateToTimestamp } from '../../../mock-builders/generator/time';
import { generateUser } from '../../../mock-builders/generator/user';
import { getTestClientWithUser } from '../../../mock-builders/mock';
import { Channel } from '../../Channel/Channel';
import { Chat } from '../../Chat/Chat';
import { MessageList } from '../../MessageList/MessageList';

type AttachmentWithCustomField = Attachment & { customField?: string };

describe('isAttachmentEqualHandler', () => {
  let channel: ChannelType;
  let chatClient: StreamChat;

  const user = generateUser({ id: 'id', name: 'name' });
  const messages = [
    generateMessage({
      attachments: [{ customField: 'custom-field', type: 'test' } as AttachmentWithCustomField],
      user,
    }),
  ];

  beforeEach(async () => {
    const members = [generateMember({ user })];
    const mockedChannel = generateChannelResponse({
      members,
      messages,
    });

    chatClient = await getTestClientWithUser(user);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  const getMessageWithCustomFields = () => {
    const isAttachmentEqualHandler = (
      prevProps: AttachmentWithCustomField,
      nextProps: AttachmentWithCustomField,
    ) => {
      const propsEqual =
        prevProps.customField === nextProps.customField && prevProps.type === nextProps.type;
      if (!propsEqual) {
        return false;
      }
      return true;
    };

    return (
      <OverlayProvider>
        <Chat client={chatClient}>
          <WithComponents
            overrides={{
              UnsupportedAttachment: ({ attachment }) => {
                const { customField, type } = attachment as AttachmentWithCustomField;
                if (type === 'test') {
                  return <Text testID='attachment-custom-field'>{customField}</Text>;
                }
                return null;
              },
            }}
          >
            <Channel
              channel={channel}
              isAttachmentEqual={
                isAttachmentEqualHandler as unknown as React.ComponentProps<
                  typeof Channel
                >['isAttachmentEqual']
              }
            >
              <MessageList />
            </Channel>
          </WithComponents>
        </Chat>
      </OverlayProvider>
    );
  };

  it('should render attachment with custom field', async () => {
    const { getByText } = render(getMessageWithCustomFields());

    await waitFor(() => {
      expect(getByText('custom-field')).toBeTruthy();
    });

    act(() => {
      dispatchMessageUpdateEvent(
        chatClient,
        {
          ...messages[0],
          // v10 routes message.updated through channel.messagePaginator.ingestItem, whose match
          // filter keys on cid; the event message must carry it or the update is dropped.
          cid: channel.cid,
          attachments: [
            { customField: 'custom-field-2', type: 'test' } as AttachmentWithCustomField,
          ],
          updated_at: convertDateToTimestamp(),
        },
        toChannelResponse(channel),
      );
    });

    await waitFor(() => {
      expect(getByText('custom-field-2')).toBeTruthy();
    });
  });
});
