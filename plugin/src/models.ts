export interface ModelCatalog {
  groups?: { id: string, name: string, models: { id: string, name?: string, reasoning?: { efforts?: { id: string, name?: string }[], defaultEffort?: string } }[] }[]
  default?: { provider?: string, model?: string, reasoningEffort?: string }
}

/**
 * Read the host's model catalog. DSH 0.3 serves it as
 * `modelController.catalog()`; DSH up to 0.2 served the same shape as
 * `sessionController.modelCatalog()`.
 */
export async function readModelCatalog(get: (service: string) => any): Promise<ModelCatalog | undefined> {
  const models = get('modelController')
  if (typeof models?.catalog === 'function') return models.catalog()
  const sessions = get('sessionController')
  if (typeof sessions?.modelCatalog === 'function') return sessions.modelCatalog()
  return undefined
}

/** Flatten the catalog into the model list and default the card's model menu shows. */
export function cardModels(catalog: ModelCatalog | undefined) {
  if (!catalog) return {}
  const models = (catalog.groups ?? []).flatMap(g => g.models.map(m => ({
    provider: g.id,
    providerName: g.name,
    model: m.id,
    name: m.name || m.id,
    ...(m.reasoning?.efforts?.length ? { efforts: m.reasoning.efforts.map(e => ({ id: e.id, name: e.name || e.id })), defaultEffort: m.reasoning.defaultEffort } : {}),
  })))
  const d = catalog.default
  return { models, defaultModel: d?.provider && d?.model ? { provider: d.provider, model: d.model, ...(d.reasoningEffort ? { reasoningEffort: d.reasoningEffort } : {}) } : undefined }
}
