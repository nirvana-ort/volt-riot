const open = require('./check.cjs'),
  assert = require('node:assert/strict')
;(async () => {
  const { page, browser, click, snap } = await open()
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  const read = (fn, ...args) => page.evaluate(fn, ...args)
  try {
    await click('settings')
    await snap('options5')
    await click('close')
    assert.equal(await page.locator('[data-do=mail]').count(), 0)
    await click('play')
    await click('run-0')
    await snap('quiet5')
    assert.deepEqual(await read(() => [save.met, g.bubble, g.enemies.length]), [false, null, 0])
    await page.keyboard.down('d')
    await page.waitForTimeout(185)
    await page.keyboard.up('d')
    await page.waitForFunction(() => rinAudio?.currentTime > 0.16)
    await snap('first5')
    assert.equal(await read(() => g.bubble.id), 'foot')
    await page.keyboard.press('m')
    const played = await read(() => rinAudio.currentTime)
    assert.equal(await read(() => rinAudio.paused), true)
    await snap('atlas5')
    const mapText = await page.locator('.atlas').innerText()
    assert(!mapText.includes('信件') && !mapText.includes('密室'))
    await click('resume')
    await page.waitForFunction((v) => rinAudio.currentTime > v, played)
    await page.waitForFunction(() => g.enemies.length > 0)
    await snap('fight5')
    await read(() => {
      p.x = 720
      finish(true)
      showRewards()
    })
    await click('pick-0')
    await snap('free5', 590)
    await page.keyboard.down('d')
    await page.waitForFunction(() => g.place === 5, null, { timeout: 4000 })
    await page.keyboard.up('d')
    await snap('right5', 450)
    await page.keyboard.down('a')
    await page.waitForFunction(() => g.place === 4, null, { timeout: 4000 })
    await page.keyboard.up('a')
    assert.equal(await read(() => g.loot.length), 1)
    await read(() => {
      window.requestAnimationFrame = () => {}
      save.mute = true
      save.rinTime = 360
      save.partner = true
      save.chatter = true
      persist()
    })
    await page.waitForTimeout(90)
    const report = await read(() => {
      const check = (v, k) => {
        if (!v) throw Error(k + ' @' + g.place + ': ' + screenName)
      }
      window.sim = (count = 1) => {
        for (let i = 0; i < count && mode === 'fight'; i++) update(0.01)
      }
      window.goRoom = (id) => {
        const l = here().links.find((l) => l.to === id && access(l))
        check(l, 'no link ' + id)
        p.x = l.x
        sim(44)
        if (sideOf(l)) {
          input.axis = [sideOf(l), 0]
          sim(2)
          input.axis = [0, 0]
        } else {
          press('spin')
          sim(2)
          if (g.trip) sim(80)
        }
        check(g.place === id, 'move to ' + id)
      }
      window.clean = () => {
        if (!g.roam) {
          finish(true)
          showRewards()
          choose(0)
        }
      }
      const route = [0, 1, 2, 3, 2, 3, 16, 3, 16, 17, 21, 17, 18, 19, 23, 28, 29, 25, 26, 27]
      for (const next of route) {
        goRoom(next)
        clean()
      }
      check(g.place === 27 && g.roam && !g.delivered && save.inFlight.length === 10, 'delivery too soon')
      for (const step of routeTo([4]).slice(1)) {
        goRoom(step)
        clean()
      }
      check(g.place === 4 && g.loot.length === 10, 'backtracking')
      for (const id of nodes.filter((n) => !n.secret).map((n) => n.id)) {
        const path = routeTo([id])
        check(path.length, 'no path ' + id)
        for (const step of path.slice(1)) {
          goRoom(step)
          clean()
        }
      }
      check(g.visited.size === 30 && g.revealed.size === 0, 'accidental exposure')
      return [g.visited.size, g.loot.length, save.letters.length]
    })
    console.log('all routes', report)
    const total = await read(() => Object.values(g.prizes).filter(Boolean).length)
    for (let j = 0; j < 6; j++) {
      await read((j) => {
        const id = Number(Object.keys(g.walls)[j])
        for (const dest of routeTo([id]).slice(1)) goRoom(dest)
        const w = g.walls[id]
        p.x = 720
        sim(55)
        render()
        window.seamCheck = w
      }, j)
      if (j === 0) await snap('nohint5')
      if (j % 2 === 0) {
        await read(() => {
          const w = seamCheck
          p.x = w.door.x
          p.dir = w.side
          input.axis = [w.side, 0]
          sim(30)
          input.axis = [0, 0]
          if (g.place === w.door.to || access(w.door)) throw Error('walk leak')
          input.held = true
          for (let i = 0; i < 300 && w.hits < w.need - 1; i++) sim()
          input.held = false
          render()
          if (w.hits !== w.need - 1 || access(w.door)) throw Error('premature crack')
        })
        if (!j) await snap('crack5')
        await read(() => {
          input.held = true
          sim(100)
          input.held = false
          sim(52)
        })
      } else {
        await read(() => {
          // The hint waits for any active line to finish after the idle threshold.
          for (let i = 0; i < 2100 && !seamCheck.hinted; i++) sim()
          render()
          if (!seamCheck.hinted || access(seamCheck.door)) throw Error('wrong wait')
        })
        if (j === 1) await snap('wind5')
        await read(() => {
          p.x = seamCheck.door.x
          press('spin')
          sim(48)
        })
      }
      const type = await read(() => {
        const w = seamCheck
        if (!access(w.door)) throw Error('missing entry')
        goRoom(w.door.to)
        sim(68)
        p.x = 720
        render()
        if (!here().secret || g.bubble) throw Error('spoiler')
        return g.prizes[g.place]
      })
      if (j === 0) await snap('room5')
      await read(() => {
        press('spin')
        sim(25)
        render()
      })
      if (type) {
        await snap('letter5')
        await click('resume')
      } else await snap('item5')
      await read(() => {
        const n = g.loot.length,
          a = save.letters.length
        press('spin')
        sim(54)
        if (g.loot.length !== n || save.letters.length !== a || screenName) throw Error('duplicate pickup')
        const wall = seamCheck
        goRoom(Number(Object.keys(g.walls).find((id) => g.walls[id] === wall)))
      })
    }
    const loot = await read(() => g.loot.length)
    assert.deepEqual(
      await read(() => [
        g.visited.size,
        g.cleared.size,
        g.revealed.size,
        save.letters.length,
        g.loot.length,
        g.loot.every((d) => Object.keys(d).join() === 'q'),
      ]),
      [36, 16, 6, total, 22 - total, true],
    )
    await read(() => drawMap())
    await snap('found5')
    await click('resume')
    await read(() => {
      for (const step of routeTo([27]).slice(1)) goRoom(step)
      p.x = 1170
      sim(42)
      press('spin')
      sim()
    })
    await click('pass')
    assert.deepEqual(await read(() => [save.wins, g.found.length, save.inFlight.length]), [1, loot, 0])
    await click('home')
    await page.reload()
    await page.waitForFunction(() => loadedReady)
    assert.deepEqual(await read(() => [save.letters.length, save.met, bond()]), [total, true, 3])
    await click('mail')
    await snap('mail5')
    const checks = await read(() => {
      const all = new Set()
      for (let j = 0; j < 42; j++) {
        const old = save.lastWalls
        startRun()
        const map = Object.keys(g.walls)
        if (map.length !== 6 || old.some((id) => map.includes(String(id))) || g.quiet)
          throw Error('bad reset')
        all.add(map.join('-'))
        for (const id of map) {
          const w = g.walls[id]
          if (![3, 4].includes(w.need) || nodes[id].links.some((l) => sideOf(l) === w.side && !l.wall))
            throw Error('wall intercept')
        }
        if (nodes.some((n) => n.links.filter((l) => l.wall && !l.shortcut).length > 1))
          throw Error('duplicate edge')
      }
      return all.size
    })
    assert(checks >= 5)
    assert.deepEqual(problems, [])
    console.log('Exploration OK, unique layouts', checks, 'equipment', loot, 'letters', total)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
