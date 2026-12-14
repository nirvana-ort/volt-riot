'use strict'
const W = 1440,
  H = 810,
  ink = '#090913',
  yellow = '#ffef12',
  blue = '#1635ff',
  cyan = '#63fcff',
  red = '#ff1745',
  white = '#fffbf1'
const clamp = (v, l, r) => Math.max(l, Math.min(v, r)),
  rand = (l, r) => l + Math.random() * (r - l),
  int = (l, r) => Math.floor(rand(l, r + 1)),
  pick = (a) => a[int(0, a.length - 1)]
const length = (x, y) => Math.hypot(x, y),
  dist = (a, b) => length(a.x - b.x, (a.y - b.y) * 1.65)
const timeStr = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':')
const names = [
    '碧空天台',
    '零号月台',
    '霓虹兽道',
    '灼热炉心',
    '冻土防线',
    '决战工厂',
    '午夜追猎',
    '末班列车',
    '白夜双星',
    '赤日神社',
  ],
  FINAL = names.length - 1
const setNames = ['鸣雷', '赤鬼', '时隙'],
  setBonus = [
    '每 4 次直接命中，追加一道连锁雷击',
    '暴击每 2 秒可回复 6 点生命',
    '冲刺充能加快 35%，极限闪避伤害翻倍',
  ]
const itemNames = ['弧光', '雷池', '追电', '噬焰', '罗刹', '烬行', '断秒', '永昼', '飞隼'],
  slots = ['武器', '核心', '战靴', '外套', '项链', '指环']
const quality = ['标准', '稀有', '史诗', '传说'],
  rareColors = ['#40465e', '#1353ff', '#8a26e8', '#c25b00']
const mods = [
  ['chain', '特斯拉线圈', '电弧', '每 4 次直接命中，召唤连锁雷击。可与鸣雷套装叠加。', 'bolt', 0],
  ['pulse', '高压回路', '电弧', '释放战技后，对全场敌人追加一次 90 点雷击。', 'wave', 0],
  ['drain', '电能回收', '电弧', '能量获取增加 65%，立即获得 35 点能量。', 'battery', 0],
  ['vamp', '嗜血协议', '狂热', '每次击杀恢复 6 点生命，立刻恢复 22 点。', 'heart', 1],
  ['focus', '弱点解析', '狂热', '暴击率增加 24%，暴击伤害从 175% 提升至 225%。', 'focus', 1],
  ['burst', '坍缩炸弹', '狂热', '敌人被击破时爆炸，对附近敌人造成 125 点伤害。', 'burst', 1],
  ['fury', '极限转速', '狂热', '普攻攻速提高 32%，每段突进距离略微增加。', 'fast', 1],
  ['echo', '残像突袭', '时隙', '冲刺后留下残像，短暂延迟后沿路径再次斩击。', 'dash', 2],
  ['loop', '时间折返', '时隙', '每次冲刺缩短战技冷却 1 秒。极限闪避重置冷却。', 'clock', 2],
  ['shield', '相位装甲', '时隙', '每场战斗抵消前两次受伤，触发时反震周围敌人。', 'shield', 2],
  ['blade', '环形刃阵', '电弧', '两枚飞刃持续绕身，对碰到的敌人造成伤害。', 'star', 0],
  ['flow', '连击狂潮', '狂热', '每 5 连击增加 8% 伤害，最高 48%。连击时间延长 2 秒。', 'combo', 1],
  ['storm', '极速风暴', '时隙', '战技冷却缩短 30%，最后一击威力翻倍。', 'spin', 2],
  ['rage', '破釜沉舟', '狂热', '造成的所有伤害增加 42%，受到的伤害增加 20%。', 'sword', 1],
  ['freeze', '零度领域', '时隙', '释放战技时令敌人减速 1.5 秒，终结技伤害增加 40%。', 'snow', 2],
]
const branches = ['电弧', '狂热', '时隙'],
  pairEffects = ['终结技返还 30 点能量', '每 5 连击追加一次 60 点重击', '冲刺时回复 3 点生命']
