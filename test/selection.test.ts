import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickSelection } from '../app/card/selection.ts'

const BODY = '第一段：复现步骤如下。\n\n第二段：卡片引用应该只保留被指住的这一段。\n\n第三段：整条评论放到上下文里。'

test('pointing at one paragraph inside a comment quotes that paragraph and keeps the full body as context', () => {
  const paragraph = '第二段：卡片引用应该只保留被指住的这一段。'
  assert.deepEqual(pickSelection(paragraph, BODY), {
    selection: paragraph,
    body: BODY,
  })
})

test('a text selection shorter than the comment body stays as selection even with extra whitespace', () => {
  const selected = `  卡片引用应该${' '.repeat(40)}\n\n  只保留被指住的这一段  `
  assert.deepEqual(pickSelection(selected, BODY), {
    selection: selected.trim(),
    body: BODY,
  })
})

test('pointing at the whole comment container or body uses the clean body without duplicating it', () => {
  const container = `octocat commented 2 hours ago\n\n${BODY}\n\n👍 3`
  assert.deepEqual(pickSelection(container, BODY), {
    selection: BODY,
    body: '',
  })
  assert.deepEqual(pickSelection(BODY.replace(/\n\n/g, '\r\n\r\n  '), BODY), {
    selection: BODY,
    body: '',
  })
})

test('without a comment body, uses g.text alone', () => {
  assert.deepEqual(pickSelection('  普通段落文字  ', undefined), {
    selection: '普通段落文字',
    body: '',
  })
  assert.deepEqual(pickSelection('普通段落文字', '   '), {
    selection: '普通段落文字',
    body: '',
  })
})

test('without g.text, falls back to the comment body', () => {
  assert.deepEqual(pickSelection('', BODY), {
    selection: BODY,
    body: '',
  })
  assert.deepEqual(pickSelection('  \n  ', BODY), {
    selection: BODY,
    body: '',
  })
  assert.deepEqual(pickSelection(undefined, undefined), {
    selection: '',
    body: '',
  })
})
