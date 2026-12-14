'use strict'
// Each district is laid out on a 4 x 3 cutaway. Edges are physical, bidirectional links.
// An arena number selects encounter balance, independently of the location or art.
const districts = [
  { name: '晴空环线', en: 'SKY LOOP', from: 4, boss: 3, keys: [0, 8], chief: '九尾 · 幽灯' },
  { name: '锈雪工区', en: 'FOUNDRY', from: 16, boss: 23, keys: [14, 21], chief: '铁卫 · 轰鸣' },
  { name: '夜行终点', en: 'NIGHT MAIL', from: 28, boss: 27, keys: [29, 33], chief: '赤魇' },
]
const streetNames = [
  '风铃高架',
  '蓝鲸电台',
  '空中渡口',
  null,
  null,
  '柠汽商店街',
  '鸽群广场',
  '纸飞机社',
  null,
  '蓝线隧道',
  '沉箱码头',
  '遗失物仓',
  '白烟回廊',
  '双极变电所',
  null,
  '雪盲观测台',
  null,
  '六角锅炉',
  '断电吊桥',
  '铸火升降井',
  '夜班食堂',
  '心跳机房',
  '琥珀密库',
  null,
  '月面停车场',
  '星轨枢纽',
  null,
  null,
  null,
  null,
  '灯笼横丁',
  '无声放映室',
  '倒悬水庭',
  '旧城邮局',
  '尾灯车库',
  '无人收件处',
]
const originalScenes = { 4: 0, 8: 1, 3: 2, 16: 3, 14: 4, 23: 5, 28: 6, 29: 7, 26: 8, 27: 9 }
const encounters = { ...originalScenes, 0: 1, 6: 1, 21: 4, 12: 4, 33: 7, 34: 7 }
// The journal and the rooms are deliberately independent. Old saves retain the same six IDs.
const letters = {
  7: [
    '纸飞机社',
    '铅笔印',
    '作业纸背面，几行小得快要看不清的字。',
    '“今天我的脚自己往左走了。\n如果明天也能走两步，就当有人听见了。”',
    '这一页的左下角，有两枚小小的鞋印。',
  ],
  11: [
    '遗失物仓',
    '雨声',
    '一盘磁带的纸套里，夹着折过四次的便签。',
    '“不是下雨。是那个人在按键。\n试着把耳机摘了，还是能听见。太好了。”',
    '最后三个字写了又划，划了又写。',
  ],
  15: [
    '雪盲观测台',
    '对焦',
    '票根背面画着一只歪歪扭扭的长方形。',
    '“找到天空的边了。直的，四个角。\n那个人也会把额头贴在这上面吗？”',
    '纸上有一小块蹭花的蓝墨水。',
  ],
  22: [
    '琥珀密库',
    '停表',
    '折成三角的纸片，边沿全是数字。',
    '“那个人暂停的时候，我想数到三。\n每次都只能数到一。等多久都是一。”',
    '在一排细细的「一」后面，她画了个笑脸。',
  ],
  31: [
    '无声放映室',
    '片尾',
    '电影票背后，圆珠笔快没油了。',
    '“片尾放完，我还在挥手。\n假装是在跟别人打招呼。其实哪有别人。”',
    '最下面的名字只写了一半。',
  ],
  35: [
    '无人收件处',
    '存根',
    '这张寄件单从未投递，收件地址空着。',
    '“如果明天还来，随便按一下。\n不用说是你。我认得。”',
    '寄件人一栏，只有一个「凛」字。',
  ],
}
const drinks = [5, 20, 30]
const nodes = streetNames.map((s, id) => {
  const district = Math.floor(id / 12),
    floor = 2 - Math.floor((id % 12) / 4),
    arena = encounters[id],
    orig = originalScenes[id]
  return {
    id,
    district,
    floor,
    col: id % 4,
    name: s || names[orig],
    art: orig == null ? 'c' + id : 'scene' + orig,
    arena,
    boss: districts[district].boss === id,
    key: districts[district].keys.includes(id),
    secret: !!letters[id],
    rest: drinks.includes(id),
    links: [],
  }
})
for (const route of [
  [4, 0, 1, 2, 3],
  [4, 5, 6],
  [4, 8, 9, 10],
  [1, 5, 9],
  [2, 6, 10],
  [16, 12, 13, 14],
  [16, 17, 18, 19, 23],
  [16, 20, 21],
  [13, 17, 21],
  [14, 18],
  [28, 24, 25, 26, 27],
  [28, 29, 30],
  [28, 32, 33, 34],
  [25, 29, 33],
  [26, 30, 34],
  [3, 16],
  [23, 28],
])
  for (let i = 1; i < route.length; i++) {
    const a = nodes[route[i - 1]],
      b = nodes[route[i]]
    for (const [u, v] of [
      [a, b],
      [b, a],
    ]) {
      const type =
        u.district !== v.district
          ? u.boss
            ? 'right'
            : 'left'
          : v.floor > u.floor
            ? 'up'
            : v.floor < u.floor
              ? 'down'
              : v.col > u.col
                ? 'right'
                : 'left'
      u.links.push({ type, to: v.id, x: exitX(type) })
    }
  }
