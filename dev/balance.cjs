const open = require('./check.cjs')
;(async () => {
  const { browser, page } = await open()
  try {
    const times = await page.evaluate(() => {
      const outcomes = []
      save.mute = true
      save.met = true
      for (let trial = 0; trial < 12; trial++) {
        wear(usableWeapon(trial % 4))
        startRun()
        const log = []
        let i = 0
        for (; mode !== 'result' && i < 72000; i++) {
          if (mode === 'loot') {
            log.push([Math.round(g.time - g.roomStart), p.hp])
            const prefer = [
              'flow',
              'fury',
              'chain',
              'vamp',
              'blade',
              'shield',
              'rage',
              'pulse',
              'focus',
              'freeze',
              'echo',
              'loop',
              'storm',
              'drain',
              'burst',
            ]
            choose(
              g.choices.indexOf(
                g.choices.slice().sort((a, b) => prefer.indexOf(a[0]) - prefer.indexOf(b[0]))[0],
              ),
            )
          }
          if (g.trip) {
            update(1 / 60)
            continue
          }
          if (g.roam) {
            const next = g.guide[1]
            const l = [...here().links, ...points()].find((l) =>
              next != null ? l.to === next : l.type === 'deliver',
            )
            if (!l) throw Error('route blocked at ' + g.place)
            const dx = l.x - p.x
            input.axis = [sideOf(l) || (Math.abs(dx) < 28 ? 0 : Math.sign(dx)), 0]
            if (!sideOf(l) && g.age > 0.75 && Math.abs(dx) < 28) press('spin')
            update(1 / 60)
            if (screenName === 'passage') act('pass')
            continue
          }
          if (i % 6 === 0) {
            const e = nearest(),
              d = e ? Math.max(1, dist(p, e)) : 0
            input.axis = d > arm.reach * 0.75 ? [(e.x - p.x) / d, ((e.y - p.y) * 1.65) / d] : [0, 0]
            input.held = !!e
            if (e && !p.spin && p.skill <= 0 && d < (arm.art === 'halo' ? 630 : 299)) press('spin')
            if (e && p.energy >= 100) press('ult')
            const risk =
              g.enemies.some((a) => a.ai === 'wind' && a.t < 0.22 && inZone(a, p)) ||
              g.shots.some((s) => s.wait < 0.22 && inMark(s, p))
            if (trial < 8 && risk && !p.inv && Math.random() < (trial < 4 ? 0.34 : 0.13)) press('dash')
          }
          update(1 / 60)
        }
        outcomes.push([
          arm.name,
          g.win,
          g.room + 1,
          Math.round(g.time),
          Math.round(g.walkTime),
          p.hp,
          g.kills,
          g.perfect,
          log.map((a) => a[1]).join(' '),
        ])
      }
      return outcomes
    })
    console.table(times)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
