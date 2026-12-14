const open = require('./check.cjs'),
  assert = require('node:assert/strict')
;(async () => {
  const { browser, page, click, snap } = await open({
    viewport: { width: 1080, height: 680 },
    hasTouch: true,
    isMobile: true,
  })
  try {
    await page.evaluate(() => {
      save.met = true
    })
    await page.locator('nav [data-do="play"]').tap()
    await page.locator('[data-do="run-0"]').tap()
    await page.waitForTimeout(940)
    const state = () =>
      page.evaluate(() => [
        mode,
        screenName,
        save.touch,
        p?.charge,
        p?.skill,
        document.fullscreenElement != null,
        ac?.state,
        p?.hp,
      ])
    console.log(await state())
    assert.equal((await state())[0], 'fight')
    const tap = (s) => page.locator(s).tap({ timeout: 1500 })
    await tap('#swap')
    await page.waitForTimeout(240)
    assert.equal(await page.evaluate(() => arm.art), 'fist')
    await tap('#rush')
    await page.waitForTimeout(150)
    assert.ok((await state())[3] < 2)
    await tap('#ability')
    await page.waitForTimeout(140)
    assert.ok((await state())[4] > 2)
    await snap('touch', 99)
    await page.keyboard.press('Escape')
    await click('settings')
    await click('touch')
    await click('close')
    await page.keyboard.press('Escape')
    assert.equal((await state())[0], 'fight')
    await page.keyboard.press('f')
    await page.waitForTimeout(400)
    console.log('full screen', await state())
    await page.keyboard.press('f')
    await page.waitForTimeout(400)
    console.log('exit', await state())
    await page.keyboard.press('Tab')
    await click('quit')
    await click('abort')
    await click('home')
    assert.equal((await state())[0], 'home')
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.keyboard.press('Tab')
    console.log('menu selection', await page.evaluate(() => document.activeElement.dataset.do))
    await page.keyboard.press('Enter')
    await click('run-0')
    await page.waitForTimeout(1100)
    await page.mouse.down({ button: 'right' })
    await page.mouse.up({ button: 'right' })
    await page.waitForTimeout(165)
    assert.ok((await state())[4] > 2)
    await page.waitForTimeout(520)
    await page.keyboard.press('3')
    await page.waitForTimeout(160)
    assert.equal(await page.evaluate(() => arm.art), 'halo')
    assert.ok((await state())[4] > 0)
    await page.evaluate(() => {
      for (let i = 0; i < 8000 && mode === 'fight'; i++) {
        input.held = true
        p.inv = 1
        if (p.skill <= 0) press('spin')
        const target = nearest()
        if (target) input.axis = [Math.sign(target.x - p.x), Math.sign(target.y - p.y)]
        update(0.01)
      }
    })
    await snap('smallloot')
    await click('gear')
    await click('close')
    assert.equal((await state())[1], 'loot')
    await page.keyboard.press('r')
    await page.keyboard.press('2')
    assert.equal((await state())[0], 'fight')
    console.log('input & gear OK')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
