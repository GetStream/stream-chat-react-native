import type React from 'react';

import { Alert, StyleSheet, View } from 'react-native';

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { Channel as ChannelType, StreamChat, UserResponse } from 'stream-chat';

import * as AttachmentPickerUtils from '../../../contexts/attachmentPickerContext/AttachmentPickerContext';
import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import { useMessageInputContext } from '../../../contexts/messageInputContext/MessageInputContext';
import { OverlayProvider } from '../../../contexts/overlayContext/OverlayProvider';

import { initiateClientWithChannels } from '../../../mock-builders/api/initiateClientWithChannels';
import { generateMember } from '../../../mock-builders/generator/member';
import { generateUser } from '../../../mock-builders/generator/user';

import { AttachmentPickerStore } from '../../../state-store/attachment-picker-store';
import type { MessageInputHeightStore } from '../../../state-store/message-input-height-store';
import { AttachmentPickerContent } from '../../AttachmentPicker/components/AttachmentPickerContent';
import { AttachmentPickerSelectionBar } from '../../AttachmentPicker/components/AttachmentPickerSelectionBar';
import type { ChannelProps } from '../../Channel/Channel';
import { Channel } from '../../Channel/Channel';
import { Chat } from '../../Chat/Chat';
import { MessageComposer } from '../MessageComposer';

jest.spyOn(Alert, 'alert');
let attachmentPickerContextOverrides: Record<string, unknown> = {};
jest.spyOn(AttachmentPickerUtils, 'useAttachmentPickerContext').mockImplementation(() => {
  const attachmentPickerStore = new AttachmentPickerStore();
  attachmentPickerStore.setSelectedPicker('images');
  return {
    AttachmentPickerSelectionBar,
    AttachmentPickerContent,
    closePicker: jest.fn(),
    openPicker: jest.fn(),
    setBottomInset: jest.fn(),
    setTopInset: jest.fn(),
    attachmentPickerStore,
    ...attachmentPickerContextOverrides,
  } as unknown as ReturnType<typeof AttachmentPickerUtils.useAttachmentPickerContext>;
});

const renderComponent = ({
  channelProps,
  client,
  props,
}: {
  channelProps: Partial<ChannelProps>;
  client: StreamChat;
  props: React.ComponentProps<typeof MessageComposer>;
}) => {
  return render(
    <OverlayProvider>
      <Chat client={client}>
        <Channel {...(channelProps as ChannelProps)}>
          <MessageComposer {...props} />
        </Channel>
      </Chat>
    </OverlayProvider>,
  );
};

