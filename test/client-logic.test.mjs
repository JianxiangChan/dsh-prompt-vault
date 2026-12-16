import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import vm from 'node:vm'

async function loadClientInternals() {
  const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')
  let definition
  const sandbox = {
    window: { __ModuleLoader__: { load(value) { definition = value } } },
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: callback => setTimeout(callback, 0),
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
