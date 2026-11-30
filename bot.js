'use strict'
const readline = require('node:readline/promises')
const { stdin, stdout } = require('node:process')

async function main () {
  if (Number(process.versions.node.split('.')[0]) < 22) {
    throw new Error('Install Node.js 22 or newer from https://nodejs.org/')
  }
  const rl = readline.createInterface({ input: stdin, output: stdout })
  let port
  try {
    const answer = process.argv[2] || await rl.question('Minecraft LAN port: ')
    if (!/^\d+$/.test(answer.trim())) throw new Error('Port must be a number from 1 to 65535.')
    port = Number(answer.trim())
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be a number from 1 to 65535.')
  } finally {
    rl.close()
  }
  const mineflayer = require('mineflayer')
  console.log(`Connecting Kiker to 127.0.0.1:${port}, Minecraft Java 1.21.1...`)
  const bot = mineflayer.createBot({
    host: '127.0.0.1', port, username: 'Kiker', auth: 'offline',
    version: '1.21.1', hideErrors: false
  })
  let vision
  bot.once('spawn', () => {
    try {
      require('prismarine-viewer').mineflayer(bot, { firstPerson: true, viewDistance: 4, port: { port: 3007, host: '127.0.0.1' } })
      vision = require('./vision').startVision(bot)
    } catch (err) { console.error('Viewer startup failed:', err.message) }
  })
  bot.on('spawn', () => {
    bot.clearControlStates()
    console.log('Kiker spawned. No movement, attacks, chat or learning enabled.')
    console.log('Keep this window open. Press Ctrl+C to disconnect.')
  })
  bot.on('kicked', reason => {
    console.error('Kicked:', typeof reason === 'string' ? reason : JSON.stringify(reason, null, 2))
  })
  bot.on('error', err => {
    console.error('Connection error:', err.message)
    if (err.code === 'ECONNREFUSED') console.error('Open your world to LAN and enter its current port.')
    process.exitCode = 1
  })
  bot.on('end', reason => { if (vision) vision.stop(); console.log('Disconnected:', reason) })
  let stopping = false
  process.on('SIGINT', () => {
    if (stopping) return process.exit(0)
    stopping = true
    bot.quit('Kiker stopped')
    setTimeout(() => process.exit(0), 1200).unref()
  })
}
main().catch(err => { console.error(err.message); process.exitCode = 1 })
