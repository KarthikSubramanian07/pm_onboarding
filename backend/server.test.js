const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const app = require('./server')

const VALID = { name: 'Desk', category: 'Furniture', quantity: 2, status: 'Available' }
let server
let url

before(async () => {
  server = app.listen(0)
  await new Promise(resolve => server.once('listening', resolve))
  url = `http://localhost:${server.address().port}/inventory`
})
after(() => server.close())

const list = async () => (await fetch(url)).json()
const post = (body, headers = { 'Content-Type': 'application/json' }) =>
  fetch(url, { method: 'POST', headers, body })

test('adds a valid item, without surrounding spaces', async () => {
  const original = await list()
  const res = await post(JSON.stringify({ ...VALID, name: '  Desk ', quantity: 0 }))
  assert.equal(res.status, 200)
  const items = await list()
  assert.equal(items.length, original.length + 1)
  assert.deepEqual(items.at(-1), { ...VALID, id: items.length, quantity: 0 })
})

test('refuses items the page cannot show', async () => {
  const original = await list()
  for (const change of [
    { name: {} }, { name: '  ' }, { name: 'x'.repeat(101) }, { category: undefined },
    { quantity: -5 }, { quantity: 1.5 }, { quantity: '3' }, { quantity: null }, { status: 'zzz' },
  ]) {
    const res = await post(JSON.stringify({ ...VALID, ...change }))
    assert.equal(res.status, 400, JSON.stringify(change))
    assert.ok((await res.json()).error)
  }
  assert.deepEqual(await list(), original)
})

test('a missing or broken body is the sender\'s mistake, and the browser may read the answer', async () => {
  for (const res of [await post(undefined, {}), await post('{broken')]) {
    assert.equal(res.status, 400)
    assert.equal(res.headers.get('access-control-allow-origin'), '*')
  }
})

test('stops growing at 500 items', async () => {
  for (let i = (await list()).length; i < 500; i++) assert.equal((await post(JSON.stringify(VALID))).status, 200)
  assert.equal((await post(JSON.stringify(VALID))).status, 409)
  assert.equal((await list()).length, 500)
})
