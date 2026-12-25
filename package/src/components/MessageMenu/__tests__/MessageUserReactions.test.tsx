import { Text } from 'react-native';

import type { ReactTestInstance } from 'react-test-renderer';

import { fireEvent, render } from '@testing-library/react-native';

import type { LocalMessage, ReactionResponse } from 'stream-chat';

import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import type { MessagesContextValue } from '../../../contexts/messagesContext/MessagesContext';
import { MessagesProvider } from '../../../contexts/messagesContext/MessagesContext';
import { ThemeProvider } from '../../../contexts/themeContext/ThemeContext';
import { defaultTheme } from '../../../contexts/themeContext/utils/theme';
import type { TranslationContextValue } from '../../../contexts/translationContext/TranslationContext';
import { TranslationProvider } from '../../../contexts/translationContext/TranslationContext';
import { generateMessage } from '../../../mock-builders/generator/message';
import * as useFetchReactionsModule from '../hooks/useFetchReactions';
import { MessageUserReactions } from '../MessageUserReactions';
import type { MessageUserReactionsItemProps } from '../MessageUserReactionsItem';

const mockTranslations = {
  // Prose keys pass their English copy inline: a bare second argument, or — for plurals —
  // `defaultValue_one` / `defaultValue_other` inside the options, selected by `count`.
  t: jest.fn((key, d) => {
    if (typeof d === 'string') {
      return d;
    }
    if (d && typeof d === 'object') {
      const pluralDefault = d.count === 1 ? d.defaultValue_one : d.defaultValue_other;
      if (typeof pluralDefault === 'string') {
        return pluralDefault;
      }
    }
    return key;
  }),
};

const mockSupportedReactions = [
  { Icon: () => null, type: 'like' },
  { Icon: () => null, type: 'love' },
];

const defaultProps = {
  message: {
    ...generateMessage(),
    reaction_groups: { like: { count: 1, sum_scores: 1 }, love: { count: 1, sum_scores: 1 } },
  } as unknown as LocalMessage,
  supportedReactions: mockSupportedReactions,
};

const filterReactionButtons = (buttons: ReactTestInstance[]) =>
  buttons.filter((button) => button.props.accessibilityLabel !== 'more-reactions-button');

const renderComponent = (props = {}) =>
  render(
    <ThemeProvider theme={defaultTheme}>
      <TranslationProvider value={mockTranslations as unknown as TranslationContextValue}>
        <WithComponents
          overrides={{
            MessageUserReactionsAvatar: () => null,
            MessageUserReactionsItem: (itemProps: MessageUserReactionsItemProps) => (
              <Text>{itemProps.reaction.id + ' ' + itemProps.reaction.type}</Text>
            ),
          }}
        >
          <MessagesProvider value={{} as MessagesContextValue}>
            <MessageUserReactions {...defaultProps} {...props} />
          </MessagesProvider>
        </WithComponents>
      </TranslationProvider>
    </ThemeProvider>,
  );

