import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const mode = process.argv[2]
const backend = process.env.LMOR_BACKEND_CONTEXT || './backend'
const frontendOrigin = 'evans2101/l-mor'
const backendOrigin = 'evans2101/l-mor-be'

function git(cwd, args) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    timeout: 30000,
  })
  return {
    ok: result.status === 0,
    output: result.stdout?.trim() ?? '',
    error: result.stderr?.trim(),
  }
}

function origin(cwd, repo) {
  const result = git(cwd, ['remote', 'get-url', 'origin'])
  if (
    !result.ok ||
    ![
      `https://github.com/${repo}`,
      `git@github.com:${repo}`,
      `ssh://git@github.com/${repo}`,
    ].includes(result.output.replace(/\.git$/, ''))
  ) {
    throw new Error(`Jalankan di checkout Git dari ${repo}.`)
  }
}

function rebuild() {
  const result = spawnSync(process.execPath, ['scripts/docker-local.mjs'], {
    stdio: 'inherit',
  })
  if (result.status !== 0)
    throw new Error('Stack gagal dibangun. Periksa status Docker Desktop.')
}

function sync(cwd, expected) {
  origin(cwd, expected)
  const branch = git(cwd, ['symbolic-ref', '--short', 'HEAD']).output
  if (!branch)
    throw new Error(`Checkout ${expected} harus berada di sebuah branch.`)
  if (git(cwd, ['status', '--porcelain']).output)
    throw new Error(
      `Simpan perubahan lokal di ${expected} sebelum sinkronisasi.`,
    )
  const before = git(cwd, ['rev-parse', 'HEAD']).output
  const fetch = git(cwd, ['fetch', 'origin', branch])
  if (!fetch.ok)
    throw new Error(fetch.error || `Fetch gagal untuk ${expected}.`)
  const after = git(cwd, ['rev-parse', 'FETCH_HEAD']).output
  if (
    before !== after &&
    git(cwd, ['merge-base', '--is-ancestor', after, before]).ok
  ) {
    const push = git(cwd, ['push', 'origin', `HEAD:refs/heads/${branch}`])
    if (!push.ok) throw new Error(push.error || `Push gagal untuk ${expected}.`)
  } else if (before !== after) {
    const merge = git(cwd, ['merge', '--ff-only', 'FETCH_HEAD'])
    if (!merge.ok)
      throw new Error(merge.error || `Fast-forward gagal untuk ${expected}.`)
  }
  return git(cwd, ['rev-parse', 'HEAD']).output
}

origin('.', frontendOrigin)
if (mode === 'setup') {
  const hooks = git('.', ['config', '--get', 'core.hooksPath']).output
  if (hooks && hooks !== '.githooks')
    throw new Error(`Git sudah memakai hook di ${hooks}.`)
  if (!git('.', ['config', '--local', 'core.hooksPath', '.githooks']).ok)
    process.exit(1)
  console.log('Push otomatis aktif setelah commit frontend.')
} else if (mode === 'docker') {
  if (!existsSync(backend + '/.git')) rebuild()
  let running
  let lastError
  for (;;) {
    try {
      const next = [
        sync('.', frontendOrigin),
        sync(backend, backendOrigin),
      ].join(':')
      if (next !== running) {
        rebuild()
        running = next
      }
      lastError = undefined
    } catch (error) {
      if (lastError !== error.message) console.error(error.message)
      lastError = error.message
    }
    await delay(20000)
  }
} else {
  throw new Error('Gunakan setup atau docker.')
}
