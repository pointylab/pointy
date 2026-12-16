// Site adapters (GitHub, Bilibili) attach the whole comment as `fields.正文`
// whenever a pick lands anywhere inside one, while `g.text` is the pointed
// element's own text or an active text selection. Pointing at the whole
// comment container makes `g.text` longer than `正文` because it includes
// header chrome like author and timestamp, so `正文` is the cleaner quote.
// Pointing at a single paragraph or selecting a phrase makes `g.text` shorter
// than `正文`: keep what the user pointed at as the selection and carry the
// full comment alongside as context.

const collapse = (s: string) => s.replace(/\s+/g, ' ').trim()

export function pickSelection(text?: string, body?: string) {
  const t = (text ?? '').trim()
  const b = (body ?? '').trim()
  if (t && b && collapse(t).length < collapse(b).length) {
    return { selection: t, body: b }
  }
  return { selection: b || t, body: '' }
}
