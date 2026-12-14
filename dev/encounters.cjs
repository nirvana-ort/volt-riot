const open = require('./check.cjs')
const fs = require('node:fs')
const assert = require('node:assert/strict')
;(async () => {
  const { browser, page } = await open()
  try {
    const info = await page.evaluate(() => {
      window.requestAnimationFrame = () => {}
      save.met = true
      save.mute = true
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      startRun()
      const scene = (kind) => {
        startRun()
        g.room = kind === 'B' ? 9 : kind === 'F' ? 2 : kind === 'M' ? 5 : 1
        g.intro = 0
        g.enemies = []
        p.inv = 0
        p.x = 610
        p.y = 640
        p.hp = hpMax()
        p.vx = 100
        p.vy = 25
        spawn(kind, 752, 626)
        const e = g.enemies[0]
        e.cd = 0
        return e
      }
      let report = {}
      for (const k of Object.keys(tactics)) {
        const e = scene(k)
        e.hp = e.max = 1e6
        const styles = new Set()
        for (let i = 0; i < 1850; i++) {
          p.inv = 0.45
          if (i === 860 && e.boss) e.hp = e.max * 0.4
          if (i % 90 === 30) {
            p.x = clamp(p.x + Math.sin(i) * 144, 238, 1220)
            p.y = clamp(p.y + Math.cos(i) * 124, 545, 733)
          }
          update(1 / 90)
          if (e.pattern) styles.add(e.pattern)
          if (i % 16 === 0) render()
          for (const a of g.shots) {
            check(Number.isFinite(a.wait + a.span + a.x + a.y + a.r), k + ' invalid mark')
            if (a.shape === 'lane') check(Number.isFinite(a.x2 + a.y2), k + ' invalid lane')
          }
          check(Number.isFinite(p.hp + e.x + e.y), k + ' invalid pose')
          if (e.hp <= 0) break
        }
        check(styles.size >= (e.boss ? 3 : 1), k + ' missing patterns')
        if (e.boss) check(e.phase, k + ' no phase')
        report[k] = [...styles]
      }
      let e = scene('m')
      tryCast(e, 134)
      for (let i = 0; i < 50; i++) update(0.01)
      check(e.pattern === 'upper', 'jab did not chain on hit')
      e = scene('w')
      tryCast(e, 144)
      p.x = 127
      for (let i = 0; i < 70; i++) update(0.01)
      check(e.unsteady > 0 && p.hp === hpMax(), 'missed pounce')
      e = scene('g')
      damage(e, 30, true)
      check(e.pressure === 1, 'shield charge')
      p.x = e.x + 50
      damage(e, 30, true)
      check(e.plate === 0 && e.unsteady > 0, 'shield break')
      e = scene('h')
      spawn('g', 360, 641)
      g.enemies[1].hp = 10
      tryCast(e, 130)
      check(g.shots[0].friendly, 'missing tether')
      p.dash = 0.14
      advanceMarks(0.01)
      check(!g.shots.length && e.unsteady > 0, 'failed tether cut')
      e = scene('a')
      tryCast(e, 256)
      const ring = g.shots[1]
      check(!inMark(ring, p) && inMark(ring, { x: p.x + 161, y: p.y }), 'ring center')
      e = scene('M')
      for (let i = 0; i < 17; i++) damage(e, 1, true)
      check(e.unsteady > 0, 'plate')
      e = scene('b')
      spawn('e', 850, 645)
      const ally = g.enemies[1],
        prev = ally.hp
      damage(e, 9000, true)
      check(ally.hp < prev && p.hp === hpMax(), 'bomb cleanup')
      e = scene('d')
      tryCast(e, 141)
      for (let j = 0; j < 95; j++) update(0.01)
      check(inMark(g.shots[0], p), 'track lock')
      dash(1, 0)
      check(g.perfect === 1, 'perfect dash')
      e = scene('B')
      p.x = 334
      p.y = 643
      const thumbs = []
      for (let i = 0; i < 10; i++) {
        g.place = [4, 8, 3, 16, 14, 23, 28, 29, 26, 27][i]
        g.room = i
        g.enemies = []
        g.shots = []
        g.fx = []
        g.bounty = !!captains[i]
        spawn(['m', 'w', 'F', 'b', 'a', 'M', 'n', 'e', 'h', 'B'][i], 903, 633)
        const unit = g.enemies[0]
        unit.move = i === 9 ? 2 : 0
        tryCast(unit, 120)
        for (let n = 0; n < 29; n++) {
          unit.t -= 0.01
          castMotion(unit, 0.01)
          advanceMarks(0.01)
        }
        render()
        const proof = document.createElement('canvas')
        proof.width = 530
        proof.height = 298
        proof.getContext('2d').drawImage(canvas, 0, 0, 530, 298)
        thumbs.push(proof.toDataURL().split(',')[1])
      }
      check(new Set(iconNames).size === 94, 'atlas names')
      return { report, thumbs }
    })
    console.log(info.report)
    assert.equal(Object.keys(info.report).length, 12)
    const sharp = require('sharp')
    await sharp({ create: { width: 1060, height: 1490, channels: 3, background: 'white' } })
      .composite(
        info.thumbs.map((b, i) => ({
          input: Buffer.from(b, 'base64'),
          left: (i % 2) * 530,
          top: Math.floor(i / 2) * 298,
        })),
      )
      .png()
      .toFile('dev/field-test.png')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
