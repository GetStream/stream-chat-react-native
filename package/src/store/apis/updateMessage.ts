import type { LocalMessage, MessageResponse } from 'stream-chat';

import { mapCollectionsToStorable } from '../mappers/mapCollectionsToStorable';
import { mapMarkGroupsToStorable } from '../mappers/mapMarkGroupsToStorable';
import { mapMessageToStorable } from '../mappers/mapMessageToStorable';
import { mapReactionToStorable } from '../mappers/mapReactionToStorable';
import { mapUserToStorable } from '../mappers/mapUserToStorable';
import { createSelectQuery } from '../sqlite-utils/createSelectQuery';
import { createUpdateQuery } from '../sqlite-utils/createUpdateQuery';
import { createUpsertCollectionQuery } from '../sqlite-utils/createUpsertCollectionQuery';
import { createUpsertQuery } from '../sqlite-utils/createUpsertQuery';
import { SqliteClient } from '../SqliteClient';
import type { PreparedQueries } from '../types';

export const updateMessage = async ({
  execute = true,
  message,
}: {
  message: MessageResponse | LocalMessage;
  execute?: boolean;
}) => {
  const queries: PreparedQueries[] = [];

  const messages = await SqliteClient.executeSql.apply(
    null,
    createSelectQuery('messages', ['*'], {
      id: message.id,
    }),
  );

  if (messages.length === 0) {
    return queries;
  }

  const storableMessage = mapMessageToStorable({
    ...message,
  });

  queries.push(
    createUpdateQuery('messages', storableMessage, {
      id: message.id,
    }),
  );

  const storableUsers: Array<ReturnType<typeof mapUserToStorable>> = [];

  if (message.user) {
    const storableUser = mapUserToStorable(message.user);
    storableUsers.push(storableUser);
    queries.push(createUpsertQuery('users', storableUser));
  }

  const latestReactions = message.latest_reactions || [];
  const ownReactions = message.own_reactions || [];

  const storableReactions: Array<ReturnType<typeof mapReactionToStorable>> = [];

  [...latestReactions, ...ownReactions].forEach((r) => {
    if (r.user) {
      const storableUser = mapUserToStorable(r.user);
      storableUsers.push(storableUser);
      queries.push(createUpsertQuery('users', storableUser));
    }

    const storableReaction = mapReactionToStorable(r);
    storableReactions.push(storableReaction);
    queries.push(createUpsertQuery('reactions', storableReaction));
  });

  // Marks are only ever added, so the message's markers are upserted and nothing is removed.
  const storableMarks = mapMarkGroupsToStorable(message);
  storableMarks.forEach((storableMark) =>
    queries.push(createUpsertQuery('messageMarks', storableMark)),
  );

  const storableCollections = mapCollectionsToStorable(message);
  storableCollections.forEach((storableCollection) =>
    queries.push(createUpsertCollectionQuery(storableCollection)),
  );

  SqliteClient.logger?.('info', 'updateMessage', {
    collections: storableCollections,
    marks: storableMarks,
    message: storableMessage,
    reactions: storableReactions,
    users: storableUsers,
  });

  if (execute) {
    await SqliteClient.executeSqlBatch(queries);
  }

  return queries;
};
