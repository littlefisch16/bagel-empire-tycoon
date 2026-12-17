import * as G from './sim.js'
import { icon } from './icons.js'
import { audio, levels, startAudio, sound } from './sound.js'
const { shop, base, items, builds, roles, cities, events, cash, short, has, eff, clamp, sum, worth } = G
const $ = (id) => document.getElementById(id),
  html = (id, v) => {
    if ($(id)._html !== v) {
      $(id).innerHTML = v
      $(id)._html = v
    }
  }
const clean = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const key = 'bagel.empire.v1',
  prefs = 'bagel.prefs',
  money = (v) => cash(Math.round(v)),
  touch = matchMedia('(pointer:coarse)').matches
let s = G.fresh(),
  saved = false,
  playing = false,
  panel = '',
  world,
  quality = 'Auto',
  last,
  bucket = 0,
  loaded = false,
  dirty = false,
  frames = 0,
  fps = 0,
  sample = 0,
  asleep = 0
let keys = {},
  joy = [0, 0],
  drag = null,
  pinch = new Map(),
  prevDist = 0,
  lastUse = -1
try {
  let raw = localStorage.getItem(key)
  if (raw) {
    s = G.restore(raw)
    saved = true
  }
  let pref = JSON.parse(localStorage.getItem(prefs) || '{}')
  if (pref.audio) Object.assign(audio, pref.audio)
  quality = pref.quality || quality
} catch {
  toast('Local storage unavailable or save unreadable. You can also import a backup.')
}
function toast(msg) {
  let n = document.createElement('div')
  n.className = 'notice'
  n.textContent = msg
  $('toasts').append(n)
  if ($('toasts').children.length > 3) $('toasts').firstChild.remove()
  setTimeout(() => n.remove(), 3100)
}
function float(msg) {
  let n = document.createElement('div')
  n.className = 'float'
  n.textContent = msg
  document.body.append(n)
  setTimeout(() => n.remove(), 1600)
}
function save(show = false) {
  if (!playing) return
  if (!asleep) s.stamp = Date.now()
  try {
    localStorage.setItem(key, JSON.stringify(s))
    saved = true
    if (show) toast('Game saved on this device')
  } catch {
    if (show) toast('Storage blocked. Use Export save instead.')
  }
}
function settings() {
  levels()
  $('mute').innerHTML = icon(audio.mute ? 'volume-x' : 'volume-2')
  $('mute').setAttribute('aria-label', audio.mute ? 'Unmute' : 'Mute')
  try {
    localStorage.setItem(prefs, JSON.stringify({ audio, quality }))
  } catch {}
}
function title() {
  $('title').hidden = playing
  $('hud').hidden = !playing
  $('trophy').hidden = !playing
  $('play').innerHTML = icon('play') + '<span>' + (saved ? 'CONTINUE' : 'PLAY') + '</span>'
  $('play').disabled = false
  if (saved) $('play').style.fontSize = '3.13em'
}
const nav = [
  ['build', 'Build', 'hammer'],
  ['staff', 'Staff', 'users'],
  ['prices', 'Menu', 'utensils'],
  ['promos', 'Coupons', 'ticket-percent'],
  ['stats', 'Stats', 'chart-column-big'],
  ['map', 'Travel', 'map'],
]
html('nav', nav.map(([id, label, ic]) => `<button data-a="${id}">${icon(ic)}${label}</button>`).join(''))
document.querySelectorAll('[data-i]').forEach((el) => (el.innerHTML = icon(el.dataset.i)))
settings()
const loadWorld = import('./world.js?v=1.1')
Promise.all([document.fonts.load('20px Lilita'), loadWorld])
  .then(() => {
    loaded = true
    title()
  })
  .catch((e) => {
    console.error(e)
    $('play').disabled = false
    $('play').innerText = 'Retry'
  })
