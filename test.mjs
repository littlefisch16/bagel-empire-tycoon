import assert from 'node:assert/strict'
import * as G from './sim.js'
import { World } from './world.js'
import { Group } from './three.module.min.js'
let seed = 135
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
globalThis.document = {
  createElement() {
    return { remove() {} }
  },
  querySelector() {
    return { append() {} }
  },
}
let s = G.fresh(),
  b = G.shop(s)
assert.equal(G.buy(s, 'city', 1), false)
assert.equal(G.buy(s, 'build', 0), true)
assert.equal(G.buy(s, 'build', 0), false)
assert.equal(s.wallet, 825)
let test = G.serve(s, { type: 0, threshold: 1.32, wait: 0, patience: 10 })
assert.equal(test.n - test.net, b.cost)
assert.equal(test.net, G.collect(s))
s.prices = s.prices.map((n) => n * 12)
assert(G.serve(s, G.guest(s)).lost)
s.prices = G.base.slice()
s.promo[0][4] = true
s.promo[5][4] = true
for (let k = 0; k < 100; k++) {
  G.bake(s)
  G.serve(s, G.guest(s))
}
assert(b.coupons > 0)
assert.equal(b.coupons, s.promo[0][5] * 330)
assert.equal(b.discount, s.promo[0][5] * 150)
assert(G.collect(s) > 0)
assert(G.buy(s, 'hire', 0))
assert(G.auto(s))
assert.equal(G.offline(s, s.stamp + 5000), 0)
let cp = structuredClone(s)
assert.equal(G.offline(s, s.stamp + 20e6), G.offline(cp, cp.stamp + 40e6))
assert.equal(b.stock, cp.stores[0].stock)
for (let i = 0; i < G.events.length; i++) {
  G.trigger(s, i)
  for (let k = 0; k < 42; k++) G.tick(s)
  assert.equal(s.active, -1)
}
assert(G.buy(s, 'train', 0))
assert(G.buy(s, 'promote', 0))
assert.deepEqual(s, G.restore(JSON.stringify(s)))
assert.throws(() => G.restore('{}'))
assert.throws(() => G.restore(JSON.stringify({ ...s, at: 100 })))
s.wallet = 2e11
assert(G.buy(s, 'city', 1))
let old = b.revenue
for (let n = 0; n < 180; n++) G.tick(s)
assert(b.revenue > old)
assert(G.buy(s, 'city', 2))
for (let k in G.builds) assert(G.buy(s, 'build', +k))
for (let k in G.ventures) assert(G.buy(s, 'biz', +k))
assert(G.corporate(s) > 0)
G.tick(s)
assert.deepEqual(G.restore(JSON.stringify(s)), s)
let reborn = G.rebirth(s)
assert.equal(reborn.prestige, 1)
assert.equal(G.mult(reborn), 1.5)
assert.equal(reborn.stores.length, 1)
console.log(
  'PASS · ledger, prices, coupon math, automation, offline cap, events, training, saves, all cities, ventures, rebirth',
)
function simulator(s) {
  let w = Object.create(World.prototype)
  Object.assign(w, {
    s,
    b: G.shop(s),
    i: s.at,
    moving: new Group(),
    guests: [],
    tables: [
      [-4, 3],
      [4, 3],
    ],
    spawnClock: 0,
    serviceClock: 0,
    feedback: () => {},
  })
  w.spawn(-2, 1.36, 1)
  w.spawn(-2, 2.975, 2)
  return w
}
let w = simulator(G.fresh()),
  first = w.ready()
assert(first)
w.checkout(first)
let ate = false
for (let j = 0; j < 275; j++) {
  w.customers(0.08, j * 0.08)
  if (first.phase === 'eat') ate = true
}
assert(ate)
assert(!w.guests.includes(first))
assert(w.ready())
console.log('PASS · physical queue, service, dining and exit')
s = G.fresh()
s.wallet = 1e7
G.buy(s, 'hire', 0)
G.buy(s, 'build', 0)
G.buy(s, 'build', 2)
w = simulator(s)
for (let k = 0; k < 2400; k++) {
  w.customers(0.1, 0.1 * k)
  if (k % 10 === 0) G.tick(s)
}
assert(G.shop(s).sold > 35)
assert(w.guests.length < 18)
console.log('PASS · 4 minutes of automated service sold', G.shop(s).sold, 'bagels')
s = G.fresh()
s.wallet = 1e12
for (let i = 0; i < 3; i++) {
  if (i) G.buy(s, 'city', i)
  for (let j = 0; j < 10; j++) G.buy(s, 'hire', j)
  for (let k = 0; k < 12; k++) G.buy(s, 'build', k)
  w = simulator(s)
  let start = G.shop(s).revenue,
    departures = 0
  for (let k = 0; k < 6000; k++) {
    w.customers(0.1, 0.1 * k)
    if (k % 10 === 0) G.tick(s)
  }
  let rate = (G.shop(s).revenue - start) / 600
  assert(rate > 1000)
  assert(w.guests.length < 26)
  console.log(
    'PASS ·',
    G.cities[i],
    '10-minute stress test',
    G.cash(rate) + '/s',
    G.shop(s).sold,
    'sold,',
    G.shop(s).lost,
    'walkouts',
  )
}