const synergies = () => {
  const counts = [0, 0, 0]
  for (const m of mods) if (mod(m[0])) counts[m[5]]++
  return counts
}
const keyName = 'volt_riot_1'
let save = {
  levels: [0, -1, -1, -1, 0, -1, -1, -1, 0],
  equip: [0, 4, 8],
  wins: 0,
  best: 0,
  streak: 0,
  music: 48,
  effects: 70,
  shake: true,
  mute: false,
  talk: 2,
  voice: 80,
  letters: [],
  met: false,
  rinTime: 0,
  lastWalls: [],
  hard: false,
  touch: matchMedia('(pointer:coarse)').matches,
}
try {
  Object.assign(save, JSON.parse(localStorage.getItem(keyName) || '{}'))
} catch {}
function persist() {
  try {
    localStorage.setItem(keyName, JSON.stringify(save))
  } catch {
    toast('请允许浏览器本地存储，才能跨局保存')
  }
}
const input = { keys: new Set(), axis: [0, 0], held: false, buffer: {} }
function resetInput() {
  input.keys.clear()
  input.held = false
  input.axis = [0, 0]
  input.buffer = {}
}
function press(name, slot = null) {
  if (name === 'switch') input.slot = slot
  input.buffer[name] = name === 'switch' ? 0.38 : 0.17
}
const key = (k) => input.keys.has(k)
function axes() {
  let x = Number(key('KeyD') || key('ArrowRight')) - Number(key('KeyA') || key('ArrowLeft')) + input.axis[0],
    y = Number(key('KeyS') || key('ArrowDown')) - Number(key('KeyW') || key('ArrowUp')) + input.axis[1],
    l = Math.max(1, length(x, y))
  return [x / l, y / l]
}
let mode = 'home',
  screenName = '',
  g,
  p
