/**
 * Prompt Vault — Host half.
 *
 * Owns the durable library file and exposes two owner-only routes on DSH's
 * WebServer. The Client half never touches the filesystem directly.
 */
import { randomUUID } from 'node:crypto'
import { mkdir, open, readFile, rename, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  createDefaultLibrary,
  GENERAL_CATEGORY_ID,
  LIBRARY_VERSION,
  MAX_CATEGORIES,
  MAX_CATEGORY_NAME,
  MAX_CONTENT,
  MAX_DESCRIPTION,
  MAX_TAGS,
  MAX_TAG_LENGTH,
  MAX_TEMPLATES,
  MAX_TITLE,
} from './seed.js'

/** Cordis plugin name. */
export const name = 'prompt-vault'

/** The route carrier is the only Host service this plugin needs. */
export const inject = ['webServer']

/** Exact authenticated route used by the browser half. */
export const LIBRARY_ROUTE = '/prompt-vault/api/library'

/** Request bodies are small JSON documents; reject oversized payloads early. */
const MAX_BODY_BYTES = 4 * 1024 * 1024
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/

export class LibraryValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LibraryValidationError'
    this.code = 'invalid-library'
  }
}

export class LibraryConflictError extends Error {
  constructor(current) {
    super('The prompt library changed since it was read.')
    this.name = 'LibraryConflictError'
    this.code = 'conflict'
    this.current = current
  }
}

function invalid(message) {
  throw new LibraryValidationError(message)
}

/** Count user-visible characters rather than UTF-16 code units. */
function charLength(value) {
  return Array.from(value).length
}

function asRecord(value, label) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) invalid(`${label} must be an object`)
  return value
}

function asString(value, label, { max, min = 0, trim = true, allowEmpty = false } = {}) {
  if (typeof value !== 'string') invalid(`${label} must be a string`)
  const text = trim ? value.trim() : value
  if (!allowEmpty && text.trim() === '') invalid(`${label} must not be empty`)
  if (max !== undefined && charLength(text) > max) invalid(`${label} exceeds ${max} characters`)
  if (charLength(text) < min) invalid(`${label} is too short`)
  return text
}

function defaultCategoryIds() {
  return new Set(createDefaultLibrary().categories.map(category => category.id))
}

/**
 * Validate and canonicalize an untrusted library document. The returned value
 * is detached from its input; revision is owned by the store, not the caller.
 */
