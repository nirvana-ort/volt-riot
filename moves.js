'use strict'
function accent(x, y, n = 8) {
  const c = effectColor()
  sparks(x, y, c, n)
  if (!save.trail) return
  for (let i = 0; i < Math.ceil(n / 2); i++) {
    const a = rand(-Math.PI, Math.PI)
    fx('motif', x, y, rand(0.2, 0.52), {
      style: save.trail,
      a,
      s: rand(5, 13),
      c: save.trail === 4 ? pick([cyan, '#ff90fa', yellow, '#996bff']) : c,
    })
  }
}
function weaponHit(step, big) {
  const c = effectColor(),
    dir = p.dir,
    x = p.x + dir * 110,
    y = p.y - 88
  if (arm.art === 'halo') {
    let at = p,
      amount = big ? 77 : 47
    const seen = []
    for (let i = 0; i < 3; i++) {
      const e = g.enemies
        .filter((a) => !seen.includes(a) && a.hp > 0 && dist(a, at) < (i ? 365 : arm.reach))
        .sort((a, b) => dist(a, at) - dist(b, at))[0]
      if (i && !e) break
      const target = e || { x: p.x + dir * 470, y: p.y }
      fx('disc', at.x, at.y - 92, 0.22, { x2: target.x, y2: target.y - 72, c })
      if (!e) break
      seen.push(e)
      damage(e, amount, true, dir * 46)
      accent(e.x, e.y - 89, 4)
      at = e
      amount *= 0.71
    }
    sfx('electric')
    return seen.length
  }
  const fist = arm.art === 'fist'
  const reach = arm.reach + (big ? 52 : 0)
  let hit = false
  if (fist) {
    fx('dash', p.x, p.y - 90, 0.125, { x2: x + dir * 18, y2: y + (step % 2 ? 20 : -25), c })
    fx('hit', x, y, 0.14, { c, a: step * 1.9, s: big ? 1.52 : 1 })
  } else {
    fx('slash', p.x, p.y - 85, 0.23, { c, ang: step === 3 ? -0.95 : 1.14, dir, big: true, rev: step === 3 })
    fx('ring', x, p.y - 10, 0.29, { c, r: reach * 0.87 })
  }
  accent(x, fist ? y : p.y - 12, big ? 10 : 5)
  for (const t of g.enemies) {
    if (t.hp <= 0 || dist(t, p) > reach + (t.boss ? 33 : 0) || (t.x - p.x) * dir < (fist ? -68 : -195))
      continue
    const base = fist
      ? [26, 29, 32, 49][step - 1] * (1 + Math.min(0.48, 0.015 * p.combo))
      : [73, 82, 102, 153][step - 1]
    damage(t, base, true, dir * (big ? 395 : 72))
    if (!fist && big && !t.boss && t.hp > 0) stagger(t, 0.42)
    hit = true
  }
  sfx(fist ? 'cut' : 'heavy')
  return hit
}
function stagger(t, time) {
  t.air = 0
  t.travel = null
  t.echo = null
  t.ai = 'walk'
  t.stun = time
  t.cd = time + 0.32
  t.reaction = 2
  g.shots = g.shots.filter((s) => s.src !== t)
}
function special(n, last, field = null) {
  const c = field?.color || effectColor(),
    x = p.x,
    y = p.y,
    dir = p.dir,
    kind = field ? 'halo' : arm.art,
    apply = (e, d) => damage(e, d * (1 + totals.power / 100) * (mod('storm') && last ? 2 : 1), true)
  if (kind === 'fist') {
    const e = nearest()
    if (e && dist(e, p) < 475) {
      const l = Math.max(1, dist(e, p))
      const d = clamp(l - 83, 0, 68)
      p.dir = Math.sign(e.x - p.x) || dir
      move(p, x + ((e.x - x) * d) / l, y + ((e.y - y) * d) / l)
    }
    fx('dash', x, y - 80, 0.12, { x2: p.x + p.dir * 135, y2: p.y - 65 - rand(0, 65), c })
    accent(p.x + p.dir * 109, p.y - 80, 6)
    for (const a of g.enemies) if (dist(a, p) < 211) apply(a, last ? 75 : 26)
    shake(last ? 9 : 3)
    sfx(last ? 'heavy' : 'hit')
  } else if (kind === 'halo') {
    const { x, y } = field
    fx('ring', x, y - 18, 0.31, { r: 277, c })
    for (let i = 0; i < 3; i++) {
      const a = n * 1.2 + i * 2.094
      fx('disc', x + Math.cos(a) * 217, y - 66 + Math.sin(a) * 100, 0.34, {
        x2: x + Math.cos(a + 2.094) * 217,
        y2: y - 66 + Math.sin(a + 2.094) * 100,
        c,
      })
    }
    accent(x, y - 88, 8)
    for (const a of g.enemies) if (dist(a, field) < 306) apply(a, last ? 78 : 30)
    sfx('electric')
  } else if (arm.art === 'maul') {
    fx('ring', x, y - 20, 0.57, { c, r: 446 })
    for (let j = -3; j <= 3; j++) {
      const dx = j * 120
      arc(x + dx, -10, x + dx * 0.86, y - 32, c, 0.29)
      accent(x + dx * 0.86, y - 32)
    }
    for (const t of g.enemies)
      if (dist(p, t) < 449) {
        apply(t, 278)
        if (!t.boss) stagger(t, 1.3)
      }
    shake(19, 0.081)
    g.impact = 0.126
    sfx('heavy')
  } else {
    p.dir *= -1
    fx('slash', x, y - 66, 0.21, {
      dir: p.dir,
      ang: n % 2 ? 0.1 : -0.11,
      big: true,
      c: last && !save.trail ? yellow : c,
      spin: true,
    })
    accent(x + p.dir * 121, y - 85)
    for (const e of g.enemies) if (dist(p, e) < 350) apply(e, last ? 71 : 32)
    shake(4)
    sfx('cut')
  }
}
function skillTick() {
  const cadence = {
    fist: [0, 0.075, 0.145, 0.22, 0.295, 0.37, 0.45],
    halo: [0, 0.25, 0.5, 0.75, 1, 1.25],
    maul: [0.325],
  }[arm.art] || [0, 0.119, 0.238, 0.357]
  if (arm.art === 'halo') {
    if (p.ticks) return
    const a = nearest(p, 700) || p
    const field = { x: a.x, y: a.y, color: effectColor() }
    // A field outlives its casting animation. Capture its own position for overlapping casts.
    cadence.forEach((t, i) => after(t, () => special(i + 1, i === cadence.length - 1, field)))
    p.ticks = 1
  } else if (p.ticks < cadence.length && 0.48 - p.spin >= cadence[p.ticks]) {
    special(++p.ticks, p.ticks === cadence.length)
  }
}

function switchArm(index) {
  const next = usableWeapon(index)
  if (!next || next.id === save.equip[0]) return
  wear(next)
  p.hp = Math.min(p.hp, hpMax())
  p.pending = false
  p.chain = p.attack = p.step = p.follow = 0
  p.switchCd = 0.38
  p.land = 0.12
  p.run = 0
  sfx('ready')
  pop(p.x, p.y - 193, arm.name, arm.color, 30)
  fx('ring', p.x, p.y - 76, 0.19, { r: 149, c: arm.color })
  accent(p.x, p.y - 62, 7)
}
