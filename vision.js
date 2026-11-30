'use strict'
const http = require('node:http')
const { sense, eyePosition } = require('./perception')

function observe (bot) {
  const eye = eyePosition(bot)
  const sensor = sense(bot)
  const yaw = bot.entity.yaw, pitch = bot.entity.pitch
  const forward = { x: -Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) }
  const visible = []
  for (const entity of Object.values(bot.entities)) {
    if (entity.id === bot.entity.id) continue
    const target = entity.position.offset(0, (entity.height || 1) * 0.5, 0)
    const delta = target.minus(eye), distance = delta.norm()
    if (distance < 0.01 || distance > 24) continue
    const direction = delta.scaled(1 / distance)
    if (direction.x * forward.x + direction.y * forward.y + direction.z * forward.z < Math.cos(Math.PI / 4)) continue
    const obstruction = bot.world.raycast(eye, direction, distance)
    if (obstruction && obstruction.intersect && obstruction.intersect.distanceTo(eye) < distance - 0.15) continue
    visible.push({ name: entity.username || entity.displayName || entity.name || entity.type, distance: Number(distance.toFixed(1)), id: entity.id })
  }
  const block = bot.blockAtCursor(6)
  return { sight: sensor, neural: bot.neuralState || null, navigation: bot.navigationState || null, time: new Date().toISOString(), position: bot.entity.position, yaw, pitch, lookingAt: block ? { name: block.name, position: block.position } : null, visible: visible.sort((a, b) => a.distance - b.distance), note: 'Geometric perception: 90 degree cone, range 24, centre-point ray test. Not image understanding.' }
}

function startVision (bot) {
  let snapshot = {}, lastError = null
  const timer = setInterval(() => {
    try { snapshot = observe(bot); lastError = null } catch (err) { lastError = err.message }
  }, 250)
  const server = http.createServer((req, res) => {
    if (req.url === '/api/vision') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({ ...snapshot, error: lastError }))
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>Kiker — зрение</title><style>body{margin:0;background:#141b22;color:#e4eef7;font:15px Arial}header{padding:16px}main{display:grid;grid-template-columns:3fr 1fr;height:82vh}iframe{width:100%;height:100%;border:0;background:#202d39}aside{padding:16px;overflow:auto}pre{white-space:pre-wrap}a{color:#88cef9}</style><header><b>Kiker — вид от первого лица</b> · <a href="http://127.0.0.1:3007" target="_blank">Открыть обзор отдельно</a><p>Камера следует взгляду бота. Обучение запускается командой train в окне START.bat; stop — остановка.</p></header><main><iframe src="http://127.0.0.1:3007"></iframe><aside><h3>Обучение и маршрут</h3><p>neural — нейросеть, действие, награда, ошибка обучения и цель. navigation — маршрут.</p><pre id="data">Загрузка…</pre></aside></main><script>async function refresh(){try{const d=await(await fetch('/api/vision')).json();document.querySelector('#data').textContent=JSON.stringify(d,null,2)}catch{} }setInterval(refresh,500);refresh();</script></html>`)
  })
  server.on('error', err => console.error('Vision dashboard error:', err.message))
  server.listen(3008, '127.0.0.1', () => console.log('Open bot view: http://127.0.0.1:3008'))
  const stop = () => { clearInterval(timer); server.close(); if (bot.viewer) bot.viewer.close() }
  return { stop, snapshot: () => snapshot }
}
module.exports = { startVision, observe }