const mod = (m) => g.mods.includes(m)
function startRun() {
  resetInput()
  p = {
    x: 380,
    y: 648,
    dir: 1,
    hp: hpMax(),
    energy: 30,
    inv: 0,
    flash: 0,
    dash: 0,
    charge: 2,
    skill: 0,
    spin: 0,
    attack: 0,
    step: 0,
    chain: 0,
    run: 0,
    combo: 0,
    comboT: 0,
    hits: 0,
    guard: 0,
  }
  g = {
    room: -1,
    pairs: [0, 0, 0],
    mods: [],
    time: 0,
    clock: 0,
    kills: 0,
    top: 0,
    perfect: 0,
    loot: [],
    rerolls: 2,
    hard: save.hard,
    damage: 0,
  }
  initWorld()
}
function enterRoom() {
  g.pairs = synergies()
  Object.assign(g, {
    enemies: [],
    queue: [],
    fx: [],
    shots: [],
    trail: [],
    delayed: [],
    age: 0,
    sceneTime: 0,
    impact: 0,
    intro: g.roam || g.quiet ? 0 : 1.45,
    outro: 0,
    stop: 0,
    slow: 0,
    shake: 0,
    flash: 0,
    hurt: 0,
    ult: 0,
    ultN: 0,
    zoom: 0,
    wave: 0,
    alert: 0,
    end: false,
  })
  Object.assign(p, {
    x: 365,
    y: 640,
    dir: 1,
    inv: g.roam ? 0 : 0.5,
    flash: 0,
    dash: 0,
    charge: 2,
    skill: 0,
    spin: 0,
    attack: 0,
    step: 0,
    chain: 0,
    run: 0,
    combo: 0,
    stride: 0,
    brake: 0,
    land: 0,
    rescued: false,
    rush: 0,
    switchCd: 0,
    knocked: 0,
    follow: 0,
    pending: false,
    vx: 0,
    vy: 0,
    guard: !g.roam && mod('shield') ? 2 : 0,
  })
  g.roomStart = g.time
  g.bounty = false
  if (!g.roam && !g.quiet) sendWave()
  battleScreen()
}
// Early waves introduce each new silhouette, later packs mix its counters.
const packs = [
  ['mm', 'wm', 'mmw', 'dmw'],
  ['wg', 'mgw', 'gbm', 'wmd'],
  ['nwm', 'dwn', 'nwb', 'mgd'],
  ['bgb', 'bme', 'hgb', 'geb'],
  ['ahw', 'gam', 'bna', 'ammd'],
  ['ged', 'neb', 'agh', 'ewbb'],
  ['anwm', 'bnne', 'mwah', 'egwn'],
  ['dhgw', 'bnea', 'aemm', 'gdnb'],
  ['haew', 'dgne', 'gabw', 'bnna'],
]
const captains = { 2: 'F', 5: 'M', 8: 'FM' }
const bossNames = { B: '赤魇', F: '九尾 · 幽灯', M: '铁卫 · 轰鸣' }
const enemyTitles = {
  w: '裂爪',
  g: '盾卫',
  b: '爆鬼',
  n: '影忍',
  a: '咒师',
  h: '浮灯',
  e: '狂徒',
  m: '拳手',
  d: '巡机',
  ...bossNames,
}
function remaining() {
  return Math.max(0, (captains[g.room] ? 36 : 50) - (g.time - g.roomStart))
}
function sendWave() {
  let str
  if (g.room === FINAL) str = 'B'
  else if (!remaining()) {
    if (g.bounty || !captains[g.room]) return finish(true)
    g.bounty = true
    str = captains[g.room]
  } else {
    const roster = packs[g.room]
    str = g.wave < roster.length ? roster[g.wave] : pick(roster.filter((x) => x !== g.lastPack))
    g.lastPack = str
  }
  g.wave++
  ;[...str].forEach((kind, i) => {
    const left = g.wave === 1 ? i % 3 === 2 : i % 2 === (p.x > 720 ? 0 : 1)
    let x = kind === 'B' ? 1080 : left ? rand(90, 215) : rand(i === 0 ? 765 : 1050, i === 0 ? 920 : 1320)
    if (g.wave > 1 && Math.abs(x - p.x) < 295) x = W - x
    const y = kind === 'B' || (g.wave === 1 && !i) ? 641 : 548 + ((i * 107 + int(0, 50)) % 198)
    if (g.wave === 1) spawn(kind, x, y)
    else g.queue.push({ kind, x, y, t: 0.49 + i * 0.12 })
  })
}
function spawn(kind, x, y) {
  const boss = !!bossNames[kind],
    elite = kind === 'e' || kind === 'g',
    drone = kind === 'd'
  const hp = Math.round(
    ({ B: 24800, F: g.room === 8 ? 4900 : 3600, M: g.room === 8 ? 5600 : 5800 }[kind] ||
      { m: 205, d: 166, e: 490, g: 358, n: 216, w: 163, a: 201, h: 175, b: 140 }[kind] *
        (1 + 0.145 * g.room + 0.026 * g.room * g.room)) * (g.hard ? 1.32 : 1),
  )
  g.enemies.push({
    x,
    y,
    kind,
    air: 0,
    pressure: 0,
    heat: 0,
    vent: 0,
    unsteady: 0,
    plate: kind === 'M' ? 17 : kind === 'g' ? 1 : 0,
    boss,
    elite,
    drone,
    hp,
    max: hp,
    dir: x < p.x ? 1 : -1,
    cd: boss ? 0.91 : rand(0.57, 1.12),
    speed: rand(0.91, 1.11),
    ai: 'walk',
    t: 0,
    phase: 0,
    move: 0,
    flash: 0,
    knock: 0,
    stun: 0,
    orb: 0,
    walk: 0,
    stride: 0,
    seed: rand(0, 7),
    h:
      { w: 106, g: 177, n: 152, b: 109, h: 141, a: 161, F: 206, M: 225 }[kind] ||
      (boss ? 252 : elite ? 188 : drone ? 124 : 155),
  })
}
function nearest(a = p, range = Infinity) {
  let best = null,
    d = range
  for (const e of g.enemies)
    if (e.hp > 0 && dist(a, e) < d) {
      d = dist(a, e)
      best = e
    }
  return best
}
function move(a, x, y) {
  a.x = clamp(x, 78, 1362)
  a.y = clamp(y, 534, 748)
}
function fx(type, x, y, life, info = {}) {
  g.fx.push({ type, x, y, t: life, life, ...info })
}
function after(t, fn) {
  g.delayed.push({ t, fn })
}
function shake(s, stop = 0) {
  g.shake = Math.max(g.shake, s)
  g.stop = Math.max(g.stop, stop)
}
function sparks(x, y, c, n = 9, f = 1) {
  for (let i = 0; i < n; i++) {
    const a = rand(-3.6, 0.65) + (Math.random() < 0.5 ? 0 : Math.PI),
      v = rand(120, 840) * f
    fx('spark', x, y, rand(0.12, 0.38), {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      c: i % 4 === 0 ? ink : i % 4 === 1 ? white : c,
      s: rand(3, 9) * f,
    })
  }
}
function arc(x, y, x2, y2, c = cyan, life = 0.23) {
  fx('arc', x, y, life, { x2, y2, c, seed: rand(-4, 4) })
}
function pop(x, y, text, c = white, size = 32) {
  fx('pop', x, y, 0.63, { text, c, size, vx: rand(-58, 58) })
}
function heal(n) {
  const old = p.hp
  p.hp = Math.min(hpMax(), p.hp + n)
  if (p.hp > old) pop(p.x, p.y - 158, '+' + (p.hp - old), '#65ffac', 30)
}
function energy(n) {
  if (g.ult > 0) return
  const old = p.energy
  p.energy = clamp(p.energy + n * (1 + totals.gain / 100) * (mod('drain') ? 1.65 : 1), 0, 100)
  if (p.energy === 100 && old < 100) {
    sfx('ready')
    pop(p.x, p.y - 176, '逆电就绪', yellow, 31)
  }
}
function damage(e, base, direct = false, push = 0) {
  if (!e || e.hp <= 0) return
  const crit =
    Math.random() <
    (powered('heat') && p.hp < hpMax() * 0.5 ? 0.25 : 0) + totals.crit / 100 + (mod('focus') ? 0.34 : 0.1)
  let a =
    gearStats().atk *
    (mod('rage') ? 1.42 : 1) *
    (1 + (mod('flow') ? Math.min(6, Math.floor(p.combo / 5)) * 0.08 : 0))
  if (powered('mark') && e.hp < 0.3 * e.max) a *= 1.28
  if (powered('charge') && direct && p.energy === 100) a *= 1.22
  a *= enemyResistance(e, direct)
  const n = Math.round(
    base * a * (crit ? (mod('focus') ? 2.25 : 1.75) + totals.fatal / 100 : 1) * rand(0.95, 1.05),
  )
  e.hp -= n
  e.flash = 0.09
  g.damage += n
  if (!e.boss && !e.elite && e.ai === 'walk') {
    e.stun = 0.125
    e.reaction = push && p.step ? p.step : (p.hits % 3) + 1
    e.knock = push
  }
  p.combo++
  p.comboT = mod('flow') ? 4.6 : 2.6
  g.top = Math.max(g.top, p.combo)
  const x = e.x + rand(-26, 26),
    y = e.y - e.h * 0.59
  sparks(x, y, crit ? yellow : cyan, crit ? 10 : 5)
  fx('hit', x, y, 0.14, { c: crit ? yellow : white, a: rand(0, 4), s: crit ? 1.25 : 0.85 })
  pop(x, e.y - e.h - rand(8, 44), n + (crit ? '!' : ''), crit ? yellow : white, crit ? 47 : 32)
  if (g.pairs[1] >= 2 && p.combo % 5 === 0 && e.hp > 0) {
    fx('ring', x, y, 0.23, { r: 98, c: red })
    damage(e, 60)
  }
  if (crit && hasSet(1) && g.clock >= (g.drainTime || 0)) {
    heal(6)
    g.drainTime = g.clock + 2
  }
  if (direct) {
    energy(2.15)
    p.hits++
    const level = Number(hasSet(0)) + Number(mod('chain'))
    if (level && p.hits % 4 === 0) {
      let at = { x: e.x, y: 0 },
        count = 0
      for (const t of [e, ...g.enemies.filter((t) => t !== e)]) {
        if (t.hp <= 0) continue
        arc(at.x, at.y, t.x, t.y - 80)
        damage(t, 49 * level)
        at = { x: t.x, y: t.y - 80 }
        if (++count === 3) break
      }
      sfx('electric')
    }
  }
  if (e.hp <= 0 && !e.dead) {
    e.dead = true
    if (e.kind === 'b') explosion(e, true)
    g.kills++
    energy(2.8)
    heal((mod('vamp') ? 6 : 0) + (g.hard ? 1 : 3))
    shake(e.boss ? 22 : 7, e.boss ? 0.16 : 0.046)
    sfx('kill')
    fx('death', e.x, e.y, 0.31, { e: { ...e }, dir: e.x > p.x ? 1 : -1 })
    sparks(e.x, y, red, 16, 1.4)
    if (mod('burst')) {
      fx('ring', e.x, y, 0.25, { r: 245, c: red })
      for (const t of g.enemies) if (dist(e, t) < 265) damage(t, 125)
    }
  }
}
function hurt(n, from) {
  if (p.inv > 0 || g.outro || p.hp <= 0) return
  if (p.guard > 0) {
    p.guard--
    p.inv = 0.7
    sfx('perfect')
    fx('ring', p.x, p.y - 71, 0.3, { r: 245, c: cyan })
    for (const t of g.enemies) if (dist(p, t) < 245) damage(t, 75)
    pop(p.x, p.y - 140, '格挡', cyan)
    return
  }
  n = Math.round(n * (1 - totals.armor / 100) * (g.hard ? 1.2 : 0.82) * (mod('rage') ? 1.2 : 1))
  p.hp = Math.max(0, p.hp - n)
  p.flash = 0.2
  p.inv = 0.68
  p.combo = 0
  p.comboT = 0
  g.hurt = 0.36
  if (!p.spin) p.knocked = from < p.x ? 29 : -29
  pop(p.x, p.y - 150, '−' + n, '#ff4d5c', 44)
  shake(11, 0.055)
  sfx('hurt')
  energy(7)
  if (!p.hp && powered('shield') && !p.rescued) {
    p.rescued = true
    p.hp = 1
    p.inv = 2
    pop(p.x, p.y - 181, '保险触发', yellow)
    fx('ring', p.x, p.y - 46, 0.52, { r: 360, c: yellow })
  } else if (!p.hp) finish(false)
}
function finish(win) {
  if (g.end || g.roam) return
  clearSpeech()
  g.end = true
  g.win = win
  if (win) {
    rollLoot()
    sfx('loot')
  } else p.flash = 1
  g.outro = win ? 1.18 : 1.32
  g.slow = g.outro
  if (!win) {
    bankLoot(false)
    save.streak = Math.max(save.streak, g.top)
  }
  persist()
}
function attack() {
  const e = nearest(),
    step = p.chain > 0 ? (p.step % 4) + 1 : 1
  p.step = step
  p.chain = 0.67
  p.run = 0
  p.attack = p.swing =
    arm.speed[step - 1] / (1 + totals.speed / 100 + (p.rush > 0 ? 0.2 : 0)) / (mod('fury') ? 1.32 : 1)
  if (e) p.dir = e.x >= p.x ? 1 : -1
  p.lx = p.ly = p.advanced = 0
  p.contact = arm.art === 'maul' ? 0.48 : [0, 0.24, 0.27, 0.28, 0.32][step]
  p.pending = true
  p.follow = 0
  if (e && dist(p, e) < 343) {
    const l = Math.max(1, dist(p, e)),
      d = clamp(l - 98, 0, arm.lung * (step === 4 ? 1.65 : 1) * (mod('fury') ? 1.25 : 1))
    p.lx = ((e.x - p.x) * d) / l
    p.ly = ((e.y - p.y) * d) / l
  }
}
// Move the planted foot toward the target on the approach. The contact drawing,
// damage, hit sound and stop all start together, including at high attack speed.
function advanceSwing() {
  if (!p.pending) return
  const t = clamp((1 - p.attack / p.swing) / p.contact, 0, 1)
  const f = t * t * (3 - 2 * t)
  move(p, p.x + p.lx * (f - p.advanced), p.y + p.ly * (f - p.advanced))
  p.advanced = f
  if (t < 1) return
  p.pending = false
  const step = p.step
  const big = step === 4,
    ang = [0, -0.38, 0.78, -0.05, -0.6][step]
  let hit = false
  if (arm.art) hit = weaponHit(step, big)
  else {
    fx('slash', p.x, p.y - (step === 3 ? 107 : 83), Math.min(0.187, p.swing * 0.84), {
      dir: p.dir,
      ang,
      rev: step === 2,
      big,
      c: big && !save.trail ? yellow : effectColor(),
      step,
    })
    sfx(big ? 'heavy' : 'cut')
    if (save.trail) accent(p.x + p.dir * 110, p.y - 80, 6)
    for (const t of g.enemies) {
      if (t.hp <= 0) continue
      const dx = (t.x - p.x) * p.dir
      if (dist(t, p) < (big ? 265 : 208) + (t.boss ? 36 : 0) && dx > (big ? -230 : -88)) {
        damage(t, [0, 39, 38, 48, 72][step], true, p.dir * (big ? 510 : 94))
        hit = true
      }
    }
  }
  if (g.roam) wallHit()
  if (hit) {
    sfx('hit')
    shake(big ? 9 : 3, big ? 0.049 : 0.019)
    if (big) {
      if (powered('spark')) {
        const target = nearest(p, arm.reach + 62)
        if (target) {
          arc(target.x - 65, 0, target.x, target.y - 70, effectColor(), 0.31)
          damage(target, 88)
        }
      }
      g.impact = 0.115
      fx('smash', clamp(p.x + p.dir * 206, 132, 1305), p.y - 207, 0.4, { dir: p.dir })
      arc(p.x - p.dir * 85, p.y - 40, p.x + p.dir * 234, p.y - 84, effectColor(), 0.19)
    }
  }
}
function dash(x, y) {
  let e = nearest()
  if (!x && !y) {
    if (e) {
      let d = Math.max(1, dist(e, p))
      x = (e.x - p.x) / d
      y = ((e.y - p.y) * 1.65) / d
    }
    if (!x && !y) x = p.dir
  }
  const x1 = p.x,
    y1 = p.y
  p.tx = clamp(x1 + x * 304, 78, 1362)
  p.ty = clamp(y1 + y * 183, 534, 748)
  p.dir = Math.sign(x) || p.dir
  p.charge--
  if (powered('rush')) p.rush = 1.8
  if (!g.roam && g.pairs[2] >= 2) heal(3)
  p.follow = 0
  p.dash = 0.14
  p.ghostFrame = -1
  p.brake = 0
  p.inv = 0.26
  p.attack = 0
  p.spin = 0
  p.dashed = new Set()
  p.run = 0
  sfx('dash')
  fx('dash', x1, y1 - 64, 0.24, { x2: p.tx, y2: p.ty - 64, c: effectColor() })
  if (mod('loop')) p.skill = Math.max(0, p.skill - 1)
  if (mod('echo')) {
    const x2 = p.tx,
      y2 = p.ty
    after(0.28, () => {
      fx('dash', x1, y1 - 64, 0.22, { x2, y2: y2 - 64, c: yellow })
      for (const t of g.enemies) if (segment(t, x1, y1, x2, y2) < 122) damage(t, 85)
    })
  }
  const threat = g.shots.find((s) => !s.evaded && s.wait <= 0.22 && inMark(s, p))
  if (threat) {
    threat.evaded = true
    g.slow = 0.83
    p.inv = 0.91
    g.perfect++
    g.dodgeMood = 0.68
    p.charge = Math.min(2, p.charge + 1)
    energy(23)
    if (mod('loop') || powered('reset')) p.skill = 0
    fx('perfect', p.x, p.y, 0.79)
    fx('ring', p.x, p.y - 75, 0.36, { r: 350, c: yellow })
    sfx('perfect')
    shake(8, 0.052)
    const target = threat.src
    if (target) {
      arc(p.x, p.y - 70, target.x, target.y - 80, yellow)
      damage(target, hasSet(2) ? 280 : 140, true)
    }
  }
}
function segment(t, x, y, x2, y2) {
  let a = x2 - x,
    b = (y2 - y) * 1.65,
    k = clamp(((t.x - x) * a + (t.y - y) * 1.65 * b) / (a * a + b * b || 1), 0, 1)
  return dist(t, { x: x + a * k, y: y + (y2 - y) * k })
}
function spin() {
  p.skill = arm.cd * (1 - totals.cd / 100) * (mod('storm') ? 0.7 : 1)
  p.follow = 0
  p.spin = 0.48
  p.spinDir = p.dir
  p.inv = 0.54
  p.attack = 0
  p.step = 0
  p.ticks = 0
  if (powered('burst')) energy(12)
  if (mod('freeze')) g.slow = 1.5
  sfx('spin')
  fx('ring', p.x, p.y - 70, 0.36, { r: arm.art ? 146 : 342, c: effectColor() })
  if (mod('pulse'))
    for (const t of g.enemies) {
      arc(t.x, -30, t.x, t.y - 60)
      damage(t, 90 * (1 + totals.power / 100))
    }
}
function ultimate() {
  p.energy = g.pairs[0] >= 2 ? 30 : 0
  p.attack = 0
  p.dash = 0
  p.spin = 0
  p.inv = 1.76
  p.step = 0
  p.follow = 0
  g.ult = 1.64
  g.ultN = 0
  g.shots = []
  g.slow = 1.67
  sfx('ult')
  shake(10)
}
function playerUpdate(dt) {
  const prevAttack = p.attack
  for (let k of ['inv', 'chain', 'comboT', 'rush', 'switchCd', 'flash', 'attack', 'skill', 'brake', 'land'])
    p[k] = Math.max(0, p[k] - dt)
  p.follow = prevAttack > 0 && !p.attack ? 0.16 : Math.max(0, p.follow - dt)
  if (p.knocked) {
    const dx = p.knocked * (1 - Math.exp(-dt * 27))
    move(p, p.x + dx, p.y)
    p.knocked -= dx
    if (Math.abs(p.knocked) < 0.3) p.knocked = 0
  }
  if (!p.comboT) p.combo = 0
  p.charge = Math.min(2, p.charge + (dt * (1 + totals.charge / 100) * (hasSet(2) ? 1.35 : 1)) / 1.28)
  let [x, y] = axes(),
    b = input.buffer
  if (!g.roam && b.ult > 0) {
    b.ult = 0
    if (p.energy >= 100) ultimate()
    else if (!g.ult) pop(p.x, p.y - 134, '能量不足', white, 21)
  }
  if (g.ult > 0) {
    g.ult = Math.max(0, g.ult - dt)
    if (!g.ult) p.land = 0.17
    if (g.ult <= 0.87 - g.ultN * 0.124 && g.ultN < 7) {
      const last = ++g.ultN === 7
      let y = rand(0, 780)
      fx('dash', 0, y, 0.18, { x2: W, y2: 810 - y, c: save.trail ? effectColor() : last ? yellow : white })
      for (const e of g.enemies) {
        if (last) arc(e.x - 80, 0, e.x, e.y - 44, yellow, 0.45)
        damage(e, (last ? 183 : 39) * (1 + totals.fin / 100) * (mod('freeze') ? 1.4 : 1))
      }
      sfx(last ? 'kill' : 'heavy')
      shake(last ? 19 : 7)
      if (last) g.flash = 0.17
    }
    return
  }
  if (b.switch > 0 && !p.switchCd && p.dash <= 0 && p.spin <= 0) {
    b.switch = 0
    switchArm(input.slot ?? (weapons.indexOf(arm) + 1) % 4)
  }
  if (b.dash > 0 && p.charge >= 1 && p.dash <= 0) {
    dash(x, y)
    b.dash = 0
  }
  if (p.dash > 0) {
    let f = Math.min(1, dt / p.dash),
      ox = p.x,
      oy = p.y
    p.dash -= dt
    const phase = clamp(Math.floor((0.14 - p.dash) / 0.028), 0, 4)
    if (phase !== p.ghostFrame) {
      p.ghostFrame = phase
      fx('ghost', ox, oy, 0.15, { dir: p.dir, phase })
    }
    if (p.dash <= 0) p.brake = 0.125
    move(p, ox + (p.tx - ox) * f, oy + (p.ty - oy) * f)
    for (const e of g.enemies)
      if (!p.dashed.has(e) && segment(e, ox, oy, p.x, p.y) < 108) {
        damage(e, 31, true)
        p.dashed.add(e)
      }
    return
  }
  if (!g.roam && b.spin > 0 && p.skill <= 0) {
    spin()
    b.spin = 0
  }
  if (p.spin > 0) {
    p.spin -= dt
    if (p.spin <= 0) p.land = 0.11
    move(p, p.x + x * dt * 275, p.y + y * dt * 165)
    skillTick()
  } else {
    if (p.attack <= 0 && (b.attack > 0 || input.held || key('KeyJ'))) {
      attack()
      b.attack = 0
    }
    if (p.attack > 0) advanceSwing()
    let factor = p.attack > 0 ? 0.54 : 1
    if ((x || y) && p.attack <= 0) {
      if (Math.floor(p.run * 7) !== Math.floor((p.run + dt) * 7))
        fx('dust', p.x, p.y - 4, 0.27, { dir: p.dir })
      p.follow = 0
      p.run += dt
      if (x) p.dir = Math.sign(x)
    } else p.run = 0
    const speed = gearStats().move * factor
    const px = p.x,
      py = p.y
    move(p, p.x + x * speed * dt * 462, p.y + y * speed * dt * 305)
    if (p.run) p.stride += length(p.x - px, (p.y - py) * 1.48) / 218
  }
  if (mod('blade'))
    for (const e of g.enemies) {
      e.orb -= dt
      for (const s of [-1, 1])
        if (e.orb <= 0 && dist(e, bladePos(s)) < 92) {
          e.orb = 0.32
          damage(e, 36)
        }
    }
}
function bladePos(s) {
  return { x: p.x + s * 165 * Math.cos(g.clock * 5), y: p.y + s * 80 * Math.sin(g.clock * 5) }
}

