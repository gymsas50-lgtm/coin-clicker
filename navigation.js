'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { pathfinder, Movements, goals: { GoalBlock } } = require('mineflayer-pathfinder')
function startNavigation (bot) {
  bot.loadPlugin(pathfinder)
  const moves = new Movements(bot)
  moves.canDig = false
  moves.allow1by1towers = false
  moves.allowFreeMotion = false
  moves.allowParkour = true
  moves.allowSprinting = true
  moves.allowEntityDetection = true
  moves.maxDropDown = 2
  moves.infiniteLiquidDropdownDistance = false
  moves.scafoldingBlocks = []
  moves.liquidCost = 10
  // A* may explore long detours and ascending jump routes without changing blocks.
  bot.pathfinder.setMovements(moves)
  bot.pathfinder.thinkTimeout = 15000
  bot.pathfinder.tickTimeout = 30
  const scoreFile = path.join(__dirname, 'learning-score.json')
  const stats = { points: 0, jumps: 0, goals: 0 }
  try { const saved = JSON.parse(fs.readFileSync(scoreFile, 'utf8')); for (const key of Object.keys(stats)) if (Number.isSafeInteger(saved[key]) && saved[key] >= 0) stats[key] = saved[key] } catch {}
  let bridgeRoutes = false
  const sendRoute = text => { if (bridgeRoutes) bot.chat('/kiker_route ' + text) }
  let selected = null, route = [], wasGrounded = !!bot.entity.onGround, jumpAt = 0
  const nav = bot.navigationState = { status: 'idle', target: null, route: [], ...stats }
  const reward = (kind, amount) => {
    stats.points += amount; stats[kind]++; Object.assign(nav, stats)
    try { fs.writeFileSync(scoreFile, JSON.stringify(stats, null, 2)) } catch (err) { console.error('Score save failed:', err.message) }
    console.log(`Reward +${amount}; total ${stats.points}; jumps ${stats.jumps}; targets ${stats.goals}`)
  }
  const paint = () => {
    if (bot.viewer) {
      if (route.length) bot.viewer.drawLine('planned-path', route.map(p => bot.entity.position.clone().set(p.x + 0.5, p.y + 0.12, p.z + 0.5)), 0x49ed91)
      else bot.viewer.erase('planned-path')
    }
    if (!selected || !route.length) return
    let closest = 0, best = Infinity
    for (let i = 0; i < route.length; i++) { const d = bot.entity.position.distanceTo(route[i]); if (d < best) { best = d; closest = i } }
    const nodes = route.slice(closest, closest + 12)
    let message = ''
    for (const p of nodes) { const item = `${Math.floor(p.x)},${Math.floor(p.y)},${Math.floor(p.z)};`; if (message.length + item.length > 245) break; message += item }
    if (nodes.length) sendRoute(message)
  }
  bot.on('messagestr', (message, position) => {
    if (position !== 'system') return
    if (message === '[KIKER_BRIDGE_V2]') { bridgeRoutes = true; return }
    const match = /^\[KIKER_PATH_V1\] (-?\d+) (-?\d+) (-?\d+)$/.exec(message)
    if (!match) return
    const [x, y, z] = match.slice(1).map(Number)
    if (![x, y, z].every(Number.isSafeInteger) || Math.abs(x) > 30000000 || Math.abs(z) > 30000000 || y < -64 || y > 319) return
    const point = bot.entity.position.clone().set(x, y, z)
    if (!bot.blockAt(point)) { nav.status = 'target_not_loaded'; console.log('Target chunk is not loaded. Choose a nearer block.'); return }
    let target = null
    // Select top of the clicked block even when it is far above the bot.
    for (const offset of [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
      const feet = point.offset(...offset), floor = bot.blockAt(feet.offset(0, -1, 0)), low = bot.blockAt(feet), high = bot.blockAt(feet.offset(0, 1, 0))
      if (floor && low && high && floor.boundingBox === 'block' && low.boundingBox === 'empty' && high.boundingBox === 'empty' && !/lava|fire|water/.test(low.name) && !/lava|fire|magma|cactus|campfire/.test(floor.name)) { target = feet; break }
    }
    if (!target) { nav.status = 'no_safe_standing_place'; console.log('No safe standing place on or beside that block.'); return }
    selected = target; route = []; nav.target = { x: target.x, y: target.y, z: target.z }; nav.route = []; nav.status = 'searching'
    sendRoute('clear')
    console.log(`Searching walk/jump route to ${target.x}, ${target.y}, ${target.z}, including upward detours.`)
    bot.pathfinder.setGoal(new GoalBlock(target.x, target.y, target.z))
  })
  bot.on('physicsTick', () => {
    const grounded = !!bot.entity.onGround
    if (selected && wasGrounded && !grounded && bot.controlState.jump && bot.entity.velocity.y > 0.05 && Date.now() - jumpAt > 350) {
      jumpAt = Date.now(); reward('jumps', 1)
    }
    wasGrounded = grounded
  })
  bot.on('goal_reached', () => {
    if (selected) reward('goals', 10)
    selected = null; route = []; nav.route = []; nav.target = null; nav.status = 'reached'; sendRoute('clear'); paint()
  })
  bot.on('path_update', result => {
    route = (result.path || []).map(p => ({ x: p.x, y: p.y, z: p.z }))
    nav.route = route; nav.status = result.status
    if (result.status === 'noPath') console.log('No safe reachable route. A sheer wall requires steps or building, which is disabled.')
    if (result.status === 'timeout') console.log('Path search timed out; try a nearer intermediate point.')
    paint()
    if (bot.viewer) { if (route.length) bot.viewer.drawLine('planned-path', route.map(p => bot.entity.position.clone().set(p.x + .5, p.y + .12, p.z + .5)), 0x49ed91); else bot.viewer.erase('planned-path') }
  })
  const timer = setInterval(paint, 750)
  bot.on('death', () => { selected = null; route = []; nav.route = []; nav.target = null; nav.status = 'dead'; bot.pathfinder.setGoal(null); bot.clearControlStates(); sendRoute('clear') })
  bot.once('end', () => clearInterval(timer))
}
module.exports = { startNavigation }
