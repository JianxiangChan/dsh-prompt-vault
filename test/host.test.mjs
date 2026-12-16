import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  createLibraryStore,
  LibraryConflictError,
  LibraryValidationError,
  normalizeLibrary,
  resolveLibraryPath,
} from '../index.js'
import { createDefaultLibrary } from '../seed.js'

test('built-in library is complete and internally consistent', () => {
  const library = normalizeLibrary(createDefaultLibrary())
  assert.equal(library.version, 1)
  assert.equal(library.revision, 0)
  assert.equal(library.categories.length, 7)
  assert.equal(library.templates.length, 22)
  assert.equal(new Set(library.templates.map(item => item.id)).size, library.templates.length)
  const categoryIds = new Set(library.categories.map(item => item.id))
  for (const template of library.templates) {
    assert.ok(categoryIds.has(template.categoryId), template.title)
    assert.ok(template.title.length > 0)
    assert.ok(template.description.length > 0)
    assert.ok(template.content.length > 0)
  }
  assert.equal(library.templates.filter(item => item.favorite).length, 4)
  assert.equal(library.templates.filter(item => item.builtin).length, 22)
})

test('normalization trims metadata, deduplicates tags, and falls back to general', () => {
  const library = normalizeLibrary({
    categories: [{ id: 'custom-team', name: '  团队  ', builtin: true }],
    templates: [{
      id: 'tpl-demo', title: '  标题  ', description: ' 描述 ', categoryId: 'missing',
      tags: [' 标签 ', '标签', 'Review'], favorite: true, builtin: true, content: ' A\r\nB ',
    }],
  })
  assert.deepEqual(library.categories.map(item => item.name), ['团队', '通用助手'])
  assert.equal(library.categories[0].builtin, false)
  assert.equal(library.categories[1].builtin, true)
  assert.deepEqual(library.templates[0], {
    id: 'tpl-demo', title: '标题', description: '描述', categoryId: 'general',
    tags: ['标签', 'Review'], favorite: true, builtin: false, content: ' A\nB ',
  })
})

test('normalization rejects malformed or unbounded data', () => {
  const base = { categories: [], templates: [] }
  assert.throws(() => normalizeLibrary(null), LibraryValidationError)
  assert.throws(() => normalizeLibrary({ ...base, categories: [{ id: 'bad id', name: 'x' }] }), /unsupported format/)
  assert.throws(() => normalizeLibrary({ ...base, categories: [{ id: 'a', name: '同名' }, { id: 'b', name: '同名' }] }), /duplicate category name/)
  assert.throws(() => normalizeLibrary({ ...base, categories: [{ id: 'a', name: 'a' }, { id: 'a', name: 'b' }] }), /duplicate category id/)
  assert.throws(() => normalizeLibrary({ ...base, templates: [{ id: 'x', title: ' ', content: 'ok' }] }), /title/)
  assert.throws(() => normalizeLibrary({ ...base, templates: [{ id: 'x', title: 'ok', content: ' \n ' }] }), /content/)
  assert.throws(() => normalizeLibrary({ ...base, templates: [{ id: 'x', title: 'ok', content: 'ok', tags: 'a' }] }), /tags/)
  assert.throws(() => normalizeLibrary({ ...base, templates: [{ id: 'x', title: 'ok', content: 'ok', favorite: 'yes' }] }), /favorite/)
})

test('store seeds on first read, writes atomically, and survives reopen', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'prompt-vault-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'nested', 'library.json')
  const store = createLibraryStore(file)
  const first = await store.read()
  assert.equal(first.revision, 0)
  assert.equal(first.templates.length, 22)

  const edited = structuredClone(first)
  delete edited.revision
  delete edited.version
  edited.categories.push({ id: 'custom-team', name: '团队', builtin: false })
  edited.templates.push({
    id: 'tpl-custom', title: '自定义', description: '本地保存', categoryId: 'custom-team',
    tags: ['测试'], favorite: false, builtin: false, content: '请总结：{{内容}}',
  })
  const saved = await store.save(0, edited)
  assert.equal(saved.revision, 1)
  assert.equal(saved.templates.length, 23)
  const reopened = createLibraryStore(file)
  assert.deepEqual(await reopened.read(), saved)
  const raw = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(raw.revision, 1)
  assert.equal(raw.templates.at(-1).title, '自定义')
})

test('stale revisions conflict without overwriting, and concurrent saves serialize', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'prompt-vault-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'library.json')
  const store = createLibraryStore(file)
  const first = await store.read()
  const edited = { ...first }
  delete edited.revision
  delete edited.version
  edited.templates = edited.templates.slice(0, 3)

  const results = await Promise.allSettled([store.save(0, edited), store.save(0, edited)])
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
  const rejected = results.find(result => result.status === 'rejected')
  assert.ok(rejected.reason instanceof LibraryConflictError)
  assert.equal(rejected.reason.current.revision, 1)
  assert.equal(rejected.reason.current.templates.length, 3)
  assert.equal((await store.read()).revision, 1)
  const onDisk = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(onDisk.revision, 1)

  await assert.rejects(() => store.save(0, edited), LibraryConflictError)
  assert.equal((await store.read()).revision, 1)
  const second = await store.save(1, edited)
  assert.equal(second.revision, 2)
})

test('invalid input never changes state, and an unreadable file is left untouched', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'prompt-vault-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'library.json')
  const store = createLibraryStore(file)
  await store.read()
  await assert.rejects(() => store.save(0, { categories: [], templates: [{ id: 'x', title: '', content: 'x' }] }), LibraryValidationError)
  assert.equal((await store.read()).revision, 0)
  await assert.rejects(() => store.save(-1, { categories: [], templates: [] }), LibraryValidationError)

  const corrupt = join(dir, 'corrupt.json')
  await writeFile(corrupt, '{ broken', 'utf8')
  const brokenStore = createLibraryStore(corrupt)
  await assert.rejects(() => brokenStore.read(), /not valid JSON/)
  assert.equal(await readFile(corrupt, 'utf8'), '{ broken')
})

test('data path honors DSH_HOME and falls back to ~/.dsh', () => {
  assert.equal(
    resolveLibraryPath({ DSH_HOME: 'D:\\dsh-home' }, 'C:\\Users\\demo'),
    join('D:\\dsh-home', 'data', 'prompt-vault', 'library.json'),
  )
  assert.equal(
    resolveLibraryPath({}, 'C:\\Users\\demo'),
    join('C:\\Users\\demo', '.dsh', 'data', 'prompt-vault', 'library.json'),
  )
})
