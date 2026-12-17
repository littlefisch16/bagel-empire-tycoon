// All ledger amounts are integer cents. One business day lasts eight minutes.
export const cities = ['Madison, WI', 'New Jersey', 'New York City']
export const land = [0, 7549238, 143789261]
export const items = [
  'Plain bagel',
  'Everything bagel',
  'Cream cheese',
  'Extra cream cheese',
  'Slicing fee',
  'Toasting fee',
  'Napkin',
  'Premium napkin',
  'Water cup',
  'Extra seasoning',
  'Wi-Fi access',
  'Chair rental',
  'Priority ordering',
  'Premium bagel',
]
export const base = [437, 683, 247, 391, 73, 128, 42, 167, 119, 83, 236, 97, 782, 5042]
export const builds = [
  ['Dough conveyor', 4217, 'Mix and bake 1 bagel every 3 seconds.'],
  ['Second register', 13261, 'Speed up checkout and attract more guests.'],
  ['Auto collect', 29472, 'Deposit every sale directly into cash.'],
  ['Schmear dispenser', 51243, 'Sell more cream cheese and improve ratings.'],
  ['Ordering kiosk', 103619, 'Customers check themselves out.'],
  ['Cafe seating', 184291, 'Upgrade furniture and draw in larger groups.'],
  ['Deli expansion', 361435, 'Widen the shop, add tables and increase foot traffic.'],
  ['Industrial oven', 839217, 'Bake large batches and fill wholesale orders.'],
  ['Test kitchen', 1443591, 'Open a new production room and double group sizes.'],
  ['Drive-through', 3566512, 'Serve carloads at the side window.', 1],
  ['Delivery fleet', 9141683, 'Double order sizes with delivery vans.', 1],
  ['Production floor', 27894219, 'Open another floor of automated ovens.', 2],
]
export const roles = [
  ['Cashier', 8743, 7, 'Checks out customers automatically.'],
  ['Bagel baker', 14227, 8, 'Bakes extra bagels while you work.'],
  ['Cream cheese specialist', 32817, 11, 'Upsells extra schmear.'],
  ['Coupon salesperson', 47142, 13, 'Gets more customers to buy promotions.'],
  ['Janitor', 65379, 14, 'Improves the shop rating.'],
  ['Security guard', 98143, 18, 'Keeps impatient guests in line longer.'],
  ['Delivery driver', 154927, 24, 'Wins bulk orders and earns delivery tips.'],
  ['Restaurant manager', 307291, 33, 'Runs checkout, collections and guest service.'],
  ['Accountant', 567393, 41, 'Reduces ingredient and payroll costs.'],
  ['Regional manager', 1261537, 52, 'Boosts orders across all locations.'],
]
export const team = ['Nina', 'Ezra', 'Val', 'Theo', 'Dani', 'Ari', 'June', 'Max', 'Jo', 'Rae']
export const promos = [
  ['Pay to save', 283, 150, 'fixed'],
  ['Five percent club', 492, 5, 'percent'],
  ['Second bagel pass', 0, 0, 'second'],
  ['Browse the deals', 83, 0, 'browse'],
  ['Coupon subscription', 1937, 10, 'percent'],
  ['Processing fee', 47, 0, 'fee'],
  ['Coupon protection', 182, 0, 'fee'],
]
export const ventures = [
  ['Corporate HQ', 250000073, 48753, 'Earn management fees from every branch.'],
  ['Luxury truffle bagels', 524567899, 103294, 'Adds a chef’s tasting menu to your flagship.'],
  ['Private vans', 1334567801, 204698, 'Ship VIP breakfast boxes around the city.'],
  ['Franchise network', 2876543261, 556712, 'Collect royalties from partner delis.'],
  ['Recipe research', 5834567338, 1283934, 'License your secret dough recipe.'],
  ['Bagel factory', 12224567893, 2541931, 'Supply grocers across the country.'],
  ['Commercial real estate', 25098765432, 5416743, 'Collect rent on deli storefronts.'],
  ['International shipping', 45456789231, 12223378, 'Fulfill worldwide orders around the clock.'],
]
export const events = [
  ['Cream cheese shortage', 'Extra cheese costs twice as much to source.'],
  ['Viral review', 'Double the foot traffic.'],
  ['Bagel festival', 'Groups are twice as large.'],
  ['Oven jam', 'Production falls by half. Bake a batch to repair it.'],
  ['Rival deli opens', 'Fewer visitors and tougher price comparisons.'],
  ['Celebrity visit', 'VIP guests order premium bagels.'],
  ['Catering rush', 'Triple order sizes while supplies last.'],
  ['Health inspection', 'A janitor earns you a ratings bonus. Otherwise patience drops.'],
  ['Staff walkout', 'Employees slow down. Give someone a break to end it.'],
  ['Rush hour', 'Customers arrive twice as quickly.'],
  ['Inflation', 'Ingredient costs rise 40%.'],
  ['Coupon glitch', 'Every discount is applied twice.'],
  ['Tax bill', 'The city takes 4.17% of available cash.'],
  ['Lake effect storm', 'Half as many walk-ins. Delivery orders triple.'],
]
export const types = [
  'Student',
  'Bargain hunter',
  'Tourist',
  'Regular',
  'In a hurry',
  'Big spender',
  'Influencer',
  'Food critic',
  'Celebrity',
]
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export const cash = (n) =>
  (n < 0 ? '−' : '') +
  '$' +
  (Math.abs(n) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const short = (n) =>
  Math.abs(n) < 1e7
    ? cash(n)
    : '$' + (n / 100).toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })
