/** What DSH records about where a session came from, on a session header or a session list item. */
export interface SessionLineage {
  origin?: unknown
  delegationDepth?: unknown
}

/**
 * Whether a session belongs under another one rather than in a session list:
 * a subagent's child, or a side conversation (DSH 0.3), which DSH opens beside
 * the session it was started from. DSH leaves both out of its own sidebar and
 * search but not out of `sessionController.list()`. A `rewind` child takes its
 * source's place, so it counts as a top-level session.
 */
export function isChildSession(lineage: SessionLineage | undefined) {
  if (lineage?.origin === 'subagent' || lineage?.origin === 'side') return true
  const depth = lineage?.delegationDepth
  return typeof depth === 'number' && depth > 0
}