function exitX(type) {
  return { left: 78, right: 1362, up: 430, down: 1010 }[type]
}
const sideOf = (l) => (l.type === 'left' ? -1 : l.type === 'right' ? 1 : 0)
const access = (l) => !l.wall || g.revealed.has(l.wall)
const shuffled = (a) => {
  const v = [...a]
  for (let i = v.length - 1; i > 0; i--) {
    const j = int(0, i)
    ;[v[i], v[j]] = [v[j], v[i]]
  }
  return v
}
// Pick only dead ends. A hidden room occupies the next free grid cell beyond its wall.
function shuffleCity() {
  for (const n of nodes) n.links = n.links.filter((l) => !l.wall && !l.shortcut)
  const unseen = shuffled(
    Object.keys(letters)
      .map(Number)
      .filter((id) => !save.letters.includes(id)),
  )
  const rewards = shuffled([7, 11, 15, 22, 31, 35])
  const count = Math.min(unseen.length, int(2, 4))
  g.prizes = {}
  g.walls = {}
  const layout = []
  for (let i = 0; i < 3; i++) {
    const d = districts[i]
    const slots = []
    for (const n of nodes.filter((n) => n.district === i && !n.secret && !n.boss)) {
      for (const side of [-1, 1]) {
        if (n.links.some((l) => sideOf(l) === side)) continue
        const col = n.col + side
        if (nodes.some((m) => !m.secret && m.district === i && m.floor === n.floor && m.col === col)) continue
        slots.push({ n, side, col })
      }
    }
    // Give both rooms new addresses on consecutive runs.
    const options = shuffled(slots.filter((v) => !save.lastWalls?.includes(v.n.id)))
    const choice = [...options, ...shuffled(slots.filter((v) => !options.includes(v)))].slice(0, 2)
    const hidden = shuffled(nodes.filter((n) => n.district === i && n.secret))
    for (const [j, secret] of hidden.entries()) {
      const { n, side, col } = choice[j],
        type = side > 0 ? 'right' : 'left',
        back = side > 0 ? 'left' : 'right'
      layout.push(n.id)
      secret.col = col
      secret.floor = n.floor
      const door = { type, x: exitX(type), to: secret.id, wall: secret.id }
      n.links.push(door)
      secret.links.push({ type: back, x: exitX(back), to: n.id, wall: secret.id })
      g.walls[n.id] = { door, side, hits: 0, need: int(3, 4), hinted: false }
      g.prizes[secret.id] = rewards.indexOf(secret.id) < count ? unseen.pop() : 0
    }
    // Two adjoining service rooms share a hatch once both sides have been discovered.
    const [a, b] = hidden
    if (a.col === b.col && Math.abs(a.floor - b.floor) === 1) {
      for (const [n, m] of [
        [a, b],
        [b, a],
      ]) {
        const type = n.floor > m.floor ? 'down' : 'up'
        n.links.push({ type, x: exitX(type), to: m.id, shortcut: true, wall: m.id })
      }
    }
  }
  save.lastWalls = layout
  persist()
}
const here = () => nodes[g.place]
const districtNow = () => districts[here().district]
const levelName = (n) => ['B1', '1F', '2F'][n.floor]
const keyed = (i) => districts[i].keys.some((id) => g.cleared.has(id))
function sealed(n) {
  if (g.cleared.has(n.id)) return false
  if (n.id === 27) return !g.cleared.has(26)
  if (n.boss || n.id === 26) return !keyed(n.district)
  return false
}
const known = (n) => !n.secret || g.revealed.has(n.id)
function objective(i) {
  const d = districts[i]
  if (g.cleared.has(d.boss))
    return i === 2 ? '前往赤日神社交付，或继续探索' : '从' + nodes[d.boss].name + '换乘，或继续探索'
  if (!keyed(i)) return d.keys.map((id) => nodes[id].name).join(' / ') + ' 任选一处通电'
  if (i === 2 && !g.cleared.has(26)) return '击破白夜双星，解除神社封锁'
  return '击破' + d.chief + ' · ' + nodes[d.boss].name
}
function destination() {
  if (g.pin != null && g.pin !== g.place) return [g.pin]
  const i = here().district,
    d = districtNow()
  if (!keyed(i)) return d.keys
  if (i === 2 && !g.cleared.has(26)) return [26]
  if (g.cleared.has(d.boss) && i < 2) return [districts[i + 1].from]
  return [d.boss]
}
// Prefer a known safe route on the way back. Never route into a locked arena or an undiscovered wall.
function routeTo(targets) {
  const q = [[g.place]],
    seen = new Set()
  while (q.length) {
    const path = q.shift(),
      id = path.at(-1)
    if (targets.includes(id)) return path
    if (seen.has(id)) continue
    seen.add(id)
    for (const l of nodes[id].links) {
      const n = nodes[l.to]
      if (!access(l) || !known(n) || sealed(n) || seen.has(n.id)) continue
      q.push([...path, n.id])
    }
    q.sort((a, b) => cost(a) - cost(b))
  }
  return []
  function cost(path) {
    return path.reduce(
      (c, id) => c + (nodes[id].arena != null && !g.cleared.has(id) && !targets.includes(id) ? 6 : 1),
      0,
    )
  }
}
const receivers = { 1: 5, 17: 20, 25: 32 }
function points() {
  const list = here().links.filter((l) => access(l) && !sideOf(l))
  if (
    save.talk &&
    bond() >= 2 &&
    receivers[g.place] != null &&
    !g.called.has(g.place) &&
    !g.visited.has(receivers[g.place])
  )
    list.push({ type: 'radio', x: 720 })
  if (g.place === 27 && g.cleared.has(27)) list.push({ type: 'deliver', x: 1170 })
  if (here().rest) list.push({ type: 'drink', x: 720 })
  if (here().secret && !g.collected.has(g.place)) list.push({ type: 'cache', x: 720 })
  const wall = g.walls[g.place]
  if (wall?.hinted && !access(wall.door)) list.push({ type: 'listen', x: wall.door.x })
  return list
}
function nearby() {
  if (!g.roam) return
  return points()
    .filter((l) => Math.abs(p.x - l.x) < (l.type === 'listen' ? 90 : 126))
    .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]
}
function initWorld() {
  Object.assign(g, {
    visited: new Set(),
    cleared: new Set(),
    revealed: new Set(),
    collected: new Set(),
    pin: null,
    walkTime: 0,
    sayClock: 0,
    heard: new Set(),
    sayNext: 0,
    called: new Set(),
  })
  g.first = !save.met
  g.quiet = g.first
  shuffleCity()
  visit(4)
}
function visit(id, from, stay = false) {
  const n = nodes[id],
    first = !g.visited.has(id),
    back = n.links.find((l) => l.to === from)
  const edge = back && sideOf(back)
  const finishLine =
    edge && g.bubble && g.roam && !n.secret && !nodes[from]?.secret && (n.arena == null || g.cleared.has(id))
  const keep =
    edge && g.roam && mode === 'fight'
      ? { axis: input.axis, keys: [...input.keys].filter((k) => /^(Key[WASD]|Arrow)/.test(k)) }
      : null
  g.trip = null
  g.dodgeMood = 0
  g.place = id
  g.room = n.arena ?? n.district * 3
  g.visited.add(id)
  if (n.secret) g.revealed.add(id)
  if (g.pin === id) g.pin = null
  g.roam = n.arena == null || g.cleared.has(id)
  const old = { x: p.x, y: p.y, dir: p.dir }
  enterRoom()
  if (keep && g.roam) {
    input.axis = keep.axis
    input.keys = new Set(keep.keys)
  }
  if (stay) Object.assign(p, old)
  else if (edge && g.roam) Object.assign(p, { x: edge === -1 ? 147 : 1293, y: old.y, dir: -edge })
  else if (g.roam && back)
    Object.assign(p, { x: clamp(back.x, 185, 1255), y: 606, dir: back.x > 720 ? -1 : 1 })
  else if (back?.x > 1100) {
    Object.assign(p, { x: 1075, dir: -1 })
    for (const e of g.enemies) {
      e.x = W - e.x
      e.dir = -e.dir
    }
  }
  g.slide = stay || from == null ? 0 : edge ? 0.16 : 0.32
  g.edgeLock = 0
  g.bump = 0
  g.hinted = false
  g.slideDir = back?.type
  g.guide = routeTo(destination())
  g.interactDelay = stay ? 0.12 : 0.24
  g.restT = 0
  g.turns = 0
  g.answerBy = 0
  g.snack = false
  g.wasLow = false
  g.roomCue = arrivalLine(n, first, stay)
  g.nextPart = null
  g.cueDelay = stay ? 0.2 : g.roam ? 0.42 : 1.48
  if (!finishLine) clearSpeech()
}
function freeRoom() {
  g.quiet = false
  g.cleared.add(g.place)
  visit(g.place, g.place, true)
  heal(18)
}
function moveThrough(l) {
  if (!access(l) || sealed(nodes[l.to])) return
  if (l.type !== 'up' && l.type !== 'down') {
    sfx('start')
    visit(l.to, g.place)
    return
  }
  g.trip = { l, x: p.x, y: p.y, t: 0 }
  p.dash = 0
  p.brake = 0
  p.flash = 0
  resetInput()
  clearSpeech()
}
function climbStep(dt) {
  const a = g.trip
  const frame = Math.floor((a.t - 0.18) * 12)
  a.t += dt
  if (a.t < 0.18) {
    const u = a.t / 0.18
    p.x = a.x + (a.l.x - a.x) * u
    p.y = a.y + (544 - a.y) * u
    p.run += dt
    p.stride += dt * 2.8
  } else if (Math.floor((a.t - 0.18) * 12) > frame && frame % 2 !== 0) {
    note('triangle', 720, 280, 0.065, 0.18)
    note('noise', 2200, 580, 0.06, 0.13)
  }
  if (a.t >= 0.78) {
    sfx('start')
    visit(a.l.to, g.place)
  }
}

