import { renderHook } from '@testing-library/react-native';

import type { LocalMessage } from 'stream-chat';

import { generateMessage } from '../../../../mock-builders/generator/message';
import { generateUser } from '../../../../mock-builders/generator/user';
import { useMessageGroupStyles } from '../useMessageGroupStyles';

const user = generateUser();
const otherUser = generateUser();

const createMessage = (messageUser = user) =>
  generateMessage({
    message_text_updated_at: undefined,
    timestamp: '2025-07-09T10:00:00.000Z',
    user: messageUser,
  });

type Props = {
  message: LocalMessage;
  nextMessage?: LocalMessage;
  previousMessage?: LocalMessage;
};

const renderGroupStyles = (initialProps: Props) =>
  renderHook(
    ({ message, nextMessage, previousMessage }: Props) =>
      useMessageGroupStyles({
        getMessageGroupStyle: undefined,
        message,
        nextMessage,
        previousMessage,
      }),
    { initialProps },
  );

describe('useMessageGroupStyles', () => {
  it('returns the same array when messages are replaced and the group style is unchanged', () => {
    const previousMessage = createMessage();
    const message = createMessage();
    const nextMessage = createMessage();
    const { rerender, result } = renderGroupStyles({ message, nextMessage, previousMessage });
    const initialGroupStyles = result.current;
    expect(initialGroupStyles).toEqual(['middle']);

    rerender({ message, nextMessage: { ...nextMessage }, previousMessage });
    expect(result.current).toBe(initialGroupStyles);

    rerender({ message: { ...message }, nextMessage, previousMessage: { ...previousMessage } });
    expect(result.current).toBe(initialGroupStyles);
  });

  it('returns a new array when the group style changes', () => {
    const previousMessage = createMessage();
    const message = createMessage();
    const { rerender, result } = renderGroupStyles({
      message,
      nextMessage: createMessage(),
      previousMessage,
    });
    expect(result.current).toEqual(['middle']);

    rerender({ message, nextMessage: createMessage(otherUser), previousMessage });
    expect(result.current).toEqual(['bottom']);
  });
});
