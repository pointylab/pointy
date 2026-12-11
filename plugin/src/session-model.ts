import type { Logger } from './runtime.ts'

export interface ModelRequest { provider: string, model: string, reasoningEffort?: string }

export interface SessionModelHost<A> {
  resolveCallConfig?(request: ModelRequest): Promise<ModelRequest>
  /** The session controller's agent service; `selectForNextRequest` exists up to DSH 0.2.1. */
  sessionAgents?: {
    selectForNextRequest?(agent: A, selection: ModelRequest): void
    serializeImageAdmission?<V>(agent: A, operation: () => Promise<V>): Promise<V>
  }
}

/**
 * Change the model of this session only: what DSH's selectModel does, minus
 * saving it as the default model. The choice lasts until the session switches
 * again. DSH 0.2.2+ records it through `agent.model.select`, older hosts
 * through the session controller's `selectForNextRequest`. Returns whether the
 * session took the choice; when it cannot, the session keeps its model.
 */
export async function selectForSession<A extends { model?: { select?(selection: ModelRequest): void } }>(
  host: SessionModelHost<A>,
  agent: A,
  request: ModelRequest,
  logger: Logger,
): Promise<boolean> {
  const agents = host.sessionAgents
  const selectOnAgent = typeof agent.model?.select === 'function' ? (selection: ModelRequest) => agent.model!.select!(selection) : undefined
  const selectLegacy = agents?.selectForNextRequest && host.resolveCallConfig
    ? (selection: ModelRequest) => agents.selectForNextRequest!(agent, selection)
    : undefined
  if (!selectOnAgent && !selectLegacy) {
    logger.warn('pointy: this DSH cannot change one session\'s model without saving the default; keeping the session\'s model')
    return false
  }
  const apply = async () => {
    if (selectOnAgent) {
      // Same as the host: resolving only validates; the raw request is recorded
      // so an effort left to the adapter is not pinned.
      await host.resolveCallConfig?.(request)
      selectOnAgent(request)
      return
    }
    const resolved = await host.resolveCallConfig!(request)
    selectLegacy!({ provider: resolved.provider, model: resolved.model, ...(resolved.reasoningEffort === undefined ? {} : { reasoningEffort: resolved.reasoningEffort }) })
  }
  try {
    await (agents?.serializeImageAdmission ? agents.serializeImageAdmission(agent, apply) : apply())
    return true
  } catch (error) {
    logger.warn(`pointy: could not change the session's model, keeping it: ${(error as Error)?.message ?? error}`)
    return false
  }
}
