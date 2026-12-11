import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type ModelRequest, selectForSession } from '../plugin/src/session-model.ts'

function logger() {
  const warnings: string[] = []
  return { warnings, info() {}, warn(message: string) { warnings.push(message) } }
}

const low: ModelRequest = { provider: 'deepseek', model: 'deepseek-v4', reasoningEffort: 'low' }

test('DSH 0.2.2+: records the choice on the agent, validated and serialized like selectModel', async () => {
  const log = logger()
  const steps: string[] = []
  const selected: ModelRequest[] = []
  const agent = { model: { select(selection: ModelRequest) { steps.push('select'); selected.push(selection) } } }
  const ok = await selectForSession({
    async resolveCallConfig(request) { steps.push('resolve'); return { ...request, reasoningEffort: 'high' } },
    sessionAgents: { async serializeImageAdmission(a, operation) { assert.equal(a, agent); steps.push('serialize'); return operation() } },
  }, agent, low, log)
  assert.equal(ok, true)
  assert.deepEqual(steps, ['serialize', 'resolve', 'select'])
  assert.deepEqual(selected, [low])
  assert.deepEqual(log.warnings, [])
})

test('DSH 0.2.1 and older: falls back to selectForNextRequest with the resolved choice', async () => {
  const log = logger()
  const calls: unknown[] = []
  const agent = {}
  const ok = await selectForSession({
    async resolveCallConfig(request) { return { ...request, model: 'resolved' } },
    sessionAgents: { selectForNextRequest(a, selection) { calls.push([a, selection]) } },
  }, agent, low, log)
  assert.equal(ok, true)
  assert.deepEqual(calls, [[agent, { ...low, model: 'resolved' }]])
})

test('a host without either API keeps the session model and warns', async () => {
  const log = logger()
  const ok = await selectForSession({ sessionAgents: {} }, {}, low, log)
  assert.equal(ok, false)
  assert.equal(log.warnings.length, 1)
})

test('a choice the host rejects keeps the session model instead of failing the ask', async () => {
  const log = logger()
  let selected = false
  const ok = await selectForSession({
    async resolveCallConfig() { throw new Error('no such effort') },
  }, { model: { select() { selected = true } } }, low, log)
  assert.equal(ok, false)
  assert.equal(selected, false)
  assert.match(log.warnings[0], /no such effort/)
})
