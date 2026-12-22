const test = require('node:test')
const assert = require('node:assert/strict')
const { createBank } = require('./bank')
test('session, owner, boundaries and invalid data', async () => {
  const api = createBank()
  assert.equal((await api('GET','/health'))[1].status,'UP')
  assert.equal((await api('POST','/session',{},'{}'))[0],400)
  const [code, { token }] = await api('POST','/session',{},'{"user":"demo01"}')
  assert.equal(code, 200)
  const headers = { authorization: 'Bearer ' + token }
  assert.equal((await api('GET','/history'))[0],401)
  for (const n of [0, 1, 1000, 1001]) {
    const [status, data] = await api('GET','/history?size='+n,headers)
    if (n === 0 || n === 1001) assert.equal(status,400)
    else {
      assert.equal(data.owner,'demo01')
      assert.equal(data.items.length,n)
      assert.equal(data.count,n)
    }
  }
})
test('reject overload, recover and allow exactly one claim', async () => {
  const api = createBank()
  const history = () => api('GET','/history',{authorization:'Bearer lab-demo20'})
  const results = await Promise.all(Array.from({length:10}, history))
  assert.equal(results.filter(([code])=>code===503).length,2)
  assert.equal((await history())[0],200)
  const claims = await Promise.all(Array.from({length:5},()=>api('POST','/claim')))
  assert.deepEqual(claims.map(r=>r[0]).sort(),[201,409,409,409,409])
  assert.equal((await api('GET','/stats'))[1].claims,1)
})
