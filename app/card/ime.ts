// Tells a key press that belongs to an input method (picking a CJK candidate,
// say) from one meant for the page. `isComposing` alone is not enough: WebKit,
// which draws the card on macOS, ends the composition before the keydown of
// the Enter that commits it, so that keydown arrives with isComposing false.
// With macOS Pinyin it carries keyCode 229 and lands 0-2 ms after
// compositionend. The short window after compositionend covers input methods
// that send keyCode 13 instead; it is far shorter than a person can press two
// keys, and the first key checked after a commit uses it up.

export const IME_COMMIT_MS = 50

interface KeyLike {
  isComposing: boolean
  keyCode: number
}

export function imeGuard(field: EventTarget, now: () => number = Date.now) {
  let composing = false
  let endedAt = -Infinity
  field.addEventListener('compositionstart', () => { composing = true })
  field.addEventListener('compositionend', () => { composing = false; endedAt = now() })
  // A composition that loses focus may never see compositionend; without
  // this, Enter would stay swallowed after the user comes back.
  field.addEventListener('blur', () => { composing = false; endedAt = -Infinity })
  return (e: KeyLike) => {
    const ime = e.isComposing || e.keyCode === 229 || composing || now() - endedAt < IME_COMMIT_MS
    // Only the first key after a commit can be the commit itself.
    endedAt = -Infinity
    return ime
  }
}