function enemyUpdate(e, dt) {
  e.cd -= dt
  e.stun -= dt
  e.t -= dt
  e.walk = 0
  if (e.knock && e.ai !== 'wind') {
    move(e, e.x + e.knock * dt, e.y)
    e.knock *= Math.exp(-dt * 14)
  }
  e.unsteady = Math.max(0, e.unsteady - dt)
  e.vent = Math.max(0, e.vent - dt)
  if (e.ai === 'wind') {
    castMotion(e, dt)
    return
  }
  if (e.ai === 'recover') {
    if (e.t <= 0) e.ai = 'walk'
    return
  }
  if (e.boss && !e.phase && e.hp <= e.max * 0.5) {
    phaseChange(e)
    return
  }
  if (e.stun > 0) return
  const x = p.x - e.x,
    y = p.y - e.y,
    l = Math.max(1, dist(p, e))
  e.dir = Math.sign(x) || e.dir
  if (e.cd <= 0 && tryCast(e, l)) return
  const ranged = e.drone || e.kind === 'a' || e.kind === 'h'
  let vx = 0,
    vy = 0,
    v =
      ({ w: 288, g: 141, b: 236, n: 264 }[e.kind] ||
        (ranged ? 154 : e.boss ? 266 : e.elite ? 217 : 178 + g.room * 9)) * e.speed
  if (l > (ranged ? 456 : 111) || (ranged && l < 332)) {
    let sign = ranged && l < 332 ? -1 : 1
    vx = (x / l) * v * sign
    vy = (y / l) * v * sign
  }
  for (const f of g.enemies)
    if (f !== e && f.hp > 0) {
      const d = dist(e, f)
      if (d < 128) {
        const force = ((128 - d) * 1.74) / Math.max(1, d)
        vx += (e.x - f.x) * force
        vy += (e.y - f.y) * force
      }
    }
  move(e, e.x + vx * dt, e.y + vy * dt)
  if (Math.abs(vx) + Math.abs(vy) > 48) {
    e.walk = 1
    e.stride += (dt * length(vx, vy * 1.6)) / (e.boss ? 196 : e.elite ? 153 : 130)
  }
}
function update(dt) {
  if (g.trip) {
    climbStep(dt)
    return
  }
  g.slide = Math.max(0, g.slide - dt)
  talkTick(dt)
  if (g.stop > 0) {
    g.stop -= dt
    if (g.intro <= 0.63 && !g.outro && !g.roam && !g.quiet) g.time += dt
    return
  }
  g.shake = Math.max(0, g.shake - dt * 39)
  for (let k of ['hurt', 'flash', 'alert', 'slow', 'impact']) g[k] = Math.max(0, g[k] - dt)
  if (g.intro > 0) g.intro -= dt
  const frozen = g.intro > 0.63
  const world = dt * (g.slow > 0 ? 0.245 : 1) * (g.hard ? 1.105 : 1)
  g.clock += dt
  g.sceneTime += world
  g.age += dt
  if (g.outro > 0) {
    g.outro -= dt
    if (g.win) {
      const last = p.attack
      for (const k of ['attack', 'spin', 'dash', 'flash', 'brake', 'land', 'follow'])
        p[k] = Math.max(0, p[k] - dt * 0.62)
      if (last > 0 && !p.attack) p.follow = 0.16
      p.run = 0
    }
    if (g.outro <= 0) {
      showRewards()
      return
    }
  } else if (!frozen) {
    if (!g.roam && !g.quiet) g.time += dt
    for (let spawnInfo of g.queue) {
      spawnInfo.t -= dt
      if (spawnInfo.t <= 0) spawn(spawnInfo.kind, spawnInfo.x, spawnInfo.y)
    }
    g.queue = g.queue.filter((s) => s.t > 0)
    for (let d of g.delayed) {
      d.t -= dt
      if (d.t <= 0) d.fn()
    }
    g.delayed = g.delayed.filter((d) => d.t > 0)
    const comboBefore = p.combo,
      oldDir = p.dir
    playerUpdate(dt)
    if (p.hp < hpMax() * 0.28) g.wasLow = true
    if (comboBefore >= 18 && p.combo < 2) g.brokenUntil = g.sayClock + 2.2
    if (g.roam && p.dir !== oldDir) g.turns = (g.turns || 0) + 1
    trackSteps()
    for (const k in input.buffer) input.buffer[k] -= dt
    for (const e of g.enemies) {
      e.flash -= dt
      if (e.hp > 0 && !g.end) enemyUpdate(e, world)
    }
    advanceMarks(world)
    // Keep silhouettes distinct, while letting evasion pass right through targets.
    if (p.dash <= 0 && p.spin <= 0 && !g.ult)
      for (const e of g.enemies) {
        if (e.drone || e.hp <= 0 || (e.ai === 'wind' && e.t < 0.16)) continue
        const limit = e.boss ? 132 : 105,
          d = dist(e, p)
        if (d < limit) {
          const sign = Math.sign(p.x - e.x) || -p.dir
          const separation = (limit - d) * Math.min(0.5, dt * 21)
          if (e.ai === 'walk' && !e.boss) move(e, e.x - sign * separation * 0.65, e.y)
          move(p, p.x + sign * separation * (e.boss || e.ai !== 'walk' ? 1 : 0.55), p.y)
        }
      }
    g.enemies = g.enemies.filter((e) => e.hp > 0)
    if (g.roam) {
      exploreStep(dt)
    } else if (!g.quiet && !g.end && !g.enemies.length && !g.queue.length && g.ult <= 0) {
      if (g.room === FINAL) finish(true)
      else sendWave()
    }
  }
  for (const f of g.fx) f.t -= dt * (g.outro > 0 ? 0.54 : 1)
  g.fx = g.fx.filter((f) => f.t > 0).slice(-400)
}
function rollLoot() {
  const drop = { q: rollQuality() }
  g.loot.push(drop)
  save.inFlight = g.loot.slice()
  return drop
}
