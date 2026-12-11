/**
 * The sessions the user archived in DSH. A session summary carries no
 * archived flag on any DSH version; the host keeps one list for every
 * workspace in the workspace registry, and its own sidebar hides the ids on
 * it. Reading it before the registry has started throws, so that reads as
 * nothing archived.
 */
export function archivedSessionIds(registry: { readonly archivedSessionIds?: readonly string[] } | undefined): ReadonlySet<string> {
  try {
    return new Set(registry?.archivedSessionIds ?? [])
  } catch {
    return new Set()
  }
}