async function play() {
  if (!loaded) {
    location.reload()
    return
  }
  $('play').disabled = true
  $('play').innerHTML = '<span>Opening…</span>'
  try {
    const { World } = await loadWorld
    if (!world) {
      world = new World($('game'), s, feedback)
      world.quality = quality
      world.resize()
    } else {
      world.s = s
      world.rebuild(true)
    }
    let n = saved ? G.offline(s) : 0
    playing = true
    title()
    close()
    last = performance.now()
    frames = 0
    sample = last
    save()
    hud()
    requestAnimationFrame(loop)
    if (n) toast('Your team earned ' + short(n) + ' while you were away')
  } catch (e) {
    console.error(e)
    $('play').disabled = false
    $('play').innerHTML = '<span>Retry</span>'
    toast('Could not open 3D mode. Enable WebGL 2 in your browser and try again.')
  }
}
function stopKeys() {
  keys = {}
  joy = [0, 0]
  drag = null
  pinch.clear()
  $('stick').firstChild.style.transform = ''
}
function close() {
  sample = performance.now()
  frames = 0
  panel = ''
  $('veil').hidden = true
  stopKeys()
  document.activeElement?.blur()
  if (playing && dirty) {
    world.rebuild()
    dirty = false
  }
  if (playing) hud()
}
function goal() {
  let b = shop(s),
    n = sum(s, 'sold')
  if (!n) return ['First sale', 'Serve your first customer', 'serve']
  if (b.till > 0 && !s.missions) return ['Payday', 'Collect your register cash', 'collect']
  if (!autoHere()) return ['Get some help', 'Hire a cashier for $87.43', 'staff']
  if (!has(b, 0)) return ['Bake faster', 'Build the dough conveyor', 'build']
  if (!has(b, 2) && !b.staff[7]) return ['Bank it', 'Unlock auto collect', 'build']
  if (!s.promo.some((p) => p[4])) return ['Fine print', 'Enable a paid coupon', 'promos']
  let next = builds.findIndex((p, j) => !has(b, j) && s.at >= (p[3] || 0))
  if (next >= 0) return ['Up next', builds[next][0] + ' · ' + short(builds[next][1]), 'build']
  if (s.stores.length < 3)
    return ['Next stop', cities[s.stores.length] + ' · ' + short(G.land[s.stores.length]), 'map']
  return ['Empire', s.ventures.length < 8 ? 'Invest in a new venture' : 'Reach $1 billion net worth', 'biz']
}
const autoHere = () => G.auto(s)
function action() {
  let b = shop(s),
    a = world.nearest()
  if (b.till > 0 && !s.missions) return { kind: 'collect' }
  if (a && Math.hypot(world.x - a.x, world.z - a.z) < 1.13 && a.kind !== 'serve') return a
  if (!b.stock && world.ready()) return { kind: 'bake' }
  if (
    !autoHere() &&
    world.ready() &&
    !world.floor &&
    !world.room &&
    Math.abs(world.x) < 3 &&
    Math.abs(world.z) < 6.5
  )
    return { kind: 'serve' }
  if (a) return a
  if (b.till > 0) return { kind: 'collect' }
  if (world.ready()) return { kind: 'serve' }
  return { kind: 'bake' }
}
function hud() {
  let b = shop(s),
    g = goal(),
    a = action()
  html('balance', `<i>$</i><b>${short(s.wallet)}</b><span>+${short(s.sec)}/s</span>`)
  html('mission', `<b>${icon('target', 18)}${g[0]}</b>${g[1]}`)
  html(
    'city',
    icon('map-pin', 20) +
      cities[s.at] +
      '<small>Day ' +
      G.day(s) +
      ' · ' +
      (Math.floor((s.time / 20 + 6) % 24) + '').padStart(2, '0') +
      ':' +
      ('' + Math.floor((s.time % 20) * 3)).padStart(2, '0') +
      '</small>',
  )
  let label = {
    serve: 'Serve order',
    collect: 'Collect ' + short(b.till),
    bake: 'Bake · ' + b.stock + ' ready',
    build: 'Build ' + a.title,
    hire: a.title,
    room: a.title,
    lift: a.title,
    biz: a.title,
  }[a.kind]
  html('interact', '<kbd>E</kbd>' + label)
  $('event').hidden = s.active < 0
  if (s.active >= 0) html('event', icon('bell', 17) + events[s.active][0] + ' · ' + s.duration + 's')
}
function feedback(type, v) {
  if (type === 'use') use(v)
  if (type === 'empty') toast('Out of bagels. Bake a fresh batch.')
  if (type === 'order') {
    if (v.lost) {
      sound('no')
      return
    }
    float((v.net >= 0 ? '+' : '') + short(v.net))
    sound('cash')
    world.carry = world.now + 0.56
    if (s.orders === 1) toast('First sale! Collect your cash from the yellow pad.')
  }
}
function use(a = action()) {
  if (!playing || panel) return
  let b = shop(s)
  if (a.kind === 'collect') {
    let n = G.collect(s)
    if (!n) return toast('The register is empty')
    s.missions = 1
    float('+' + short(n))
    sound('cash')
    save()
  } else if (a.kind === 'serve') {
    if (!world.ready()) return toast('Wait for the next customer at the counter')
    if (!b.stock) return use({ kind: 'bake' })
    world.checkout(world.ready())
  } else if (a.kind === 'bake') {
    if (lastUse === s.time) return
    lastUse = s.time
    let n = G.bake(s)
    if (n) {
      float('+' + n + ' bagels')
      sound('bake')
      world.carry = world.now + 0.87
    } else toast('Your display is full')
  } else if (a.kind === 'build' || a.kind === 'hire') {
    if (a.kind === 'hire' && b.staff[0]) return open('staff')
    purchase(a.kind, a.id)
  } else if (a.kind === 'room' || a.kind === 'lift') {
    world.transport(a)
    sound('buy')
  } else open(a.kind)
  hud()
}
function purchase(kind, id) {
  const prices = { build: builds, hire: roles, biz: G.ventures },
    price = prices[kind]?.[id]?.[1]
  if (!G.buy(s, kind, id)) {
    let due = price - s.wallet
    toast(
      due > 0
        ? 'Need ' + short(due) + ' more' + (shop(s).till ? ' · Collect your cash' : '')
        : 'Not enough cash or requirements unmet',
    )
    sound('no')
    return
  }
  sound('buy')
  if (kind === 'build' || kind === 'hire' || kind === 'biz') {
    let name = prices[kind][id][0]
    toast(name + (kind === 'hire' ? ' hired!' : ' unlocked!'))
    if (!panel) float('★ ' + name)
  }
  if (kind === 'city') {
    travel(id)
    return
  }
  if (['build', 'hire', 'biz'].includes(kind)) {
    if (panel) dirty = true
    else world.rebuild()
  }
  if (panel) open(panel, true)
  save()
  hud()
}
function travel(id) {
  if (!s.stores[id]) return
  s.at = id
  world.s = s
  world.rebuild(true)
  dirty = false
  close()
  save()
  toast('Welcome to ' + cities[id])
  sound('win')
}
function loop(t) {
  if (!playing) return
  let dt = clamp((t - last) / 1000, 0, 1)
  last = t
  if (document.hidden) {
    requestAnimationFrame(loop)
    return
  }
  if (!panel || !['settings', 'help', 'reset', 'rebirth', 'confirmImport'].includes(panel)) {
    bucket += dt
    while (bucket >= 1) {
      bucket -= 1
      G.tick(s)
      G.badges.forEach(([name, desc, fn], j) => {
        if (!s.badges.includes(j) && fn(s)) {
          s.badges.push(j)
          sound('win')
          toast('Achievement · ' + name)
        }
      })
      if (s.time % 10 === 0) save()
      if (panel) live()
    }
    let x = +!!(keys.KeyD || keys.ArrowRight) - +!!(keys.KeyA || keys.ArrowLeft) + joy[0],
      z = +!!(keys.KeyS || keys.ArrowDown) - +!!(keys.KeyW || keys.ArrowUp) + joy[1]
    if (panel) {
      // Keep service running under management panels without redrawing the world.
      world.customers(Math.min(dt, 0.2), t * 0.001)
      requestAnimationFrame(loop)
      return
    }
    if (world.adjustResolution) {
      world.resize()
      world.adjustResolution = false
    }
    world.frame(dt, t * 0.001, {
      mx: x,
      mz: z,
      sprint: keys.ShiftLeft || keys.ShiftRight || Math.hypot(...joy) > 0.92,
    })
    hud()
    frames++
    if (t - sample >= 1500) {
      fps = Math.round((frames * 1000) / (t - sample))
      frames = 0
      sample = t
      if (quality === 'Auto' && fps < 23 && (world.quality !== 'Low' || (fps < 10 && !world.economy))) {
        world.economy = fps < 10
        world.quality = 'Low'
        world.adjustResolution = true
      }
    }
  }
  requestAnimationFrame(loop)
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (panel) close()
    else if (playing) open('settings')
    return
  }
  if (panel || !playing || e.altKey || e.metaKey || e.ctrlKey) return
  keys[e.code] = true
  if (['Space', 'KeyE', 'ArrowDown', 'ArrowUp'].includes(e.code)) e.preventDefault()
  if (e.repeat) return
  if (e.code === 'Space') {
    world.jump()
    sound('jump')
  }
  if (e.code === 'KeyE') use()
  if (e.code === 'KeyR') {
    world.reset()
    hud()
  }
  if (e.code === 'KeyM') open('map')
  if (/^Digit[1-6]$/.test(e.code)) open(nav[+e.code.at(-1) - 1][0])
})
window.addEventListener('keyup', (e) => delete keys[e.code])
window.addEventListener('blur', stopKeys)
window.addEventListener('resize', () => world?.resize())
window.addEventListener('pagehide', () => save())
document.addEventListener('visibilitychange', () => {
  levels()
  stopKeys()
  if (!playing) return
  if (document.hidden) {
    save()
    asleep = Date.now()
  } else if (asleep) {
    let n = G.offline(s)
    asleep = 0
    last = performance.now()
    if (n) toast('While away · +' + short(n))
    save()
  }
})
const canvas = $('game')
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  drag = [e.clientX, e.clientY]
  pinch.set(e.pointerId, drag)
  prevDist = 0
}
canvas.onpointermove = (e) => {
  if (!drag || !pinch.has(e.pointerId) || !playing || panel) return
  let pt = [e.clientX, e.clientY]
  pinch.set(e.pointerId, pt)
  if (pinch.size > 1) {
    let [a, b] = pinch.values(),
      d = Math.hypot(a[0] - b[0], a[1] - b[1])
    if (prevDist) world.zoom = clamp(world.zoom - (d - prevDist) * 0.025, 3.6, 14.2)
    prevDist = d
  } else {
    world.yaw -= (pt[0] - drag[0]) * 0.006
    world.tilt = clamp(world.tilt + (pt[1] - drag[1]) * 0.005, 0.056, 1.261)
  }
  drag = pt
}
canvas.onlostpointercapture = (e) => {
  pinch.delete(e.pointerId)
  drag = pinch.values().next().value || null
}
canvas.onwheel = (e) => {
  if (playing && !panel) world.zoom = clamp(world.zoom + e.deltaY * 0.008, 3.6, 14.2)
}
let stick = $('stick')
function joystick(e) {
  if (!stick.hasPointerCapture(e.pointerId)) return
  let r = stick.getBoundingClientRect(),
    x = e.clientX - r.x - r.width / 2,
    z = e.clientY - r.y - r.height / 2,
    m = Math.max(r.width * 0.32, Math.hypot(x, z))
  joy = [x / m, z / m]
  stick.firstChild.style.transform =
    'translate(' + joy[0] * r.width * 0.28 + 'px,' + joy[1] * r.width * 0.28 + 'px)'
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  joystick(e)
}
stick.onpointermove = joystick
stick.onlostpointercapture = () => {
  joy = [0, 0]
  stick.firstChild.style.transform = ''
}
const btn = (a, title, id = '', css = '') =>
  `<button data-a="${a}" data-id="${id}" class="${css}">${title}</button>`
