'use strict'
// The same footprints drive telegraphs, perfect dodges and hit tests.
// Coordinates are actor feet, in the depth-scaled plane of the arena.
const tactics = {
  m: ['破绽二连', '摆拳落空会失衡。命中则追打一记上勾拳。'],
  d: ['追焦光轨', '黄线跟踪，变红后锁定。沿上下方向换道。'],
  e: ['折返冲锋', '冲刺后沿原路返回。侧移后再追击。'],
  w: ['猎影飞扑', '预判落点起跳。只砸落点，扑空会摔倒。'],
  g: ['蓄能盾震', '正面攻击给盾充能。绕后或用锤击碎盾。'],
  b: ['过压引爆', '越靠近越快点燃。提前击破只会炸伤同类。'],
  n: ['分身错斩', '本体与残影先后交叉突进，离开交点。'],
  a: ['三拍咒阵', '内环、外环、中心依次引爆，跟着空隙换位。'],
  h: ['生命回路', '冲刺切断绿线。独处时会吸取能量。'],
  F: ['九尾迷踪', '假身投下狐火。找实影，躲开回旋火尾。'],
  M: ['过热装甲', '连续震地，环内安全。趁散热或打碎装甲追击。'],
  B: ['朱墨二式', '记住你的脚步再落斩。暴走后红线间留有活路。'],
}
function inMark(m, target) {
  if (m.friendly || m.cancelled || m.src.hp <= 0) return false
  if (m.shape === 'lane') return segment(target, m.x, m.y, m.x2, m.y2) < m.r
  const d = dist(m, target)
  return d < m.r && d >= (m.inner || 0)
}
function inZone(e, target) {
  return g.shots.some((m) => m.src === e && m.wait <= 0.24 && inMark(m, target))
}
function mark(e, delay, x, y, r, power, props = {}) {
  const duration = delay * e.tempo
  const m = { src: e, x, y, r, power, wait: duration, span: duration, shape: 'spot', ...props }
  g.shots.push(m)
  return m
}
function lane(e, delay, x, y, x2, y2, width, power, props = {}) {
  return mark(e, delay, x, y, width, power, { shape: 'lane', x2, y2, ...props })
}
function windup(e, kind, pose, name, duration, recovery) {
  e.ai = 'wind'
  e.move++
  e.pattern = kind
  e.type = pose
  e.caption = name
  e.fromX = e.x
  e.fromY = e.y
  e.dir = Math.sign(p.x - e.x) || e.dir
  e.tempo = (g.hard ? 0.92 : 1) * (e.phase ? 0.93 : 1)
  e.t = e.len = duration * e.tempo
  e.rest = recovery
  e.travel = null
  e.air = 0
  e.echo = null
  if (e.drone || e.boss || e.kind === 'b') sfx('tell')
}
function leap(e, x, y, len, height = 0, delay = 0) {
  e.travel = {
    x: e.x,
    y: e.y,
    toX: clamp(x, 78, 1362),
    toY: clamp(y, 534, 748),
    len: len * e.tempo,
    height,
    delay: delay * e.tempo,
  }
}
function enemyRecovery(e, delay) {
  e.ai = 'recover'
  e.t = delay
  e.cd = delay + (e.boss ? (e.phase ? 0.17 : 0.29) : rand(0.39, 0.79))
  e.air = 0
  e.travel = null
  e.echo = null
}
function breakCast(e, duration) {
  g.shots = g.shots.filter((m) => m.src !== e)
  enemyRecovery(e, duration)
  e.caption = ''
  e.unsteady = duration
}
function explosion(e, killed) {
  const r = killed ? 246 : 208
  e.hp = 0
  fx('ring', e.x, e.y - 34, 0.28, { r, c: killed ? yellow : red })
  sparks(e.x, e.y - 52, killed ? yellow : red, 14, 1.3)
  shake(8, 0.044)
  sfx('heavy')
  for (const other of g.enemies)
    if (other !== e && other.hp > 0 && dist(e, other) < r) damage(other, killed ? 128 : 87)
}
function enemyResistance(e, direct) {
  if (e.kind === 'g' && e.plate > 0) {
    const front = (p.x - e.x) * e.dir >= 0
    if (direct && (arm.art === 'maul' || !front)) {
      e.plate = 0
      pop(e.x, e.y - e.h - 53, '破盾', yellow, 27)
      breakCast(e, 0.95)
      return 1.32
    }
    if (direct && front) e.pressure = Math.min(3, e.pressure + 1)
    return front ? 0.56 : 1
  }
  if (e.kind === 'M') {
    if (e.unsteady > 0 || e.vent > 0) return 1.45
    if (direct) {
      e.plate -= arm.art === 'maul' ? 3 : 1
      if (e.plate <= 0) {
        breakCast(e, 1.85)
        e.plate = e.phase ? 21 : 17
        e.heat = 0
        pop(e.x, e.y - e.h - 35, '装甲崩解', yellow, 32)
        return 1.45
      }
    }
    return 0.83
  }
  return e.unsteady > 0 ? 1.18 : 1
}
function tryCast(e, l) {
  const { x, y, dir } = e,
    px = p.x,
    py = p.y
  switch (e.kind) {
    case 'm': {
      if (l > 164) return false
      windup(e, 'jab', 'punch', '摆拳', 0.48, 0.4)
      const tx = clamp(x + dir * 150, 78, 1362)
      lane(e, 0.48, x, y, tx, py, 68, 10, { hit: 'jab' })
      leap(e, tx - dir * 84, py, 0.1)
      break
    }
    case 'w': {
      if (l > 425) return false
      const tx = clamp(px + p.vx * 0.17, 85, 1355),
        ty = clamp(py + p.vy * 0.17, 538, 743)
      windup(e, 'pounce', 'charge', '猎扑', 0.68, 0.44)
      leap(e, tx, ty, 0.43, 103)
      mark(e, 0.68, tx, ty, 128, 15, { hit: 'claw' })
      break
    }
    case 'e': {
      if (l > 535) return false
      windup(e, 'out', 'charge', '去 · 返', 0.73, 0.7)
      const tx = clamp(px + dir * 180, 78, 1362)
      lane(e, 0.73, x, y, tx, py, 79, 15, { hit: 'rush' })
      leap(e, tx, py, 0.21)
      e.returnPoint = { x, y }
      break
    }
    case 'g': {
      if (l > 238 && e.pressure < 3) return false
      if (!e.plate) {
        windup(e, 'ram', 'punch', '肩撞', 0.6, 0.7)
        leap(e, px, py, 0.21)
        lane(e, 0.6, x, y, px, py, 82, 12, { hit: 'rush' })
      } else {
        windup(e, 'block', 'cleave', '盾震', 0.92, 0.8)
        mark(e, 0.92, x + dir * 84, y, 172 + e.pressure * 35, 13 + e.pressure * 2, { hit: 'repel' })
        e.pressure = 0
      }
      break
    }
    case 'b': {
      if (l > 173) return false
      const time = l < 92 ? 0.75 : 1.02
      windup(e, 'fuse', 'nova', '引爆', time, 0.1)
      mark(e, time, x, y, 208, 19, { hit: 'bomb' })
      break
    }
    case 'n': {
      const side = px < 300 ? 1 : px > 1140 ? -1 : -p.dir
      const tx = clamp(px + side * 219, 78, 1362),
        ty = clamp(py + (py < 635 ? 102 : -102), 539, 745)
      fx('dash', x, y - 79, 0.16, { x2: tx, y2: ty - 79, c: '#bf6aff' })
      move(e, tx, ty)
      windup(e, 'cross', 'charge', '错影', 0.8, 0.78)
      e.echo = { x: clamp(px - side * 215, 78, 1362), y: ty }
      const end = clamp(px - side * 172, 78, 1362),
        ey = clamp(2 * py - ty, 534, 748)
      lane(e, 0.8, tx, ty, end, ey, 55, 14, { hit: 'shade' })
      lane(e, 1.2, e.echo.x, ty, clamp(px + side * 172, 78, 1362), ey, 52, 14, {
        hit: 'shade',
        delay: 0.42 * e.tempo,
        ghost: true,
      })
      leap(e, end, ey, 0.17)
      break
    }
    case 'd': {
      windup(e, 'track', 'ray', '追焦', 1.13, 0.88)
      lane(e, 1.13, x, y, px, py, 54, 13, { track: true, hit: 'beam' })
      break
    }
    case 'a': {
      windup(e, 'spell', 'rain', '三拍咒', 1.04, 1.34)
      mark(e, 0.93, px, py, 119, 13, { hit: 'hex' })
      mark(e, 1.54, px, py, 278, 15, { inner: 142, hit: 'hex', delay: 0.74 * e.tempo })
      mark(e, 2.21, px, py, 147, 14, { hit: 'hex', delay: 1.42 * e.tempo })
      break
    }
    case 'h': {
      const ally = g.enemies
        .filter((t) => t !== e && t.hp > 0 && t.kind !== 'h' && t.hp < t.max)
        .sort((a, b) => a.hp / a.max - b.hp / b.max)[0]
      if (ally) {
        windup(e, 'mend', 'ray', '续接', 1.19, 0.74)
        lane(e, 1.19, x, y, ally.x, ally.y, 43, 0, { friendly: true, ally, hit: 'mend' })
      } else {
        windup(e, 'leech', 'ray', '汲取', 0.91, 1.03)
        mark(e, 0.91, px, py, 136, 9, { hit: 'leech' })
      }
      break
    }
    default:
      bossCast(e)
      break
  }
  return true
}

