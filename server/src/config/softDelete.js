/**
 * One definition of "an application an admin has not deleted".
 *
 * Deleting is a soft flag, so the exclusion has to be applied by hand to every
 * query that lists, counts, exports or scores applications. Spreading the same
 * literal across six call sites is how one of them ends up forgotten and a
 * deleted application reappears in the judges' queue or the Excel export, so
 * they all import this instead.
 *
 * `{ deletedAt: null }` also matches documents where the field is absent,
 * which is every application submitted before this existed. No migration.
 */
export const NOT_DELETED = Object.freeze({ deletedAt: null })

/** Only the ones an admin has deleted — the "Deleted" view. */
export const ONLY_DELETED = Object.freeze({ deletedAt: { $ne: null } })

/**
 * Add the right clause to a filter that is being built up.
 * `deleted` true gives the deleted view, anything else the live one.
 */
export function withDeletedScope(filter, deleted) {
  return { ...filter, ...(deleted ? ONLY_DELETED : NOT_DELETED) }
}
