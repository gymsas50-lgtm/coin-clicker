'use strict'
const { INPUT } = require('./neural-q')
const { features: visionFeatures } = require('./perception')
function ingredientIds (recipe) {
  const raw = recipe.ingredients || (recipe.inShape || []).flat()
  return raw.map(i => typeof i === 'number' ? i : i?.id).filter(i => Number.isInteger(i) && i >= 0)
}
function recipeDistances (data, goalId) {
  const distance = new Map([[goalId, 0]]), queue = [goalId]
  while (queue.length && distance.size < 2000) {
    const id = queue.shift(), depth = distance.get(id)
    if (depth >= 7) continue
    for (const recipe of data.recipes[id] || []) for (const ingredient of ingredientIds(recipe)) {
      if (!distance.has(ingredient)) { distance.set(ingredient, depth + 1); queue.push(ingredient) }
    }
  }
  return distance
}
function hash (name) { let h = 2166136261; for (const c of String(name)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
function inventoryCounts (bot) {
  const counts = new Map()
  for (const item of bot.inventory.items()) counts.set(item.type, (counts.get(item.type) || 0) + item.count)
  return counts
}
function potential (counts, distances) {
  let value = 0
  for (const [id, count] of counts) {
    const d = distances.get(id)
    if (d !== undefined) value = Math.max(value, (1 / (d + 1)) * Math.min(1, count / (d === 0 ? 1 : 4)))
  }
  return value
}
function encode (bot, data, distances, goal, candidate, step) {
  const x = Array(INPUT).fill(0), counts = inventoryCounts(bot)
  x[0] = (bot.health || 0) / 20; x[1] = (bot.food || 0) / 20; x[2] = Math.min(1, step / 80); x[3] = potential(counts, distances)
  let total = 0
  for (const [id, count] of counts) { const name = data.items[id]?.name || id; x[4 + hash(name) % 16] += Math.min(1, count / 16) / 4; total += count }
  for (let i = 4; i < 20; i++) x[i] = Math.min(1, x[i])
  const kind = ['mine', 'craft', 'pickup', 'explore', 'wait'].indexOf(candidate.kind); x[20 + Math.max(0, kind)] = 1
  const h = hash(candidate.kind + ":" + candidate.name)
  for (let i = 0; i < 16; i++) x[25 + i] = ((h >>> i) & 1) ? .5 : -.5
  const d = distances.get(candidate.itemId); x[41] = d === undefined ? 0 : 1 / (1 + d)
  x[42] = Math.min(1, (counts.get(candidate.itemId) || 0) / 16)
  const delta = candidate.position?.minus(bot.entity.position)
  x[43] = delta ? Math.max(-1, Math.min(1, delta.x / 24)) : 0
  x[44] = delta ? Math.max(-1, Math.min(1, delta.y / 12)) : 0
  x[45] = delta ? Math.max(-1, Math.min(1, delta.z / 24)) : 0
  x[46] = delta ? Math.min(1, delta.norm() / 24) : 0
  x[47] = Math.min(1, (candidate.hardness || 0) / 5)
  x[48] = Math.min(1, total / 128); x[49] = candidate.itemId === goal ? 1 : 0; x[50] = candidate.kind === 'craft' ? Math.min(1, (candidate.count || 1) / 4) : 0; x[51] = 1
  const sensors = visionFeatures(bot); for (let i = 0; i < 12; i++) x[52 + i] = sensors[i]
  return x
}
module.exports = { ingredientIds, recipeDistances, inventoryCounts, potential, encode }
