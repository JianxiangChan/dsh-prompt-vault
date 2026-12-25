import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import vm from 'node:vm'

async function loadClientInternals({ window: windowOverrides, sandbox: sandboxOverrides } = {}) {
  const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')
  let definition
  const window = { ...(windowOverrides || {}) }
  window.__ModuleLoader__ = { load(value) { definition = value } }
  const sandbox = {
    window,
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: callback => setTimeout(callback, 0),
    ...(sandboxOverrides || {}),
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.equal(definition.id, 'dsh-prompt-vault-plugin')
  const plugin = definition.factory(id => {
    assert.equal(id, 'react')
    return { Component: class Component {} }
  })
  return plugin.__test
}

test('conflict policy retries only when the edited template itself is unchanged', async () => {
  const { shouldForkEditOnConflict } = await loadClientInternals()
  const before = { title: 'A', description: 'd', categoryId: 'general', tags: ['x'], content: 'body' }
  assert.equal(shouldForkEditOnConflict('edit', before, { ...before, favorite: true }), false)
  assert.equal(shouldForkEditOnConflict('edit', before, { ...before, title: 'Remote title' }), true)
  assert.equal(shouldForkEditOnConflict('edit', before, { ...before, content: 'Remote body' }), true)
  assert.equal(shouldForkEditOnConflict('edit', before, { ...before, tags: ['y'] }), true)
  assert.equal(shouldForkEditOnConflict('edit', before, undefined), true)
  assert.equal(shouldForkEditOnConflict('create', undefined, undefined), false)
})

test('insertion target counts grapheme clusters in the updated UTF-16 prefix for plain drafts', async () => {
  const { computeInsertionTarget } = await loadClientInternals()
  // Shape of the real host InputState in its normal editing phase.
  const plain = draft => ({ draft, attachmentIds: [], draftRev: 3, phase: 'plain', occurrences: [], queue: [] })
  const input = (draft, span, content) => ({ inputState: plain(draft), span, content, hasStructuredNodes: false })
  const cases = [
    { name: 'ASCII mid-draft', input: input('hello world', { start: 5, end: 5, draftRev: 3 }, ', brave'), offset: 12 },
    { name: 'ASCII at start', input: input('world', { start: 0, end: 0, draftRev: 3 }, 'hello '), offset: 6 },
    { name: 'ASCII before remaining text', input: input('abc', { start: 1, end: 1, draftRev: 3 }, 'XY'), offset: 3 },
    { name: 'emoji in inserted content', input: input('a\u{1F600}b', { start: 3, end: 3, draftRev: 3 }, '\u{1F44D}\u{1F3FD}'), offset: 3 },
    { name: 'emoji already in draft before caret', input: input('\u{1F4DD} note', { start: 3, end: 3, draftRev: 3 }, '\u2705'), offset: 3 },
    { name: 'combining marks across the insertion boundary', input: input('e\u0301x', { start: 2, end: 2, draftRev: 3 }, '\u0301y'), offset: 2 },
    { name: 'ZWJ family emoji before caret', input: input('\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466} plus', { start: 11, end: 11, draftRev: 3 }, '\u{1F642}\u2728'), offset: 3 },
    { name: 'replacing a mid-draft selection', input: input('Hello NAME, welcome', { start: 6, end: 10, draftRev: 3 }, '\u5c0f\u660e\u{1F600}'), offset: 9 },
  ]
  for (const entry of cases) {
    const target = computeInsertionTarget(entry.input)
    assert.equal(target.preferEnd, false, entry.name)
    assert.equal(target.offset, entry.offset, entry.name)
  }
})

test('insertion target conservatively prefers the end for structured, missing or malformed input', async () => {
  const { computeInsertionTarget } = await loadClientInternals()
  const draft = 'hello world'
  const mid = { start: 5, end: 5, draftRev: 1 }
  const plain = value => ({ draft: value, attachmentIds: [], draftRev: 1, phase: 'plain', occurrences: [], queue: [] })
  const verifiedPlain = (value = draft) => ({ inputState: plain(value), span: mid, content: 'X', hasStructuredNodes: false })
  const fallback = target => {
    // The helper lives in the vm realm, so compare its plain fields directly.
    assert.equal(target.offset, null)
    assert.equal(target.preferEnd, true)
  }
  const referenceOccurrence = {
    occurrenceId: 1,
    source: 'file',
    ref: 'src/app.js',
    offset: 0,
    length: 5,
    label: 'app.js',
    appearance: 'file',
    clipboardText: '@app.js',
  }
  const cases = [
    { name: 'no input state', input: { inputState: null, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'undefined input state', input: { inputState: undefined, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'real reference occurrence present', input: { inputState: { ...plain(draft), occurrences: [referenceOccurrence] }, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'occurrences missing', input: { inputState: { draft, draftRev: 1, phase: 'plain' }, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'occurrences not an array', input: { inputState: { ...plain(draft), occurrences: null }, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'draft missing', input: { inputState: { attachmentIds: [], draftRev: 1, phase: 'plain', occurrences: [] }, span: mid, content: 'X', hasStructuredNodes: false } },
    {
      name: 'claimed command with empty occurrences and no structured DOM in the fake',
      input: {
        inputState: { draft: '/goal hello', attachmentIds: [], draftRev: 2, phase: 'claimed', claim: { name: 'goal', token: '/goal' }, occurrences: [], queue: [] },
        span: { ...mid, draftRev: 2 },
        content: 'X',
        hasStructuredNodes: false,
      },
    },
    { name: 'claim present even with phase plain', input: { inputState: { ...plain(draft), claim: { name: 'goal', token: '/goal' } }, span: mid, content: 'X', hasStructuredNodes: false } },
    ...['adjudicating', 'submitting', 'sending'].map(phase => ({
      name: `non-plain phase ${phase}`,
      input: { inputState: { ...plain(draft), phase }, span: mid, content: 'X', hasStructuredNodes: false },
    })),
    { name: 'phase missing', input: { inputState: { draft, draftRev: 1, occurrences: [] }, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'unknown future phase', input: { inputState: { ...plain(draft), phase: 'paused' }, span: mid, content: 'X', hasStructuredNodes: false } },
    { name: 'DOM evidence omitted', input: { inputState: plain(draft), span: mid, content: 'X' } },
    { name: 'DOM evidence true', input: { ...verifiedPlain(), hasStructuredNodes: true } },
    { name: 'DOM evidence null', input: { ...verifiedPlain(), hasStructuredNodes: null } },
    { name: 'DOM evidence string false is not positive evidence', input: { ...verifiedPlain(), hasStructuredNodes: 'false' } },
    { name: 'span missing', input: { ...verifiedPlain(), span: undefined } },
    { name: 'start below zero', input: { ...verifiedPlain(), span: { start: -1, end: 0, draftRev: 1 } } },
    { name: 'start fractional', input: { ...verifiedPlain(), span: { start: 1.5, end: 1.5, draftRev: 1 } } },
    { name: 'start not a number', input: { ...verifiedPlain(), span: { start: '1', end: 1, draftRev: 1 } } },
    { name: 'start NaN', input: { ...verifiedPlain(), span: { start: Number.NaN, end: 1, draftRev: 1 } } },
    { name: 'end before start', input: { ...verifiedPlain(), span: { start: 6, end: 4, draftRev: 1 } } },
    { name: 'end beyond draft length', input: { ...verifiedPlain(), span: { start: 3, end: draft.length + 1, draftRev: 1 } } },
    { name: 'end not an integer', input: { ...verifiedPlain(), span: { start: 3, end: Number.POSITIVE_INFINITY, draftRev: 1 } } },
    { name: 'collapsed caret at end of draft', input: { ...verifiedPlain(), span: { start: draft.length, end: draft.length, draftRev: 1 } } },
    { name: 'selection reaching end of draft', input: { ...verifiedPlain(), span: { start: 4, end: draft.length, draftRev: 1 } } },
    { name: 'empty draft', input: { inputState: plain(''), span: { start: 0, end: 0, draftRev: 1 }, content: 'hello', hasStructuredNodes: false } },
  ]
  for (const entry of cases) {
    assert.doesNotThrow(() => computeInsertionTarget(entry.input), entry.name)
    fallback(computeInsertionTarget(entry.input))
  }
})

test('insertion target falls back to the end unless TokenSpan and InputState carry the same valid draftRev', async () => {
  const { computeInsertionTarget } = await loadClientInternals()
  const draft = 'hello world'
  // Real rc.5 shape: InputState.draftRev and TokenSpan.draftRev are numbers.
  const stateWith = draftRev => ({ draft, attachmentIds: [], draftRev, phase: 'plain', occurrences: [], queue: [] })
  const validSpan = { start: 5, end: 5, draftRev: 1 }
  const baseInput = { inputState: stateWith(1), span: validSpan, content: 'X', hasStructuredNodes: false }
  const cases = [
    { name: 'span draftRev differs from state draftRev', input: { ...baseInput, span: { start: 5, end: 5, draftRev: 2 } } },
    { name: 'span draftRev is older than state', input: { ...baseInput, inputState: stateWith(5), span: { start: 5, end: 5, draftRev: 4 } } },
    { name: 'state draftRev missing', input: { ...baseInput, inputState: { draft, attachmentIds: [], phase: 'plain', occurrences: [], queue: [] } } },
    { name: 'span draftRev missing', input: { ...baseInput, span: { start: 5, end: 5 } } },
    { name: 'both draftRev missing', input: { inputState: { draft, attachmentIds: [], phase: 'plain', occurrences: [], queue: [] }, span: { start: 5, end: 5 }, content: 'X', hasStructuredNodes: false } },
    { name: 'state draftRev is a string', input: { ...baseInput, inputState: stateWith('1') } },
    { name: 'span draftRev is a string', input: { ...baseInput, span: { start: 5, end: 5, draftRev: '1' } } },
    { name: 'state draftRev null', input: { ...baseInput, inputState: stateWith(null) } },
    { name: 'span draftRev null', input: { ...baseInput, span: { start: 5, end: 5, draftRev: null } } },
    { name: 'state draftRev NaN', input: { ...baseInput, inputState: stateWith(Number.NaN) } },
    { name: 'span draftRev NaN', input: { ...baseInput, span: { start: 5, end: 5, draftRev: Number.NaN } } },
    { name: 'state draftRev fractional', input: { ...baseInput, inputState: stateWith(1.5) } },
    { name: 'span draftRev fractional', input: { ...baseInput, span: { start: 5, end: 5, draftRev: 1.5 } } },
    { name: 'state draftRev unsafe integer', input: { ...baseInput, inputState: stateWith(Number.MAX_SAFE_INTEGER + 1) } },
    { name: 'span draftRev Infinity', input: { ...baseInput, span: { start: 5, end: 5, draftRev: Number.POSITIVE_INFINITY } } },
    { name: 'state draftRev negative', input: { ...baseInput, inputState: stateWith(-1) } },
    { name: 'both draftRev negative', input: { ...baseInput, inputState: stateWith(-1), span: { start: 5, end: 5, draftRev: -1 } } },
    { name: 'matching draftRev but structured DOM still wins fallback', input: { ...baseInput, hasStructuredNodes: true } },
    { name: 'matching draftRev but claim still wins fallback', input: { ...baseInput, inputState: { ...stateWith(1), claim: { name: 'goal', token: '/goal' } } } },
  ]
  for (const entry of cases) {
    assert.doesNotThrow(() => computeInsertionTarget(entry.input), entry.name)
    const target = computeInsertionTarget(entry.input)
    assert.equal(target.offset, null, entry.name)
    assert.equal(target.preferEnd, true, entry.name)
  }
})

test('matching valid TokenSpan/InputState draftRev keeps the rc.5 plain grapheme path exact, including revision zero', async () => {
  const { computeInsertionTarget } = await loadClientInternals()
  const stateWith = (draft, draftRev) => ({ draft, attachmentIds: [], draftRev, phase: 'plain', occurrences: [], queue: [] })
  const cases = [
    { name: 'initial revision zero', draft: 'hello world', start: 5, end: 5, draftRev: 0, content: ', brave', offset: 12 },
    { name: 'later revision', draft: 'hello world', start: 5, end: 5, draftRev: 42, content: ', brave', offset: 12 },
    { name: 'large safe integer revision', draft: 'hello world', start: 5, end: 5, draftRev: Number.MAX_SAFE_INTEGER, content: ', brave', offset: 12 },
    { name: 'emoji with matching revision', draft: 'a\u{1F600}b', start: 3, end: 3, draftRev: 7, content: '\u{1F44D}\u{1F3FD}', offset: 3 },
    { name: 'ZWJ with matching revision', draft: '\u{1F468}\u200D\u{1F469}\u200D\u{1F467} tail', start: 8, end: 8, draftRev: 8, content: '\u2728', offset: 2 },
    { name: 'selection replacement with matching revision', draft: 'Hello NAME, welcome', start: 6, end: 10, draftRev: 9, content: '\u5c0f\u660e\u{1F600}', offset: 9 },
  ]
  for (const entry of cases) {
    const target = computeInsertionTarget({
      inputState: stateWith(entry.draft, entry.draftRev),
      span: { start: entry.start, end: entry.end, draftRev: entry.draftRev },
      content: entry.content,
      hasStructuredNodes: false,
    })
    assert.equal(target.preferEnd, false, entry.name)
    assert.equal(target.offset, entry.offset, entry.name)
  }
})

test('insertion target falls back to the end when Intl.Segmenter is unavailable or unusable', async () => {
  const validInput = {
    inputState: { draft: 'a\u{1F600}b', attachmentIds: [], draftRev: 1, phase: 'plain', occurrences: [], queue: [] },
    span: { start: 3, end: 3, draftRev: 1 },
    content: 'X',
    hasStructuredNodes: false,
  }
  const withoutSegmenter = await loadClientInternals({ sandbox: { Intl: undefined } })
  assert.equal(withoutSegmenter.computeInsertionTarget(validInput).offset, null)
  assert.equal(withoutSegmenter.computeInsertionTarget(validInput).preferEnd, true)
  const throwingSegmenter = await loadClientInternals({
    sandbox: { Intl: { Segmenter: class Segmenter { constructor() { throw new Error('unsupported') } } } },
  })
  assert.equal(throwingSegmenter.computeInsertionTarget(validInput).offset, null)
  assert.equal(throwingSegmenter.computeInsertionTarget(validInput).preferEnd, true)
})

test('focusComposerAfterInsert moves the fake selection by the planned grapheme steps and collapses for fallbacks', async () => {
  const calls = { focus: [], selectNodeContents: [], collapse: [], modify: [], removeAllRanges: 0, addRange: [], createRange: 0 }
  const range = {
    selectNodeContents(node) { calls.selectNodeContents.push(node) },
    collapse(toStart) { calls.collapse.push(toStart) },
  }
  const selection = {
    modify(direction, amount, granularity) { calls.modify.push([direction, amount, granularity]); return true },
    removeAllRanges() { calls.removeAllRanges += 1 },
    addRange(value) { calls.addRange.push(value) },
  }
  const { computeInsertionTarget, focusComposerAfterInsert } = await loadClientInternals({
    window: { getSelection: () => selection },
    sandbox: { document: { createRange: () => { calls.createRange += 1; return range } } },
  })
  const editor = { isConnected: true, focus(options) { calls.focus.push(options) } }
  const plain = draft => ({ draft, attachmentIds: [], draftRev: 1, phase: 'plain', occurrences: [], queue: [] })
  const reset = () => {
    calls.focus.length = 0
    calls.selectNodeContents.length = 0
    calls.collapse.length = 0
    calls.modify.length = 0
    calls.removeAllRanges = 0
    calls.addRange.length = 0
    calls.createRange = 0
  }
  const cases = [
    {
      name: 'ASCII',
      input: { inputState: plain('hello world'), span: { start: 5, end: 5, draftRev: 1 }, content: ', brave', hasStructuredNodes: false },
      steps: 12,
    },
    {
      name: 'emoji insertion',
      input: { inputState: plain('a\u{1F600}b'), span: { start: 3, end: 3, draftRev: 1 }, content: '\u{1F44D}\u{1F3FD}', hasStructuredNodes: false },
      steps: 3,
    },
    {
      name: 'ZWJ insertion',
      input: { inputState: plain('\u{1F468}\u200D\u{1F469}\u200D\u{1F467} tail'), span: { start: 8, end: 8, draftRev: 1 }, content: '\u2728', hasStructuredNodes: false },
      steps: 2,
    },
    {
      name: 'selection replacement',
      input: { inputState: plain('Hello NAME, welcome'), span: { start: 6, end: 10, draftRev: 1 }, content: '\u5c0f\u660e\u{1F600}', hasStructuredNodes: false },
      steps: 9,
    },
    {
      name: 'real reference occurrence falls back to end',
      input: {
        inputState: {
          ...plain('a\u{1F600}b'),
          occurrences: [{ occurrenceId: 7, source: 'file', ref: 'a', offset: 0, length: 1, label: 'a', clipboardText: '@a' }],
        },
        span: { start: 3, end: 3, draftRev: 1 },
        content: 'X',
        hasStructuredNodes: false,
      },
      steps: 0,
    },
    {
      name: 'claimed command without occurrences falls back to end',
      input: {
        inputState: { draft: '/goal hello', attachmentIds: [], draftRev: 2, phase: 'claimed', claim: { name: 'goal', token: '/goal' }, occurrences: [], queue: [] },
        span: { start: 5, end: 5, draftRev: 2 },
        content: 'X',
        hasStructuredNodes: false,
      },
      steps: 0,
    },
    {
      name: 'structured DOM evidence falls back to end',
      input: { inputState: plain('a\u{1F600}b'), span: { start: 3, end: 3, draftRev: 1 }, content: 'X', hasStructuredNodes: true },
      steps: 0,
    },
    {
      name: 'tail fast path falls back to end',
      input: { inputState: plain('abc'), span: { start: 3, end: 3, draftRev: 1 }, content: 'def', hasStructuredNodes: false },
      steps: 0,
    },
    {
      name: 'malformed span falls back to end',
      input: { inputState: plain('abc'), span: { start: 99, end: 99, draftRev: 1 }, content: 'def', hasStructuredNodes: false },
      steps: 0,
    },
    {
      name: 'stale span draftRev falls back to end',
      input: { inputState: plain('a\u{1F600}b'), span: { start: 3, end: 3, draftRev: 0 }, content: 'X', hasStructuredNodes: false },
      steps: 0,
    },
  ]
  for (const entry of cases) {
    const target = computeInsertionTarget(entry.input)
    assert.equal(target.preferEnd, entry.steps === 0, entry.name)
    reset()
    assert.equal(focusComposerAfterInsert(editor, target), true, entry.name)
    assert.equal(calls.focus.length, 1, entry.name)
    assert.equal(calls.focus[0].preventScroll, true, entry.name)
    assert.equal(calls.selectNodeContents.length, 1, entry.name)
    assert.equal(calls.selectNodeContents[0], editor, entry.name)
    assert.equal(calls.createRange, 1, entry.name)
    assert.equal(calls.removeAllRanges, 1, entry.name)
    assert.equal(calls.addRange.length, 1, entry.name)
    assert.equal(calls.addRange[0], range, entry.name)
    assert.equal(calls.modify.length, entry.steps, entry.name)
    for (const call of calls.modify) assert.deepEqual(call, ['move', 'forward', 'character'], entry.name)
    if (entry.steps === 0) assert.deepEqual(calls.collapse, [false], entry.name)
    else assert.deepEqual(calls.collapse, [true], entry.name)
  }

  // The old UTF-16 unit count would have been 7 here; only 3 grapheme steps
  // are issued for the updated prefix.
  reset()
  assert.equal(focusComposerAfterInsert(editor, { offset: 3, preferEnd: false }), true)
  assert.equal(calls.modify.length, 3)

  reset()
  assert.equal(focusComposerAfterInsert({ ...editor, isConnected: false }, { offset: 3, preferEnd: false }), false)
  assert.equal(calls.focus.length, 0)
  assert.equal(calls.modify.length, 0)
})

test('composerHasStructuredNodes requires a connected queryable composer with no structured DOM markers', async () => {
  const { composerHasStructuredNodes, computeInsertionTarget } = await loadClientInternals()
  const selectors = []
  const plainEditor = {
    isConnected: true,
    querySelector(selector) {
      selectors.push(selector)
      return null
    },
  }
  const plainResult = composerHasStructuredNodes(plainEditor)
  assert.equal(plainResult, false)
  assert.equal(selectors.length, 1)
  const selector = selectors[0]
  for (const marker of ['[data-composer-command]', '[data-composer-chip]', '[data-composer-quote]', '[contenteditable="false"]']) {
    assert.ok(selector.includes(marker), `missing structured selector ${marker}`)
  }
  // The composer root is contenteditable="true" and must not itself count as
  // a structured node; only descendants matching the markers above do.
  assert.equal(selector.includes('[data-composer-input]'), false)
  assert.equal(selector.includes('contenteditable="true"'), false)

  const inputState = { draft: 'a\u{1F600}b', attachmentIds: [], draftRev: 1, phase: 'plain', occurrences: [], queue: [] }
  const baseInput = { inputState, span: { start: 3, end: 3, draftRev: 1 }, content: 'X' }
  const plainTarget = computeInsertionTarget({ ...baseInput, hasStructuredNodes: plainResult })
  assert.equal(plainTarget.preferEnd, false)
  assert.equal(plainTarget.offset, 3)

  for (const marker of ['[data-composer-command]', '[data-composer-chip]', '[data-composer-quote]', '[contenteditable="false"]']) {
    const editorWithMarker = {
      isConnected: true,
      querySelector(candidate) {
        return candidate === selector ? { nodeType: 1, marker } : null
      },
    }
    const hasStructured = composerHasStructuredNodes(editorWithMarker)
    assert.equal(hasStructured, true, marker)
    const target = computeInsertionTarget({ ...baseInput, hasStructuredNodes: hasStructured })
    assert.equal(target.preferEnd, true, marker)
    assert.equal(target.offset, null, marker)
  }

  for (const [label, editor] of [
    ['missing editor', undefined],
    ['null editor', null],
    ['disconnected editor', { isConnected: false, querySelector: () => null }],
    ['editor without querySelector', { isConnected: true }],
    ['editor without connection proof', { querySelector: () => null }],
    ['querySelector throws', { isConnected: true, querySelector() { throw new Error('detached') } }],
  ]) {
    const hasStructured = composerHasStructuredNodes(editor)
    assert.equal(hasStructured, true, label)
    assert.equal(computeInsertionTarget({ ...baseInput, hasStructuredNodes: hasStructured }).preferEnd, true, label)
  }
})

test('create template intent reuses its id across lost responses and unrelated conflicts, and rotates only when fields differ after a save', async () => {
  const { planCreateTemplateIntent } = await loadClientInternals()
  let generated = 0
  const generateId = prefix => `${prefix}-${++generated}`
  const base = { categories: [], templates: [] }
  const fields = { title: '新模板', description: 'd', categoryId: 'general', tags: ['x'], content: 'body' }
  const pendingId = 'tpl-pending-create'

  const first = planCreateTemplateIntent({ pendingId, library: base, fields, generateId })
  assert.equal(first.id, pendingId)
  assert.equal(first.alreadySaved, false)
  assert.equal(generated, 0)

  // Lost response: the save reached the disk but the client still has base.
  const savedTemplate = { id: pendingId, ...fields, favorite: false, builtin: false }
  const disk = { ...base, templates: [savedTemplate] }
  const retry = planCreateTemplateIntent({ pendingId, library: base, fields, generateId })
  assert.equal(retry.id, pendingId)
  assert.equal(retry.alreadySaved, false)
  assert.equal(generated, 0)

  // After a conflict refresh the library already contains the exact template.
  const refreshed = planCreateTemplateIntent({ pendingId, library: disk, fields, generateId })
  assert.equal(refreshed.alreadySaved, true)
  assert.equal(refreshed.id, pendingId)
  assert.equal(refreshed.savedTemplate.id, pendingId)
  assert.equal(generated, 0)

  // Unrelated conflict refresh without the pending id keeps the same intent.
  const unrelated = {
    ...base,
    templates: [{ id: 'tpl-other', ...fields, title: '别人的模板', favorite: false, builtin: false }],
  }
  const unrelatedPlan = planCreateTemplateIntent({ pendingId: 'tpl-pending-unrelated', library: unrelated, fields, generateId })
  assert.equal(unrelatedPlan.id, 'tpl-pending-unrelated')
  assert.equal(unrelatedPlan.alreadySaved, false)
  assert.equal(generated, 0)

  // The earlier attempt was saved, then the user edited the form: treat this
  // as a new intent with a new id instead of appending a duplicate id.
  const changedFields = { ...fields, content: 'edited after the lost response' }
  const rotated = planCreateTemplateIntent({ pendingId, library: disk, fields: changedFields, generateId })
  assert.equal(rotated.alreadySaved, false)
  assert.equal(rotated.rotated, true)
  assert.equal(rotated.id, 'tpl-1')
  assert.notEqual(rotated.id, pendingId)
  assert.equal(generated, 1)

  // A fork without a pending id starts a fresh stable intent.
  const fork = planCreateTemplateIntent({ pendingId: null, library: base, fields, generateId })
  assert.equal(fork.id, 'tpl-2')
  assert.equal(fork.alreadySaved, false)
})

test('duplicate intent reuses id and copy across retries, finishes when already saved, and starts a new intent on source or content changes', async () => {
  const { planDuplicateTemplateIntent, duplicateTemplateTitle } = await loadClientInternals()
  let generated = 0
  const generateId = prefix => `${prefix}-${++generated}`
  const suffix = '（副本）'
  const source = {
    id: 'tpl-source',
    title: '来源模板',
    description: '描述',
    categoryId: 'writing',
    tags: ['源', '标签'],
    favorite: true,
    builtin: true,
    content: '原始正文',
  }
  const base = { categories: [], templates: [source] }
  const first = planDuplicateTemplateIntent({ pending: null, source, library: base, suffix, generateId })
  assert.equal(first.status, 'new')
  assert.equal(first.id, 'tpl-1')
  assert.equal(first.copy.id, 'tpl-1')
  assert.equal(first.copy.title, '来源模板（副本）')
  assert.equal(first.copy.builtin, false)
  assert.equal(first.copy.favorite, false)
  assert.notEqual(first.copy.tags, source.tags)
  assert.equal(first.pending.sourceId, 'tpl-source')
  assert.equal(first.pending.id, 'tpl-1')
  assert.equal(generated, 1)

  // Lost response: disk already contains the copy, client still has base.
  const disk = { ...base, templates: [source, first.copy] }
  const retry = planDuplicateTemplateIntent({ pending: first.pending, source, library: base, suffix, generateId })
  assert.equal(retry.status, 'retry')
  assert.equal(retry.id, 'tpl-1')
  assert.deepEqual(retry.copy, first.copy)
  assert.equal(generated, 1)

  // Unrelated conflict refresh without the copy keeps the same id/copy.
  const unrelated = { ...base, templates: [source, { ...source, id: 'tpl-other', title: '无关更新' }] }
  const reuse = planDuplicateTemplateIntent({ pending: first.pending, source, library: unrelated, suffix, generateId })
  assert.equal(reuse.status, 'retry')
  assert.equal(reuse.id, 'tpl-1')
  assert.deepEqual(reuse.copy, first.copy)
  assert.equal(generated, 1)

  // Refreshed library already includes this exact copy: finish, do not append.
  const saved = planDuplicateTemplateIntent({ pending: first.pending, source, library: disk, suffix, generateId })
  assert.equal(saved.status, 'already-saved')
  assert.equal(saved.id, 'tpl-1')
  assert.equal(saved.savedTemplate.title, '来源模板（副本）')
  assert.equal(generated, 1)

  // A different source never reuses the pending id/copy.
  const otherSource = unrelated.templates[1]
  const other = planDuplicateTemplateIntent({ pending: first.pending, source: otherSource, library: unrelated, suffix, generateId })
  assert.equal(other.status, 'new')
  assert.equal(other.id, 'tpl-2')
  assert.equal(other.pending.sourceId, 'tpl-other')
  assert.notEqual(other.id, 'tpl-1')

  // Same source id but changed source fields: new intent with a new id.
  const changedSource = { ...source, content: '来源被另一窗口修改' }
  const changed = planDuplicateTemplateIntent({ pending: first.pending, source: changedSource, library: disk, suffix, generateId })
  assert.equal(changed.status, 'new')
  assert.equal(changed.id, 'tpl-3')
  assert.equal(changed.copy.content, '来源被另一窗口修改')
  assert.notEqual(changed.id, first.id)

  // Same pending id now belongs to different content: never duplicate the id.
  const clashedLibrary = { ...disk, templates: [source, { ...first.copy, title: '同 id 不同内容' }] }
  const clashed = planDuplicateTemplateIntent({ pending: first.pending, source, library: clashedLibrary, suffix, generateId })
  assert.equal(clashed.status, 'new')
  assert.equal(clashed.id, 'tpl-4')
  assert.notEqual(clashed.id, first.id)

  // Even when the old copy was already saved, a refreshed source with changed
  // fields is a new intent: do not finish by selecting the stale old copy.
  const changedLibrary = { ...disk, templates: [changedSource, first.copy] }
  const changedAfterSave = planDuplicateTemplateIntent({ pending: first.pending, source: changedSource, library: changedLibrary, suffix, generateId })
  assert.equal(changedAfterSave.status, 'new')
  assert.equal(changedAfterSave.id, 'tpl-5')
  assert.equal(changedAfterSave.copy.content, '来源被另一窗口修改')
  assert.notEqual(changedAfterSave.id, first.id)

  // Long titles still truncate by characters before adding the localized suffix.
  const longTitle = '题'.repeat(80)
  assert.equal(duplicateTemplateTitle(longTitle, suffix), '题'.repeat(76) + suffix)
  assert.equal(Array.from(duplicateTemplateTitle(longTitle, suffix)).length, 80)
  assert.equal(duplicateTemplateTitle('短', suffix), '短（副本）')
})

test('category intent reuses its id for the same name, detects already-saved ids and same-name conflicts, and rotates on rename', async () => {
  const { planCategoryIntent } = await loadClientInternals()
  let generated = 0
  const generateId = prefix => `${prefix}-${++generated}`
  const base = { categories: [{ id: 'general', name: '通用助手', builtin: true }], templates: [] }

  const first = planCategoryIntent({ pending: null, library: base, name: '新分类', generateId })
  assert.equal(first.status, 'new')
  assert.equal(first.id, 'custom-1')
  assert.equal(first.pending.id, 'custom-1')
  assert.equal(first.pending.name, '新分类')
  assert.equal(generated, 1)

  const retry = planCategoryIntent({ pending: first.pending, library: base, name: '新分类', generateId })
  assert.equal(retry.status, 'retry')
  assert.equal(retry.id, 'custom-1')
  assert.equal(generated, 1)

  const disk = {
    categories: [...base.categories, { id: 'custom-1', name: '新分类', builtin: false }],
    templates: [],
  }
  const saved = planCategoryIntent({ pending: first.pending, library: disk, name: '新分类', generateId })
  assert.equal(saved.status, 'already-saved')
  assert.equal(saved.id, 'custom-1')
  assert.equal(saved.category.name, '新分类')
  assert.equal(generated, 1)

  const renamed = planCategoryIntent({ pending: first.pending, library: base, name: '改名后的分类', generateId })
  assert.equal(renamed.status, 'new')
  assert.equal(renamed.id, 'custom-2')
  assert.equal(renamed.pending.name, '改名后的分类')
  assert.equal(generated, 2)

  // A refresh found the same name under another id: report exists, no duplicate.
  const sameNameOtherId = {
    categories: [...base.categories, { id: 'custom-other', name: '新分类', builtin: false }],
    templates: [],
  }
  const exists = planCategoryIntent({ pending: first.pending, library: sameNameOtherId, name: '新分类', generateId })
  assert.equal(exists.status, 'exists')
  assert.equal(exists.id, 'custom-other')
  assert.equal(exists.pending, null)
  assert.equal(generated, 2)
  const existsWithoutPending = planCategoryIntent({ pending: null, library: sameNameOtherId, name: '新分类', generateId })
  assert.equal(existsWithoutPending.status, 'exists')

  // The pending id was taken by a different name: that id is never duplicated.
  const idTaken = {
    categories: [...base.categories, { id: 'custom-1', name: '别的分类', builtin: false }],
    templates: [],
  }
  const clash = planCategoryIntent({ pending: first.pending, library: idTaken, name: '新分类', generateId })
  assert.equal(clash.status, 'new')
  assert.equal(clash.id, 'custom-3')
  assert.notEqual(clash.id, 'custom-1')
  assert.equal(generated, 3)

  // After cancel/clear, the next add is a new intent with a new id.
  const afterCancel = planCategoryIntent({ pending: null, library: base, name: '新分类', generateId })
  assert.equal(afterCancel.status, 'new')
  assert.notEqual(afterCancel.id, 'custom-1')
})

test('import confirmation request binds both revisions to the preview snapshot rather than a stale cached library revision', async () => {
  const { importConfirmRequest } = await loadClientInternals()
  const documentToImport = { format: 'dsh-prompt-vault-backup', formatVersion: 1 }
  const candidate = { document: documentToImport, summary: { baseRevision: 7 }, source: 'backup.json' }
  // The dialog's cached library may still say revision 3 while its preview was
  // freshly validated against revision 7.
  const cachedLibraryRevision = 3
  assert.notEqual(cachedLibraryRevision, candidate.summary.baseRevision)
  for (const mode of ['merge', 'replace']) {
    const request = importConfirmRequest(candidate, mode)
    assert.equal(request.expectedRevision, 7, mode)
    assert.equal(request.previewRevision, 7, mode)
    assert.equal(request.mode, mode)
    assert.equal(request.document, documentToImport, mode)
  }
})
