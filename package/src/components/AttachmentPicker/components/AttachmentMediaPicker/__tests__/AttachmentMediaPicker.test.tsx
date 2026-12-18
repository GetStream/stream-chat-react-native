import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { FlatListProps, ListRenderItemInfo } from 'react-native';

import { cleanup, render, screen, waitFor } from '@testing-library/react-native';
import type { Channel, StreamChat } from 'stream-chat';

import { useAttachmentPickerContext } from '../../../../../contexts/attachmentPickerContext/AttachmentPickerContext';
import { WithComponents } from '../../../../../contexts/componentsContext/ComponentsContext';
import { OverlayProvider } from '../../../../../contexts/overlayContext/OverlayProvider';
import { useAttachmentPickerState } from '../../../../../hooks/useAttachmentPickerState';
import { initiateClientWithChannels } from '../../../../../mock-builders/api/initiateClientWithChannels';
import { NativeHandlers } from '../../../../../native';
import { Channel as ChatChannel } from '../../../../Channel/Channel';
import { Chat } from '../../../../Chat/Chat';
import { AttachmentPickerContent } from '../../AttachmentPickerContent';
import type { PhotoContentItemType } from '../shared';

const photo: PhotoContentItemType = {
  name: 'photo.jpg',
  size: 1024,
  type: 'image/jpeg',
  uri: 'file://photo.jpg',
};

let listProps: FlatListProps<PhotoContentItemType> | undefined;

// Stand-in for the `AttachmentMediaPickerList` slot override: records the props the media
// picker passes and renders the first cell through its `renderItem`, as a real list would.
const SpyList = (props: FlatListProps<PhotoContentItemType>) => {
  listProps = props;
  const item = props.data?.[0];
  return (
    <>{item ? props.renderItem?.({ item } as ListRenderItemInfo<PhotoContentItemType>) : null}</>
  );
};

const OpenImagesPicker = () => {
  const { attachmentPickerStore } = useAttachmentPickerContext();
  const { selectedPicker } = useAttachmentPickerState();
  useEffect(() => {
    attachmentPickerStore.setSelectedPicker('images');
  }, [attachmentPickerStore]);
  return <Text testID='selected-picker-value'>{selectedPicker ?? 'none'}</Text>;
};

describe('AttachmentMediaPicker', () => {
  let channel: Channel;
  let chatClient: StreamChat;

  beforeEach(async () => {
    listProps = undefined;
    NativeHandlers.getPhotos = jest.fn(() =>
      Promise.resolve({
        assets: [photo],
        endCursor: 'cursor',
        hasNextPage: false,
        iOSLimited: false,
      }),
    );
    const { client, channels } = await initiateClientWithChannels();
    channel = channels[0];
    chatClient = client;
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  it('derives the tile size from the width passed to AttachmentPickerContent', async () => {
    render(
      <WithComponents overrides={{ AttachmentMediaPickerList: SpyList }}>
        <OverlayProvider>
          <Chat client={chatClient}>
            <ChatChannel channel={channel} shouldRenderAttachmentPicker={false}>
              <OpenImagesPicker />
              <AttachmentPickerContent height={200} width={300} />
            </ChatChannel>
          </Chat>
        </OverlayProvider>
      </WithComponents>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('selected-picker-value').props.children).toBe('images');
    });
    await waitFor(() => {
      expect(listProps?.data).toHaveLength(1);
    });
    expect(listProps?.numColumns).toBe(3);

    // 300 wide in 3 columns, minus the 1pt cell margin on each side.
    const styles = screen.UNSAFE_root.findAll(
      (node) => typeof node.type === 'string' && node.props.style !== undefined,
    )
      .map((node) => StyleSheet.flatten(node.props.style))
      .filter(Boolean);
    expect(styles).toContainEqual(expect.objectContaining({ height: 98, width: 98 }));
  });
});
