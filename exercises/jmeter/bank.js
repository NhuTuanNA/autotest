// Local training simulator. The demo tokens carry no real credentials.
const http = require('node:http')
const { setTimeout: sleep } = require('node:timers/promises')

function createBank(mode = 'normal') {
  let active = 0, peak = 0, rejected = 0, calls = 0, claims = 0
  const start = Date.now()
  return async function bank(method, path, headers = {}, body = '') {
    let url
    try { url = new URL(path, 'http://localhost') } catch { return [400,{error:'bad_url'}] }
    const { pathname, searchParams } = url
    if (method === 'GET' && pathname === '/health') return [200, { status: 'UP', mode }]
    if (method === 'GET' && pathname === '/stats') {
      return [200, { mode, active, peak, rejected, calls, claims,
        uptimeSec: Math.floor((Date.now() - start) / 1000),
        rssMB: Math.round(process.memoryUsage().rss / 1048576) }]
    }
    if (method === 'POST' && pathname === '/claim') {
      await sleep(40)
      if (claims) return [409, { result: 'already_claimed' }]
      claims++
      return [201, { result: 'created' }]
    }
    if (method === 'POST' && pathname === '/session') {
      let user
      try { user = JSON.parse(body).user } catch { return [400, { error: 'bad_json' }] }
      if (!/^demo(0[1-9]|1[0-9]|20)$/.test(user)) return [400, { error: 'bad_user' }]
      await sleep(20)
      return [200, { token: 'lab-' + user }]
    }
    if (method !== 'GET' || pathname !== '/history') return [404, { error: 'not_found' }]
    const user = /^Bearer lab-(demo(?:0[1-9]|1[0-9]|20))$/.exec(headers.authorization)?.[1]
    if (!user) return [401, { error: 'session_required' }]
    const size = Number(searchParams.get('size') ?? 10)
    if (!Number.isInteger(size) || size < 1 || size > 1000) return [400, { error: 'invalid_size' }]
    calls++
    if (active >= 8) {
      rejected++
      await sleep(50)
      return [503, { error: 'busy' }]
    }
    active++
    peak = Math.max(peak, active)
    try {
      const extra = mode === 'slow' ? 250 : mode === 'drift' ? Math.min(500, Math.floor(calls / 100) * 15) : 0
      await sleep(70 + Math.ceil(size / 5) + 45 * Math.max(0, active - 3) + extra)
      const items = Array.from({ length: size }, (_, i) => ({ id: user + '-' + (i + 1), amount: i + 10 }))
      return [200, { owner: user, count: size, items }]
    } finally { active-- }
  }
}

module.exports = { createBank }
if (require.main === module) {
  const mode = process.argv[2] || 'normal'
  if (!['normal', 'slow', 'drift'].includes(mode)) throw Error('Use normal, slow or drift')
  const handle = createBank(mode)
  const { allowed } = require('./network')
  const hosts = ['127.0.0.1']
  const ip = process.argv[3]
  if (ip && ip !== hosts[0]) {
    if (!allowed(ip)) throw Error('Use a private IPv4 address')
    hosts.push(ip)
  }
  const respond = async (req, res) => {
    if (!hosts.includes(req.headers.host?.split(':')[0])) return res.writeHead(403).end()
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 1024) return res.writeHead(413).end()
    }
    const [code, data] = await handle(req.method, req.url, req.headers, body)
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(data))
  }
  for (const host of hosts) {
    http.createServer(respond).listen(18080, host, () => console.log(mode, 'http://' + host + ':18080/health'))
  }
}
