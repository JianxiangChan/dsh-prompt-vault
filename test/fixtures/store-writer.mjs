/**
 * Test-only child process: reads a temporary library, waits for a "go" line on
 * stdin, then saves a competing edit using the real Host store. Used to prove
 * the per-file lock works across separate OS processes, not just stores in one
 * process. It never touches a real DSH_HOME; the file path is supplied by the
 * parent test and lives in a temporary directory.
 */
import { createLibraryStore } from '../../index.js'

const [file, keepArg] = process.argv.slice(2)
const keep = Number(keepArg)
if (!file || !Number.isInteger(keep)) throw new Error('usage: store-writer.mjs <temp-library-file> <templates-to-keep>')

const store = createLibraryStore(file)
const base = await store.read()
const draft = structuredClone(base)
delete draft.revision
delete draft.version
draft.templates = draft.templates.slice(0, keep)

process.stdout.write('ready\n')
await new Promise(resolve => {
  process.stdin.once('data', () => resolve())
  process.stdin.resume()
})
process.stdin.destroy()

const output = { pid: process.pid }
try {
  const saved = await store.save(0, draft)
  output.first = {
    ok: true,
    revision: saved.revision,
    titles: saved.templates.map(template => template.title),
  }
} catch (error) {
  output.first = {
    ok: false,
    name: error?.name,
    code: error?.code,
    message: error?.message,
    current: error?.current
      ? { revision: error.current.revision, titles: error.current.templates.map(template => template.title) }
      : null,
  }
}
process.stdout.write(`${JSON.stringify(output)}\n`)
process.exitCode = 0
