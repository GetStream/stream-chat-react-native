import { useContext, useMemo } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Text } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';

import type { GetHighlightedTextOptions } from './utils/getHighlightedText';
import { getHighlightedText } from './utils/getHighlightedText';

import { useSearchContext } from '../../contexts/searchContext/SearchContext';
import { SearchSourceResultsContext } from '../../contexts/searchContext/SearchSourceResultsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';

const searchQuerySelector = ({ searchQuery }: { searchQuery: string }) => ({ searchQuery });

export type SearchHighlightedTextProps = GetHighlightedTextOptions & {
  text: string;
  /** Extra style of the matches. */
  matchStyle?: StyleProp<TextStyle>;
};

/** The text with the searched words highlighted. Render it inside a `Text`. */
export const SearchHighlightedText = ({
  charsBeforeMatch,
  matchesWordStart,
  matchStyle,
  text,
  wordsBeforeMatch,
}: SearchHighlightedTextProps) => {
  const { searchController } = useSearchContext();
  // The text the source searches, which the field is ahead of while typing.
  const { searchSource } = useContext(SearchSourceResultsContext);
  const {
    theme: {
      search: { highlightedText },
      semantics,
    },
  } = useTheme();
  const sourceState = useStateStore(searchSource?.state, searchQuerySelector);
  const controllerState = useStateStore(
    searchSource ? undefined : searchController.state,
    searchQuerySelector,
  );
  const searchQuery = (sourceState ?? controllerState)?.searchQuery ?? '';
  const parts = useMemo(
    () =>
      getHighlightedText(text, searchQuery, {
        charsBeforeMatch,
        matchesWordStart,
        wordsBeforeMatch,
      }),
    [charsBeforeMatch, matchesWordStart, searchQuery, text, wordsBeforeMatch],
  );

  return (
    <>
      {parts.map((part, index) =>
        part.isMatch ? (
          <Text
            key={index}
            style={[
              {
                backgroundColor: semantics.backgroundCoreHighlight,
                color: semantics.textPrimary,
              },
              matchStyle,
              highlightedText.match,
            ]}
          >
            {part.text}
          </Text>
        ) : (
          part.text
        ),
      )}
    </>
  );
};

SearchHighlightedText.displayName = 'SearchHighlightedText{search.highlightedText}';
