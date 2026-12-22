import { upsertStatementParts } from './createUpsertQuery';

import type { PreparedQueries, TableRow } from '../types';

/**
 * Upserts a stored collection unless the stored row is newer, so an older copy (an optimistic edit
 * built from data already in memory) does not undo a later read. A collection that is not found has
 * no `updatedAt` and always applies, and so does a found one over a row that was not found.
 */
export const createUpsertCollectionQuery = (row: TableRow<'collections'>): PreparedQueries => {
  const { columns, conflictConstraint, questionMarks, values } = upsertStatementParts(
    'collections',
    row,
  );

  return [
    `INSERT INTO collections (${columns}) VALUES (${questionMarks}) ${conflictConstraint}
  WHERE excluded.updatedAt IS NULL OR collections.updatedAt IS NULL OR excluded.updatedAt >= collections.updatedAt`,
    values,
  ];
};
