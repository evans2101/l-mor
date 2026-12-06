import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { parseArgs } from 'node:util'

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { port: { type: 'string', default: '5173' } },
})
const [mode] = positionals
const repo =
  /^((https:\/\/github\.com\/)|(git@github\.com:)|(ssh:\/\/git@github\.com\/))evans2101\/l-mor(?:\.git)?\/?$/
const git = (...args) =>
  spawnSync('git', args, {
    encoding: 'utf8',
    timeout: 30000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  })
const output = (...args) => {
  const result = git(...args)
  if (result.status !== 0)
    throw new Error(result.stderr?.trim() || `git ${args[0]} gagal.`)
  return result.stdout.trim()
}
const origin = output('remote', 'get-url', '--push', 'origin')
if (!repo.test(origin))
  throw new Error('Origin push harus mengarah ke evans2101/l-mor.')

if (mode === 'setup') {
  const current = git('config', '--get', 'core.hooksPath').stdout.trim()
  if (current && current !== '.githooks')
    throw new Error(`Hooks Git sudah terpasang di ${current}.`)
  output('config', '--local', 'core.hooksPath', '.githooks')
  console.log('Push otomatis aktif setiap commit lokal.')
  process.exit(0)
}
if (mode !== 'dev') throw new Error('Gunakan setup atau dev.')
if (!/^[1-9]\d{0,4}$/.test(values.port) || Number(values.port) > 65535) {
  throw new Error('Port harus antara 1 dan 65535.')
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
let server
let stopping = false
let previousStatus
function report(message) {
  if (message && message !== previousStatus) console.log(message)
  previousStatus = message
}
function startServer() {
  const child = spawn(
    process.execPath,
    [
      'node_modules/next/dist/bin/next',
      'dev',
      '--hostname',
      '127.0.0.1',
      '--port',
      values.port,
    ],
    { stdio: 'inherit' },
  )
  child.once('exit', (code) => {
    if (server === child && !stopping) {
      stopping = true
      process.exitCode = code || 1
    }
  })
  return child
}
async function stopServer() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return
  const current = server
  server = undefined
  await new Promise((resolve) => {
    current.once('exit', resolve)
    current.kill('SIGTERM')
  })
}
async function runInstall() {
  const args = existsSync('package-lock.json')
    ? ['ci', '--no-audit', '--no-fund']
    : ['install', '--no-package-lock', '--no-audit', '--no-fund']
  const child = spawn(npm, args, { stdio: 'inherit' })
  return new Promise((resolve) => {
    child.once('error', () => resolve(false))
    child.once('exit', (code) => resolve(code === 0))
  })
}
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    stopping = true
    void stopServer()
  })
}

async function sync() {
  const branch = git('symbolic-ref', '--quiet', '--short', 'HEAD').stdout.trim()
  if (!branch) return 'Sinkronisasi menunggu cabang lokal aktif.'
  const remote = `refs/remotes/origin/${branch}`
  const fetched = git(
    'fetch',
    '--quiet',
    'origin',
    `refs/heads/${branch}:${remote}`,
  )
  if (fetched.status !== 0)
    return 'Fetch GitHub gagal. Commit lokal tetap tersedia.'
  const head = output('rev-parse', 'HEAD')
  const latest = output('rev-parse', remote)
  if (head === latest) return ''
  if (git('merge-base', '--is-ancestor', latest, head).status === 0) {
    return git('push', 'origin', `HEAD:refs/heads/${branch}`).status === 0
      ? 'Commit lokal terkirim ke GitHub.'
      : 'Push gagal. Periksa koneksi atau izin GitHub.'
  }
  if (git('merge-base', '--is-ancestor', head, latest).status !== 0) {
    return 'Cabang lokal dan GitHub berbeda riwayat. Selesaikan merge sebelum sinkronisasi.'
  }
  const dirty = output('status', '--porcelain')
  const dependencies = output(
    'diff',
    '--name-only',
    head,
    latest,
    '--',
    'package.json',
    'package-lock.json',
  )
  if (dirty) {
    const targetTree = output('rev-parse', latest + '^{tree}')
    const stagedTree = output('write-tree')
    const unstaged = output('diff', '--name-only')
    const untracked = output('ls-files', '--others', '--exclude-standard')
    if (stagedTree !== targetTree || unstaged || untracked) {
      return 'GitHub punya update. Sinkronisasi menunggu perubahan lokal selesai.'
    }
    // The staged tree already equals the verified remote tree. Only advance Git metadata.
    output('reset', '--mixed', latest)
  } else {
    output('merge', '--ff-only', latest)
  }
  if (dependencies) {
    await stopServer()
    if (!(await runInstall())) {
      stopping = true
      process.exitCode = 1
      return 'Instalasi dependensi gagal setelah sinkronisasi.'
    }
    if (!stopping) server = startServer()
  }
  return 'Update GitHub sudah ditarik ke localhost.'
}

function installedNext() {
  try {
    return JSON.parse(readFileSync('node_modules/next/package.json', 'utf8'))
      .version
  } catch {
    return undefined
  }
}
const requiredNext = JSON.parse(readFileSync('package.json', 'utf8'))
  .dependencies.next
if (
  installedNext() !== requiredNext &&
  (!(await runInstall()) || installedNext() !== requiredNext)
) {
  throw new Error(`Next.js ${requiredNext} belum dapat dipasang.`)
}
server = startServer()
while (!stopping) {
  try {
    report(await sync())
  } catch (error) {
    report(error.message)
  }
  if (!stopping) await delay(20000)
}