export const pick = (a) => a[Math.floor(Math.random() * a.length)]
export const day = (s) => Math.floor(s.time / 480) + 1
export function fresh(prestige = 0, records = [], badges = []) {
  return {
    version: 1,
    stamp: Date.now(),
    time: 0,
    wallet: 5042,
    at: 0,
    prices: [...base],
    promo: promos.map((a) => [...a, false, 0, 0]),
    active: -1,
    duration: 0,
    next: 97,
    prestige,
    records,
    badges,
    ventures: [],
    spent: 0,
    stores: [branch(0)],
    log: [],
    history: [],
    sec: 0,
    orders: 0,
    missions: 0,
  }
}
function branch(i) {
  return {
    till: 0,
    revenue: 0,
    cost: 0,
    wages: 0,
    sold: 0,
    lost: 0,
    discount: 0,
    coupons: 0,
    rating: 92,
    today: 0,
    stock: [12, 100, 500][i],
    staff: {},
    built: [],
    kitchen: 0,
    queueTime: 0,
    earned: 0,
  }
}
export const shop = (s) => s.stores[s.at]
export const has = (b, i) => b.built.includes(i)
export const sum = (s, k) => s.stores.reduce((n, b) => n + b[k], 0)
export const worth = (s) => s.wallet + sum(s, 'till') + s.spent
export const mult = (s) => 1 + s.prestige * 0.5
export const corporate = (s) => s.ventures.reduce((n, i) => n + ventures[i][2], 0) * mult(s)
export const eff = (b, i, s) => {
  let e = b.staff[i]
  return e
    ? (1 + e.level * 0.28 + Math.min(1, e.xp / 1600) * 0.45 + e.rank * 0.45) *
        (0.62 + e.mood * 0.0045) *
        (s.active === 8 ? 0.22 : 1)
    : 0
}
export const salary = (b, i, s) =>
  Math.round(
    roles[i][2] *
      (1 + b.staff[i].rank * 0.35 + b.staff[i].level * 0.08) *
      Math.max(0.55, 1 - eff(b, 8, s) * 0.09),
  )
export const auto = (s, b = shop(s)) => !!(b.staff[0] || b.staff[7] || has(b, 4))
export const capacity = (b, i) => [5, 8, 11][i] + (has(b, 6) ? 3 : 0)
export const size = (s, b, i) =>
  Math.max(
    1,
    Math.floor(
      [1, 5, 34][i] *
        (has(b, 5) ? 1.8 : 1) *
        (has(b, 6) ? 1.55 : 1) *
        (has(b, 7) ? 2 : 1) *
        (has(b, 8) ? 2 : 1) *
        (has(b, 9) ? 1.55 : 1) *
        (has(b, 10) ? 2 : 1) *
        (has(b, 11) ? 2.5 : 1) *
        (1 + 0.38 * eff(b, 6, s) + 0.22 * s.stores.reduce((v, k) => v + eff(k, 9, s), 0)) *
        (s.active === 2 ? 2 : s.active === 6 || (s.active === 13 && b.staff[6]) ? 3 : 1),
    ),
  )
