import { test } from 'node:test'
import assert from 'node:assert/strict'
import { IME_COMMIT_MS, imeGuard } from '../app/card/ime.ts'

// The card input's Enter handling, with a clock the test moves by hand.
function card(value = '') {
  const field = new EventTarget()
  let clock = 1000
  const isIme = imeGuard(field, () => clock)
  const sent: string[] = []
  const state = { value }
  const key = (k: Partial<{ key: string, shiftKey: boolean, isComposing: boolean, keyCode: number }> = {}) => {
    const e = { key: 'Enter', shiftKey: false, isComposing: false, keyCode: 13, ...k }
    const ime = isIme(e)
    if (e.key === 'Enter' && !e.shiftKey && !ime) {
      if (state.value.trim()) sent.push(state.value)
      return 'handled'
    }
    return 'default'
  }
  const fire = (type: string) => field.dispatchEvent(new Event(type))
  const wait = (ms: number) => { clock += ms }
  return { state, sent, key, fire, wait }
}

test('WebKit commit: compositionend, then an Enter keydown with isComposing false, does not send', () => {
  const c = card()
  c.fire('compositionstart')
  c.state.value = '测试'
  c.fire('compositionend')
  c.wait(5)
  assert.equal(c.key(), 'default')
  assert.deepEqual(c.sent, [])
})

test('the next Enter after a commit sends', () => {
  const c = card()
  c.fire('compositionstart')
  c.state.value = '测试'
  c.fire('compositionend')
  c.wait(5)
  c.key()
  c.wait(300)
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})

test('a fast second Enter right after the commit key still sends', () => {
  // The window is spent by the commit key, so it cannot swallow a second one.
  const c = card('测试')
  c.fire('compositionstart')
  c.fire('compositionend')
  c.key({ keyCode: 229 })
  c.wait(20)
  c.key()
  assert.deepEqual(c.sent, ['测试'])
})

test('keyCode 229 and isComposing never send', () => {
  const c = card('ce shi')
  assert.equal(c.key({ keyCode: 229 }), 'default')
  assert.equal(c.key({ isComposing: true }), 'default')
  assert.deepEqual(c.sent, [])
})

test('Enter during a composition does not send even without isComposing', () => {
  const c = card('ce')
  c.fire('compositionstart')
  c.wait(1000)
  assert.equal(c.key(), 'default')
  assert.deepEqual(c.sent, [])
})

test('Chromium order: Enter keydown while composing, then compositionend, then Enter sends', () => {
  const c = card('测试')
  c.fire('compositionstart')
  assert.equal(c.key({ isComposing: true, keyCode: 229 }), 'default')
  c.fire('compositionend')
  c.wait(IME_COMMIT_MS)
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})

test('plain English Enter sends', () => {
  const c = card('hello')
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['hello'])
})

test('Shift+Enter is left to the textarea for a newline', () => {
  const c = card('hello')
  assert.equal(c.key({ shiftKey: true }), 'default')
  assert.deepEqual(c.sent, [])
})

test('Enter on empty or blank input is handled but sends nothing', () => {
  const c = card('   ')
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, [])
})

test('a composition cut off by blur does not keep Enter swallowed', () => {
  const c = card('测试')
  c.fire('compositionstart')
  c.fire('blur')
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})

test('blur right after a commit clears the commit window', () => {
  const c = card('测试')
  c.fire('compositionstart')
  c.fire('compositionend')
  c.fire('blur')
  c.wait(5)
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})

test('a candidate committed with Space, then a quick Enter, sends', () => {
  // The Space keydown is checked too, so it uses up the window before Enter comes.
  const c = card('测试')
  c.fire('compositionstart')
  c.fire('compositionend')
  assert.equal(c.key({ key: ' ', keyCode: 229 }), 'default')
  c.wait(10)
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})

test('Chromium order: a deliberate Enter just after the window still sends', () => {
  const c = card('测试')
  c.fire('compositionstart')
  c.key({ isComposing: true, keyCode: 229 })
  c.fire('compositionend')
  c.wait(80)
  assert.equal(c.key(), 'handled')
  assert.deepEqual(c.sent, ['测试'])
})
