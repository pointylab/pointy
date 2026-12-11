import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isChildSession } from '../plugin/src/sessions.ts'

test('subagent children and side conversations stay out of the session list', () => {
  // sessionController.list() items, as DSH 0.2.2 and 0.3.0 return them
  assert.equal(isChildSession({ origin: 'subagent' }), true)
  assert.equal(isChildSession({ origin: 'side' }), true)
  // session headers on session/event
  assert.equal(isChildSession({ delegationDepth: 1 }), true)
  assert.equal(isChildSession({ origin: 'subagent', delegationDepth: 1 }), true)
})

test('ordinary sessions and rewind children are listed', () => {
  assert.equal(isChildSession({}), false)
  assert.equal(isChildSession(undefined), false)
  assert.equal(isChildSession({ delegationDepth: 0 }), false)
  assert.equal(isChildSession({ origin: 'rewind' }), false)
})
