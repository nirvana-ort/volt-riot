const open = require('./check.cjs')
const assert = require('node:assert/strict')
;(async () => {
  const { browser, page } = await open()
  try {
    const report = await page.evaluate(() => {
      save.met = true
      save.mute = true
      const check = (ok, what) => {
        if (!ok) throw Error(what)
      }
      let count = 0,
        contacts = []
      for (let w = 0; w < 4; w++) {
        wear(usableWeapon(w))
        for (const fps of [30, 60, 120, 144]) {
          startRun()
          g.mods = ['fury']
          g.intro = 0
          save.skin = w
          save.trail = w + 1
          let foe = g.enemies[0]
          foe.x = p.x + 124
          foe.y = p.y
          foe.cd = 99
          foe.speed = 0
          foe.hp = foe.max = 1e6
          g.enemies = [foe]
          input.held = true
          const poses = new Set()
          for (let i = 0; i < fps * 4.5; i++) {
            if (i === fps * 2) press('spin')
            if (i === fps * 3) {
              input.held = false
              input.axis = [1, 0]
            }
            if (i === fps * 4) press('dash')
            let dt = 1 / fps
            while (dt > 0) {
              let sub = Math.min(dt, 1 / 90)
              update(sub)
              dt -= sub
            }
            const pose = rinPose().key
            check(frames[pose], 'missing ' + pose)
            poses.add(pose)
            if (fps === 30 && i % 8 === 0) render()
          }
          check(g.damage > 200, 'damage ' + arm.name)
          check(poses.size > 7, 'moves ' + arm.name)
          contacts.push([arm.short, fps, poses.size, g.damage])
        }
      }
      wear(usableWeapon(2))
      startRun()
      g.intro = 0
      g.enemies.splice(1)
      const e = g.enemies[0]
      e.x = p.x + 150
      e.y = p.y
      e.hp = e.max = 1e6
      e.speed = 0
      e.cd = 20
      press('spin')
      for (let i = 0; i < 62; i++) update(0.01)
      const active = p.skill
      press('switch', 3)
      for (let i = 0; i < 100; i++) {
        update(0.01)
        if (i % 8 === 0) render()
      }
      check(
        arm.art === 'maul' && p.skill > 0 && p.skill < active && p.hits === 6,
        'switch during halo field ' + JSON.stringify([arm.art, p.hits, p.skill, active]),
      )
      for (let s = 0; s < 6; s++)
        for (const junk of [false, true]) {
          let pool = (junk ? scraps : bases)[s]
          for (let i = 0; i < pool.length; i++) {
            const a = makeItem(s, i, 3, junk)
            check(a.stats.length >= 2, 'missing affix')
            check(a.name && iconNames[a.art] === a.name && a.art >= 0, 'unknown item')
            check(a.junk || Object.hasOwn(sigils, a.sigil), 'missing perk')
            count++
          }
        }
      const locked = save.bag.at(-1)
      locked.locked = true
      const a = save.bag.find((a) => a.slot === 5 && !a.junk)
      a.sigil = 'shield'
      wear(a)
      const sellable = save.bag.filter(removable)
      check(sellItems(save.bag.map((a) => a.id)) === sellable.reduce((v, t) => v + t.price, 0), 'sale')
      check(item(locked.id) && item(a.id) && save.bag.filter((x) => x.star).length === 4, 'sale safety')
      startRun()
      p.inv = 0
      hurt(1000, 0)
      check(p.hp === 1 && p.rescued && p.inv === 2, 'perk')
      p.inv = 0
      hurt(1000, 0)
      check(p.hp === 0 && g.end, 'perk twice')
      for (let n = 0; n < 10; n++) {
        const r = recoverSeals(Array.from({ length: n }, (_, q) => ({ q })))
        check(r.lost.length === Math.floor(n / 2) && r.kept.length + r.lost.length === n, 'loss ratio')
        check(new Set([...r.lost, ...r.kept].map((t) => t.q)).size === n, 'duplicates')
      }
      return { count, contacts }
    })
    console.log(report)
    assert.equal(report.count, 94)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
