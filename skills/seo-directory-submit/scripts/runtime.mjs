import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync, writeFileSync, existsSync, renameSync, mkdtempSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const home = join(homedir(), '.seo-directory-submit')
export const catalog = JSON.parse(readFileSync(join(root, 'references/directories.json'), 'utf8'))
const lock = readFileSync(join(root, 'package-lock.json'))
const id = createHash('sha256').update(lock).digest('hex').slice(0, 20)
const cache = join(home, 'runtime-' + id)
const runtime = createRequire(join(cache, 'package.json'))

// First use only. No lifecycle hooks, global changes, unlocked versions or browser downloads.
export function prepare() {
  if (existsSync(join(cache, 'ready'))) return
  mkdirSync(home, { recursive: true, mode: 0o700 })
  const temp = mkdtempSync(join(home, 'install-'))
  try {
    writeFileSync(join(temp, 'package-lock.json'), lock)
    writeFileSync(join(temp, 'package.json'), readFileSync(join(root, 'package.json')))
    const opts = ['ci','--ignore-scripts','--no-audit','--no-fund','--no-bin-links']
    const win = process.platform === 'win32'
    const proc = spawnSync(win ? 'cmd.exe' : 'npm', win ? ['/d','/c','npm.cmd',...opts] : opts,
      { cwd: temp, timeout: 120000, windowsHide: true, stdio: 'ignore' })
    if (proc.status !== 0) throw Error('npm ci failed. Check npm, network access and the npm registry.')
    writeFileSync(join(temp,'ready'), id)
    try { renameSync(temp, cache) }
    catch (err) { if (!existsSync(join(cache, 'ready'))) throw err }
  } finally {
    if (existsSync(temp)) rmSync(temp, {recursive: true, force: true})
  }
}

export function dependency(name) {
  // Tests use the local lockfile install, never install dependencies as a test side effect.
  const req = process.env.NODE_TEST_CONTEXT ? createRequire(import.meta.url) : runtime
  return req(name)
}
