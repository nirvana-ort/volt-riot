const open = require('./check.cjs')
const assert = require('node:assert/strict')
;(async () => {
  const { browser, page, snap, click } = await open()
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  const read = (arg) => page.evaluate(arg)
  const shot = async (name, delay = 290) => {
    await snap(name, delay)
    const problems = await read(() =>
      Array.from(document.querySelectorAll('article,article button')).flatMap((el) => {
        const r = el.getBoundingClientRect()
        return r.bottom > 809 ||
          r.right > 1439 ||
          r.top < 0 ||
          r.left < 0 ||
          (el.tagName === 'BUTTON' && el.scrollWidth > el.clientWidth + 4)
          ? [el.dataset.do || 'panel']
          : []
      }),
    )
    if (problems.length) console.log(name, problems)
  }
  try {
    await shot('home2', 645)
    await click('help')
    await shot('help2')
    await click('manual')
    await shot('manual')
    await click('close')
    await click('close')
    await click('play')
    await shot('prep')
    await click('weapon-2')
    await click('gear')
    await shot('stock')
    await click('close')
    await read(() => {
      save.met = true
    })
    await click('run-0')
    await shot('opening', 1590)
    await page.keyboard.press('Escape')
    await shot('break')
    await click('resume')
    await read(() => {
      finish(true)
      for (let i = 0; i < 96 && mode === 'fight'; i++) update(1 / 60)
    })
    await shot('choice2')
    assert.deepEqual(await read(() => Object.keys(g.loot[0])), ['q'])
    await click('gear')
    await click('close')
    await click('pick-1')
    await read(() => {
      for (const id of [8, 3, 16, 14]) {
        visit(id)
        finish(true)
        showRewards()
        choose(1)
      }
      visit(23)
      // A shield mod can block the first two attempts. Apply damage until down.
      for (let hit = 0; hit < 3 && p.hp > 0; hit++) {
        p.inv = 0
        hurt(999, 30)
      }
      showRewards()
    })
    await shot('fail')
    assert.deepEqual(
      await read(() => [g.lost.length, g.kept.length, save.sealed.length, save.inFlight.length]),
      [2, 3, 3, 0],
    )
    await click('home')
    await click('market')
    await shot('vendor0')
    await click('close')
    await click('play')
    await click('weapon-3')
    await click('run-0')
    await read(() => {
      for (let j = 0; j < 10; j++) {
        if (j) visit([4, 8, 3, 16, 14, 23, 28, 29, 26, 27][j])
        if (j === 8) {
          g.bounty = true
          spawn('M', 1011, 601)
          spawn('F', 1199, 665)
          g.intro = 0
          render()
        }
        finish(true)
        showRewards()
        choose(0)
      }
      deliver()
    })
    await shot('won', 520)
    assert.deepEqual(await read(() => [g.found.length, save.sealed.length, save.wins]), [13, 0, 1])
    await click('gear')
    await shot('gear2')
    await read(() => {
      selected = g.found[9]
      inventory()
    })
    await shot('bestgear')
    await click('stats')
    await shot('stats')
    await click('returnbag')
    await click('market')
    await shot('trade')
    await read(() => {
      for (let i = 0; i < 8; i++) makeItem(i % 6, 2, 2, true)
      inventory()
    })
    await click('bulk')
    await shot('confirm')
    await click('cash')
    await click('shop')
    await shot('shop2')
    await click('preview-1')
    await shot('skin')
    await click('buy')
    await read(() => {
      if (save.coins < 110) {
        for (let n = 0; n < 4; n++) makeItem(4, 0, 3)
        sellItems(save.bag.slice(-4).map((a) => a.id))
      }
    })
    await click('effectsFX')
    await click('preview-1')
    await click('buy')
    await shot('fx')
    assert.deepEqual(await read(() => [save.skin, save.trail]), [1, 1])
    await click('close')
    await click('home')
    await click('play')
    await click('run-1')
    await read(() => {
      g.mods = mods.slice(0, 9).map((a) => a[0])
      visit(26)
      p.hp = hpMax()
      g.intro = 0
      render()
      pauseMenu()
    })
    await shot('pause2')
    await click('quit')
    await click('abort')
    await page.reload()
    await page.waitForFunction(() => loadedReady)
    assert.deepEqual(await read(() => [save.skin, save.trail, save.wins, arm.art]), [1, 1, 1, 'maul'])
    await read(() => {
      save.inFlight = [{ q: 1 }, { q: 1 }, { q: 2 }, { q: 3 }]
      persist()
    })
    await page.reload()
    await page.waitForFunction(() => loadedReady)
    assert.deepEqual(await read(() => [save.sealed.length, save.inFlight.length]), [2, 0])
    await read(() => {
      localStorage.setItem(
        keyName,
        JSON.stringify({ equip: [6, 4, 8], levels: [3, 2, 1, 2, 2, 0, 1, 2, 3], wins: 9, best: 80 }),
      )
    })
    await page.reload()
    await page.waitForFunction(() => loadedReady)
    assert.deepEqual(
      await read(() => [save.wins, save.legacyBest, save.bag.length, outfit().map((t) => t.q)]),
      [9, 80, 13, [1, 2, 3]],
    )
    console.log('Passed', issues)
    assert.equal(issues.length, 0)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
