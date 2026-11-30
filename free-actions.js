'use strict'
const fs = require('node:fs')
const { canSee } = require('./perception')
class DiscoveryRewards {
  constructor (file) {
    this.file = file; let s = {}
    try { s = JSON.parse(fs.readFileSync(file, 'utf8')) } catch {}
    this.items = new Set(s.items || []); this.recipes = new Set(s.recipes || []); this.regions = new Set(s.regions || []); this.skills = new Set(s.skills || []); this.score = Number(s.score) || 0; this.manual = 0; this.healthySeconds = Number(s.healthySeconds) || 0
  }
  reward (bot, action, before, after, failed, seconds, health, food) {
    let r = -.02 * Math.min(seconds, 30) - (failed ? .4 : 0) - Math.max(0, health - bot.health) * .3
    if (bot.health >= 16 && bot.food >= 12 && this.healthySeconds < 3600) { const alive = Math.min(seconds, 30, 3600 - this.healthySeconds); this.healthySeconds += alive; r += alive * .005 }
    for (const [id, count] of after) if (count > (before.get(id) || 0) && !this.items.has(id)) { this.items.add(id); r += 2 }
    if (!failed) {
      if (action.kind === 'craft' && !this.recipes.has(action.itemId)) { this.recipes.add(action.itemId); r += 3 }
      if (!this.skills.has(action.kind)) { this.skills.add(action.kind); r += 1 }
    }
    const p = bot.entity.position, region = `${bot.game?.dimension}:${Math.floor(p.x / 16)},${Math.floor(p.y / 16)},${Math.floor(p.z / 16)}`
    if (!this.regions.has(region)) { this.regions.add(region); r += .3 }
    // Eating reward requires actual hunger restoration; not simply calling consume.
    if (action.kind === 'eat') r += Math.max(0, bot.food - food) * .08
    r += this.manual; this.manual = 0; this.score += r
    return r
  }
  save () { fs.writeFileSync(this.file + '.tmp', JSON.stringify({ items: [...this.items], recipes: [...this.recipes], regions: [...this.regions], skills: [...this.skills], score: this.score, healthySeconds: this.healthySeconds })); fs.renameSync(this.file + '.tmp', this.file) }
}
function extraCandidates (bot, data) {
  const list = [{ kind: 'look', name: 'look_random_direction' }], eye = bot.entity.position
  for (const item of bot.inventory.items()) {
    if (data.foods?.[item.type] && bot.food < 20) list.push({ kind: 'eat', name: item.name, itemId: item.type, slot: item.slot })
    if (/_sword$|_axe$|_pickaxe$|_shovel$/.test(item.name)) list.push({ kind: 'equip', name: item.name, itemId: item.type, slot: item.slot })
  }
  for (const e of Object.values(bot.entities)) {
    if (e === bot.entity || e.type === 'player' || !['mob', 'animal', 'hostile', 'other'].includes(e.type) || e.name === 'item' || e.name === 'armor_stand') continue
    if (e.position.distanceTo(eye) <= 4 && canSee(bot, e.position.offset(0, .5, 0))) list.push({ kind: 'attack', name: e.name, position: e.position.clone(), entityId: e.id })
    if (list.filter(a => a.kind === 'attack').length >= 3) break
  }
  const beds = bot.findBlocks({ matching: b => b.name.endsWith('_bed'), maxDistance: 4, count: 2 })
  if (!bot.time.isDay) for (const p of beds) { const b = bot.blockAt(p); if (b && canSee(bot, p.offset(.5, .5, .5), p)) list.push({ kind: 'sleep', name: b.name, position: p }) }
  const blocks = bot.inventory.items().filter(i => data.blocksByName[i.name]?.boundingBox === 'block' && !/tnt|magma|command|lava/.test(i.name)).slice(0, 4)
  for (const item of blocks) {
    const base = eye.floored()
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = base.offset(dx * 2, 0, dz * 2), below = bot.blockAt(p.offset(0, -1, 0)), target = bot.blockAt(p)
      if (below?.boundingBox === 'block' && target?.name === 'air' && canSee(bot, p.offset(.5, .1, .5))) { list.push({ kind: 'place', name: item.name, itemId: item.type, slot: item.slot, position: p, reference: below.position }); break }
    }
  }
  return list
}
async function executeExtra (bot, a) {
  if (a.kind === 'look') { await bot.look(Math.random() * Math.PI * 2, (Math.random() - .5) * 1.3, true); return true }
  if (a.kind === 'eat' || a.kind === 'equip' || a.kind === 'place') {
    const item = bot.inventory.slots[a.slot]
    if (!item || item.type !== a.itemId) throw Error('Item no longer available')
    await bot.equip(item, 'hand')
    if (a.kind === 'eat') await bot.consume()
    if (a.kind === 'place') { const b = bot.blockAt(a.reference); if (!b || bot.blockAt(a.position)?.name !== 'air') throw Error('Placement changed'); await bot.placeBlock(b, a.position.minus(a.reference)) }
    return true
  }
  if (a.kind === 'attack') {
    const e = bot.entities[a.entityId]
    if (!e || e.type === 'player' || e.position.distanceTo(bot.entity.position) > 3.5 || !canSee(bot, e.position.offset(0, .5, 0))) throw Error('Mob out of reach')
    await bot.lookAt(e.position.offset(0, .5, 0)); bot.attack(e); await new Promise(resolve => setTimeout(resolve, 850)); return true
  }
  if (a.kind === 'sleep') { await bot.sleep(bot.blockAt(a.position)); return true }
  return false
}
module.exports = { DiscoveryRewards, extraCandidates, executeExtra }
