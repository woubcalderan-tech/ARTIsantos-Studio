import assert from 'node:assert/strict'
import { loadEnvFile } from 'node:process'

loadEnvFile('.env.local')
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
assert.ok(url === 'https://vjgtuxvvoliazdqaqszc.supabase.co', 'Expected the designated staging URL.')
assert.ok(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key ?? ''), 'A publishable API key is required.')

async function read(path, apiKey) {
  return fetch(url + path, { headers: { apikey: apiKey }, signal: AbortSignal.timeout(15_000), redirect: 'error' })
}

const settings = await read('/auth/v1/settings', key)
assert.equal(settings.status, 200, 'The public project settings request must succeed.')
console.log('Staging public project settings: HTTP 200')

const dataPath = '/rest/v1/s1_connectivity_probe?select=*&limit=0'
const data = await read(dataPath, key)
assert.equal(data.status, 404, 'The schema-free probe table should be absent.')
assert.equal((await data.json()).code, 'PGRST205', 'Expected a PostgREST schema-cache response.')
console.log('Staging Data API: HTTP 404 PGRST205 (expected for the absent probe table)')

const rejected = await read(dataPath, 'sb_publishable_invalid')
assert.equal(rejected.status, 401, 'The gateway must reject an invalid key.')
console.log('Staging invalid-key control: HTTP 401')
