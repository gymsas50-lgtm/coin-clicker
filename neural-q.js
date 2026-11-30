'use strict'
// Our own trainable MLP: action-value network, replay, target network, Huber SGD.
// No pretrained model or fixed sequence of Minecraft actions.
const fs = require('node:fs')
const INPUT = 64, HIDDEN = 32
class Network {
  constructor (saved) {
    const random = scale => (Math.random() * 2 - 1) * scale
    this.w = saved?.w ? Float64Array.from(saved.w) : Float64Array.from({ length: INPUT * HIDDEN }, () => random(Math.sqrt(2 / INPUT)))
    if (saved?.w?.length === 52 * HIDDEN) {
      this.w = new Float64Array(INPUT * HIDDEN)
      for (let j = 0; j < HIDDEN; j++) for (let i = 0; i < 52; i++) this.w[j * INPUT + i] = saved.w[j * 52 + i]
    }
    this.b = saved?.b ? Float64Array.from(saved.b) : new Float64Array(HIDDEN)
    this.v = saved?.v ? Float64Array.from(saved.v) : Float64Array.from({ length: HIDDEN }, () => random(Math.sqrt(2 / HIDDEN)))
    this.c = saved?.c || 0
    if (this.w.length !== INPUT * HIDDEN || this.b.length !== HIDDEN || this.v.length !== HIDDEN || ![...this.w, ...this.b, ...this.v, this.c].every(Number.isFinite)) throw Error('Invalid neural model')
  }
  forward (x) {
    const h = new Float64Array(HIDDEN)
    for (let j = 0; j < HIDDEN; j++) { let sum = this.b[j]; for (let i = 0; i < INPUT; i++) sum += this.w[j * INPUT + i] * x[i]; h[j] = Math.tanh(sum) }
    let q = this.c; for (let j = 0; j < HIDDEN; j++) q += this.v[j] * h[j]
    return { h, q }
  }
  predict (x) { return this.forward(x).q }
  fit (x, target, rate = 0.001) {
    const { h, q } = this.forward(x), error = Math.max(-1, Math.min(1, q - target))
    for (let j = 0; j < HIDDEN; j++) {
      const gradient = error * this.v[j] * (1 - h[j] * h[j])
      for (let i = 0; i < INPUT; i++) this.w[j * INPUT + i] -= rate * gradient * x[i]
      this.b[j] -= rate * gradient; this.v[j] -= rate * error * h[j]
    }
    this.c -= rate * error
    return Math.abs(q - target)
  }
  export () { return { input: INPUT, w: Array.from(this.w), b: Array.from(this.b), v: Array.from(this.v), c: this.c } }
}
class NeuralAgent {
  constructor (file) {
    this.file = file; this.steps = 0; this.episodes = 0; this.successes = 0; this.replay = []
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (saved.version !== 1) throw Error('Model version mismatch')
      this.net = new Network(saved.network)
      this.steps = Math.max(0, saved.steps | 0); this.episodes = Math.max(0, saved.episodes | 0); this.successes = Math.max(0, saved.successes | 0)
      this.replay = (saved.replay || []).filter(t => t.x?.length === INPUT && t.x.every(Number.isFinite) && Number.isFinite(t.r) && Array.isArray(t.next) && t.next.every(x => x.length === INPUT && x.every(Number.isFinite))).slice(-300)
    } catch { this.net = new Network() }
    this.target = new Network(this.net.export())
  }
  epsilon () { return Math.max(.12, .95 * Math.exp(-this.steps / 500)) }
  choose (features) {
    const exploratory = Math.random() < this.epsilon()
    if (exploratory) return { index: Math.floor(Math.random() * features.length), exploratory }
    const values = features.map(x => this.net.predict(x))
    return { index: values.indexOf(Math.max(...values)), exploratory }
  }
  learn (x, r, next, done) {
    this.replay.push({ x, r, next, done }); if (this.replay.length > 1500) this.replay.shift()
    this.steps++; let loss = 0
    for (let i = 0; i < Math.min(24, this.replay.length); i++) {
      const t = this.replay[Math.floor(Math.random() * this.replay.length)]
      const future = t.done || !t.next.length ? 0 : Math.max(...t.next.map(v => this.target.predict(v)))
      loss += this.net.fit(t.x, Math.max(-30, Math.min(30, t.r + .92 * future)))
    }
    if (this.steps % 60 === 0) this.target = new Network(this.net.export())
    return loss / Math.min(24, this.replay.length)
  }
  save () {
    const data = { version: 1, steps: this.steps, episodes: this.episodes, successes: this.successes, network: this.net.export(), replay: this.replay.slice(-300) }
    fs.writeFileSync(this.file + '.tmp', JSON.stringify(data)); fs.renameSync(this.file + '.tmp', this.file)
  }
}
module.exports = { Network, NeuralAgent, INPUT }