function bossCast(e) {
  const { x, y, phase, dir } = e,
    px = p.x,
    py = p.y
  const step = e.move % 3
  if (e.kind === 'F') {
    if (step === 0) {
      // False silhouettes attack in sequence. Only the real fox has a ground shadow.
      windup(e, 'mirage', 'rain', '幻灯 · 分身', 1.29, 0.65)
      const left = px > 720 ? -1 : 1
      const a = clamp(px + left * 405, 90, 1350)
      const b = clamp(px - left * 365, 90, 1350)
      const sources = [
        { x: a, y: 553 },
        { x: b, y: 722 },
      ]
      if (phase) sources.push({ x: 720, y: py < 640 ? 725 : 553 })
      e.echo = sources
      sources.forEach((s, i) =>
        lane(e, 0.92 + i * 0.37, s.x, s.y, clamp(px + Math.sign(px - s.x) * 150, 30, 1410), py, 55, 16, {
          hit: 'fox',
          delay: i * 0.34 * e.tempo,
        }),
      )
    } else if (step === 1) {
      windup(e, 'tails', 'nova', '狐火 · 九转', 1.47, 0.64)
      const count = phase ? 9 : 6
      const start = Math.atan2((py - y) * 1.65, px - x)
      const radius = clamp(dist(p, e), 196, 320)
      for (let i = 0; i < count; i++) {
        const angle = start + (2 * Math.PI * i) / count
        const mx = x + Math.cos(angle) * radius,
          my = y + (Math.sin(angle) * radius) / 1.65
        if (mx < 10 || mx > 1430 || my < 470 || my > 807) continue
        mark(e, 0.91 + i * 0.127, mx, my, 99, 16, { hit: 'fox', delay: i * 0.127 * e.tempo })
      }
    } else {
      windup(e, 'vanish', 'charge', '千里狐返', 0.82, 0.69)
      const tx = clamp(px + dir * 186, 79, 1361)
      leap(e, tx, py, 0.26, 52)
      lane(e, 0.82, x, y, tx, py, 76, 17, { hit: 'fox' })
      if (phase) mark(e, 1.39, x, y, 190, 17, { hit: 'fox', delay: 0.6 * e.tempo })
    }
    return
  }
  if (e.kind === 'M') {
    e.heat++
    if (step === 0) {
      windup(e, 'quake', 'nova', '震地 · 波环', 1.41, 0.83)
      mark(e, 0.93, x, y, 182, 22, { hit: 'quake' })
      mark(e, 1.49, x, y, 409, 21, { inner: 193, hit: 'quake', delay: 0.68 * e.tempo })
      if (phase) mark(e, 2.04, x, y, 637, 21, { inner: 418, hit: 'quake', delay: 1.24 * e.tempo })
    } else if (step === 1) {
      windup(e, 'forge', 'cleave', '连环重碾', 1.28, 0.67)
      const side = px > 720 ? -1 : 1
      for (let i = 0; i < (phase ? 4 : 3); i++) {
        const dx = clamp(px + side * i * 199, 72, 1368)
        lane(e, 1 + i * 0.29, dx, 524, dx, 759, 91, 18, { hit: 'press', delay: i * 0.29 * e.tempo })
      }
    } else {
      windup(e, 'drill', 'charge', '钢轮冲撞', 1.21, 0.74)
      const tx = dir === 1 ? 1344 : 96
      lane(e, 1.21, x, y, tx, py, 125, 26, { hit: 'rush' })
      leap(e, tx, py, 0.39)
    }
    return
  }
  // Red Oni: a tracking calligraphy stroke, a replay of past positions and a two-lane cut.
  if (step === 0) {
    windup(e, 'stroke', 'charge', phase ? '朱式 · 十字斩' : '朱式 · 一闪', 0.84, 0.49)
    const tx = clamp(px + dir * 180, 88, 1352)
    lane(e, 0.84, x, y, tx, py, 91, 21, { hit: 'stroke' })
    leap(e, tx, py, 0.2)
    if (phase) lane(e, 1.26, px, 510, px, 770, 102, 20, { hit: 'stroke', delay: 0.38 * e.tempo })
  } else if (step === 1) {
    windup(e, 'ink', 'rain', '墨式 · 追忆', 1.56, 0.51)
    const count = phase ? 6 : 4
    for (let i = 0; i < count; i++) {
      const target = g.trail.at(-1 - 4 * i) || p
      mark(e, 0.81 + i * 0.24, target.x, target.y, 111 + i * 6, 17, { hit: 'ink', delay: i * 0.24 * e.tempo })
    }
  } else {
    windup(e, 'stripes', 'cleave', '朱式 · 天隙', 1.34, 0.57)
    const rows = [552, 641, 730]
    const gap = py < 598 ? 2 : py > 690 ? 0 : e.phase ? 0 : 2
    for (let i = 0; i < rows.length; i++)
      if (i !== gap) lane(e, 1.34, 28, rows[i], 1412, rows[i], 77, 22, { hit: 'stroke' })
    if (phase) lane(e, 2.13, 28, rows[gap], 1412, rows[gap], 79, 21, { hit: 'stroke', delay: 1.27 * e.tempo })
  }
}
function finalPose(e) {
  const { pattern, x, y } = e
  if (pattern === 'out') {
    const { x: ax, y: ay } = e.returnPoint
    windup(e, 'back', 'charge', '折返', 0.68, 0.96)
    e.dir = Math.sign(ax - x) || -e.dir
    lane(e, 0.68, x, y, ax, ay, 74, 16, { hit: 'rush' })
    leap(e, ax, ay, 0.21)
    return
  }
  enemyRecovery(e, e.rest)
  if (pattern === 'pounce') fx('dust', x, y, 0.26, { dir: e.dir })
  if (e.kind === 'M' && e.heat >= 3) {
    e.vent = 2
    e.heat = 0
    enemyRecovery(e, 2)
    pop(e.x, e.y - e.h - 24, '散热 · 易伤', yellow, 29)
  }
}
function castMotion(e, dt) {
  const m = e.travel
  if (m) {
    const f = clamp(1 - (e.t - m.delay) / m.len, 0, 1)
    if (f > 0) {
      if (!m.height && Math.floor(f * 6) !== Math.floor((f - dt / m.len) * 6))
        fx('rushprint', e.x, e.y, 0.14, { dir: e.dir, key: enemyPose(e), h: e.h })
      const z = f * f * (3 - 2 * f)
      move(e, m.x + (m.toX - m.x) * z, m.y + (m.toY - m.y) * z)
      e.air = -m.height * Math.sin(Math.PI * f)
    }
  }
  if (e.t <= 0) finalPose(e)
}
function phaseChange(e) {
  e.phase = 1
  g.alertTitle = bossNames[e.kind] + ' 暴走'
  g.alert = 1.5
  arc(e.x, -20, e.x, e.y, red, 0.64)
  sparks(e.x, e.y - 150, red, 18, 1.45)
  shake(13)
  sfx('warning')
  e.move = e.kind === 'B' ? 2 : 0
  if (e.kind === 'M') e.plate = 21
  bossCast(e)
}
function trackSteps() {
  const a = g.trail.at(-1)
  if (!a || g.clock - a.time > 0.094) g.trail.push({ x: p.x, y: p.y, time: g.clock })
  if (g.trail.length > 28) g.trail.shift()
  p.vx = clamp((p.x - (a?.x ?? p.x)) / Math.max(0.047, g.clock - (a?.time || 0)), -430, 430)
  p.vy = clamp((p.y - (a?.y ?? p.y)) / Math.max(0.047, g.clock - (a?.time || 0)), -266, 266)
}
function triggerMark(m) {
  const { src: e, hit, x, y, x2, y2 } = m
  if (hit === 'mend') {
    const a = m.ally
    if (a.hp > 0) {
      const healed = Math.min(a.max - a.hp, Math.ceil(a.max * 0.29), 144)
      a.hp += healed
      if (healed) pop(a.x, a.y - a.h - 42, '+' + healed, '#45ff9c')
      fx('ring', a.x, a.y - 80, 0.26, { r: 112, c: '#45ff9c' })
    }
    return
  }
  const landed = inMark(m, p) && p.inv <= 0 && !p.guard && !m.evaded
  const col = hit === 'fox' ? '#fb525b' : hit === 'shade' ? '#cb7aff' : hit === 'hex' ? '#ff6994' : red
  if (m.shape === 'lane') {
    if (hit === 'jab' || hit === 'upper') {
      fx('slash', e.x, e.y - 83, 0.21, { dir: e.dir, ang: hit === 'jab' ? 0.07 : -1.3, small: true, c: red })
      if (hit === 'jab' && landed) {
        windup(e, 'upper', 'punch', '上勾拳', 0.79, 0.65)
        lane(e, 0.79, e.x, e.y, e.x + e.dir * 174, e.y, 86, 14, { hit: 'upper' })
        leap(e, e.x + e.dir * 52, e.y, 0.13, 24)
      } else if (hit === 'jab') breakCast(e, 0.75)
    } else {
      fx('dash', x, y - 56, 0.21, { x2, y2: y2 - 56, c: col })
      sparks(x2, y2 - 48, col, 7)
      if (hit === 'press') fx('ring', x, 638, 0.27, { r: 134, c: yellow })
    }
  } else {
    if (hit === 'ink' || hit === 'hex') arc(x + (hit === 'ink' ? 152 : 0), 0, x, y - 24, col, 0.26)
    if (hit === 'repel') fx('slash', x, y - 61, 0.21, { dir: e.dir, ang: 0, big: true, c: yellow })
    if (hit === 'claw' && !landed) breakCast(e, 0.86)
    if (hit === 'bomb') explosion(e, false)
    else fx('ripple', x, y, 0.24, { r: m.r, inner: m.inner, c: col })
    if (hit === 'leech') arc(e.x, e.y - 86, x, y - 39, '#49ff95', 0.41)
  }
  if (hit === 'quake' || hit === 'press' || hit === 'stroke') shake(9)
  sfx(hit === 'beam' || hit === 'hex' || hit === 'fox' ? 'electric' : e.boss ? 'heavy' : 'cut')
  if (inMark(m, p) || (hit === 'bomb' && dist(m, p) < m.r)) {
    if (!m.evaded) hurt(m.power, e.x)
    if (landed && hit === 'repel') p.knocked = (Math.sign(p.x - e.x) || e.dir) * 138
    if (landed && hit === 'leech') {
      p.energy = Math.max(0, p.energy - 16)
      e.hp = Math.min(e.max, e.hp + 45)
      pop(p.x, p.y - 121, '能量 −16', red, 24)
    }
  }
}
function advanceMarks(dt) {
  // Resolve in a snapshot so a chained action starts on the next tick.
  const firing = []
  for (const m of g.shots) {
    if (m.src.hp <= 0 || (m.ally && m.ally.hp <= 0)) {
      m.cancelled = true
      continue
    }
    m.wait -= dt
    if (m.track && m.wait > 0.49 * m.src.tempo) {
      const a = Math.atan2((p.y - m.y) * 1.65, p.x - m.x)
      m.x2 = m.x + 1880 * Math.cos(a)
      m.y2 = m.y + (1880 * Math.sin(a)) / 1.65
    }
    if (m.friendly) {
      m.x2 = m.ally.x
      m.y2 = m.ally.y
      if (p.dash > 0 && segment(p, m.x, m.y, m.x2, m.y2) < 81) {
        m.cancelled = true
        breakCast(m.src, 1.25)
        energy(16)
        pop(p.x, p.y - 139, '断流 +16', yellow, 27)
        sfx('perfect')
      }
    }
    if (!m.cancelled && m.wait <= 0) firing.push(m)
  }
  g.shots = g.shots.filter((m) => !m.cancelled && m.wait > 0)
  for (const m of firing) if (!g.end && m.src.hp > 0) triggerMark(m)
}