export const pace = (s, b, i) =>
  clamp(
    ((4.5 - i * 0.55) /
      (1 +
        Number(has(b, 1)) * 0.32 +
        Number(has(b, 4)) * 0.33 +
        Number(has(b, 6)) * 0.43 +
        Number(has(b, 9)) * 0.38 +
        eff(b, 7, s) * 0.12)) *
      (s.active === 1 || s.active === 9 ? 0.5 : s.active === 4 ? 1.55 : s.active === 13 ? 2 : 1) *
      clamp(1.38 - b.rating * 0.005, 0.85, 1.45),
    1.05,
    8,
  )
export const service = (s, b) =>
  2.8 / (0.65 + eff(b, 0, s) + eff(b, 7, s) * 0.45 + Number(has(b, 1)) * 0.42 + Number(has(b, 4)))
export const cap = (b, i) =>
  [30, 220, 1600][i] * (has(b, 6) ? 3 : 1) * (has(b, 7) ? 5 : 1) * (has(b, 11) ? 3 : 1)
export const production = (s, b, i) =>
  [1, 5, 34][i] *
  ((i === 2 ? 1 : i === 1 ? 0.29 : 0.1) +
    (has(b, 0) ? 0.34 : 0) +
    eff(b, 1, s) * 0.47 +
    (has(b, 7) ? 4 : 0) +
    (has(b, 8) ? 6 : 0) +
    (has(b, 9) ? 5 : 0) +
    (has(b, 10) ? 14 : 0) +
    (has(b, 11) ? 52 : 0)) *
  (s.active === 3 ? 0.5 : 1)