export function normalizeLibrary(input) {
  const raw = asRecord(input, 'library')
  if (!Array.isArray(raw.categories) || !Array.isArray(raw.templates)) {
    invalid('library.categories and library.templates must be arrays')
  }
  if (raw.categories.length > MAX_CATEGORIES) invalid(`at most ${MAX_CATEGORIES} categories are allowed`)
  if (raw.templates.length > MAX_TEMPLATES) invalid(`at most ${MAX_TEMPLATES} templates are allowed`)

  const builtinCategoryIds = defaultCategoryIds()
  const builtinTemplateIds = new Set(createDefaultLibrary().templates.map(template => template.id))
  const categories = []
  const categoryIds = new Set()
  const categoryNames = new Set()

  for (const entry of raw.categories) {
    const item = asRecord(entry, 'category')
    const id = asString(item.id, 'category.id', { max: 80, trim: false })
    if (!ID_RE.test(id)) invalid(`category id "${id}" has an unsupported format`)
    if (categoryIds.has(id)) invalid(`duplicate category id "${id}"`)
    let categoryName = asString(item.name, 'category.name', { max: MAX_CATEGORY_NAME })
    if (builtinCategoryIds.has(id)) {
      categoryName = createDefaultLibrary().categories.find(category => category.id === id).name
    }
    const folded = categoryName.toLocaleLowerCase()
    if (categoryNames.has(folded)) invalid(`duplicate category name "${categoryName}"`)
    categoryIds.add(id)
    categoryNames.add(folded)
    categories.push({ id, name: categoryName, builtin: builtinCategoryIds.has(id) })
  }

  // "general" is the permanent fallback category and is always available.
  if (!categoryIds.has(GENERAL_CATEGORY_ID)) {
    const fallback = createDefaultLibrary().categories.find(category => category.id === GENERAL_CATEGORY_ID)
    categoryIds.add(fallback.id)
    categories.push({ ...fallback })
  }

  const templates = []
  const templateIds = new Set()
  let totalCharacters = 0

  for (const entry of raw.templates) {
    const item = asRecord(entry, 'template')
    const id = asString(item.id, 'template.id', { max: 80, trim: false })
    if (!ID_RE.test(id)) invalid(`template id "${id}" has an unsupported format`)
    if (templateIds.has(id)) invalid(`duplicate template id "${id}"`)
    templateIds.add(id)

    const title = asString(item.title, 'template.title', { max: MAX_TITLE })
    const description = item.description === undefined
      ? ''
      : asString(item.description, 'template.description', { max: MAX_DESCRIPTION, allowEmpty: true })
    const content = asString(item.content, 'template.content', {
      max: MAX_CONTENT,
      trim: false,
      allowEmpty: false,
    }).replace(/\r\n?/gu, '\n')
    totalCharacters += content.length

    let categoryId = typeof item.categoryId === 'string' && categoryIds.has(item.categoryId)
      ? item.categoryId
      : GENERAL_CATEGORY_ID
    if (item.categoryId !== undefined && typeof item.categoryId !== 'string') invalid('template.categoryId must be a string')
    if (!categoryIds.has(categoryId)) categoryId = GENERAL_CATEGORY_ID

    const rawTags = item.tags === undefined ? [] : item.tags
    if (!Array.isArray(rawTags)) invalid('template.tags must be an array')
    if (rawTags.length > MAX_TAGS) invalid(`template "${title}" has too many tags`)
    const tags = []
    const tagKeys = new Set()
    for (const rawTag of rawTags) {
      const tag = asString(rawTag, 'template tag', { max: MAX_TAG_LENGTH })
      const key = tag.toLocaleLowerCase()
      if (tagKeys.has(key)) continue
      tagKeys.add(key)
      tags.push(tag)
    }
    if (tags.length > MAX_TAGS) invalid(`template "${title}" has too many tags`)

    if (item.favorite !== undefined && typeof item.favorite !== 'boolean') invalid('template.favorite must be a boolean')
    if (item.builtin !== undefined && typeof item.builtin !== 'boolean') invalid('template.builtin must be a boolean')

    templates.push({
      id,
      title,
      description,
      categoryId,
      tags,
      favorite: item.favorite === true,
      builtin: builtinTemplateIds.has(id),
      content,
    })
  }

  return { version: LIBRARY_VERSION, revision: 0, categories, templates }
}

/** Resolve the plugin-owned data file. DSH_HOME wins over ~/.dsh. */
export function resolveLibraryPath(env = process.env, home = homedir()) {
  const dshHome = typeof env.DSH_HOME === 'string' && env.DSH_HOME.trim() !== ''
    ? env.DSH_HOME
    : join(home, '.dsh')
  return join(dshHome, 'data', 'prompt-vault', 'library.json')
}

function clone(value) {
  return structuredClone(value)
}

/**
 * Durable JSON store with serialized, atomic writes and optimistic revisions.
 * Exported separately so tests can use an owned temporary file.
 */