const row = (name, detail, action) =>
  `<div class="row"><div><h4>${name}</h4><small>${detail}</small></div>${action}</div>`
const card = (v) => '<div class="card">' + v + '</div>'
const line = (k, v) => `<div class="line"><span>${k}</span><b>${v}</b></div>`
const wallet = () =>
  `<div class="line"><b id="funds">${cash(s.wallet)} cash</b>${btn('bank', 'Collect ' + short(sum(s, 'till')), '', 'buy')}</div>`
const tabs = [
  ['build', 'staff', 'prices', 'promos'],
  ['stats', 'reviews', 'badges'],
  ['map', 'biz', 'ranks'],
]
const names = {
  ...Object.fromEntries(nav.map(([x, l]) => [x, l])),
  build: 'Upgrades',
  staff: 'Team',
  prices: 'Prices',
  reviews: 'Reviews',
  badges: 'Awards',
  biz: 'Ventures',
  ranks: 'Rankings',
  settings: 'Settings',
  help: 'How to play',
  reset: 'New game',
  rebirth: 'Rebirth',
  confirmImport: 'Load backup',
  event: 'Shop news',
}
const icons = {
  ...Object.fromEntries(nav.map(([x, l, ic]) => [x, ic])),
  badges: 'trophy',
  help: 'book-open',
  settings: 'settings',
  biz: 'briefcase-business',
  reviews: 'star',
  ranks: 'medal',
}
function open(k, keep = false) {
  let scroll = keep ? $('content').scrollTop : 0
  stopKeys()
  panel = k
  $('veil').hidden = false
  html('heading', icon(icons[k] || 'store', 26) + names[k])
  html(
    'tabs',
    (tabs.find((x) => x.includes(k)) || []).map((x) => btn(x, names[x], '', k === x ? 'active' : '')).join(''),
  )
  let body = screen(k)
  $('content').innerHTML = body
  $('content').scrollTop = scroll
  live()
}
function screen(k) {
  let b = shop(s)
  if (k === 'build')
    return (
      wallet() +
      `<p>${cities[s.at]} · ${b.built.length} upgrades installed. Green pads let you build on the floor.</p>` +
      builds
        .map(([n, v, d, min], j) =>
          row(
            n,
            d,
            has(b, j)
              ? icon('circle-check')
              : min > s.at
                ? icon('lock', 16) + cities[min]
                : btn('buildBuy', short(v), j, 'buy'),
          ),
        )
        .join('')
    )
  if (k === 'staff')
    return (
      wallet() +
      '<p>Hire for this shop. Pay is deducted every second. Experience builds on shift.</p>' +
      roles
        .map(([n, v, w, d], j) => {
          let e = b.staff[j]
          if (!e) return row(n, d + ' · ' + cash(w) + '/s', btn('hire', short(v), j, 'buy'))
          return (
            `<h3>${G.team[j]} · ${n}</h3>` +
            card(
              `<p>${d}</p>${line('Productivity', Math.round(eff(b, j, s) * 100) + '%')}${line('Happiness', Math.round(e.mood) + '%')}${line('Pay', cash(G.salary(b, j, s)) + '/s')}${line('Level ' + (e.level + 1) + ' · Rank ' + (e.rank + 1), e.xp + ' XP')}<div class="stack">${e.level < 5 ? btn('train', 'Train ' + short(G.training(e)), j) : 'Max training'}${e.rank < 3 ? (e.xp >= 120 * (1 + e.rank) ? btn('promote', 'Promote ' + short(G.promote(e)), j, 'buy') : 'Promotion at ' + 120 * (1 + e.rank) + ' XP') : 'Max rank'}${btn('break', 'Give break', j)}</div>`,
            )
          )
        })
        .join('')
    )
  if (k === 'prices')
    return (
      `<p>Set prices across all stores in dollars. Customers compare the whole bill with what they expected to pay. Higher prices can send them next door.</p><div class="stack">${btn('priceUp', '+10%')}${btn('priceDown', '−10%')}${btn('defaults', 'Reset prices')}</div>` +
      items
        .map((name, j) =>
          row(
            name,
            'Typical ' + cash(base[j]),
            `<label>$ <input aria-label="${name}" type="number" inputmode="decimal" step=".01" min="0" max="9999.99" value="${(s.prices[j] / 100).toFixed(2)}" data-price="${j}"></label>`,
          ),
        )
        .join('') +
      '<p>Changes apply when you leave a field.</p>'
    )
  if (k === 'promos')
    return `<p>Customers may buy one active deal per order. Processing and protection fees stack with a deal. Net equals fees minus discounts.</p>${s.promo.map(([name, cost, off, mode, on, count, net], j) => row(clean(name), `${cash(cost)} · ${mode === 'fee' ? 'Extra fee' : mode === 'browse' ? 'View deals' : mode === 'second' ? 'Buy another at full price' : (mode === 'percent' ? off + '%' : cash(off)) + ' off'}<br>${count} sold · ${cash(net)} net`, btn('toggle', on ? 'Active' : 'Enable', j, on ? 'on' : '') + (j >= 7 ? btn('del', icon('x', 15), j) : ''))).join('')}<h3>Custom promotion</h3><div class="stack"><input id="dealName" maxlength="28" placeholder="Coupon name" aria-label="Coupon name"><label>Price $ <input id="fee" type="number" min="0" value="2.83" step=".01"></label><label>Discount $ <input id="off" type="number" min="0" value="1.50" step=".01"></label>${btn('add', 'Launch deal', '', 'buy')}</div>`
  if (k === 'stats') return '<div id="numbers"></div>'
  if (k === 'reviews') return '<p>Tap a sale to see the itemized receipt.</p><div id="feedback"></div>'
  if (k === 'badges')
    return (
      '<p>' +
      s.badges.length +
      ' of ' +
      G.badges.length +
      ' achievements unlocked</p>' +
      G.badges.map(([n, d], j) => row(n, d, icon(s.badges.includes(j) ? 'trophy' : 'lock'))).join('')
    )
  if (k === 'map')
    return (
      wallet() +
      cities
        .map((n, j) =>
          card(
            `<h3>${icon('map-pin')} ${n}</h3><p>${['A neighborhood bakery near campus.', 'A traditional deli with drive-through and delivery upgrades.', 'A three-story flagship with a corporate office and rooftop dining.'][j]}</p>${s.stores[j] ? line('Sales · ' + s.stores[j].sold + ' bagels', short(s.stores[j].revenue)) : ''}<div class="stack">${j === s.at ? btn('home', 'Return to counter') : s.stores[j] ? btn('travel', 'Travel', j, 'buy') : s.stores.length === j ? btn('expand', 'Open for ' + cash(G.land[j]), j, 'buy') : 'Open ' + cities[j - 1] + ' first'}</div>`,
          ),
        )
        .join('') +
      '<p>Staffed stores continue trading when you travel. Collect all tills with the button above.</p>'
    )
  if (k === 'biz')
    return (
      wallet() +
      '<p>Open New York City to invest in permanent businesses for this run. Each pays revenue every second.</p>' +
      G.ventures
        .map(([n, v, rev, d], j) =>
          row(
            n,
            d + ' +' + short(rev * G.mult(s)) + '/s',
            s.ventures.includes(j)
              ? icon('circle-check')
              : s.stores.length < 3
                ? icon('lock')
                : btn('invest', short(v), j, 'buy'),
          ),
        )
        .join('')
    )
  if (k === 'ranks')
    return `<h3>Billionaire leaderboard</h3><p>Best completed runs on this device. Reach $1 billion net worth and open all three locations to start again with a permanent 50% income boost.</p>${line('Net worth', short(worth(s)))}${line('Current multiplier', G.mult(s) + '×')}${worth(s) >= 1e11 && s.stores.length === 3 ? btn('rebirth', 'Rebirth', '', 'buy') : ''}${s.records.map(([run, n, days], j) => row('#' + (j + 1) + ' · Run ' + run, days + ' days', short(n))).join('') || card('No billionaire runs yet.')}`
  if (k === 'help')
    return `<h3>Your first sale</h3><p>Tap Serve order or press E at the counter. Tap the yellow Collect label to move profits into cash. Run low on bagels? Use the oven’s Bake a batch label.</p><h3>Make it automatic</h3><p>Hire a cashier for $87.43 and add a dough conveyor for $42.17. Auto collect deposits each sale. Tap any floating label directly or get close and press E.</p><h3>Grow the business</h3><p>Adjust fees in Menu, sell paid discounts in Coupons and check reviews in Stats. Use Travel to open your next location.</p><h3>Controls</h3>${row('Move', 'WASD or arrow keys · Hold Shift to run', 'Joystick')}${row('Look & zoom', 'Drag and scroll', 'Swipe & pinch')}${row('Jump / interact', 'Space / E', 'Touch buttons')}${row('Return to counter', 'Press R', 'Travel menu')}<div class="stack">${btn('close', 'Got it', '', 'buy')}</div>`
  if (k === 'event')
    return s.active >= 0
      ? card('<h3>' + events[s.active][0] + '</h3><p>' + events[s.active][1] + '</p>')
      : 'Business as usual.'
  if (k === 'settings')
    return `<label class="row">Music<input type="range" min="0" max="1" value="${audio.music}" step=".01" data-pref="music"></label><label class="row">Sound effects<input type="range" min="0" max="1" value="${audio.sound}" step=".01" data-pref="sound"></label><label class="row">Graphics ${playing ? ' · ' + fps + ' FPS' : ''}<select id="quality">${['Auto', 'Low', 'High'].map((q) => '<option ' + (q === quality ? 'selected' : '') + '>' + q + '</option>').join('')}</select></label>
 <div class="stack">${btn('help', 'How to play')}${playing ? btn('home', 'Return to counter') + btn('badges', 'Awards') : ''}</div><h3>Save game</h3>
 <p>Autosaves every 10 seconds on this browser. Automated shops earn an estimated 25% while away for up to 4 hours. Export your save to switch devices.</p><div class="stack">${playing ? btn('save', 'Save now', '', 'buy') : ''}${playing || saved ? btn('export', 'Export save') : ''}${btn('import', 'Import save')}</div><div class="stack">${playing ? btn('menu', 'Save & exit') : ''}${saved || playing ? btn('reset', 'New game', '', 'danger') : ''}</div><p>Fictional currency only. <a href="licenses.txt" target="_blank" rel="noopener">Credits & licenses</a></p>`
  const resets = {
    reset: [
      'Erase your current empire, records and badges? Export a backup first if you want to keep them.',
      'Start over',
    ],
    rebirth: [
      'Exchange this empire for a permanent 50% income boost. Your awards and local rankings stay.',
      'Rebirth',
    ],
    confirmImport: ['Replace this browser’s current game with the selected save?', 'Load backup'],
  }
  let [msg, label] = resets[k]
  return (
    '<p>' +
    msg +
    '</p><div class="stack">' +
    btn('settings', 'Cancel') +
    btn('confirm', label, '', 'danger') +
    '</div>'
  )
}