describe('MessageComposer', () => {
  let client: StreamChat;
  let channel: ChannelType;

  beforeEach(async () => {
    jest.clearAllMocks();
    cleanup();
    const { client: chatClient, channels } = await initiateClientWithChannels();
    client = chatClient;
    channel = channels[0];
  });

  afterEach(() => {
    attachmentPickerContextOverrides = {};
    act(() => {
      channel.messageComposer.clear();
    });
  });

  // The picker is lifted by the bottom inset, so the composer rises above both.
  it('rises above the picker and the bottom inset', () => {
    attachmentPickerContextOverrides = { attachmentPickerBottomSheetHeight: 300, bottomInset: 80 };
    renderComponent({ channelProps: { channel }, client, props: {} });

    const paddings = screen.UNSAFE_root.findAll(
      (node) => typeof node.type === 'string' && node.props.style !== undefined,
    ).map((node) => StyleSheet.flatten(node.props.style)?.paddingBottom);

    expect(paddings).toContain(300 + 80 + 16);
    expect(paddings).not.toContain(300 - 80 + 16);
  });

  // A modal picker presents over the composer, so it must not displace it; the default inline
  // sheet still does.
  it.each(['inline', 'modal'] as const)(
    'reserves composer space only for an inline picker (%s)',
    (presentation) => {
      attachmentPickerContextOverrides = {
        attachmentPickerBottomSheetHeight: 333,
        attachmentPickerPresentationStyle: presentation,
        bottomInset: 0,
      };
      renderComponent({ channelProps: { channel }, client, props: {} });

      const reservesPickerSpace = screen
        .UNSAFE_getAllByType(View)
        .some((view) => StyleSheet.flatten(view.props.style)?.paddingBottom === 333 + 16);
      expect(reservesPickerSpace).toBe(presentation === 'inline');
    },
  );

  describe('measured height while the picker is open', () => {
    // Lays out the composer's measured view at `height` and returns the height it stored.
    const measure = (messageInputFloating: boolean, height: number) => {
      attachmentPickerContextOverrides = {
        attachmentPickerBottomSheetHeight: 300,
        bottomInset: 80,
      };
      let heightStore: MessageInputHeightStore | undefined;
      const HeightProbe = () => {
        heightStore = useMessageInputContext().messageInputHeightStore;
        return null;
      };
      render(
        <OverlayProvider>
          <Chat client={client}>
            <Channel channel={channel} messageInputFloating={messageInputFloating}>
              <MessageComposer />
              <HeightProbe />
            </Channel>
          </Chat>
        </OverlayProvider>,
      );
      const layout = {
        nativeEvent: { layout: { height, width: 400, x: 0, y: 0 } },
      };
      const measuredView = screen.getByTestId('message-composer-measured-view');
      act(() => measuredView.props.onLayout(layout));
      return heightStore?.store.getLatestValue().height;
    };

    it('leaves out the picker space the docked composer pads itself with', () => {
      expect(measure(false, 456)).toBe(456 - 300 - 80);
    });

    // The floating composer is lifted by a spacer outside the measured view.
    it('keeps the floating composer at its measured height', () => {
      expect(measure(true, 76)).toBe(76);
    });
  });

  // Mention candidates are read from the channel when `Input` asks for them. A member added after mount
  // (or a presence / user update, which republishes members) must not leave them stale.
  it('gives Input the current members as mention candidates', async () => {
    let getUsers: () => UserResponse[] = () => [];
    const CapturingInput = (props: { getUsers: () => UserResponse[] }) => {
      getUsers = props.getUsers;
      return null;
    };

    render(
      <OverlayProvider>
        <Chat client={client}>
          <WithComponents overrides={{ Input: CapturingInput }}>
            <Channel channel={channel}>
              <MessageComposer />
            </Channel>
          </WithComponents>
        </Chat>
      </OverlayProvider>,
    );
    await waitFor(() => expect(getUsers().length).toBeGreaterThan(0));

    const newcomer = generateUser({ id: 'newcomer' });
    act(() =>
      channel.state.partialNext({
        members: {
          ...channel.state.getLatestValue().members,
          [newcomer.id]: generateMember({ user: newcomer }),
        },
      }),
    );

    expect(getUsers().map((user) => user.id)).toContain(newcomer.id);
  });

  it('shows the send button instead of audio recording when only collection references are composed', async () => {
    renderComponent({
      channelProps: { audioRecordingEnabled: true, channel },
      client,
      props: {},
    });

    await waitFor(() => expect(screen.queryByTestId('auto-complete-text-input')).toBeTruthy());
    expect(screen.queryByTestId('send-button')).toBeNull();

    act(() => {
      channel.messageComposer.addCollectionRef('movies:dune');
    });

    await waitFor(() => expect(screen.queryByTestId('send-button')).toBeTruthy());
  });

  it('should render MessageComposer', async () => {
    const channelProps = { channel };

    renderComponent({
      channelProps,
      client,
      props: {},
    });

    const { getByTestId, queryByTestId, queryByText } = screen;

    act(() => {
      fireEvent.press(getByTestId('attach-button'));
    });

    await waitFor(() => {
      expect(queryByTestId('upload-photo-touchable')).toBeTruthy();
      expect(queryByTestId('upload-file-touchable')).toBeTruthy();
      expect(queryByTestId('take-photo-touchable')).toBeTruthy();
      expect(queryByTestId('auto-complete-text-input')).toBeTruthy();
      expect(queryByText('Editing Message')).toBeFalsy();
    });
  });

  // TODO: Once the async audio design is done, fix it
  // it('should start the audio recorder on long press and cleanup on unmount', async () => {
  //   renderComponent({
  //     channelProps: { audioRecordingEnabled: false, channel }, // TODO: Once the async audio design is done, fix it
  //     client,
  //     props: {},
  //   });

  //   const { getByLabelText, unmount } = screen;

  //   const audioButton = getByLabelText('Start recording');

  //   act(() => {
  //     fireEvent(audioButton, 'longPress');
  //   });

  //   await waitFor(() => {
  //     expect(NativeHandlers.Audio.startRecording).toHaveBeenCalledTimes(1);
  //     expect(NativeHandlers.Audio.stopRecording).not.toHaveBeenCalled();
  //     expect(queryByTestId('recording-active-container')).toBeTruthy();
  //     expect(Alert.alert).not.toHaveBeenCalledWith('Hold to start recording.');
  //   });

  //   await act(() => {
  //     unmount();
  //   });

  //   await waitFor(() => {
  //     expect(NativeHandlers.Audio.stopRecording).toHaveBeenCalledTimes(1);
  //   });
  // });

  // it('should trigger an alert if a normal press happened on audio recording', async () => {
  //   renderComponent({
  //     channelProps: { audioRecordingEnabled: false, channel },
  //     client,
  //     props: {},
  //   });

  //   const { getByLabelText, queryByTestId } = screen;

  //   const audioButton = getByLabelText('Start recording');

  //   act(() => {
  //     fireEvent.press(audioButton);
  //   });

  //   await waitFor(() => {
  //     expect(NativeHandlers.Audio.startRecording).not.toHaveBeenCalled();
  //     expect(NativeHandlers.Audio.stopRecording).not.toHaveBeenCalled();
  //     expect(queryByTestId('recording-active-container')).not.toBeTruthy();
  //     // This is sort of a brittle test, but there doesn't seem to be another way
  //     // to target alerts. The reason why it's here is because we had a bug with it.
  //     expect(Alert.alert).toHaveBeenCalledWith('Hold to start recording.');
  //   });
  // });
});
