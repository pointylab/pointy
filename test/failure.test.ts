import { test } from 'node:test'
import assert from 'node:assert/strict'
import { failureText } from '../plugin/src/failure.ts'

test('an LlmFailure shows its message, not [object Object]', () => {
  const failure = { message: 'llm-deepseek: no API key for provider route "deepseek-official"', code: 'UNKNOWN' }
  assert.equal(failureText(failure), failure.message)
})

test('an HTTP status is added when the message does not already name it', () => {
  assert.equal(failureText({ message: 'Unauthorized', code: 'AUTH', status: 401 }), 'Unauthorized (HTTP 401)')
  assert.equal(failureText({ message: 'HTTP 429: rate limited', code: 'RATE_LIMIT', status: 429 }), 'HTTP 429: rate limited')
})

test('a failure without a message falls back to its code', () => {
  assert.equal(failureText({ message: '', code: 'TOOL_ACTIVATION_FAILED' }), 'TOOL_ACTIVATION_FAILED')
})

test('strings and Errors read as themselves', () => {
  assert.equal(failureText('socket hang up'), 'socket hang up')
  assert.equal(failureText(new Error('boom')), 'boom')
})

test('nothing usable gives the fallback', () => {
  assert.equal(failureText(undefined), 'turn ended with an error')
  assert.equal(failureText({}), 'turn ended with an error')
  assert.equal(failureText('  ', 'agent error'), 'agent error')
})

test('other objects are shown as JSON', () => {
  assert.equal(failureText({ reason: 'x' }), '{"reason":"x"}')
})

test('an LlmError keeps its HTTP status on failure.status', () => {
  const error = Object.assign(new Error('Unauthorized'), { code: 'AUTH', failure: { message: 'Unauthorized', code: 'AUTH', status: 401 } })
  assert.equal(failureText(error), 'Unauthorized (HTTP 401)')
})

test('a status that is not an HTTP code is left out', () => {
  assert.equal(failureText({ message: 'boom', status: 0 }), 'boom')
  assert.equal(failureText({ message: 'boom', status: Number.NaN }), 'boom')
})
