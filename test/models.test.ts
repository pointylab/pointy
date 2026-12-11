import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cardModels, type ModelCatalog, readModelCatalog } from '../plugin/src/models.ts'

const catalog: ModelCatalog = {
  default: { provider: 'deepseek', model: 'deepseek-v4', reasoningEffort: 'high' },
  groups: [{
    id: 'deepseek',
    name: 'DeepSeek',
    models: [
      { id: 'deepseek-v4', name: 'DeepSeek V4', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high' }], defaultEffort: 'high' } },
      { id: 'deepseek-chat' },
    ],
  }],
}

const services = (entries: Record<string, unknown>) => (name: string) => entries[name]

test('DSH 0.2 serves the catalog from sessionController.modelCatalog', async () => {
  const got = await readModelCatalog(services({ sessionController: { modelCatalog: async () => catalog } }))
  assert.equal(got, catalog)
})

test('DSH 0.3 serves the catalog from modelController.catalog', async () => {
  const got = await readModelCatalog(services({ sessionController: { list: async () => ({ items: [] }) }, modelController: { catalog: async () => catalog } }))
  assert.equal(got, catalog)
})

test('modelController wins when a host has both', async () => {
  const other: ModelCatalog = { groups: [] }
  const got = await readModelCatalog(services({ sessionController: { modelCatalog: async () => other }, modelController: { catalog: async () => catalog } }))
  assert.equal(got, catalog)
})

test('no catalog service means no models', async () => {
  assert.equal(await readModelCatalog(services({})), undefined)
  assert.deepEqual(cardModels(undefined), {})
})

test('the card gets a flat model list with efforts and the default', () => {
  assert.deepEqual(cardModels(catalog), {
    models: [
      { provider: 'deepseek', providerName: 'DeepSeek', model: 'deepseek-v4', name: 'DeepSeek V4', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'high' }], defaultEffort: 'high' },
      { provider: 'deepseek', providerName: 'DeepSeek', model: 'deepseek-chat', name: 'deepseek-chat' },
    ],
    defaultModel: { provider: 'deepseek', model: 'deepseek-v4', reasoningEffort: 'high' },
  })
})
