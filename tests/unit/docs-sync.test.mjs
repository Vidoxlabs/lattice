import test from 'node:test';
import assert from 'node:assert/strict';
import { docsFreshnessLabel, isSyncedToHub } from '../../src/lib/docs-sync.mjs';
import { renderDocsFreshness } from '../../src/lib/diagrams/docs-freshness.mjs';

const repository = (kind, fresh) => ({ name: kind, kind, head: null, repositoryHead: null, status: { docsFreshness: { fresh } } });

test('the hub and the website are not synced to the hub, so freshness does not apply', () => {
  assert.equal(isSyncedToHub(repository('docs', null)), false);
  assert.equal(isSyncedToHub(repository('site', null)), false);
  assert.equal(docsFreshnessLabel(repository('docs', null)), 'Not applicable');
  assert.equal(docsFreshnessLabel(repository('site', null)), 'Not applicable');
});

test('a synced repository reports current, sync pending or unknown from its data', () => {
  for (const kind of ['system', 'umbrella', 'design']) {
    assert.equal(isSyncedToHub(repository(kind, true)), true);
    assert.equal(docsFreshnessLabel(repository(kind, true)), 'Current');
    assert.equal(docsFreshnessLabel(repository(kind, false)), 'Sync pending');
    assert.equal(docsFreshnessLabel(repository(kind, null)), 'Unknown');
  }
});

test('the freshness table lists only repositories the hub syncs', () => {
  const catalog = { repositories: [repository('system', true), repository('docs', null), repository('site', null), repository('design', false)] };
  const { rows } = renderDocsFreshness(catalog);
  assert.deepEqual(rows.map((row) => row.name), ['system', 'design']);
});