function breakThrough(w) {
  const l = w.door
  g.revealed.add(l.to)
  g.edgeLock = 0.28
  g.guide = routeTo(destination())
  sparks(l.x, p.y - 58, yellow, 22, 1.25)
  shake(7, 0.04)
  sfx('heavy')
  sfx('loot')
  if (bond() >= 2 && !g.bubble) say('empty', true)
}
function wallHit() {
  const side = p.dir
  if (side * (p.x - 720) < 546 || here().links.some((l) => sideOf(l) === side && access(l))) return
  const w = g.walls[g.place]
  if (w?.side !== side) {
    if (bond() === 3 && !g.bubble) say('wall')
    return
  }
  w.hits++
  const x = w.door.x
  sparks(x, p.y - 70, white, 6)
  sfx('hit')
  shake(3, 0.018)
  if (w.hits >= w.need) breakThrough(w)
}
function exploreStep(dt) {
  g.interactDelay -= dt
  g.edgeLock -= dt
  g.bump -= dt
  g.walkTime += dt
  const [x, y] = axes()
  g.restT = x || y || p.dash > 0 || p.attack || p.run ? 0 : g.restT + dt
  const w = g.walls[g.place]
  if (w && !w.hinted && !access(w.door) && g.restT >= 11 && !g.bubble) {
    w.hinted = true
    sparks(w.door.x, 486, white, 5)
    note('triangle', 420, 270, 0.18, 0.14)
    say((bond() <= 1 ? 'quiet' : 'crack') + (w.side < 0 ? 'L' : 'R'), true)
  }
  if (g.interactDelay <= 0 && input.buffer.spin > 0) {
    input.buffer.spin = 0
    const at = nearby()
    if (at) {
      if (at.type === 'listen') {
        breakThrough(w)
        return
      }
      if (at.type === 'radio') return callRin()
      if (at.type === 'drink' || at.type === 'cache') return discover()
      if (at.type === 'deliver') return askPassage()
      if (sealed(nodes[at.to])) {
        g.bump = 1.4
        return
      }
      return moveThrough(at)
    }
  }
  const side = p.x <= 79 ? -1 : p.x >= 1361 ? 1 : 0
  if (side && side * x > 0.16 && g.edgeLock <= 0 && !p.attack) {
    const link = here().links.find((l) => sideOf(l) === side && access(l))
    if (!link) return
    if (sealed(nodes[link.to])) {
      g.bump = 1.3
      return
    }
    return moveThrough(link)
  }
}