export function createLibraryStore(file) {
  let state
  let loading
  let tail = Promise.resolve()

  async function load() {
    let text
    try {
      text = await readFile(file, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') {
        state = createDefaultLibrary()
        return state
      }
      throw error
    }
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new Error('The prompt library file is not valid JSON; it was left untouched.')
    }
    const normalized = normalizeLibrary(parsed)
    const revision = Number.isSafeInteger(parsed.revision) && parsed.revision >= 0 ? parsed.revision : 0
    state = { ...normalized, version: LIBRARY_VERSION, revision }
    return state
  }

  async function ready() {
    loading ??= load()
    await loading
    return state
  }

  async function persist(next) {
    const directory = dirname(file)
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const temporary = join(directory, `.${process.pid}.${randomUUID()}.tmp`)
    let handle
    try {
      handle = await open(temporary, 'wx', 0o600)
      await handle.writeFile(`${JSON.stringify(next, null, 2)}\n`, 'utf8')
      await handle.sync()
      await handle.close()
      handle = undefined
      await rename(temporary, file)
    } catch (error) {
      if (handle !== undefined) await handle.close().catch(() => {})
      await rm(temporary, { force: true }).catch(() => {})
      throw error
    }
  }

  function enqueue(task) {
    const run = tail.then(task, task)
    tail = run.catch(() => {})
    return run
  }

  return {
    get file() {
      return file
    },
    async read() {
      await ready()
      return clone(state)
    },
    async save(expectedRevision, library) {
      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
        invalid('expectedRevision must be a non-negative integer')
      }
      // Validate before entering the write queue so malformed requests cannot
      // change the ordering of durable writes.
      const normalized = normalizeLibrary(library)
      return enqueue(async () => {
        await ready()
        if (state.revision !== expectedRevision) throw new LibraryConflictError(clone(state))
        const next = { ...normalized, version: LIBRARY_VERSION, revision: state.revision + 1 }
        await persist(next)
        state = next
        return clone(next)
      })
    },
  }
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(payload))
}

function sendError(res, status, code, message) {
  sendJson(res, status, { ok: false, error: { code, message } })
}

async function readBoundedBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume()
      return null
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

/**
 * Register the library route. Every request requires WebServer admission and
 * an owner Peer; the browser never receives filesystem error details.
 */
export function apply(ctx) {
  const store = createLibraryStore(resolveLibraryPath())

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: LIBRARY_ROUTE,
    handler: async (req, res, peer) => {
      if (peer?.principal.kind !== 'owner') {
        sendError(res, 403, 'forbidden', 'Owner access is required.')
        return
      }

      if (req.method === 'GET') {
        try {
          sendJson(res, 200, { ok: true, library: await store.read() })
        } catch (error) {
          ctx.logger?.warn?.(`[prompt-vault] unable to read library: ${String(error)}`)
          sendError(res, 500, 'read-failed', 'The prompt library could not be read.')
        }
        return
      }

      if (req.method !== 'POST') {
        res.statusCode = 405
        res.setHeader('allow', 'GET, POST')
        res.end()
        return
      }

      const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase()
      if (essence !== 'application/json') {
        sendError(res, 415, 'unsupported-media-type', 'Content-Type must be application/json.')
        return
      }

      let text
      try {
        text = await readBoundedBody(req)
      } catch {
        sendError(res, 400, 'bad-request', 'The request body could not be read.')
        return
      }
      if (text === null) {
        sendError(res, 413, 'payload-too-large', 'The prompt library exceeds the request size limit.')
        return
      }

      let body
      try {
        body = JSON.parse(text)
      } catch {
        sendError(res, 400, 'bad-json', 'The request body is not valid JSON.')
        return
      }
      if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        sendError(res, 400, 'bad-request', 'The request body must be a JSON object.')
        return
      }

      try {
        const library = await store.save(body.expectedRevision, body.library)
        sendJson(res, 200, { ok: true, library })
      } catch (error) {
        if (error instanceof LibraryConflictError) {
          sendJson(res, 409, {
            ok: false,
            error: { code: 'conflict', message: error.message },
            library: error.current,
          })
          return
        }
        if (error instanceof LibraryValidationError) {
          sendError(res, 400, 'invalid-library', error.message)
          return
        }
        ctx.logger?.warn?.(`[prompt-vault] unable to save library: ${String(error)}`)
        sendError(res, 500, 'write-failed', 'The prompt library could not be saved. Your previous data is unchanged.')
      }
    },
  }), `prompt-vault: ${LIBRARY_ROUTE}`)
}