// Use line weight, shape and a countdown outline as well as colour.
function drawMark(m) {
  if (m.cancelled || m.src.hp <= 0 || m.span - m.wait < (m.delay || 0)) return
  const t = clamp(1 - m.wait / (m.span - (m.delay || 0)), 0, 1)
  const { x, y, x2, y2, r } = m,
    lock = m.track && m.wait > 0.49 * m.src.tempo
  const col = m.friendly ? '#32ea98' : lock ? '#f6ce16' : m.hit === 'shade' ? '#ed337d' : red
  if (m.ghost || (m.hit === 'fox' && m.shape === 'lane')) {
    c.save()
    c.globalAlpha = 0.36
    c.translate(x, y)
    sprite(m.ghost ? 'wild14' : 'astral10', m.src.h, Math.sign(x - x2) || 1)
    c.restore()
  }
  c.save()
  c.translate(x, y)
  c.scale(1, 1 / 1.65)
  if (m.shape === 'lane') {
    const l = length(x2 - x, (y2 - y) * 1.65)
    c.rotate(Math.atan2((y2 - y) * 1.65, x2 - x))
    if (m.friendly) {
      line(0, 0, l, 0, ink, 21)
      line(0, 0, l, 0, col, 13)
      for (let i = 0; i < 4; i++) {
        const X = l * ((i / 4 + 2 * t) % 1)
        poly([X - 10, 0, X, -13, X + 11, 0, X, 13], white, ink, 2)
      }
    } else {
      const path = (radius) => {
        c.beginPath()
        c.arc(0, 0, radius, Math.PI / 2, 1.5 * Math.PI)
        c.arc(l, 0, radius, -0.5 * Math.PI, 0.5 * Math.PI)
        c.closePath()
      }
      path(r)
      c.fillStyle = col + '37'
      c.fill()
      c.lineWidth = 7
      c.strokeStyle = ink
      c.stroke()
      c.lineWidth = 3
      c.strokeStyle = col
      c.stroke()
      if (lock) c.setLineDash([15, 12])
      path(Math.max(0.01, t * r))
      c.lineWidth = 3
      c.strokeStyle = t > 0.74 ? white : col
      c.stroke()
      c.fillStyle = col + '61'
      c.fill()
      c.setLineDash([])
      for (let i = 40; i < l - 8; i += 88)
        poly([i - 11, -17, i + 3, 0, i - 11, 17, i + 1, 17, i + 15, 0, i + 1, -17], t > 0.68 ? white : col)
    }
  } else {
    const inner = m.inner || 0
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    if (inner) {
      c.moveTo(inner, 0)
      c.arc(0, 0, inner, 0, Math.PI * 2, true)
    }
    c.fillStyle = col + '45'
    c.fill('evenodd')
    c.lineWidth = 7
    c.strokeStyle = ink
    c.stroke()
    c.lineWidth = 3
    c.strokeStyle = col
    c.stroke()
    const radius = inner + Math.max(1, (r - inner) * t)
    c.beginPath()
    c.arc(0, 0, radius, 0, Math.PI * 2)
    if (inner) {
      c.moveTo(inner, 0)
      c.arc(0, 0, inner, 0, Math.PI * 2, true)
    }
    c.fillStyle = col + '58'
    c.fill('evenodd')
    c.lineWidth = 4
    c.strokeStyle = t > 0.74 ? white : col
    c.stroke()
    if (!inner) {
      c.rotate(t * 0.9)
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2)
        poly([r - 4, -13, r - 27, 0, r - 4, 13], t > 0.7 ? white : ink)
      }
    }
  }
  c.restore()
  if (m.hit === 'fox' && m.shape !== 'lane') {
    c.save()
    c.translate(x, y - 35 - Math.sin(t * Math.PI) * 32)
    poly([-17, 2, -14, -24, -6, -18, 4, -56, 16, -7, 6, 8, -9, 9], red, ink, 4)
    poly([-8, 0, 4, -21, 7, 3], white)
    c.restore()
  }
  if (m.hit === 'ink') {
    const a = 1 - t
    c.save()
    c.translate(x, y)
    c.globalAlpha = 0.52 * a + 0.11
    sprite('stance0', 176, 1, 0.71)
    c.restore()
  }
}
function telegraph(e, h) {
  const y = -h - 54 + (e.air || 0)
  if (e.kind === 'g' && e.plate) {
    for (let j = -1; j <= 1; j++)
      skewBox(j * 21 - 10, -h - 10, 16, 8, j < e.pressure - 1 ? yellow : ink, 3, ink, 1)
  }
  if (e.kind === 'M' && e.unsteady <= 0 && e.vent <= 0) {
    const ratio = Math.min(1, e.plate / (e.phase ? 21 : 17))
    skewBox(-63, -h - 26, 120, 11, ink, 4)
    skewBox(-61, -h - 24, 116 * ratio, 7, cyan, 4)
  }
  if (e.unsteady > 0 || e.vent > 0) {
    label(e.vent > 0 ? '散热' : '破绽', 0, y + 4, 19, yellow, 'center', 5)
  } else if (e.ai === 'wind') {
    const str = e.caption
    const w = 24 + str.length * 18
    c.save()
    c.translate(clamp(e.x, 100, 1340) - e.x, y)
    c.rotate(-0.058)
    skewBox(-w / 2 - 3, -15, w, 31, ink, 7, ink, 3)
    skewBox(-w / 2 - 3, 13, Math.max(2, w * (1 - e.t / e.len)), 5, e.pattern === 'mend' ? '#35fa91' : red, 3)
    label(str, 0, 0, 18, e.pattern === 'mend' ? '#35fa91' : white, 'center', 0, false, true)
    c.restore()
  }
}
