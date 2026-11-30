'use strict'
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
  moves.scafoldingBlocks = []
  moves.liquidCost = 10
  bot.pathfinder.setMovements(moves)
  bot.pathfinder.thinkTimeout = 5000
  bot.pathfinder.tickTimeout = 30
  let selected = null
  bot.on('messagestr', (message, position) => {
    // Only bridge system messages, never user chat commands.
    if (position !== 'system') return
    const match = /^\[KIKER_PATH_V1\] (-?\d+) (-?\d+) (-?\d+)$/.exec(message)
    if (!match) return
    const [x, y, z] = match.slice(1).map(Number)
    if (![x, y, z].every(Number.isSafeInteger) || Math.abs(x) > 30000000 || Math.abs(z) > 30000000 || y < -64 || y > 319) return
    const point = bot.entity.position.clone().set(x, y, z)
    const block = bot.blockAt(point)
    if (!block) { console.log('Target chunk is not loaded for Kiker. Choose a nearer block.'); return }
    let target = null
    // Prefer standing on the selected block; only accept clear space with solid footing.
    for (const offset of [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
      const feet = point.offset(...offset), floor = bot.blockAt(feet.offset(0, -1, 0)), low = bot.blockAt(feet), high = bot.blockAt(feet.offset(0, 1, 0))
      if (floor && low && high && floor.boundingBox === 'block' && low.boundingBox === 'empty' && high.boundingBox === 'empty' && !/lava|fire|water/.test(low.name) && !/lava|fire|magma|cactus|campfire/.test(floor.name)) { target = feet; break }
    }
    if (!target) { console.log('No safe standing place on or beside that block.'); return }
    selected = target
    console.log(`Walking to ${target.x}, ${target.y}, ${target.z}; safe movement, no digging/building.`)
    bot.pathfinder.setGoal(new GoalBlock(target.x, target.y, target.z))
  })
  bot.on('goal_reached', () => { if (selected) console.log('Kiker reached the target.'); selected = null })
  bot.on('path_update', result => { if (result.status === 'noPath') console.log('No reachable route found. Select another block.'); })
  bot.on('death', () => { selected = null; bot.pathfinder.setGoal(null); bot.clearControlStates() })
}
module.exports = { startNavigation }