function live() {
  let b = shop(s),
    sell = sum(s, 'revenue'),
    cost = sum(s, 'cost'),
    wages = sum(s, 'wages')
  if ($('funds')) {
    $('funds').textContent = cash(s.wallet) + ' cash'
    $('funds').nextElementSibling.textContent = 'Collect ' + short(sum(s, 'till'))
  }
  if (panel === 'stats') {
    let high = Math.max(...s.history, 100),
      pts = s.history.map((v, j) => j * 6 + ',' + (99 - (92 * v) / high)).join(' ')
    let data = [
      ['Cash', short(s.wallet)],
      ['Net worth', short(worth(s))],
      ['Revenue / second', short(s.sec)],
      ['Operating margin', sell ? (((sell - cost - wages) * 100) / sell).toFixed(1) + '%' : '—'],
      ['Daily revenue', short(sum(s, 'today'))],
      ['Bagels sold', sum(s, 'sold').toLocaleString()],
      ['Satisfaction', b.rating.toFixed(1) + '%'],
      ['Store rating', (b.rating / 20).toFixed(2) + ' / 5'],
    ]
    html(
      'numbers',
      `<h4>All stores · Day ${G.day(s)}</h4><div class="grid">${data.map(([label, v]) => card('<small>' + label + '</small><b>' + v + '</b>')).join('')}</div>${card(`<h4>Sales per second</h4><small>Last 90 seconds · Peak ${short(Math.max(0, ...s.history))}</small><svg class="chart" viewBox="0 0 540 104" preserveAspectRatio="none"><polyline points="0,99 ${pts}" fill="none" stroke-width="4" stroke="#008667"/></svg>`)}
  ${line('Lifetime sales', cash(sell))}${line('Operating expenses', cash(cost + wages))}${line('Employee salaries', cash(wages))}${line('Coupon revenue', cash(sum(s, 'coupons')))}${line('Discounts', cash(sum(s, 'discount')))}${line('Customers lost', sum(s, 'lost'))}<h3>${cities[s.at]} inventory</h3>${line('Ready to serve', b.stock + ' / ' + G.cap(b, s.at))}${line('Production', G.production(s, b, s.at).toFixed(2) + '/s')}${line('Typical order', G.size(s, b, s.at) + (G.size(s, b, s.at) === 1 ? ' bagel' : ' bagels'))}${line('Waiting', world.queue().length)}<h3>Sales by location</h3>${s.stores.map((x, j) => line(cities[j], cash(x.revenue))).join('')}`,
    )
  }
  if (panel === 'reviews' && !$('feedback').querySelector('details[open]'))
    html(
      'feedback',
      s.log
        .map(([who, msg, n, i, cart, count, fees, discount]) => {
          const label = clean(who) + ' · ' + cities[i]
          if (!cart) return row(label, clean(msg), n ? short(n) : 'Left')
          return card(
            `<details><summary>${label} · ${short(n)}<small>${clean(msg)}</small></summary><h3>Receipt · ${count} bagel${count === 1 ? '' : 's'}</h3><small>Menu rates per bagel</small>${cart.map(([id, v]) => line(items[id], cash(v))).join('')}${line('Coupon fees', cash(fees))}${line('Discount', cash(-discount))}${line('Total with tips & bonuses', cash(n))}</details>`,
          )
        })
        .join('') || '<p>Your first customer is waiting at the counter.</p>',
    )
}
let pending
$('import').onchange = async (e) => {
  const f = e.target.files[0]
  if (!f) return
  try {
    if (f.size > 250000) throw Error()
    pending = G.restore(await f.text())
    open('confirmImport')
  } catch {
    toast('Invalid backup. Your current game is safe.')
  }
  e.target.value = ''
}
document.oninput = (e) => {
  let k = e.target.dataset.pref
  if (k) {
    audio[k] = +e.target.value
    audio.mute = false
    settings()
  }
}
document.onchange = (e) => {
  let t = e.target
  if (t.id === 'quality') {
    quality = t.value
    settings()
    if (world) {
      world.economy = false
      world.quality = quality
      world.resize()
    }
  }
  if (t.hasAttribute('data-price')) {
    let j = +t.dataset.price
    if (t.value !== '') s.prices[j] = clamp(Math.round(t.value * 100), 0, 999999)
    t.value = (s.prices[j] / 100).toFixed(2)
    dirty = true
    save()
  }
}
document.addEventListener('pointerdown', () => startAudio(), { passive: true })
document.addEventListener('click', (e) => {
  if (e.target === $('veil')) return close()
  const t = e.target.closest('[data-a]')
  if (!t) return
  const a = t.dataset.a,
    id = +t.dataset.id
  startAudio()
  if (a !== 'use' && a !== 'mute') sound('tap')
  if (names[a]) return open(a)
  if (a === 'play') return play()
  if (a === 'close') return close()
  if (a === 'use') return use()
  if (a === 'jump') {
    world.jump()
    sound('jump')
    return
  }
  if (a === 'mute') {
    audio.mute = !audio.mute
    settings()
    return
  }
  if (a === 'home') {
    world.reset()
    close()
    return
  }
  if (a === 'goal') {
    let k = goal()[2]
    return k === 'serve' || k === 'collect' ? use({ kind: k }) : open(k)
  }
  if (a === 'save') return save(true)
  if (a === 'menu') {
    save()
    playing = false
    close()
    dirty = false
    title()
    return
  }
  if (a === 'travel') return travel(id)
  if (a === 'bank') {
    let n = s.stores.reduce((n, b) => n + G.collect(s, b), 0)
    s.missions = 1
    sound('cash')
    live()
    save()
    return toast(n ? 'Collected ' + short(n) : 'No cash waiting')
  }
  if (a === 'export') {
    if (playing) save()
    let u = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' })),
      link = document.createElement('a')
    link.href = u
    link.download = 'Bagel-Empire-Day-' + G.day(s) + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(u), 2000)
    return
  }
  if (a === 'import') return $('import').click()
  if (a === 'confirm') {
    s = panel === 'reset' ? G.fresh() : panel === 'rebirth' ? G.rebirth(s) : pending
    s.stamp = Date.now()
    lastUse = -1
    dirty = false
    if (playing) {
      world.s = s
      world.rebuild(true)
      close()
      save()
      sound('win')
    } else {
      saved = true
      try {
        localStorage.setItem(key, JSON.stringify(s))
      } catch {}
      close()
      play()
    }
    return
  }
  let kind = {
    hire: 'hire',
    buildBuy: 'build',
    train: 'train',
    promote: 'promote',
    break: 'break',
    expand: 'city',
    invest: 'biz',
  }[a]
  if (kind) return purchase(kind, id)
  if (a === 'toggle') s.promo[id][4] = !s.promo[id][4]
  if (a === 'del') s.promo.splice(id, 1)
  if (a === 'add') {
    let n = $('dealName').value.trim(),
      fee = Math.round($('fee').value * 100),
      off = Math.round($('off').value * 100)
    if (!n || !Number.isFinite(fee + off) || Math.min(fee, off) < 0 || Math.max(fee, off) > 99999)
      return toast('Set a name and two amounts from $0 to $999.99')
    if (s.promo.length >= 15) return toast('Remove a custom deal to add another')
    s.promo.push([n, fee, off, 'fixed', true, 0, 0])
    sound('buy')
  }
  if (['priceUp', 'priceDown', 'defaults'].includes(a)) {
    s.prices =
      a === 'defaults'
        ? [...base]
        : s.prices.map((v) => clamp(Math.round(v * (a === 'priceUp' ? 1.1 : 0.9)), 0, 999999))
    dirty = true
  }
  save()
  open(panel, true)
})