export const training = (e) => Math.round(43783 * 1.65 ** e.level)
export const promote = (e) => Math.round(79365 * 2.2 ** e.rank)
export function collect(s, b = shop(s)) {
  let n = b.till
  s.wallet += n
  b.till = 0
  return n
}
export function pay(s, n) {
  if (n > s.wallet || !Number.isSafeInteger(n) || n < 0) return false
  s.wallet -= n
  s.spent += n
  return true
}
export function buy(s, kind, i) {
  let b = shop(s)
  if (kind === 'build' && builds[i] && !has(b, i) && s.at >= (builds[i][3] || 0) && pay(s, builds[i][1])) {
    b.built.push(i)
    if (i === 2) collect(s)
    return true
  }
  if (kind === 'hire' && roles[i] && !b.staff[i] && pay(s, roles[i][1])) {
    b.staff[i] = { mood: 100, xp: 0, level: 0, rank: 0 }
    if (i === 7) collect(s)
    return true
  }
  if (kind === 'city' && i === s.stores.length && i < 3 && pay(s, land[i])) {
    s.stores.push(branch(i))
    s.at = i
    return true
  }
  if (
    kind === 'biz' &&
    s.stores.length === 3 &&
    ventures[i] &&
    !s.ventures.includes(i) &&
    pay(s, ventures[i][1])
  ) {
    s.ventures.push(i)
    return true
  }
  let e = b.staff[i]
  if (e && kind === 'train' && e.level < 5 && pay(s, training(e))) {
    e.level++
    e.mood = 100
    return true
  }
  if (e && kind === 'promote' && e.rank < 3 && e.xp >= 120 * (1 + e.rank) && pay(s, promote(e))) {
    e.rank++
    e.mood = 100
    return true
  }
  if (e && kind === 'break') {
    e.mood = 100
    if (s.active === 8) s.active = -1
    return true
  }
  return false
}
export function bake(s) {
  let b = shop(s),
    old = b.stock
  b.stock = Math.min(cap(b, s.at), b.stock + Math.max([6, 30, 200][s.at], size(s, b, s.at) * 4))
  if (s.active === 3) s.active = -1
  return b.stock - old
}
export function guest(s, i = s.at) {
  const type = s.active === 5 || (i === 2 && Math.random() < 0.055) ? 8 : Math.floor(Math.random() * 8)
  return {
    type,
    wait: 0,
    patience: (type === 4 ? 13 : type === 3 ? 42 : 27) + Math.random() * 12,
    threshold: 0.83 + Math.random() * 0.65 + [0, -0.1, 0.22, 0.12, 0.1, 0.74, 0.19, -0.04, 0.95][type],
  }
}
export const patience = (g, s, b) => g.patience + eff(b, 5, s) * 13 - (s.active === 7 && !b.staff[4] ? 8 : 0)
export function lost(s, g, b = shop(s), expensive = false) {
  b.lost++
  b.rating = clamp(b.rating - (g.type === 7 ? 5 : 1.7), 25, 100)
  let message = expensive
    ? pick(['I’ll try the deli next door.', 'That costs HOW much?', 'I’m leaving a one-star review.'])
    : pick(['My lunch break is over!', 'I can’t wait all day.', 'I have a class in five minutes!'])
  if (b === shop(s)) record(s, types[g.type], message, 0)
  return { lost: true, message }
}
function record(s, name, message, total) {
  s.log.unshift([name, message, total, s.at])
  if (s.log.length > 12) s.log.pop()
}
export function serve(s, g, i = s.at) {
  let b = s.stores[i],
    rnd = Math.random,
    quality =
      0.06 * eff(b, 4, s) +
      0.045 * eff(b, 2, s) +
      0.04 * Number(has(b, 3)) +
      0.05 * Number(has(b, 5)) +
      (s.active === 7 && b.staff[4] ? 0.12 : 0)
  let premium =
    g.type === 8 || (g.type === 5 && rnd() < 0.46) || (i === 2 && rnd() < (s.ventures.includes(1) ? 0.5 : 0.13))
  let cart = [premium ? 13 : rnd() < 0.58 ? 1 : 0]
  let chances = [
    0.6 + 0.21 * Number(has(b, 3)),
    0.09 + 0.25 * eff(b, 2, s),
    0.72,
    0.5,
    0.52,
    0.12,
    0.31,
    0.23,
    0.15,
    0.7,
    g.type === 4 ? 0.94 : 0.06,
  ]
  chances.forEach((c, k) => {
    if (rnd() < c) cart.push(k + 2)
  })
  let price = cart.reduce((n, k) => n + s.prices[k], 0),
    normal = cart.reduce((n, k) => n + base[k], 0)
  let count = Math.min(size(s, b, i), b.stock),
    wait = g.wait / patience(g, s, b),
    ratio = price / normal
  if (!count) return null
  if (ratio > g.threshold + 0.17 + quality - 0.32 * wait - (s.active === 4 ? 0.17 : 0))
    return lost(s, g, b, true)
  let sales = price * count,
    original = sales,
    fees = 0,
    discount = 0,
    chosen = []
  let options = s.promo.filter((p) => p[4] && p[3] !== 'fee')
  options = options.filter(
    (p) => p[1] <= (p[3] === 'percent' ? (sales * p[2]) / 100 : p[2]) + Math.max(1937, sales * 0.58),
  )
  if (options.length && rnd() < clamp(0.47 + eff(b, 3, s) * 0.22 + (g.type === 1 ? 0.26 : 0), 0, 0.98)) {
    let deal = pick(options)
    chosen = [deal, ...s.promo.filter((p) => p[4] && p[3] === 'fee')]
    if (deal[3] === 'second' && b.stock >= 2 * count) {
      sales += s.prices[cart[0]] * count
      count *= 2
    }
    for (let p of chosen) {
      let fee = p[1],
        d = Math.min(
          sales - discount,
          Math.round((p[3] === 'percent' ? (sales * p[2]) / 100 : p[2]) * (s.active === 11 ? 2 : 1)),
        )
      p[5]++
      p[6] += fee - d
      fees += fee
      discount += d
    }
  }
  let n = Math.round((sales + fees - discount + Math.round(132 * eff(b, 6, s) * count)) * mult(s))
  let expense = Math.round(
    (126 + (cart.includes(2) ? (s.active === 0 ? 114 : 57) : 0) + (premium ? 697 : 0)) *
      count *
      (s.active === 10 ? 1.4 : 1) *
      clamp(1 - eff(b, 8, s) * 0.1, 0.48, 1),
  )
  let net = n - expense
  b.revenue += n
  b.earned += n
  b.today += n
  b.cost += expense
  b.stock -= count
  b.sold += count
  b.coupons += fees
  b.discount += discount
  s.orders++
  if (net > 0 && !has(b, 2) && !b.staff[7]) b.till += net
  else s.wallet = Math.max(0, s.wallet + net)
  let score = clamp(98 + (1 - ratio) * 45 + quality * 65 - wait * 41 - (fees > discount ? 8 : 0), 10, 100)
  b.rating = clamp(b.rating * 0.963 + score * 0.037, 25, 100)
  const message =
    fees > discount
      ? 'I paid to save money?'
      : score < 72
        ? 'That better be incredible cream cheese.'
        : pick([
            'Worth the wait!',
            'Fine, I’ll buy another.',
            'There’s a fee for the napkin?',
            'I came here for ONE bagel.',
            'Best bagel on the block!',
            'תודה • Thank you!',
          ])
  if (i === s.at) {
    record(s, types[g.type], message, n)
    s.log[0].push(
      cart.map((k) => [k, s.prices[k]]),
      count,
      fees,
      discount,
    )
  }
  return { message, net, n, count, fees, discount, original, cart }
}
export function trigger(s, k) {
  s.active = k
  s.duration = k === 12 ? 9 : 39
  s.next = s.time + 93 + Math.random() * 67
  if (k === 12) {
    let tax = Math.round(s.wallet * 0.0417)
    s.wallet -= tax
    shop(s).cost += tax
  }
}
export function tick(s) {
  let last = day(s)
  s.time++
  if (s.active !== -1 && --s.duration <= 0) s.active = -1
  if (s.time >= s.next)
    trigger(s, pick(events.map((_, k) => k).filter((k) => k !== 8 || Object.keys(shop(s).staff).length)))
  let total = 0
  s.stores.forEach((b, i) => {
    if (day(s) !== last) b.today = 0
    b.kitchen += production(s, b, i)
    let ready = Math.floor(b.kitchen)
    b.kitchen -= ready
    b.stock = Math.min(cap(b, i), b.stock + ready)
    let wage = 0
    for (let k of Object.keys(b.staff)) {
      let e = b.staff[k]
      e.xp++
      e.mood = Math.max(38, e.mood - 0.033 + (b.staff[7] ? 0.02 : 0))
      wage += salary(b, k, s)
    }
    if (i !== s.at && auto(s, b)) {
      b.queueTime++
      if (b.queueTime >= Math.max(pace(s, b, i), service(s, b))) {
        serve(s, guest(s, i), i)
        b.queueTime = 0
      }
    }
    if (i === 2) {
      let inc = Math.round(corporate(s))
      s.wallet += inc
      b.earned += inc
      b.revenue += inc
      b.today += inc
    }
    wage = Math.min(wage, s.wallet + b.till)
    b.wages += wage
    let local = Math.min(b.till, wage)
    b.till -= local
    s.wallet -= wage - local
    total += b.earned
    b.earned = 0
  })
  s.history.push(total)
  if (s.history.length > 90) s.history.shift()
  s.sec = Math.round(
    s.history.slice(-15).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(s.history.length, 15)),
  )
}
export function offline(s, now = Date.now()) {
  let elapsed = clamp(Math.floor((now - s.stamp) / 1000), 0, 4 * 3600)
  s.stamp = now
  if (elapsed < 30) return 0
  let credit = 0
  s.stores.forEach((b, i) => {
    let wages = Object.keys(b.staff).reduce((n, k) => n + salary(b, k, s), 0)
    let units = auto(s, b)
      ? Math.min(production(s, b, i), size(s, b, i) / Math.max(pace(s, b, i), service(s, b)))
      : 0
    let avg = clamp((s.prices[0] + s.prices[1]) / 1120, 0, 1.35)
    let payout = Math.round(
      elapsed *
        0.25 *
        Math.max(0, avg * 830 * units * (avg > 1.3 ? 0.6 : 1) * mult(s) + (i === 2 ? corporate(s) : 0) - wages),
    )
    credit += payout
    b.revenue += payout
    b.today += payout
  })
  s.wallet += credit
  return credit
}
export const badges = [
  ['First dozen', 'Sell 12 bagels.', (s) => sum(s, 'sold') >= 12],
  ['On a roll', 'Hire a cashier.', (s) => s.stores.some((b) => b.staff[0])],
  ['Fine print', 'Earn $25 in coupon fees.', (s) => sum(s, 'coupons') >= 2500],
  ['Breadwinner', 'Earn $10,000 in sales.', (s) => sum(s, 'revenue') >= 1e6],
  ['Garden State', 'Open New Jersey.', (s) => s.stores.length > 1],
  ['Big Apple', 'Open New York City.', (s) => s.stores.length === 3],
  [
    'Dream team',
    'Hire all 10 roles in one deli.',
    (s) => s.stores.some((b) => Object.keys(b.staff).length === 10),
  ],
  ['Everything bagel', 'Buy all eight ventures.', (s) => s.ventures.length === 8],
  ['Billionaire', 'Reach $1 billion net worth.', (s) => worth(s) >= 1e11],
]
export function rebirth(s) {
  if (worth(s) < 1e11 || s.stores.length < 3) return s
  return fresh(
    s.prestige + 1,
    [...s.records, [s.prestige + 1, worth(s), day(s)]].sort((a, b) => b[1] - a[1]).slice(0, 10),
    s.badges,
  )
}
export function restore(str) {
  const s = JSON.parse(str),
    check = (b) => {
      if (!b) throw Error('Invalid save')
    }
  const num = (n) => Number.isFinite(n) && n >= 0 && n < 1e16
  check(
    s.version === 1 &&
      Number.isInteger(s.at) &&
      s.at >= 0 &&
      Array.isArray(s.stores) &&
      s.at < s.stores.length &&
      s.stores.length <= 3,
  )
  for (let k of ['stamp', 'time', 'wallet', 'next', 'prestige', 'spent', 'sec', 'orders']) check(num(s[k]))
  const indices = (a, n) =>
    Array.isArray(a) &&
    a.length <= n &&
    a.every((x) => Number.isInteger(x) && x >= 0 && x < n) &&
    new Set(a).size === a.length
  check(
    indices(s.ventures, 8) &&
      indices(s.badges, 9) &&
      s.prices.length === 14 &&
      s.prices.every((n) => num(n) && n <= 999999),
  )
  check(Number.isInteger(s.active) && s.active >= -1 && s.active < 14 && Number.isFinite(s.duration))
  check(
    s.history.length <= 90 &&
      s.history.every(num) &&
      s.records.length <= 10 &&
      s.records.every((r) => r.length === 3 && r.every(num)),
  )
  check(
    s.promo.length >= 7 &&
      s.promo.length <= 15 &&
      s.promo.every(
        (p) =>
          typeof p[0] === 'string' &&
          num(p[1]) &&
          num(p[2]) &&
          ['fixed', 'percent', 'fee', 'second', 'browse'].includes(p[3]) &&
          num(p[5]) &&
          Number.isFinite(p[6]),
      ),
  )
  for (let b of s.stores) {
    check(indices(b.built, 12))
    for (let k of Object.keys(branch(0))) if (k !== 'staff' && k !== 'built') check(num(b[k]))
    for (let [k, e] of Object.entries(b.staff))
      check(
        /^[0-9]$/.test(k) &&
          [e.xp, e.rank, e.level, e.mood].every(num) &&
          e.rank <= 3 &&
          e.level <= 5 &&
          e.mood <= 100,
      )
  }
  check(
    Array.isArray(s.log) &&
      s.log.length <= 12 &&
      s.log.every(
        (r) =>
          Array.isArray(r) &&
          num(r[2]) &&
          num(r[3]) &&
          (!r[4] ||
            (Array.isArray(r[4]) &&
              r[4].length <= 14 &&
              r[4].every(
                (pair) => Array.isArray(pair) && Number.isInteger(pair[0]) && items[pair[0]] && num(pair[1]),
              ) &&
              [r[5], r[6], r[7]].every(num))),
      ),
  )
  check(num(s.missions))
  return s
}
