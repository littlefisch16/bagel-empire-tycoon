import * as T from './three.module.min.js'
import {
  shop,
  has,
  cities,
  builds,
  roles,
  team,
  short,
  clamp,
  guest,
  patience,
  lost,
  serve,
  pace,
  auto,
  capacity,
  service,
  types,
  pick,
  eff,
} from './sim.js'
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  clay = 0xcf5140,
  ink = 0x203643,
  indigo = 0x214367,
  milk = 0xffefcd,
  foam = 0xfffcf3,
  lemon = 0xffbc26,
  wood = 0xa75127,
  oak = 0xe79249,
  red = 0xf23838,
  mint = 0x139482,
  slate = 0x315465,
  glass = 0x72d8fa
const boxGeo = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  ball = new T.DodecahedronGeometry(0.5),
  ring = new T.TorusGeometry(0.34, 0.16, 6, 14),
  disc = new T.CircleGeometry(0.5, 16)
const matte = new T.MeshLambertMaterial(),
  lit = new T.MeshBasicMaterial(),
  shadow = new T.MeshBasicMaterial({ transparent: true, opacity: 0.19, depthWrite: false }),
  clear = new T.MeshBasicMaterial({ transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })
const group = (p, x = 0, y = 0, z = 0) => {
  let o = new T.Group()
  p.add(o)
  o.position.set(x, y, z)
  return o
}
function part(p, c, x, y, z, w, h, d, g = boxGeo, m = matte) {
  const a = new T.Object3D()
  a.userData = { geo: g, mat: m, color: c }
  a.position.set(x, y, z)
  a.scale.set(w, h, d)
  p.add(a)
  return a
}
function cyl(p, c, x, y, z, w, h, d = w, m = matte) {
  return part(p, c, x, y, z, w, h, d, tube, m)
}
function orb(p, c, x, y, z, w, h = w, d = w) {
  return part(p, c, x, y, z, w, h, d, ball)
}
function glow(p, c, x, y, z, w, h, d) {
  return part(p, c, x, y, z, w, h, d, boxGeo, lit)
}
function blob(p, x, z, w, d = w, y = 0.027) {
  part(p, 0x432d3a, x, y, z, w, d, 1, disc, shadow).rotation.x = -pi / 2
}
function bread(p, x, y, z, w = 1, vertical = false, seed = true) {
  let o = group(p, x, y, z)
  o.scale.setScalar(w)
  if (!vertical) o.rotation.x = -pi / 2
  part(o, 0xb65013, 0, 0, -0.095, 0.98, 0.98, 0.7, ring)
  part(o, foam, 0, 0, -0.032, 1.01, 1.01, 0.48, ring)
  part(o, 0xff9122, 0, 0, 0.041, 1, 1, 0.85, ring)
  if (seed)
    for (let j = 0; j < 16; j++) {
      let a = j * 2.4,
        r = 0.34 + sin(j * 3.31) * 0.095
      part(
        o,
        j % 4 ? milk : 0x5c2b16,
        r * cos(a),
        r * sin(a),
        0.17 - 0.032 * Math.abs(sin(j * 3.31)),
        0.032,
        0.067,
        0.03,
      ).rotation.z = a
    }
  return o
}
// Static architecture is batched once. Moving figures share the same few draw calls.
function batch(parent, scene, moving = false) {
  let buckets = new Map(),
    color = new T.Color()
  function update() {
    for (let row of buckets.values()) row.n = 0
    parent.updateMatrixWorld(true)
    parent.traverseVisible((a) => {
      let { geo, mat, color: c } = a.userData
      if (!geo) return
      let k = geo.id + '-' + mat.id,
        row = buckets.get(k)
      if (!row) {
        row = { n: 0, list: [], geo, mat }
        buckets.set(k, row)
      }
      row.list[row.n++] = a
    })
    for (let row of buckets.values()) {
      if (!row.mesh || row.mesh.instanceMatrix.count < row.n) {
        if (row.mesh) {
          scene.remove(row.mesh)
          row.mesh.dispose()
        }
        const obj = new T.InstancedMesh(row.geo, row.mat, moving ? Math.max(96, Math.ceil(row.n * 1.6)) : row.n)
        obj.frustumCulled = false
        scene.add(obj)
        row.mesh = obj
        if (moving) obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
      }
      let m = row.mesh
      m.count = row.n
      for (let j = 0; j < row.n; j++) {
        let a = row.list[j]
        m.setMatrixAt(j, a.matrixWorld)
        m.setColorAt(j, color.set(a.userData.color))
      }
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }
  update()
  return {
    update,
    show(v) {
      for (let r of buckets.values()) r.mesh.visible = v
    },
    dispose() {
      for (let r of buckets.values()) r.mesh.dispose()
    },
  }
}
const hues = [0xffb169, 0xb76945, 0xffce9a, 0x89482c, 0xe7a166, 0xffcd87]
function person(p, k, job = -1) {
  let chef = k === -1 || job === 1 || job === 2,
    root = group(p),
    body = group(root),
    skin = chef ? hues[0] : hues[(k + 2) % 6],
    hair = [0x562b1c, 0x261f20, 0xf1aa36, 0x7c3620, 0x442415][Math.abs(k) % 5]
  let coat = k === 4 || k === 12,
    shirt = chef
      ? foam
      : coat
        ? 0x222332
        : job >= 0
          ? [mint, foam, foam, lemon, indigo, ink, red, 0x7a61b6, slate, 0x36425a][job]
          : [
              red,
              0x924ad0,
              0x26b6a3,
              0x207ad5,
              0xf72138,
              lemon,
              0xe9599c,
              0x1e9474,
              indigo,
              0xed6232,
              0x18a3db,
              0xf588a3,
            ][k % 12]
  let pants = coat ? 0x211f29 : chef ? indigo : k % 3 === 1 ? 0x9e663b : 0x294368
  blob(root, 0, 0, 1.46, 0.96)
  part(body, shirt, 0, 1, 0, 0.76, 0.75, 0.47)
  part(body, skin, 0, 1.724, 0, 0.865, 0.775, 0.774)
  const head = group(body, 0, 1.724, 0)
  part(head, hair, 0, 0.37, -0.04, 0.92, 0.23, 0.84)
  part(head, hair, 0, 0.12, -0.34, 0.92, 0.48, 0.21)
  const legs = [],
    arms = []
  for (let side of [-1, 1]) {
    let x = side * 0.191
    let leg = group(body, x, 0.654, 0)
    legs.push(leg)
    part(leg, pants, 0, -0.29, 0, 0.344, 0.56, 0.386)
    part(leg, 0x342737, 0, -0.544, 0.044, 0.359, 0.19, 0.515)
    part(leg, foam, 0, -0.624, 0.044, 0.36, 0.055, 0.52)
    let arm = group(body, side * 0.53, 1.33, 0)
    arms.push(arm)
    part(arm, shirt, 0, -0.19, 0, 0.284, 0.384, 0.423)
    part(arm, skin, 0, -0.522, 0.018, 0.277, 0.327, 0.387)
    part(head, 0x281726, x, -0.008, 0.396, 0.069, 0.139, 0.033)
    part(head, foam, x - 0.01, 0.03, 0.416, 0.026, 0.032, 0.01)
    part(head, hair, x, 0.133, 0.404, 0.132, 0.04, 0.029).rotation.z = side * 0.125
    part(head, hair, side * 0.415, 0.205, -0.038, 0.127, 0.35, 0.732)
    if (k % 4 === 1) part(head, hair, side * 0.435, -0.18, -0.19, 0.153, 0.68, 0.45)
    if (chef || job === 0) part(body, chef ? red : indigo, side * 0.23, 1.204, 0.248, 0.11, 0.344, 0.045)
    if (coat)
      for (let f = 0; f < 6; f++)
        orb(head, hair, side * (0.405 + sin(f * 1.9) * 0.032), 0.125 - f * 0.093, 0.375, 0.121)
  }
  let smile = group(head, 0, -0.197, 0.401)
  part(smile, 0x551b20, 0, 0, 0, 0.175, 0.047, 0.034)
  for (let d of [-1, 1]) part(smile, 0x551b20, d * 0.103, 0.031, 0, 0.038, 0.071, 0.033).rotation.z = -d * 0.41
  if (chef) {
    part(body, red, 0, 0.863, 0.251, 0.713, 0.52, 0.046)
    part(body, red, 0, 0.985, -0.25, 0.754, 0.115, 0.058)
    bread(body, 0, 0.935, 0.293, 0.278, true, false)
    for (let j = -1; j <= 1; j++) orb(head, hair, j * 0.25, 0.297, 0.328, 0.396, 0.275, 0.28)
    cyl(head, foam, 0, 0.555, 0, 0.99, 0.39)
    for (let j = 0; j < 6; j++)
      orb(head, foam, 0.33 * sin((j * pi) / 3), 0.764, 0.316 * cos((j * pi) / 3), 0.67, 0.57, 0.66)
    orb(head, foam, 0, 0.873, 0, 0.805, 0.594, 0.805)
  } else if (coat) {
    cyl(head, 0x171824, 0, 0.484, 0, 1.375, 0.103)
    cyl(head, 0x252637, 0, 0.702, 0, 0.917, 0.437)
    part(body, shirt, 0, 0.676, 0, 0.785, 0.421, 0.51)
    part(body, foam, 0, 1.175, 0.245, 0.131, 0.368, 0.027)
  } else if (k === 6 || k === 10 || job === 8) {
    orb(head, indigo, 0, 0.486, -0.08, 0.823, 0.286, 0.773)
  } else if (k % 4 === 0 || job === 6) {
    cyl(head, shirt, 0, 0.48, 0, 1.07, 0.26)
    part(head, shirt, 0, 0.38, 0.486, 0.955, 0.092, 0.457)
  } else if (k % 3 === 2)
    for (let i = -1; i < 2; i++) orb(head, hair, i * 0.29, 0.391, 0.291, 0.444, 0.426, 0.42)
  if (job === 0 || job === 2) {
    part(body, mint, 0, 0.91, 0.246, 0.74, 0.39, 0.065)
    part(body, foam, 0, 1, 0.284, 0.36, 0.124, 0.025)
  }
  if (k === 0 || k === 8 || k === 13) {
    part(body, 0x913c2d, 0, 0.988, -0.36, 0.636, 0.651, 0.255)
    part(body, oak, 0, 0.874, -0.486, 0.548, 0.225, 0.083)
  }
  let food = bread(body, -0.464, 1.17, 0.655, 0.483, false, false)
  food.visible = false
  return {
    root,
    body,
    arms,
    legs,
    food,
    smile,
    pose(t, moving, carrying = false, eating = false) {
      let step = moving ? sin(t * 11) * 0.63 : 0
      body.position.y = Math.abs(step) * 0.14 + sin(t * 3) * 0.014
      arms[0].rotation.x = carrying ? -1.34 : -step
      arms[1].rotation.x = step
      legs[0].rotation.x = step
      legs[1].rotation.x = -step
      food.visible = carrying
      food.position.y = eating ? 1.29 + 0.219 * sin(t * 5) : 1.17
    },
  }
}
function car(p, c, kind = 0) {
  let o = group(p)
  part(o, c, 0, 0.68, 0, 4.12, 0.78, 1.88)
  part(o, slate, -0.26, 1.31, 0, 2.63, 0.74, 1.79)
  part(o, c, -0.26, 1.72, 0, 2.77, 0.145, 1.836)
  part(o, c, -0.366, 1.34, 0, 0.13, 0.783, 1.815)
  for (let d of [-1, 1]) {
    for (let j of [-1, 1]) {
      cyl(o, ink, d * 1.29, 0.433, j * 0.956, 0.863, 0.188).rotation.x = pi / 2
      cyl(o, 0xc0cbda, d * 1.29, 0.433, j * 1.063, 0.439, 0.04).rotation.x = pi / 2
    }
    glow(o, milk, 2.064, 0.813, d * 0.644, 0.043, 0.217, 0.386)
    glow(o, red, -2.064, 0.736, d * 0.645, 0.049, 0.217, 0.357)
  }
  if (kind === 1) part(o, lemon, 0, 1.989, 0, 0.724, 0.36, 0.88)
  if (kind === 2) {
    part(o, foam, -0.862, 1.52, 0, 2.81, 1.796, 2.002)
    for (let d of [-1, 1]) bread(o, -0.8, 1.55, d * 1.04, 1.27, true, false)
  }
  blob(o, 0, 0, 5, 2.67, 0.084)
  return o
}
export class World {
  constructor(canvas, s, feedback) {
    this.s = s
    this.feedback = feedback
    this.canvas = canvas
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.camera = new T.PerspectiveCamera(52, 1, 0.1, 125)
    this.scene = new T.Scene()
    this.quality = 'Auto'
    this.now = 0
    this.reset()
    this.rebuild(true)
  }
  resize() {
    const w = innerWidth,
      h = innerHeight,
      c = this.camera
    c.aspect = w / h
    c.fov = c.aspect < 0.78 ? 68 : 52
    c.updateProjectionMatrix()
    this.renderer.setPixelRatio(
      this.quality === 'Low'
        ? Math.min(0.94, Math.sqrt((this.economy ? 165000 : 590000) / (w * h)))
        : this.quality === 'High'
          ? Math.min(2, devicePixelRatio)
          : Math.min(1.45, devicePixelRatio * 1.25, Math.sqrt(1860000 / (w * h))),
    )
    this.renderer.setSize(w, h, false)
  }
  reset() {
    this.yaw = 0
    this.tilt = 0.313
    this.zoom = 8.42
    this.x = 0
    this.z = 3.53
    this.y = 0
    this.floor = 0
    this.vy = 0
    this.room = false
    this.goal = null
    this.walk = 0
    this.facing = 0.42
  }
  rebuild(travel = false) {
    const s = this.s,
      i = s.at,
      b = shop(s),
      sc = this.scene
    this.i = i
    this.b = b
    this.batches?.forEach((a) => a.dispose())
    this.signs?.forEach((a) => {
      a.material.map.dispose()
      a.material.dispose()
      a.geometry.dispose()
    })
    sc.clear()
    this.signs = []
    this.solids = []
    this.hot = []
    this.hands = []
    this.cars = []
    this.belts = []
    this.tables = []
    this.pucks = []
    this.roofGuests = []
    this.drive = null
    this.delivery = null
    if (travel) {
      this.lastFloor = -1
      this.reset()
      this.guests = []
      this.spawnClock = 2
      this.serviceClock = 0
    }
    document.querySelector('#labels').replaceChildren()
    let stat = (this.fixed = new T.Group()),
      mov = (this.moving = new T.Group()),
      fac = (this.facade = new T.Group()),
      roof = (this.roof = new T.Group()),
      annex = (this.annex = new T.Group())
    sc.background = new T.Color(0x75d4ff)
    sc.fog = new T.Fog(0xaceaff, 26, 84)
    this.fill = new T.HemisphereLight(0xfff9f4, 0xffddc5, 1.76)
    this.sun = new T.DirectionalLight(0xfff4e0, 1.98)
    this.sun.position.set(-14, 23, 12)
    sc.add(this.fill, this.sun)
    this.w = [8, 11, 14][i] + (has(b, 6) ? 3 : 0)
    this.skyline = new T.Group()
    this.town()
    this.deli()
    let avatar = (this.avatar = person(mov, -1))
    avatar.root.position.set(this.x, this.floor, this.z)
    const staffAt = [
      [-2.2, -1.1],
      [2.8, -4.2],
      [-4, -1.1],
      [5, 4],
      [-5, 4],
      [3.5, 6],
      [-6, 7.9],
      [0.7, -2.9],
      [-5.6, -3],
      [5.8, -2],
    ]
    for (let key of Object.keys(b.staff)) {
      let id = +key,
        [x, z] = staffAt[id],
        g = person(mov, 9 + id, id)
      g.root.position.set(x, 0, z)
      this.hands.push([g, id, x, z])
    }
    for (let g of this.guests) {
      mov.add(g.model.root)
      if (g.bubble) document.querySelector('#labels').append(g.bubble)
    }
    if (travel) {
      this.spawn(-2, 1.36, 0)
      this.spawn(-2, 2.97, 1)
      this.spawn(-2, 5.04, 2)
    }
    this.batches = [stat, mov, fac, roof, annex, this.left, this.right, this.back, this.skyline].map((a, k) =>
      batch(a, sc, k !== 0),
    )
    this.resize()
  }
  solid(x, z, w, d, fl = 0) {
    this.solids.push([x - w / 2 - 0.39, x + w / 2 + 0.39, z - d / 2 - 0.39, z + d / 2 + 0.39, fl])
  }
  sign(parent, str, x, y, z, w, h, bg = '#114841', fg = '#fff4d2', angle = 0) {
    const cv = document.createElement('canvas')
    cv.width = Math.min(1536, Math.round(175 * w))
    cv.height = Math.round((cv.width * h) / w)
    let ctx = cv.getContext('2d'),
      lines = str.split('|'),
      height = cv.height / lines.length
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, cv.width, cv.height)
    ctx.strokeStyle = fg
    ctx.lineWidth = 3
    ctx.strokeRect(8, 8, cv.width - 16, cv.height - 16)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillStyle = fg
    lines.forEach((l, j) => {
      ctx.font =
        'bold ' +
        Math.round(height * 0.71) +
        'px ' +
        (/[א-ת]/.test(l) ? 'Arial, sans-serif' : 'Lilita, sans-serif')
      ctx.fillText(l, cv.width / 2, (j + 0.514) * height, cv.width * 0.906)
    })
    let map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    let mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.position.set(x, y, z)
    mesh.rotation.y = angle
    this.scene.add(mesh)
    this.signs.push(mesh)
    mesh.userData.parent = parent
    return mesh
  }
  point(kind, id, x, z, title, price, color = 0x21d47e, fl = 0, pad = true) {
    let tag = document.createElement('button')
    tag.className = 'way'
    tag.textContent = title
    if (price) {
      let cost = document.createElement('strong')
      cost.textContent = short(price)
      tag.append(cost)
    }
    let a = { kind, id, x, z, fl, tag, title, pad }
    this.hot.push(a)
    tag.onclick = () => this.feedback('use', a)
    document.querySelector('#labels').append(tag)
    if (!pad) return
    let p = z < -7 ? this.annex : this.fixed
    cyl(p, ink, x, fl + 0.061, z, 1.85, 0.113)
    cyl(p, color, x, fl + 0.151, z, 1.726, 0.15, 1.726, lit)
    cyl(p, 0xfffcdf, x, fl + 0.235, z, 1.505, 0.02, 1.505, lit)
    cyl(p, color, x, fl + 0.25, z, 1.36, 0.02, 1.36, lit)
    glow(p, foam, x, fl + 0.27, z, 0.78, 0.026, 0.181)
    glow(p, foam, x, fl + 0.272, z, 0.181, 0.026, 0.78)
    this.pucks.push(a)
  }
  town() {
    let p = this.fixed,
      m = this.moving,
      i = this.i,
      w = this.w
    part(p, 0x91c665, 0, -0.46, 0, 170, 0.62, 170)
    part(p, 0xc7d0cb, 0, -0.197, 2, 78, 0.32, 31)
    for (let x = -36; x <= 36; x += 3) part(p, 0xacb8b7, x, -0.028, 1, 0.034, 0.018, 25)
    for (let z = -12; z <= 13; z += 3) part(p, 0xacb8b7, 0, -0.029, z, 77, 0.018, 0.034)
    part(p, 0x566476, 0, -0.11, 16.5, 160, 0.176, 8.6)
    part(p, 0xccc6b9, 0, -0.19, 30, 150, 0.36, 20)
    part(p, milk, 0, -0.042, 12, 120, 0.15, 0.33)
    for (let x = -66; x < 66; x += 5) part(p, lemon, x, 0.002, 16.5, 2.72, 0.024, 0.109)
    for (let x of [-14, 14]) for (let z = 12.7; z < 21; z += 1) part(p, foam, x, 0.002, z, 2.71, 0.024, 0.55)
    for (let j = 0; j < [5, 7, 11][i]; j++) {
      let v = car(
        m,
        i === 2 && j % 3 !== 0 ? lemon : [0xe54332, 0x2d82d1, 0xfab02f, foam, mint][j % 5],
        i === 2 && j % 3 !== 0 ? 1 : 0,
      )
      v.rotation.y = j % 2 ? pi : 0
      this.cars.push([v, j % 2 ? -1 : 1, j * 13.21])
    }
    if (i === 0) {
      // The Capitol's colonnade, dome and gilded lantern beyond State Street.
      part(p, milk, -1, 5, 32, 16, 10, 6)
      part(p, foam, -1, 9.8, 32, 17, 1, 7)
      for (let x = -8; x <= 6; x += 2) cyl(p, foam, x, 4.61, 28.07, 1, 9.34)
      cyl(p, foam, -1, 12, 32, 10, 4.45)
      cyl(p, 0xe5cfad, -1, 14.23, 32, 10.65, 0.51)
      orb(p, foam, -1, 14.35, 32, 9.98, 10.51, 9.98)
      cyl(p, milk, -1, 19.46, 32, 1.862, 2.117)
      orb(p, lemon, -1, 20.99, 32, 1.21, 1.82, 1.21)
    }
    if (i === 0)
      for (let j = 0; j < 4; j++) {
        let x = -11 - 3.3 * j
        part(p, 0x637284, x, -0.037, 3, 3.3, 0.072, 12)
        part(p, foam, x + 1.58, 0.016, 3, 0.091, 0.028, 11.5)
        if (j !== 1) {
          let v = car(p, [red, foam, indigo, lemon][j])
          v.rotation.y = -pi / 2
          v.position.set(x, 0, 4)
          this.solid(x, 4, 2, 4.2)
        }
      }
    if (i > 0) {
      part(p, slate, -w - 2.4, -0.024, -1, 4.2, 0.08, 21)
      for (let z = -10; z < 9; z += 3) part(p, milk, -w - 4.12, 0.028, z, 0.15, 0.021, 1.8)
      let v = car(p, has(this.b, 10) ? foam : lemon, has(this.b, 10) ? 2 : 0)
      v.rotation.y = pi / 2
      v.position.set(-w - 2.4, 0.04, 1.5)
      if (has(this.b, 9)) v.visible = false
      else this.solid(-w - 2.4, 1.5, 2, 4)
      if (has(this.b, 9)) {
        this.drive = car(m, 0x42cfa1)
        this.drive.rotation.y = pi / 2
        for (let d of [-1, 1]) part(p, red, -w - 0.39, 1.86, d * 1.488, 0.794, 3.726, 0.264)
        part(p, oak, -w - 0.68, 1.526, 0, 1.45, 0.212, 3.18)
        part(p, red, -w - 0.9, 3.576, 0, 1.954, 0.256, 3.22)
        this.sign(p, 'PICKUP', -w - 1.119, 2.84, -0.064, 2.76, 0.785, '#b52730', '#fffbe0', -pi / 2)
      }
      if (has(this.b, 10) || this.s.ventures.includes(2)) {
        this.delivery = car(m, foam, 2)
        this.delivery.rotation.y = pi
      }
      this.sign(p, 'DRIVE THRU', -w - 2.32, 3.22, 4, 4.9, 1, '#b52730')
      part(p, ink, -w - 4.6, 1.53, 4, 0.13, 3, 0.13)
    }
    function tree(x, z) {
      blob(p, x, z, 4.8, 3.3, 0.04)
      part(p, wood, x, 1.55, z, 0.46, 3.1, 0.46)
      for (let j = 0; j < 4; j++)
        orb(
          p,
          [0x3f9947, 0x68bc3b, 0x98d43c, 0x71bb38][j],
          x + cos(j * 2) * 0.87,
          3.145 + j * 0.395,
          z + sin(j * 2) * 0.7,
          3.02,
          2.872,
          2.92,
        )
    }
    for (let d of [-1, 1]) {
      for (let j = 0; j < 5; j++) tree(d * (8 + j * 6), j % 2 ? 22.5 : 10)
      for (let x of [d * 6, d * 22]) {
        cyl(p, ink, x, 2.4, 11.4, 0.168, 4.8)
        cyl(p, ink, x, 0.443, 11.4, 0.453, 0.92)
        glow(p, 0xffda63, x, 4.84, 11.4, 0.638, 0.774, 0.638)
        part(p, ink, x, 5.26, 11.4, 0.88, 0.115, 0.88)
      }
    }
    part(p, mint, 6.69, 3.58, 11.39, 2.72, 0.67, 0.12)
    this.sign(p, ['STATE ST', 'MARKET ST', 'BROADWAY'][i], 6.69, 3.58, 11.456, 2.72, 0.67)
    for (let j = 0; j < 36; j++) {
      let x = (j % 12) * 9 - 49.5,
        z = j < 12 ? 44 : j < 24 ? -38 : Math.abs(x) < 41 ? -54 : 1
      let h = 6 + ((j * 13) % 7) * 1.89 + (i === 2 ? 10 + ((j * 7) % 22) : i * 2)
      let c = [0xd05840, 0xf4ac52, 0x4ab0b2, 0xed8662, 0x7897c3, 0xeedaac][j % 6]
      part(p, c, x, h / 2, z, 8.92, h, 10)
      part(p, milk, x, h + 0.2, z, 9.21, 0.457, 10.4)
      let f = z > 0 ? -1 : 1
      for (let y = 2; y < h - 0.8; y += 2.5)
        for (let a = -3; a <= 3; a += 2) {
          part(this.skyline, milk, x + a, y, z + f * 5.015, 1.43, 1.813, 0.139)
          part(
            this.skyline,
            (j + a + Math.floor(y)) % 5 ? 0x417697 : 0xffdf8b,
            x + a,
            y,
            z + f * 5.063,
            1.192,
            1.546,
            0.14,
          )
        }
      part(p, [red, mint, lemon, indigo][j % 4], x, 3.24, z + f * 5.36, 8.59, 0.62, 1.28)
      if (j === 5 || j === 6 || j === 7)
        this.sign(
          p,
          [
            i === 0 ? 'CAMPUS BOOKS' : 'RIVAL BAGELS',
            i === 2 ? 'MIDTOWN' : 'COFFEE',
            i === 0 ? 'WISCONSIN' : 'MARKET',
          ][j - 5],
          x,
          3.881,
          z - 6.05,
          7.15,
          1.042,
          '#24364a',
          '#fff0bf',
          pi,
        )
    }
    for (let n = 0; n < 10; n++) {
      let x = 44 * sin(n * 4),
        z = 47 * cos(n * 4)
      for (let k = 0; k < 3; k++) part(p, foam, x + 2 * k, 17 + 2 * (n % 4) + (k % 2), z, 4, 2, 3)
    }
  }

  deli() {
    const i = this.i,
      b = this.b,
      w = this.w,
      p = this.fixed,
      m = this.moving,
      f = this.facade,
      r = this.roof,
      a = this.annex,
      theme = [mint, 0xa62035, 0x294e7b][i]
    this.left = new T.Group()
    this.right = new T.Group()
    this.back = new T.Group()
    let back = this.back
    part(p, 0xc1956c, 0, -0.105, 0, 2 * w + 0.5, 0.214, 13)
    for (let x = -w; x < w; x++)
      for (let z = -6; z < 7; z++)
        part(
          p,
          (x + z) % 2 ? [0xfde7c4, 0xfff2df, 0xf9eae1][i] : [0xf7d8ab, 0xa9d1c4, 0xc3d6ec][i],
          x + 0.5,
          0.004,
          z,
          0.984,
          0.024,
          0.983,
        )
    part(back, 0x973828, 0, 3, -6.48, 2 * w + 0.25, 6, 0.314)
    this.solid(0, -6.49, 2 * w, 0.32)
    for (let j = 0; j < 12; j++)
      for (let k = -w; k < w; k += 1.21) {
        let x = k + 0.45 + (j % 2) * 0.59
        if (x < w)
          part(
            back,
            (j + Math.floor(k)) % 3 ? [0xe57349, 0xc95447, 0x476592][i] : [0xd75d36, 0x9d3f35, 0x365682][i],
            x,
            j * 0.5 + 0.25,
            -6.28,
            1.166,
            0.455,
            0.12,
          )
      }
    part(back, theme, 0, 0.9, -6.114, 2 * w, 1.8, 0.32)
    part(back, oak, 0, 1.85, -6.03, 2 * w + 0.1, 0.14, 0.53)
    part(back, wood, 0, 5.83, -6, 2 * w + 0.17, 0.36, 0.72)
    glow(back, 0xffda81, 0, 5.59, -5.99, 2 * w, 0.108, 0.51)
    this.sign(
      back,
      ['BAGEL  EMPIRE', 'JERSEY  DELI', 'EMPIRE  NYC'][i],
      0,
      4.26,
      -5.94,
      6.15,
      1.42,
      ['#ad2429', '#19664b', '#153d62'][i],
      '#fff2c1',
    )
    this.sign(back, 'מאפייה  •  BAKERY', 0, 3.075, -5.94, 4.15, 0.694)
    this.sign(
      back,
      'בייגל  BAGELS|Plain     $' +
        (this.s.prices[0] / 100).toFixed(2) +
        '|Everything   $' +
        (this.s.prices[1] / 100).toFixed(2),
      -5.3,
      4.04,
      -5.94,
      3.79,
      2.33,
      '#183b3a',
    )
    this.sign(
      back,
      'גבינת שמנת|Cream cheese   $' + (this.s.prices[2] / 100).toFixed(2) + '|On a bagel? Extra.',
      5.3,
      4.04,
      -5.94,
      3.79,
      2.33,
      '#183b3a',
    )
    for (let d of [-1, 1]) {
      let side = d < 0 ? this.left : this.right
      part(side, theme, d * w, 0.69, 0, 0.279, 1.38, 13)
      part(side, oak, d * w, 1.41, 0, 0.438, 0.137, 13)
      for (let z = -6; z <= 6; z += 3) {
        if (i > 0 && d === -1 && z === 0) continue
        part(side, theme, d * w, 3.5, z, 0.287, 4.61, 0.218)
      }
      part(side, glass, d * w, 3.387, 0, 0.072, 3.96, 12.7, boxGeo, clear)
      part(side, theme, d * w, 5.62, 0, 0.33, 0.84, 13)
      this.solid(d * w, 0, 0.257, 13)
      for (let j = 0; j < 2; j++) {
        let x = d * (2.67 + j * 4.42)
        cyl(back, ink, x, 5.87, -2.275, 0.055, 1.688)
        cyl(back, theme, x, 5.114, -2.275, 0.835, 0.271)
        cyl(back, lemon, x, 4.944, -2.275, 1.13, 0.162)
        cyl(back, 0xffeb9d, x, 4.834, -2.275, 0.934, 0.107, 0.934, lit)
      }
      part(f, theme, (d * (w + 2.99)) / 2, 0.84, 6.39, w - 3, 1.68, 0.29)
      part(f, glass, (d * (w + 2.99)) / 2, 3.33, 6.4, w - 3, 3.21, 0.12, boxGeo, clear)
      for (let x of [3, w, (w + 3) / 2]) part(f, theme, d * x, 3, 6.41, 0.237, 6, 0.343)
      this.solid((d * (w + 2.99)) / 2, 6.39, w - 3, 0.32)
      part(f, wood, (d * (w + 3)) / 2, 1.679, 6.61, w - 3, 0.16, 0.694)
      for (let x = 3.25; x < w; x += 0.66) {
        orb(f, 0x58a33d, x * d, 1.857, 6.74, 0.88, 0.656, 0.704)
        orb(f, x % 2 > 1 ? lemon : 0xff5578, x * d, 2.08, 6.931, 0.297)
      }
      this.sign(
        f,
        d === -1 ? 'שלום  •  HELLO' : 'תודה  •  THANK YOU',
        (d * (w + 3)) / 2,
        3.47,
        6.498,
        Math.min(w - 3.4, 4.37),
        0.973,
        '#184443',
        '#ffdf94',
      )
      for (let x = d * 4; Math.abs(x) < w - 1; x += d * 3.6) {
        this.table(p, x, 3.15, 0, has(b, 5))
      }
      cyl(p, clay, d * (w - 0.95), 0.407, 5.49, 0.92, 0.781)
      orb(p, 0x52a349, d * (w - 0.95), 1.166, 5.49, 1.34, 1.555, 1.312)
    }
    part(f, theme, 0, 5.64, 6.33, 2 * w + 0.31, 1.563, 0.57)
    for (let j = -w; j < w; j++) {
      part(f, j % 2 ? red : milk, j + 0.5, 4.748, 7.06, 1.003, 0.2, 1.859).rotation.x = 0.28
      part(f, j % 2 ? red : milk, j + 0.5, 4.31, 7.91, 1.003, 0.465, 0.175)
    }
    this.sign(
      f,
      ['BAGEL EMPIRE', 'JERSEY BAGELS', 'BAGEL EMPIRE NYC'][i],
      0,
      5.79,
      6.671,
      10.45,
      1.292,
      '#133e3a',
      '#fff3a5',
    )
    bread(f, 0, 7.689, 6.853, 2.861, true)
    if (i !== 2) part(f, clay, 0, 6.192, 0, 2 * w + 0.35, 0.391, 13)
    // Counter, display trays, register and bakery
    part(p, theme, -1.273, 0.604, 0, 7.67, 1.168, 1.183)
    this.solid(-1.27, 0, 7.71, 1.163)
    for (let x = -5; x < 2.6; x += 0.338) part(p, 0x195550, x, 0.622, 0.619, 0.067, 1.162, 0.09)
    part(p, wood, -1.253, 1.217, 0, 7.967, 0.163, 1.362)
    part(p, oak, -1.253, 1.318, 0, 7.967, 0.078, 1.378)
    part(p, lemon, -1.25, 0.135, 0.632, 7.672, 0.1, 0.072)
    this.sign(p, 'ORDER HERE', -2, 0.721, 0.692, 2.184, 0.591, '#ac2b27')
    this.sign(p, 'FRESH DAILY', 0.968, 0.718, 0.692, 2.693, 0.579)
    for (let x of [-2, ...(has(b, 1) ? [-3.9] : [])]) {
      part(p, ink, x, 1.384, 0.124, 0.789, 0.1, 0.636)
      part(p, slate, x, 1.56, 0, 0.138, 0.32, 0.178)
      part(p, ink, x, 1.826, 0.03, 0.851, 0.58, 0.157)
      glow(p, 0x83ffc9, x, 1.827, 0.119, 0.731, 0.433, 0.032)
      this.sign(
        p,
        '$ ' + (this.s.prices[0] / 100).toFixed(2),
        x,
        1.825,
        0.141,
        0.724,
        0.408,
        '#123c36',
        '#71ffad',
      )
    }
    for (let t = 0; t < 2; t++) {
      part(p, 0xfde4ac, 0.53, 1.374 + t * 0.408, 0, 3.86, 0.046, 1.01)
      for (let j = 0; j < 7; j++)
        for (let k = 0; k < 2; k++)
          bread(p, -1 + j * 0.513, 1.488 + t * 0.408, 0.241 - k * 0.492, 0.455, false, !!t && !k)
    }
    for (let x of [-1.38, 2.451]) for (let z of [-0.49, 0.49]) part(p, lemon, x, 1.826, z, 0.062, 0.936, 0.06)
    part(p, glass, 0.537, 1.81, 0.486, 3.8, 0.887, 0.027, boxGeo, clear)
    part(p, oak, 0.535, 2.264, 0, 3.912, 0.067, 1.15)
    glow(p, 0xffe294, 0.55, 2.2, 0.436, 3.74, 0.052, 0.099)
    for (let j = -2; j <= 2; j++) {
      let x = j * 1.271
      part(p, wood, x, 1.217, -5.49, 1.264, 2.426, 0.872)
      for (let k = 0; k < 3; k++) {
        part(p, oak, x, 0.415 + k * 0.781, -5.014, 1.249, 0.113, 0.795)
        for (let d of [-1, 1]) bread(p, x + d * 0.295, 0.732 + k * 0.781, -4.923, 0.548, true, k === 2)
      }
    }
    this.solid(0, -5.255, 6.34, 1.065)
    this.oven(p, 4.326, -5.21, 0, has(b, 7) || i > 0)
    this.solid(4.326, -5.21, 2.326, 1.508)
    part(p, foam, -4.961, 1.466, -5.327, 2.832, 2.847, 1.289)
    this.solid(-4.96, -5.32, 2.87, 1.32)
    for (let d of [-1, 1]) {
      part(p, slate, -4.962 + d * 0.673, 1.487, -4.636, 1.244, 2.55, 0.112)
      for (let j = 0; j < 4; j++) {
        for (let n = 0; n < 3; n++)
          cyl(
            p,
            [0x47d492, milk, 0xffa04a, red][j],
            -5.312 + d * 0.673 + n * 0.359,
            0.551 + j * 0.567,
            -4.508,
            0.245,
            0.39,
          )
        part(p, foam, -4.959 + d * 0.673, 0.312 + j * 0.567, -4.531, 1.208, 0.065, 0.281)
      }
    }
    if (has(b, 3)) {
      cyl(p, foam, -4.939, 1.912, 0, 0.65, 1.13)
      cyl(p, red, -4.939, 2.474, 0, 0.693, 0.147)
      part(p, slate, -4.939, 1.73, 0.425, 0.132, 0.162, 0.418)
    }
    if (has(b, 0) || i === 2) {
      this.conveyor(p, 5.95, -2.23, 0)
      this.solid(5.95, -2.23, 1.34, 3.819)
    }
    if (has(b, 4)) {
      part(p, slate, -6.515, 1.197, 0.23, 0.23, 2.383, 0.421)
      part(p, ink, -6.515, 1.798, 0.476, 1.209, 1.645, 0.181)
      this.sign(p, 'ORDER|בייגל|Express', -6.515, 1.817, 0.575, 1.079, 1.486)
    }
    this.point('serve', 0, -2, 1.45, 'Serve', 0, 0, 0, false)
    this.point('bake', 0, 3.54, -3.29, 'Bake a batch', 0, 0, 0, false)
    this.point('collect', 0, 1.435, 1.434, 'Collect', 0, 0xffb11c)
    this.point(
      'hire',
      0,
      -5.82,
      1.87,
      b.staff[0] ? 'Staff' : 'Hire cashier',
      b.staff[0] ? 0 : roles[0][1],
      0x4ca0f9,
    )
    let remaining = builds.map((_, k) => k).filter((k) => !has(b, k) && i >= (builds[k][3] || 0))
    for (let [n, x, z] of [
      [0, 3.875, 0.316],
      [1, -5.96, -2.125],
      [2, 1.003, -2.496],
    ]) {
      let id = remaining[n]
      if (id !== undefined) this.point('build', id, x, z, builds[id][0], builds[id][1])
    }
    if (has(b, 8)) {
      part(a, 0xe0ad76, 0, 0.012, -11, 15, 0.056, 8.252)
      part(a, theme, 0, 2.458, -15, 15, 4.961, 0.312)
      for (let x of [-7.5, 7.5]) part(a, theme, x, 1.154, -11, 0.284, 2.308, 8)
      this.sign(a, 'TEST KITCHEN', 0, 3.772, -14.812, 7, 1.042)
      this.conveyor(a, -4.4, -11, 0)
      this.oven(a, 4.62, -13.84, 0, true)
      this.point('room', 1, -3.16, -3.37, 'Test kitchen', 0, 0xbf75ed)
      this.point('room', 0, 0, -8.36, 'Deli', 0, 0xbf75ed)
      this.solid(-4.4, -11, 1.34, 3.819)
      this.solid(4.62, -13.84, 2.36, 1.63)
    }
    if (i === 2) {
      for (let fl of [6, 12]) {
        part(r, fl === 6 ? 0xe5ad73 : 0xffdab0, 0, fl - 0.153, 0, 2 * w, 0.302, 13)
        for (let d of [-1, 1]) {
          part(r, indigo, d * w, fl + (fl === 6 ? 3 : 0.45), 0, 0.26, fl === 6 ? 6 : 0.91, 13)
          part(r, indigo, 0, fl + (fl === 6 ? 3 : 0.45), d * 6.43, w * 2, fl === 6 ? 6 : 0.91, 0.27)
        }
        if (fl === 6) {
          for (let x = -w + 1; x < w; x += 2) {
            part(r, glass, x, 9.35, 6.612, 1.528, 3.128, 0.1)
            part(r, milk, x, 8, 6.658, 1.72, 0.154, 0.252)
          }
          this.sign(r, 'EMPIRE HQ', 0, 9.11, -6.266, 6, 1.214)
          part(r, wood, 0, 6.66, -2.61, 5, 1.3, 1.622)
          this.solid(0, -2.61, 5, 1.622, 6)
          for (let x of [-1.66, 0, 1.66]) {
            part(r, ink, x, 7.881, -2.63, 1.15, 0.926, 0.193)
            glow(r, glass, x, 7.88, -2.513, 1.01, 0.773, 0.03)
          }
          if (has(b, 11))
            for (let x of [-10, -7, 7, 10]) {
              this.conveyor(r, x, 1.86, 6)
              this.oven(r, x, -2.78, 6, true)
              this.solid(x, 1.86, 1.37, 3.819, 6)
              this.solid(x, -2.78, 2.31, 1.58, 6)
            }
        } else
          for (let x of [-10, -5, 5, 10])
            for (let z of [-3, 2]) {
              this.table(r, x, z, 12, true)
              cyl(r, red, x, 15, z, 3, 0.255)
              cyl(r, wood, x, 13.972, z, 0.091, 2)
            }
      }
      for (let k of [-10, -5, 5, 10]) {
        let a = person(m, Math.abs(k) + (k < 0 ? 3 : 1))
        a.root.position.set(k, 12, -1.74)
        a.root.rotation.y = pi
        this.roofGuests.push(a)
      }
      for (let x of [-10, 10]) {
        part(r, oak, x, 12.4, -5.66, 8, 0.81, 0.967)
        for (let n = -3; n <= 3; n++) {
          orb(r, 0x4eab57, x + n, 13.12, -5.66, 1.586, 1.34, 1.32)
          orb(r, n % 2 ? red : lemon, x + n, 13.53, -5.286, 0.42)
        }
      }
      this.point('lift', 6, 7.82, 1.25, 'HQ elevator', 0, 0xbe73ef)
      this.point('lift', 12, 3.6, 3.77, 'Rooftop', 0, 0xbe73ef, 6)
      this.point('lift', 0, -3.6, 3.77, 'Deli', 0, 0xbe73ef, 6)
      this.point('biz', 0, 1.86, -0.76, 'Ventures', 0, lemon, 6)
      this.point('lift', 6, 2.24, 3.77, 'HQ', 0, 0xbe73ef, 12)
    }
  }
  table(p, x, z, fl, best) {
    cyl(p, slate, x, fl + 0.576, z, 0.259, 1.14)
    cyl(p, best ? 0xffad49 : oak, x, fl + 1.119, z, 1.883, 0.177)
    for (let d of [-1, 1]) {
      let u = x + d * 1.369
      cyl(p, ink, u, fl + 0.35, z, 0.201, 0.674)
      cyl(p, best ? mint : red, u, fl + 0.683, z, 0.867, 0.233)
      part(p, best ? mint : red, u + d * 0.409, fl + 1.018, z, 0.121, 0.736, 0.776)
    }
    cyl(p, foam, x, fl + 1.38, z, 0.234, 0.385)
    orb(p, 0x40ac3f, x, fl + 1.646, z, 0.454)
    blob(p, x, z, 3.1, 2, fl + 0.04)
    this.solid(x, z, 3.39, 1.686, fl)
    if (!fl) this.tables.push([x, z])
  }
  oven(p, x, z, y, big) {
    part(p, big ? indigo : slate, x, y + 1.45, z, 2.242, 2.83, 1.51)
    for (let j = 0; j < 2; j++) {
      let h = y + j * 1.094 + 0.693
      part(p, ink, x, h, z + 0.77, 2.085, 0.993, 0.139)
      glow(p, 0xf8842e, x, h, z + 0.863, 1.776, 0.694, 0.051)
      for (let n = -1; n <= 1; n++) bread(p, x + n * 0.534, h - 0.127, z + 0.942, 0.481, false, false)
      part(p, milk, x, h + 0.378, z + 0.907, 1.666, 0.077, 0.095)
    }
    for (let n = -2; n <= 2; n++)
      glow(p, n === 2 ? 0x23ff94 : lemon, x + n * 0.382, y + 2.55, z + 0.768, 0.179, 0.159, 0.06)
    if (big) {
      cyl(p, slate, x + 0.571, y + 3.107, z, 0.467, 0.533)
      part(p, ink, x + 0.571, y + 3.367, z, 0.711, 0.182, 0.694)
    }
  }
  conveyor(p, x, z, fl) {
    part(p, slate, x, fl + 0.646, z, 1.42, 1.27, 3.89)
    for (let j = 0; j < 14; j++) part(p, 0x85949e, x, fl + 1.293, z - 1.777 + j * 0.277, 1.377, 0.1, 0.176)
    for (let d of [-1, 1]) part(p, lemon, x + d * 0.707, fl + 1.36, z, 0.128, 0.214, 4)
    cyl(p, foam, x, fl + 2.1, z - 1.61, 1.516, 1.38)
    cyl(p, red, x, fl + 2.872, z - 1.61, 1.558, 0.273)
    for (let n = 0; n < 4; n++) {
      let o = bread(this.moving, x, fl + 1.516, z, 0.678, false, false)
      this.belts.push([o, z, n, fl])
    }
  }

  spawn(x, z, k) {
    let g = guest(this.s),
      model = person(this.moving, k ?? Math.floor(Math.random() * 15))
    if (g.type === 8) {
      part(model.body, ink, 0, 1.74, 0.421, 0.905, 0.193, 0.04)
      orb(model.body, lemon, 0, 1.031, 0.274, 0.226)
    }
    g.model = model
    g.x = x
    g.z = z
    g.phase = k === undefined ? 'arrive' : 'line'
    g.path = []
    g.timer = 0
    g.facing = pi
    if (k === undefined)
      g.path = [
        [x, 10.04],
        [-1.81, 9.43],
      ]
    this.guests.push(g)
  }
  queue() {
    return this.guests.filter((g) => g.phase === 'line')
  }
  ready() {
    let g = this.queue()[0]
    return g && g.z < 1.54 && Math.abs(g.x + 2) < 0.24 ? g : null
  }
  say(g, msg) {
    if (!g.bubble) {
      g.bubble = document.createElement('span')
      g.bubble.className = 'bubble'
      document.querySelector('#labels').append(g.bubble)
    }
    g.bubble.textContent = msg
    g.linger = 3.12
  }
  checkout(g, fail = false) {
    if (!g) return
    let result = fail ? lost(this.s, g) : serve(this.s, g)
    if (!result) {
      this.feedback('empty')
      return
    }
    this.serviceClock = 0
    if (result.lost) {
      g.model.smile.rotation.z = pi
      g.phase = 'exit'
      g.path = [
        [-0.44, g.z],
        [0.1, 8.9],
        [this.i ? 15 : -13, 10],
      ]
    } else {
      g.phase = 'seat'
      let spot =
        this.tables.find(([x, z]) => x > 0 && !this.guests.some((u) => u.seat === x)) ||
        this.tables.find(([x]) => !this.guests.some((u) => u.seat === x))
      if (spot) {
        g.seat = spot[0]
        let pos = spot[0]
        g.path = [
          [-0.27, 1.43],
          [pos, 1.47],
          [pos, 2.08],
        ]
      } else
        g.path = [
          [0.14, 1.38],
          [1.03, 5.32],
        ]
    }
    this.say(g, result.message)
    this.feedback('order', result)
  }
  customers(dt, t) {
    let b = this.b,
      s = this.s
    this.spawnClock += dt
    this.serviceClock += dt
    if (
      this.spawnClock > pace(s, b, this.i) &&
      this.guests.filter((g) => ['arrive', 'line'].includes(g.phase)).length < capacity(b, this.i)
    ) {
      this.spawnClock = 0
      this.spawn(Math.random() < 0.5 ? 7 : -7, 10.94)
    }
    let q = this.queue()
    if (auto(s) && b.stock && this.ready() && this.serviceClock > service(s, b)) this.checkout(this.ready())
    for (let g of this.guests) {
      let target = g.path[0],
        eating = false
      if (g.phase === 'line') {
        let index = q.indexOf(g)
        target = [-2 - Math.max(0, index - 5) * 1.37, 1.361 + Math.min(index, 5) * 1.513]
        g.wait += dt
        if (g.wait > patience(g, s, b)) this.checkout(g, true)
        if (g.phase === 'line' && g.wait > patience(g, s, b) * 0.72 && !g.warn) {
          g.warn = true
          this.say(g, pick(['I came here for ONE bagel.', 'Is this the express line?', 'I have class soon!']))
        }
      } else if (!target) {
        if (g.phase === 'arrive') g.phase = 'line'
        else if (g.phase === 'seat') {
          g.phase = 'eat'
          g.timer = 3.86
          g.facing = 0
        } else if (g.phase === 'eat') {
          eating = true
          g.timer -= dt
          if (g.timer <= 0) {
            g.phase = 'exit'
            g.path = g.seat
              ? [
                  [g.x, 1.531],
                  [0.086, 1.532],
                  [1.21, 8.88],
                  [13, 10],
                ]
              : [
                  [1.13, 9.2],
                  [12, 10],
                ]
            g.seat = null
          }
        } else if (g.phase === 'exit') {
          g.phase = 'gone'
          this.moving.remove(g.model.root)
          g.bubble?.remove()
        }
      }
      let moving = false
      if (target) {
        let dx = target[0] - g.x,
          dz = target[1] - g.z,
          l = Math.hypot(dx, dz)
        if (l < 0.06) {
          if (g.phase !== 'line') g.path.shift()
          else g.facing = pi
        } else {
          let speed = Math.min(l, dt * (g.phase === 'line' ? 3.26 : 2.49))
          g.x += (dx / l) * speed
          g.z += (dz / l) * speed
          g.facing = Math.atan2(dx, dz)
          moving = true
        }
      }
      g.model.root.position.set(g.x, 0, g.z)
      g.model.root.rotation.y = g.facing
      g.model.pose(t + g.threshold, moving, g.phase === 'seat' || eating, eating)
      if (g.linger) g.linger -= dt
    }
    this.guests = this.guests.filter((g) => g.phase !== 'gone')
  }
  allowed(x, z) {
    if (this.floor > 0 && (Math.abs(x) > this.w - 0.56 || Math.abs(z) > 5.82)) return false
    if (this.room && (Math.abs(x) > 7 || z < -14.47 || z > -7.16)) return false
    if (
      !this.room &&
      (z < -10.95 || z > 22.49 || Math.abs(x) > 22.79 || (has(this.b, 8) && z < -6.7 && Math.abs(x) < 8.1))
    )
      return false
    return !this.solids.some(([l, r, f, u, y]) => y === this.floor && x > l && x < r && z > f && z < u)
  }
  transport(a) {
    this.reset()
    this.room = a.kind === 'room' && a.id === 1
    this.floor = a.kind === 'lift' ? a.id : 0
    if (this.room) this.z = -10.16
    else if (this.floor === 12) {
      this.tilt = 0.157
      this.zoom = 8.25
    }
  }
  nearest() {
    let best = null,
      min = 2.19
    for (let a of this.hot) {
      if (
        a.fl !== this.floor ||
        (a.kind === 'collect' && this.b.till === 0) ||
        (a.kind === 'serve' && !this.ready())
      )
        continue
      let d = Math.hypot(this.x - a.x, this.z - a.z)
      if (d < min) {
        min = d
        best = a
      }
    }
    return best
  }
  jump() {
    if (this.y <= 0) this.vy = 7.44
  }
  pos(x, y, z) {
    let v = new T.Vector3(x, y, z).project(this.camera)
    return v.z > 1 || v.z < 0 || Math.abs(v.x) > 1.06 || Math.abs(v.y) > 1.07
      ? null
      : [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]
  }
  labels() {
    let used = [],
      prompt = this.nearest()
    let place = (el, x, y, z, show, h = 48) => {
      let pt = show && this.pos(x, y, z)
      if (pt) {
        let wid = el.offsetWidth || 130
        let [l, t] = pt
        if (
          t < 83 ||
          t > innerHeight - 126 ||
          l < wid * 0.5 ||
          l > innerWidth - wid * 0.5 ||
          used.some((a) => Math.abs(a[0] - l) < (wid + a[2]) * 0.5 + 5 && Math.abs(a[1] - t) < h + 4)
        )
          pt = null
        else {
          used.push([l, t, wid])
          el.style.translate = 'calc(' + Math.round(l) + 'px - 50%) calc(' + Math.round(t) + 'px - 100%)'
        }
      }
      el.style.visibility = pt ? 'visible' : 'hidden'
    }
    for (let a of this.hot) {
      let d = Math.hypot(a.x - this.x, a.z - this.z),
        same = a.fl === this.floor && (!this.room ? a.z > -7 : a.z < -7)
      if (a.kind === 'collect' && a.sum !== this.b.till) {
        a.sum = this.b.till
        a.tag.textContent = 'Collect ' + short(this.b.till)
      }
      if (a.kind === 'serve' && a.guest !== this.ready()) {
        a.guest = this.ready()
        a.tag.textContent = 'Serve ' + (a.guest ? types[a.guest.type] : '')
      }
      let show =
        same &&
        !(a.kind === 'room' && this.z > 2.84 && a.id === 1) &&
        !(a.kind === 'build' && a.z < 0 && this.z > 1.55) &&
        d < (innerWidth < 650 ? 7.96 : 8.75) &&
        !(a.kind === 'serve' && (!this.ready() || auto(this.s))) &&
        !(a.kind === 'collect' && !this.b.till)
      a.tag.classList.toggle('near', prompt === a)
      place(a.tag, a.x, a.fl + (a.kind === 'serve' ? 2.82 : a.kind === 'bake' ? 1.9 : 0.692), a.z, show)
    }
    for (let g of this.guests)
      if (g.bubble) place(g.bubble, g.x, 2.74, g.z, g.linger > 0 && !this.floor && !this.room, 60)
  }
  frame(dt, t, input) {
    this.now = t
    let { mx, mz, sprint } = input,
      len = Math.max(1, Math.hypot(mx, mz)),
      speed = ((sprint ? 7.91 : 4.72) * Math.min(dt, 0.16)) / len
    let dx = (mx * cos(this.yaw) + mz * sin(this.yaw)) * speed,
      dz = (-mx * sin(this.yaw) + mz * cos(this.yaw)) * speed
    if (this.allowed(this.x + dx, this.z)) this.x += dx
    if (this.allowed(this.x, this.z + dz)) this.z += dz
    let moving = !!(mx || mz)
    if (moving) this.facing = Math.atan2(dx, dz)
    this.vy -= 18.7 * Math.min(dt, 0.16)
    this.y = Math.max(0, this.y + Math.min(dt, 0.16) * this.vy)
    if (this.y <= 0) this.vy = 0
    let av = this.avatar
    av.root.position.set(this.x, this.floor + this.y, this.z)
    av.root.rotation.y = this.facing
    av.pose(t, moving, this.carry > t)
    let elapsed = dt
    while (elapsed > 0.001) {
      let step = Math.min(0.08, elapsed)
      this.customers(step, t)
      elapsed -= step
    }
    for (let [a, k, x, z] of this.hands) {
      let moving = [3, 4, 5, 6].includes(k),
        f = t * 0.9 + k
      a.root.position.x = x + (moving ? sin(f) * 0.78 : 0)
      a.root.rotation.y = moving ? cos(f) * 1.5 : sin(f) * 0.31
      a.pose(t + k, moving, k === 1 || k === 6)
      if (!moving) a.arms[0].rotation.x = -0.71 + 0.41 * sin(t * 4 + k)
    }
    for (let [o, z, n, y] of this.belts) {
      o.position.z = z - 1.8 + ((t * 1.32 + n * 0.92) % 3.68)
      o.visible = (y === 0 || this.floor === 6) && this.b.stock > 0
    }
    if (this.drive) {
      let cycle = t % 15
      this.drive.position.set(
        -this.w - 2.4,
        0.058,
        cycle < 6 ? 10 - cycle * 1.65 : cycle < 10 ? 0.1 : 0.1 - (cycle - 10) * 3,
      )
    }
    if (this.delivery) this.delivery.position.set(38 - ((t * 5.1) % 76), 0, 14.6)
    for (let guest of this.roofGuests) {
      guest.root.visible = this.floor === 12
      guest.pose(t, false, true, true)
    }
    for (let [v, d, off] of this.cars) v.position.set((((t * 6.3 + off) % 93) - 46.5) * d, 0, 16.48 + d * 1.83)
    let a = this.yaw,
      r = this.zoom * (innerWidth < 610 ? 1.177 : 1),
      h = this.tilt,
      c = this.camera
    // Keep the chase camera on the near side of the surrounding architecture.
    if (this.i === 0 && cos(a) > 0 && this.z > 11 && Math.abs(this.x) < 11)
      r = Math.min(r, (27.24 - this.z) / cos(a))
    c.position.set(
      this.x + r * sin(a) * cos(h),
      this.floor + 1.65 + this.y * 0.48 + r * sin(h),
      this.z + r * cos(a) * cos(h),
    )
    c.lookAt(this.x, this.floor + 1.544 + this.y * 0.55, this.z)
    c.updateMatrixWorld()
    let near = this.z < 8.19 && this.z > -7 && Math.abs(this.x) < this.w + 1,
      fl = this.floor
    let visibility = [
      !this.room,
      true,
      !near && !fl && !this.room,
      !!fl || (!near && !this.room),
      !!this.room,
      !this.room && (!near || c.position.x > -this.w),
      !this.room && (!near || c.position.x < this.w),
      !this.room && (!near || c.position.z > -6.45),
    ]
    if (!near && !this.room && !fl) {
      // Cut away any wall between the camera and a player walking around the shop.
      if (this.z < -6.42 && c.position.z > -6.42) {
        visibility[7] = false
        visibility[2] = false
        visibility[3] = false
      }
      if ((this.x < -this.w && c.position.x > -this.w) || (this.x > this.w && c.position.x < this.w)) {
        visibility[5] = false
        visibility[6] = false
        visibility[2] = false
        visibility[3] = false
      }
    }
    if (this.i === 2) visibility[3] = fl === 12 || (!near && visibility[2])
    if (fl === 6) {
      visibility[3] = true
      this.roof.traverse((a) => {
        if (a.userData.geo)
          a.visible =
            a.position.y < 11.6 &&
            !(a.position.z >= 6.2 && c.position.z > 5.9) &&
            !(a.position.z <= -6.2 && c.position.z < -5.9) &&
            !(Math.abs(a.position.x) >= this.w && Math.abs(c.position.x) > this.w)
      })
    } else if (this.lastFloor === 6) this.roof.traverse((a) => (a.visible = true))
    if (fl === 6 || this.lastFloor === 6) this.batches[3].update()
    this.lastFloor = fl
    visibility[8] = !this.room && !(this.economy && near && this.floor === 0)
    // Skip off-screen traffic, figures and production belts on lower-powered devices.
    if (this.quality === 'Low') {
      const visible = (p, margin) => {
        const v = p
          .clone()
          .add(new T.Vector3(0, 1.3, 0))
          .project(c)
        return v.z < 1 && v.z > 0 && Math.abs(v.x) < 1 + margin && Math.abs(v.y) < 1 + margin
      }
      for (const [car] of this.cars) car.visible = visible(car.position, 0.75)
      for (const g of this.guests) g.model.root.visible = visible(g.model.root.position, 0.44)
      for (const [a] of this.hands) a.root.visible = visible(a.root.position, 0.44)
    } else {
      for (const [car] of this.cars) car.visible = true
      for (const g of this.guests) g.model.root.visible = true
      for (const [a] of this.hands) a.root.visible = true
    }
    this.batches[1].update()
    this.batches.forEach((x, j) => x.show(visibility[j]))
    for (let mesh of this.signs) {
      let idx = [
        this.fixed,
        this.moving,
        this.facade,
        this.roof,
        this.annex,
        this.left,
        this.right,
        this.back,
      ].indexOf(mesh.userData.parent)
      mesh.visible = visibility[idx]
    }
    let night = clamp((0.15 - cos(((this.s.time % 480) / 480 - 0.25) * pi * 2)) * 2.78, 0, 1)
    this.scene.background.set(0x77d4ff).lerp(new T.Color(0x24336c), night)
    this.scene.fog.color.copy(this.scene.background)
    this.fill.intensity = 1.87 - night * 0.36
    this.sun.intensity = 1.87 - night * 1.26
    this.labels()
    this.renderer.render(this.scene, c)
  }
}
