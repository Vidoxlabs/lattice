/**
 * Which repositories the documentation hub syncs. The hub copies each
 * system's and the umbrella's documentation into `sources/<repo>/`; it does
 * not sync itself, and it does not sync this website. For those two a
 * freshness comparison has nothing to compare, so the site says so plainly
 * instead of reporting an unknown.
 */
const unsyncedKinds = new Set(['docs', 'site']);

/**
 * @param {{ kind: string }} repository
 * @returns {boolean}
 */
export function isSyncedToHub(repository) {
  return !unsyncedKinds.has(repository.kind);
}

/**
 * The words a reader sees for a repository's documentation freshness.
 * @param {{ kind: string, status: { docsFreshness: { fresh: boolean | null } } }} repository
 * @returns {string}
 */
export function docsFreshnessLabel(repository) {
  if (!isSyncedToHub(repository)) return 'Not applicable';
  const fresh = repository.status.docsFreshness?.fresh ?? null;
  if (fresh === null) return 'Unknown';
  return fresh ? 'Current' : 'Sync pending';
}