describe('MessageUserReactions when the supportedReactions are defined', () => {
  beforeAll(() => {
    const mockLoadNextPage = jest.fn();

    const mockUseFetchReactions = jest.spyOn(useFetchReactionsModule, 'useFetchReactions');
    mockUseFetchReactions.mockReturnValue({
      loading: false,
      loadNextPage: mockLoadNextPage,
      reactions: [
        {
          type: 'like',
          user: { id: '1', image: 'user1.jpg', name: 'User 1' },
        } as unknown as ReactionResponse,
        {
          type: 'love',
          user: { id: '2', image: 'user2.jpg', name: 'User 2' },
        } as unknown as ReactionResponse,
      ],
    });
  });

  it('renders correctly', () => {
    const { getByLabelText, getByText } = renderComponent();
    expect(getByLabelText('User Reactions on long press message')).toBeTruthy();
    expect(getByText('{{count}} Reactions')).toBeTruthy();
  });

  it('renders reaction buttons', () => {
    const { getAllByRole } = renderComponent();
    expect(filterReactionButtons(getAllByRole('button'))).toHaveLength(2);
  });

  it('starts with no reaction filter selected by default', () => {
    const { getAllByRole } = renderComponent();
    const reactionButtons = filterReactionButtons(getAllByRole('button'));
    expect(reactionButtons[0].props.accessibilityState.selected).toBe(false);
    expect(reactionButtons[1].props.accessibilityState.selected).toBe(false);
  });

  it('preselects the reaction passed via the selectedReaction prop', () => {
    const { getAllByRole } = renderComponent({ selectedReaction: 'love' });
    const reactionButtons = filterReactionButtons(getAllByRole('button'));
    // reaction_groups order is `like`, `love`
    expect(reactionButtons[0].props.accessibilityState.selected).toBe(false);
    expect(reactionButtons[1].props.accessibilityState.selected).toBe(true);
  });

  it('toggles the selected reaction when a reaction button is pressed twice', () => {
    const { getAllByRole } = renderComponent();
    let reactionButtons = filterReactionButtons(getAllByRole('button'));

    fireEvent.press(reactionButtons[1]);

    expect(reactionButtons[0].props.accessibilityState.selected).toBe(false);
    expect(reactionButtons[1].props.accessibilityState.selected).toBe(true);

    fireEvent.press(reactionButtons[1]);

    reactionButtons = filterReactionButtons(getAllByRole('button'));

    expect(reactionButtons[0].props.accessibilityState.selected).toBe(false);
    expect(reactionButtons[1].props.accessibilityState.selected).toBe(false);
  });

  it('renders reactions list', () => {
    const { getByText } = renderComponent();
    const reactionItems = getByText('1 like');
    expect(reactionItems).toBeDefined();
    expect(getByText('2 love')).toBeDefined();
  });

  it('counts reactions from reaction_groups, which optimistic reactions update', () => {
    const { getByText } = renderComponent({
      message: {
        ...generateMessage(),
        reaction_counts: { like: 1, love: 1 },
        reaction_groups: { like: { count: 3, sum_scores: 3 }, love: { count: 2, sum_scores: 2 } },
      },
    });

    expect(getByText('3')).toBeTruthy();
    expect(getByText('2')).toBeTruthy();
    expect(mockTranslations.t).toHaveBeenLastCalledWith(
      'messageMenu.userReactions.title',
      expect.objectContaining({ count: 5 }),
    );
  });

  it('uses provided reactions when passed as a prop', () => {
    const propReactions = [{ id: '3', image: 'user3.jpg', name: 'User 3', type: 'wow' }];
    const { getByText } = renderComponent({ reactions: propReactions });
    const reactionItem = getByText('3 wow');
    expect(reactionItem).toBeDefined();
  });

  it("don't render reaction buttons that is of unsupported type", () => {
    const { queryAllByRole } = renderComponent({
      message: { ...generateMessage(), reaction_groups: { money: 1 } },
    });
    const reactionButtons = filterReactionButtons(queryAllByRole('button'));

    expect(reactionButtons.length).toBe(0);
  });
});

describe("MessageUserReactions when the supportedReactions aren't defined", () => {
  beforeAll(() => {
    const mockLoadNextPage = jest.fn();

    const mockUseFetchReactions = jest.spyOn(useFetchReactionsModule, 'useFetchReactions');
    mockUseFetchReactions.mockReturnValue({
      loading: false,
      loadNextPage: mockLoadNextPage,
      reactions: [
        {
          type: 'like',
          user: { id: '1', image: 'user1.jpg', name: 'User 1' },
        } as unknown as ReactionResponse,
        {
          type: 'love',
          user: { id: '2', image: 'user2.jpg', name: 'User 2' },
        } as unknown as ReactionResponse,
      ],
    });
  });

  it("don't render reaction buttons that is of unsupported type", () => {
    const { queryAllByLabelText } = renderComponent({
      message: { ...generateMessage(), reaction_groups: undefined },
      supportedReactions: undefined,
    });
    const reactionButtons = queryAllByLabelText(/\breaction-button[^\s]+/);

    expect(reactionButtons.length).toBe(0);
  });
});

describe('MessageUserReactions when the reactions are in loading phase', () => {
  beforeAll(() => {
    const mockLoadNextPage = jest.fn();

    const mockUseFetchReactions = jest.spyOn(useFetchReactionsModule, 'useFetchReactions');
    mockUseFetchReactions.mockReturnValue({
      loading: true,
      loadNextPage: mockLoadNextPage,
      reactions: [],
    });
  });

  it("don't render reactions flatlist when loading is false", () => {
    const { queryByLabelText } = renderComponent();
    const reactionsFlatList = queryByLabelText('reaction-flat-list');

    expect(reactionsFlatList).toBeNull();
  });
});
