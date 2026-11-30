'use strict'
const RANGE = 24, YAW_OFFSETS = [-45, -22.5, 0, 22.5, 45], PITCH_OFFSETS = [-22.5, 0, 22.5]
function eyePosition (bot) { return bot.entity.position.offset(0, Math.min(1.62, (bot.entity.height || 1.8) * .9), 0) }
function direction (bot, yawOffset = 0, pitchOffset = 0) {
  const yaw = bot.entity.yaw + yawOffset * Math.PI / 180, pitch = Math.max(-1.55, Math.min(1.55, bot.entity.pitch + pitchOffset * Math.PI / 180))
  return bot.entity.position.clone().set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
}
function sense (bot) {
  const eye = eyePosition(bot), rays = []
  for (const pitch of PITCH_OFFSETS) for (const yaw of YAW_OFFSETS) {
    const dir = direction(bot, yaw, pitch), hit = bot.world.raycast(eye, dir, RANGE), end = hit?.intersect || eye.plus(dir.scaled(RANGE))
    rays.push({ yawOffset: yaw, pitchOffset: pitch, distance: Math.min(RANGE, eye.distanceTo(end)), block: hit?.name || null, end: { x: end.x, y: end.y, z: end.z } })
  }
  const snapshot = { range: RANGE, rays, updatedAt: Date.now() }
  bot.perceptionState = snapshot
  return snapshot
}
function canSee (bot, point, targetBlock = null) {
  const eye = eyePosition(bot), delta = point.minus(eye), distance = delta.norm()
  if (distance < .01) return true
  if (distance > RANGE) return false
  const dir = delta.scaled(1 / distance), forward = direction(bot)
  if (dir.dot(forward) < Math.cos(Math.PI / 4)) return false
  const hit = bot.world.raycast(eye, dir, distance)
  if (!hit) return true
  if (targetBlock && hit.position?.equals(targetBlock)) return true
  return !!hit.intersect && hit.intersect.distanceTo(eye) >= distance - .15
}
function features (bot) {
  const sensor = bot.perceptionState
  if (!sensor || Date.now() - sensor.updatedAt > 500) { try { sense(bot) } catch {} }
  const rays = bot.perceptionState?.rays || []
  // 3 row averages + 5 horizontal rays + 3 column averages + closest obstacle.
  const normalized = rays.map(r => r.distance / RANGE), result = []
  for (let row = 0; row < 3; row++) result.push(normalized.length ? normalized.slice(row * 5, row * 5 + 5).reduce((a, b) => a + b, 0) / 5 : 0)
  for (let col = 0; col < 5; col++) result.push(normalized[5 + col] || 0)
  for (const col of [0, 2, 4]) result.push(normalized.length ? (normalized[col] + normalized[5 + col] + normalized[10 + col]) / 3 : 0)
  result.push(normalized.length ? Math.min(...normalized) : 0)
  return result
}
module.exports = { sense, canSee, eyePosition, features, RANGE }
