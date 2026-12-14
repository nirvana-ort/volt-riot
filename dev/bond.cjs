const open = require('./check.cjs'),
  assert = require('node:assert/strict')
;(async () => {
  const { browser, page, click } = await open()
  try {
    await click('play')
    await click('run-0')
    const stats = await page.evaluate(() => {
      window.requestAnimationFrame = () => {}
      save.mute = true
      const run = (t) => {
        for (let i = 0; i < t * 60; i++) update(1 / 60)
      }
      const check = (ok, label) => {
        if (!ok) throw Error(label)
      }
      run(32)
      check(!save.met && save.rinTime === 0 && !g.bubble, 'waiting before control')
      input.axis = [1, 0]
      run(0.4)
      input.axis = [0, 0]
      run(4.5)
      check(save.met && g.heard.has('foot') && g.enemies.length > 0, 'first movement')
      g.enemies.forEach((e) => {
        e.speed = 0
        e.cd = 10000
      })
      let last = '',
        log = [[], [], [], []],
        time = 0
      for (let tick = 0; tick < 510 * 60; tick++) {
        p.inv = 2
        update(1 / 60)
        if (g.bubble && g.bubble.id !== last) {
          last = g.bubble.id
          log[bond()].push(last)
        }
        if (tick === 78 * 60) {
          const t = save.rinTime
          pauseMenu()
          battleScreen()
          check(t === save.rinTime, 'pause')
          startRun()
          check(!g.quiet && save.rinTime >= 78, 'cross-run')
        }
      }
      check(bond() === 3 && save.named && save.partner && save.chatter, 'story flags')
      check(log[3].includes('talk1') && log[3].includes('talk2'), 'chatter')
      check(log[0].length <= 4 && log[3].length >= 10, 'density')
      persist()
      return log
    })
    console.log(stats)
    await page.reload()
    await page.waitForFunction(() => loadedReady)
    assert.deepEqual(await page.evaluate(() => [save.met, bond(), save.named, save.partner, save.chatter]), [
      true,
      3,
      true,
      true,
      true,
    ])
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
