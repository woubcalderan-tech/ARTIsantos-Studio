import { spawn } from 'node:child_process'
import process from 'node:process'

const apps = ['storefront', 'admin'].map((application) =>
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--config', 'vite.' + application + '.config.ts',
    '--mode', application], { stdio: 'inherit' }))
let stopping = false

function stop(code) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  for (const app of apps) if (app.exitCode === null) app.kill()
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
for (const app of apps) {
  app.on('error', (error) => { console.error(error.message); stop(1) })
  app.on('exit', (code) => stop(code ?? 1))
}
