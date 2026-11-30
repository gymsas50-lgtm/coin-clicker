'use strict'

async function main () {
  if (Number(process.versions.node.split('.')[0]) < 22) {
    throw new Error('Install Node.js 22 or newer from https://nodejs.org/')
  }
  const answer = process.argv[2] || '25565'
  if (!/^\d+$/.test(answer.trim())) throw new Error('Port must be a number from 1 to 65535.')
  const port = Number(answer.trim())
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be a number from 1 to 65535.')
  console.log('Kiker version:', require('./package.json').version)
  const mineflayer = require('mineflayer')
  console.log(`Connecting Kiker to 127.0.0.1:${port}, Minecraft Java 1.21.1...`)
  const bot = mineflayer.createBot({
    host: '127.0.0.1', port, username: 'Kiker', auth: 'offline',
    version: '1.21.1', hideErrors: false
  })
  let vision, trainer, controls
  bot.once('spawn', () => {
    require('./navigation').startNavigation(bot)
    trainer = require('./neural-training').startNeuralTraining(bot)
    controls = require('node:readline').createInterface({ input: process.stdin, output: process.stdout })
    controls.on('line', line => {
      const [command, goal] = line.trim().split(/\s+/)
      if (command === 'free') trainer.train('free')
      else if (command === '+' || command === '-') trainer.feedback(command === '+' ? 1 : -1)
      else if (command === 'train') trainer.train(goal || 'crafting_table')
      else if (command === 'stop') trainer.stop('user')
      else if (command === 'status') console.log(JSON.stringify(trainer.status, null, 2))
      else console.log('Commands: free, +, -, train [item_name], stop, status. Use train only in a new disposable world.')
    })
    controls.on('SIGINT', () => process.emit('SIGINT'))
    console.log('Neural controls: free = open-ended learning; + / - = feedback; train = start crafting_table task; stop = halt; status = progress. Training is OFF until train.')
    try {
      require('prismarine-viewer').mineflayer(bot, { firstPerson: true, viewDistance: 4, port: { port: 3007, host: '127.0.0.1' } })
      vision = require('./vision').startVision(bot)
    } catch (err) { console.error('Viewer startup failed:', err.message) }
  })
  bot.on('spawn', () => {
    bot.clearControlStates()
    console.log('Kiker spawned. Blaze rod right-click navigation enabled via Kiker Bridge. Training starts only with train or free. Free mode can attack mobs.')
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
  bot.on('end', reason => { if (vision) vision.stop(); if (controls) controls.close(); console.log('Disconnected:', reason) })
  let stopping = false
  process.on('SIGINT', () => {
    if (stopping) return process.exit(0)
    stopping = true
    if (trainer) trainer.stop('shutdown')
    bot.quit('Kiker stopped')
    setTimeout(() => process.exit(0), 1200).unref()
  })
}
main().catch(err => { console.error(err.message); process.exitCode = 1 })
