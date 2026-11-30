'use strict'
const fs = require('node:fs')
const path = require('node:path')
const PROFILES = [
  { id: 'walk', label: 'Walking and ordinary jumps', sprint: false, parkour: false },
  { id: 'run', label: 'Running and ordinary jumps', sprint: true, parkour: false },
  { id: 'parkour', label: 'Running with parkour jumps', sprint: true, parkour: true }
]
class RouteLearning {
  constructor (file = path.join(__dirname, 'route-experience.json'), random = Math.random) {
    this.file = file; this.random = random
    this.data = { version: 1, episodes: 0, contexts: {}, recent: [] }
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (saved.version === 1 && saved.contexts && typeof saved.contexts === 'object') this.data = saved
    } catch {}
  }

  context (from, to, dimension) {
    const horizontal = Math.hypot(to.x - from.x, to.z - from.z)
    const elevation = to.y - from.y
    return `${dimension || 'world'}|${horizontal < 8 ? 'near' : horizontal < 24 ? 'medium' : 'far'}|${elevation > 2 ? 'up' : elevation < -2 ? 'down' : 'level'}`
  }

  choose (context) {
    const table = this.data.contexts[context] || {}
    const untried = PROFILES.filter(p => !table[p.id]?.trials)
    if (untried.length) return { ...untried[0], reason: 'trying an untested strategy' }
    if (this.random() < 0.15) return { ...PROFILES[Math.floor(this.random() * PROFILES.length)], reason: 'exploring (15%)' }
    const best = [...PROFILES].sort((a, b) => table[b.id].meanReward - table[a.id].meanReward)[0]
    return { ...best, reason: 'best measured reward for this task type' }
  }

  record (context, profile, outcome) {
    const seconds = Math.max(0, outcome.seconds || 0), damage = Math.max(0, outcome.damage || 0)
    // No reward for jumping in place. A success bonus, then time and damage costs.
    const reward = (outcome.success ? 100 : -60) - Math.min(180, seconds * 2) - Math.min(80, damage * 4)
    const table = this.data.contexts[context] ||= {}
    const row = table[profile] ||= { trials: 0, successes: 0, meanReward: 0, meanSeconds: 0 }
    row.trials++; if (outcome.success) row.successes++
    row.meanReward += (reward - row.meanReward) / row.trials
    row.meanSeconds += (seconds - row.meanSeconds) / row.trials
    this.data.episodes++
    this.data.recent.push({ context, profile, ...outcome, reward, date: new Date().toISOString() })
    this.data.recent = this.data.recent.slice(-30)
    const entries = Object.entries(this.data.contexts)
    if (entries.length > 100) this.data.contexts = Object.fromEntries(entries.slice(-100))
    const temp = this.file + '.tmp'
    try { fs.writeFileSync(temp, JSON.stringify(this.data, null, 2)); fs.renameSync(temp, this.file) } catch (err) { console.error('Experience save failed:', err.message) }
    return reward
  }
}
module.exports = { RouteLearning, PROFILES }
