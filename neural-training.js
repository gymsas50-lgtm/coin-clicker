'use strict'
const path = require('node:path')
const { goals: { GoalNear } } = require('mineflayer-pathfinder')
const { NeuralAgent } = require('./neural-q')
const { sense, canSee } = require('./perception')
const { DiscoveryRewards, extraCandidates, executeExtra } = require('./free-actions')
const { recipeDistances, inventoryCounts, potential, encode } = require('./world-knowledge')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
function startNeuralTraining (bot) {
  const data = require('minecraft-data')(bot.version)
  let agent = new NeuralAgent(path.join(__dirname, 'neural-model.json'))
  const discovery = new DiscoveryRewards(path.join(__dirname, 'discoveries.json'))
  let freeMode = false
  let running = false, generation = 0, activeTransition = null
  const status = bot.neuralState = { running: false, model: 'own 64-32-1 tanh Q-network with ray sensors', steps: agent.steps, episodes: agent.episodes, successes: agent.successes, epsilon: agent.epsilon() }
  const save = () => { try { agent.save(); discovery.save() } catch (err) { console.error('Model save failed:', err.message) } }
  const cancelActions = () => { bot.pathfinder.setGoal(null); try { bot.stopDigging() } catch {} bot.clearControlStates(); bot.deactivateItem(); if (bot.isSleeping) bot.wake().catch(() => {}) }
  const stop = reason => { if (reason === 'dead' && activeTransition) { agent.learn(activeTransition, -10, [], true); activeTransition = null } running = false; generation++; status.running = false; status.result = reason; cancelActions(); save(); console.log('Neural training stopped:', reason) }
  const timed = async (work, milliseconds, token) => {
    let timeout
    try {
      const result = await Promise.race([work(), new Promise((resolve, reject) => { timeout = setTimeout(() => reject(Error('Action timeout')), milliseconds) })])
      if (!running || token !== generation) throw Error('Stopped')
      return result
    } catch (err) { cancelActions(); throw err } finally { clearTimeout(timeout) }
  }
  function safeBlock (block) {
    if (!block?.diggable || block.hardness < 0 || block.hardness > (freeMode ? 50 : 3) || block.boundingBox !== 'block') return false
    if (/bedrock|lava|water|fire|chest|barrel|furnace|spawner|tnt|command|portal|sand$|gravel$|anvil|sculk/.test(block.name)) return false
    if (block.position && bot.entity?.position && (freeMode ? (block.position.x === Math.floor(bot.entity.position.x) && block.position.z === Math.floor(bot.entity.position.z) && block.position.y < Math.floor(bot.entity.position.y)) : block.position.y < Math.floor(bot.entity.position.y))) return false // never dig support underneath feet
    return true
  }
  function candidates (distances, goalId) {
    try { sense(bot) } catch {}
    const all = [], counts = inventoryCounts(bot)
    const positions = bot.findBlocks({ matching: block => safeBlock(block), maxDistance: 20, count: 96 })
    const blocks = positions.map(p => bot.blockAt(p)).filter(block => block?.position && safeBlock(block) && canSee(bot, block.position.offset(.5, .5, .5), block.position)).map(block => {
      const drops = data.blocks[block.type]?.drops || []
      const itemId = [...drops].sort((a, b) => (distances.get(a) ?? 100) - (distances.get(b) ?? 100))[0]
      return { kind: 'mine', name: block.name, itemId, position: block.position, hardness: block.hardness, relevance: distances.get(itemId) ?? 100 }
    })
    blocks.sort((a, b) => a.relevance - b.relevance || a.position.distanceTo(bot.entity.position) - b.position.distanceTo(bot.entity.position))
    all.push(...blocks.slice(0, 10))
    const unrelated = blocks.slice(10); for (let i = 0; i < Math.min(3, unrelated.length); i++) all.push(unrelated[Math.floor(Math.random() * unrelated.length)])
    // Enumerate actual currently possible recipes, not a hand-written wood/plank plan.
    const outputs = Object.keys(data.recipes).map(Number).sort((a, b) => (distances.get(a) ?? 100) - (distances.get(b) ?? 100))
    if (freeMode) for (let i = outputs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [outputs[i], outputs[j]] = [outputs[j], outputs[i]] }
    let crafts = 0
    for (const id of outputs) {
      if (crafts >= 12) break
      const table = freeMode ? bot.findBlock({ matching: data.blocksByName.crafting_table.id, maxDistance: 3 }) : null
      const recipes = bot.recipesFor(id, null, 1, table)
      if (!recipes.length) continue
      const recipe = recipes[0]
      all.push({ kind: 'craft', name: data.items[id]?.name || String(id), itemId: id, recipe, table, count: recipe.result.count }); crafts++
    }
    for (const entity of Object.values(bot.entities)) {
      if (entity.name !== 'item' || entity.position.distanceTo(bot.entity.position) > 16 || !canSee(bot, entity.position.offset(0, .15, 0))) continue
      let item; try { item = entity.getDroppedItem?.() } catch {}
      all.push({ kind: 'pickup', name: item?.name || 'dropped_item', itemId: item?.type, position: entity.position.clone(), entityId: entity.id })
      if (all.filter(c => c.kind === 'pickup').length >= 5) break
    }
    for (let n = 0; n < 3; n++) {
      const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 8, p = bot.entity.position.offset(Math.round(Math.sin(a) * r), 0, Math.round(Math.cos(a) * r)).floored()
      for (let dy = 2; dy >= -2; dy--) {
        const feet = p.offset(0, dy, 0), floor = bot.blockAt(feet.offset(0, -1, 0)), low = bot.blockAt(feet), high = bot.blockAt(feet.offset(0, 1, 0))
        if (floor?.boundingBox === 'block' && low?.name === 'air' && high?.name === 'air' && !/lava|magma|cactus|campfire/.test(floor.name)) { all.push({ kind: 'explore', name: 'explore_loaded_world', position: feet }); break }
      }
    }
    if (freeMode) { const extras = extraCandidates(bot, data); all.unshift(...extras) }
    if (!all.length) all.push({ kind: 'wait', name: 'wait' })
    return all.slice(0, 52)
  }
  async function execute (action, token) {
    if (freeMode && ['look', 'eat', 'equip', 'place', 'attack', 'sleep'].includes(action.kind)) return timed(() => executeExtra(bot, action), 12000, token)
    if (action.kind === 'craft') return timed(() => bot.craft(action.recipe, 1, action.table || null), 7000, token)
    if (action.kind === 'wait') return sleep(700)
    if (action.kind === 'mine') {
      if (bot.entity.position.distanceTo(action.position) > 3.5) await timed(() => bot.pathfinder.goto(new GoalNear(action.position.x, action.position.y, action.position.z, 2)), 14000, token)
      if (!running || token !== generation) throw Error('Stopped')
      const block = bot.blockAt(action.position)
      if (!safeBlock(block)) throw Error('Block no longer safe/available')
      const tool = bot.pathfinder.bestHarvestTool(block)
      if (tool) await bot.equip(tool, 'hand')
      if (!bot.canDigBlock(block)) throw Error('Block not reachable')
      await timed(() => bot.dig(block, true), 14000, token)
      await sleep(600)
      return
    }
    const range = action.kind === 'pickup' ? 0 : 1
    await timed(() => bot.pathfinder.goto(new GoalNear(action.position.x, action.position.y, action.position.z, range)), 14000, token)
    if (action.kind === 'pickup') await sleep(600)
  }
  async function train (goalName = 'crafting_table') {
    if (running || status.busy) { console.log('Training is already running or stopping.'); return }
    if (!bot.entity?.position || !bot.blockAt(bot.entity.position.offset(0, -1, 0))) { console.log('World is not loaded yet. Wait a few seconds and type train again.'); return }
    freeMode = goalName === 'free'
    agent = new NeuralAgent(path.join(__dirname, freeMode ? 'free-neural-model.json' : 'neural-model.json'))
    status.mode = freeMode ? 'free' : 'goal'
    const goal = freeMode ? { id: -1, name: 'open_ended' } : data.itemsByName[goalName.replace(/^minecraft:/, '')]
    if (!goal) { console.log('Unknown item:', goalName); return }
    if ((inventoryCounts(bot).get(goal.id) || 0) > 0) { console.log('Goal already in inventory. Remove it before a new episode.'); return }
    const distances = recipeDistances(data, goal.id)
    running = true; status.busy = true; status.running = true; status.goal = goal.name; status.result = null
    const token = ++generation
    bot.emit('neural_training_start')
    const start = Date.now(); let totalReward = 0, lastError = null
    console.log(`NEURAL TRAINING: goal ${goal.name}. Can mine nearby blocks. Use a NEW disposable survival world. Type stop to stop.`)
    try {
      let choices = candidates(distances, goal.id)
      for (let step = 0; running && token === generation && (freeMode || (step < 80 && Date.now() - start < 480000)); step++) {
        const before = inventoryCounts(bot), oldPotential = potential(before, distances), food = bot.food || 0, health = bot.health || 0
        const features = choices.map(a => encode(bot, data, distances, goal.id, a, step))
        const decision = agent.choose(features), action = choices[decision.index], at = Date.now()
        status.action = { kind: action.kind, name: action.name, position: action.position, exploratory: decision.exploratory }
        console.log(`[NN ${agent.steps}] ${decision.exploratory ? 'explore' : 'network'}: ${action.kind} ${action.name}`)
        activeTransition = features[decision.index]
        let failed = false
        try { await execute(action, token) } catch (err) { if (!running || token !== generation) break; failed = true; lastError = err.message; console.log('Action failed:', err.message) }
        if (!running || token !== generation) break
        const after = inventoryCounts(bot), achieved = action.kind === 'craft' && action.itemId === goal.id && (after.get(goal.id) || 0) > (before.get(goal.id) || 0), dead = (bot.health || 0) <= 0
        const reward = freeMode ? discovery.reward(bot, action, before, after, failed, (Date.now() - at) / 1000, health, food) : (achieved ? 20 : 0) + 4 * (.92 * potential(after, distances) - oldPotential) - Math.min(1, (Date.now() - at) / 1000 * .04) - (failed ? .5 : 0) - Math.max(0, health - (bot.health || 0)) * .2
        const done = dead || (!freeMode && (achieved || step === 79 || Date.now() - start >= 480000))
        const next = done ? [] : candidates(distances, goal.id)
        activeTransition = null
        const loss = agent.learn(features[decision.index], reward, next.map(a => encode(bot, data, distances, goal.id, a, step + 1)), done)
        totalReward += reward
        Object.assign(status, { steps: agent.steps, epsilon: agent.epsilon(), loss, reward, totalReward, discoveryScore: discovery.score, discoveries: discovery.items.size, regions: discovery.regions.size, lastError, elapsed: (Date.now() - start) / 1000 })
        if (agent.steps % 5 === 0) save()
        if (achieved) { agent.successes++; status.result = 'goal_in_inventory'; console.log('SUCCESS: target item in inventory.'); break }
        if (dead) { status.result = 'dead'; break }
        choices = next
      }
      agent.episodes++; status.episodes = agent.episodes; status.successes = agent.successes
      status.result ||= running ? 'episode_limit' : 'stopped'
    } catch (err) { status.result = 'error'; status.lastError = err.message; console.error('Training error:', err.stack || err.message) } finally {
      activeTransition = null; running = false; status.running = false; status.busy = false; cancelActions(); save()
      console.log('Episode ended:', status.result, 'Total reward:', totalReward.toFixed(2))
    }
  }
  bot.on('death', () => { if (running) stop('dead') })
  bot.once('end', () => stop('disconnected'))
  return { train, stop, save, status, feedback: value => { if (!running || !freeMode) { console.log('Start free mode first.'); return }; discovery.manual += Math.max(-5, Math.min(5, Number(value) || 0)); console.log('Feedback queued:', discovery.manual) } }
}
module.exports = { startNeuralTraining }
