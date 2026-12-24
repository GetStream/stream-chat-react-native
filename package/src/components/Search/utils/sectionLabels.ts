import type { SearchSource } from 'stream-chat';

import type { TranslationContextValue } from '../../../contexts/translationContext/TranslationContext';
import { asDynamicKey } from '../../../i18n/utils';

type TranslationFunction = TranslationContextValue['t'];

/**
 * Returns the title of a source, such as "People". A custom source is named by translating
 * `search.sections.title.<type>` and falls back to its `type`.
 *
 * @param t The translation function.
 * @param type The type of the source.
 * @returns The title.
 */
export const getSearchSectionTitle = (t: TranslationFunction, type: SearchSource['type']) => {
  switch (type) {
    case 'users':
      return t('search.sections.title.users', 'People');
    case 'channels':
      return t('search.sections.title.channels', 'Channels');
    case 'messages':
      return t('search.sections.title.messages', 'Messages');
    default:
      return t(asDynamicKey(`search.sections.title.${type}`), type);
  }
};

/**
 * Returns the name of a source inside a sentence, such as "people". A custom source is named by
 * translating `search.sections.name.<type>` and falls back to its `type`.
 *
 * @param t The translation function.
 * @param type The type of the source.
 * @returns The name.
 */
export const getSearchSectionName = (t: TranslationFunction, type: SearchSource['type']) => {
  switch (type) {
    case 'users':
      return t('search.sections.name.users', 'people');
    case 'channels':
      return t('search.sections.name.channels', 'channels');
    case 'messages':
      return t('search.sections.name.messages', 'messages');
    default:
      return t(asDynamicKey(`search.sections.name.${type}`), type);
  }
};
