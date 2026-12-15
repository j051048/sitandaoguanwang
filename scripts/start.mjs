import { spawn } from 'node:child_process'
import { startNotificationScheduler } from './notification-scheduler.mjs'
import { startPublishScheduler } from './publish-scheduler.mjs'

process.env.NODE_ENV = 'production'
const args = process.argv.slice(2)
const portFlag = args.findIndex(arg => arg === '--port' || arg === '-p')
const port = portFlag >= 0 ? args[portFlag + 1] : process.env.PORT || '3000'
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error('Invalid server port')
// 容器内必须监听 0.0.0.0，否则 Traefik/Coolify 代理连不进来；本机默认仍绑回环。
// 只读 HOST，不读 HOSTNAME —— Docker 会把 HOSTNAME 设成容器 ID。
const host = process.env.HOST || '127.0.0.1'
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', host, ...args], { stdio: 'inherit', windowsHide: true, env: process.env })
const stopScheduler = startNotificationScheduler(`http://127.0.0.1:${port}`)
const stopPublisher = startPublishScheduler(`http://127.0.0.1:${port}`)
let stopping = false
function stop() { if (stopping) return; stopping = true; stopScheduler(); stopPublisher(); server.kill() }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
server.on('error', error => { stopScheduler(); stopPublisher(); console.error(error.message); process.exitCode = 1 })
server.on('exit', code => { stopScheduler(); stopPublisher(); process.exitCode = code ?? 0 })
