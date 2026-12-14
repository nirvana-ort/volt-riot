const assert = require('node:assert/strict')
const open = require('./check.cjs')
;(async () => {
  const { browser, page } = await open()
  try {
    const timings = await page.evaluate(() => {
      save.met = true
      const results = []
      for (const fps of [30, 60, 120, 144]) {
        for (const fury of [false, true]) {
          startRun()
          if (fury) g.mods.push('fury')
          const foe = g.enemies[0]
          foe.x = p.x + 156
          foe.y = p.y
          foe.hp = foe.max = 999999
          foe.cd = 100
          foe.speed = 0
          g.enemies = [foe]
          g.intro = 0
          input.held = true
          const framesSeen = [new Set(), new Set(), new Set(), new Set()]
          const strikes = []
          for (let j = 0; j < fps * 2.5; j++) {
            let dt = 1 / fps
            const hits = p.hits
            while (dt > 0) {
              let step = Math.min(dt, 1 / 90)
              update(step)
              dt -= step
            }
            const key = rinPose().key
            if (!frames[key]) throw Error('Missing frame ' + key)
            if (p.hits !== hits) strikes.push(key)
            if (p.attack > 0) framesSeen[p.step - 1].add(key)
            if (p.step === 4) input.held = false
          }
          results.push({ fps, fury, drawings: framesSeen.map((s) => s.size), strikes })
        }
      }
      startRun()
      g.intro = 0
      const target = g.enemies[0]
      target.x = p.x + 137
      target.y = p.y
      g.enemies = [target]
      press('attack')
      update(0.011)
      press('dash')
      for (let n = 0; n < 34; n++) update(0.01)
      if (p.hits !== 1) throw Error('Interrupted strike applied after cancel')
      if (g.fx.some((f) => f.type === 'slash')) throw Error('Interrupted slash')
      return results
    })
    for (const t of timings) {
      assert.equal(t.strikes.length, 4)
      assert.ok(t.drawings.every((n) => n >= 3))
    }
    console.log(timings)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
