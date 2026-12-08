import { randomBytes } from 'node:crypto'
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { spawnSync } from 'node:child_process'

function base32(bytes) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0,
    buffer = 0,
    encoded = ''
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte
    bits += 8
    while (bits >= 5) {
      bits -= 5
      encoded += alphabet[(buffer >> bits) & 31]
    }
  }
  return encoded
}
const backendPath = process.env.LMOR_BACKEND_CONTEXT || './backend'
if (
  !process.argv.includes('--prepare') &&
  !existsSync(backendPath + '/go.mod')
) {
  const result = spawnSync(
    'git',
    ['clone', 'https://github.com/evans2101/l-mor-be.git', backendPath],
    { stdio: 'inherit' },
  )
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
mkdirSync('.runtime', { recursive: true, mode: 0o700 })
try {
  writeFileSync(
    '.runtime/docker.env',
    [
      'APP_ORIGIN=http://localhost:5183',
      'LMOR_ADMIN_EMAIL=admin@lmor.local',
      `LMOR_ADMIN_PASSWORD=${randomBytes(30).toString('base64url')}`,
      `LMOR_ADMIN_TOTP=${base32(randomBytes(20))}`,
      `LMOR_DATA_KEY=${randomBytes(32).toString('hex')}`,
      'LMOR_SEED_STOCK=15',
      '',
    ].join('\n'),
    { flag: 'wx', mode: 0o600 },
  )
  console.log('Kredensial lokal dibuat di .runtime/docker.env.')
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
for (const key of ['POSTGRES_PASSWORD', 'LMOR_POSTGRES_ADMIN_PASSWORD']) {
  if (
    !new RegExp(`^${key}=`, 'm').test(
      readFileSync('.runtime/docker.env', 'utf8'),
    )
  ) {
    appendFileSync(
      '.runtime/docker.env',
      `\n${key}=${randomBytes(32).toString('hex')}\n`,
    )
  }
}
if (!process.argv.includes('--prepare')) {
  const compose = ['compose', '--env-file', '.runtime/docker.env']
  const result = spawnSync(
    'docker',
    [...compose, 'up', '--build', '-d', '--wait'],
    { stdio: 'inherit' },
  )
  if (result.error) throw result.error
  if (result.status === 1) {
    spawnSync(
      'docker',
      [...compose, 'logs', '--no-color', '--tail=35', 'api', 'db', 'app'],
      {
        stdio: 'inherit',
      },
    )
  }
  process.exitCode = result.status ?? 1
}
