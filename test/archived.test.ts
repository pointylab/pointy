import { test } from 'node:test'
import assert from 'node:assert/strict'
import { archivedSessionIds } from '../plugin/src/archived.ts'

test('archived sessions come from the workspace registry', () => {
  const ids = archivedSessionIds({ archivedSessionIds: ['a', 'b'] })
  assert.ok(ids.has('a') && ids.has('b'))
  assert.ok(!ids.has('c'))
})

test('no registry, or one that has not started, archives nothing', () => {
  assert.equal(archivedSessionIds(undefined).size, 0)
  assert.equal(archivedSessionIds({}).size, 0)
  const notStarted = { get archivedSessionIds(): readonly string[] { throw new Error('workspace registry is not started yet') } }
  assert.equal(archivedSessionIds(notStarted).size, 0)
})
