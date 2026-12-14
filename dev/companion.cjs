const assert = require('node:assert/strict'),
  open = require('./check.cjs')
;(async () => {
  const { page, snap, browser, click } = await open({
    hasTouch: true,
    viewport: { width: 1280, height: 720 },
  })
  try {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const tap = (s) => page.locator(s).tap({ timeout: 3000 })
    await click('play')
    await click('run-0')
    await tap('#strike')
    await page.waitForFunction(() => rinAudio?.currentTime > 0.14)
    assert.equal(await page.evaluate(() => g.bubble.id), 'hand')
    await tap('[data-do="atlas"]')
    assert.equal(await page.evaluate(() => rinAudio.paused), true)
    const t = await page.evaluate(() => rinAudio.currentTime)
    await click('resume')
    await page.waitForFunction((t) => rinAudio.currentTime > t, t)
    await page.evaluate(() => {
      g.quiet = false
      visit(1)
      p.x = 720
    })
    assert.equal(await page.evaluate(() => points().some((l) => l.type === 'radio')), false)
    await page.evaluate(() => {
      save.rinTime = 213
      save.partner = true
      visit(1)
      p.x = 720
    })
    await page.waitForTimeout(460)
    await tap('#ability')
    await snap('radio5')
    assert.equal(await page.evaluate(() => voiceScene), 'radio')
    await click('lead-1')
    assert.deepEqual(await page.evaluate(() => [g.pin, g.guide.at(-1), g.bubble.id]), [5, 5, 'lead1'])
    await page.evaluate(() => visit(5))
    await page.waitForFunction(() => g.bubble?.id === 'picked5')
    await page.evaluate(() => {
      visit(17)
      p.x = 720
    })
    await page.waitForTimeout(430)
    await tap('#ability')
    await click('lead-0')
    assert.equal(await page.evaluate(() => g.bubble.id), 'follow17')
    await page.evaluate(() => {
      visit(25)
      p.x = 720
    })
    await page.waitForTimeout(450)
    await tap('#ability')
    await click('lead-1')
    assert.equal(await page.evaluate(() => g.pin), 32)
    await page.evaluate(() => {
      g.cleared.add(4)
      visit(4)
      p.x = 1010
    })
    await page.waitForTimeout(390)
    await tap('#ability')
    await page.waitForFunction(() => g.place === 8)
    assert.equal(await page.evaluate(() => g.roam), false)
    await page.evaluate(() => {
      pauseMenu()
      settings()
    })
    assert.equal(await page.locator('[data-volume="voice"]').count(), 1)
    await click('chat')
    assert.equal(await page.evaluate(() => save.talk), 0)
    await click('close')
    await click('resume')
    await page.waitForTimeout(1600)
    assert.equal(await page.evaluate(() => g.bubble), null)
    const check = await page.evaluate(async () => {
      const ctx = new OfflineAudioContext(1, 24000, 24000)
      const stats = []
      for (const [k, clip] of Object.entries(voiceClips)) {
        const arr = Uint8Array.from(atob(clip.split(',')[1]), (s) => s.charCodeAt(0))
        const b = await ctx.decodeAudioData(arr.buffer)
        let peak = 0
        for (const v of b.getChannelData(0)) peak = Math.max(peak, Math.abs(v))
        if (!rinLines[k] || peak < 0.07 || b.duration < 0.3 || b.duration > 9)
          throw Error('Unexpected audio ' + k + ' ' + peak)
        stats.push([k, b.duration, peak])
      }
      return [
        Object.keys(rinLines).length,
        stats.length,
        Math.round(stats.reduce((a, b) => a + b[1], 0)),
        Math.max(...stats.map((s) => s[2])),
      ]
    })
    console.log('Japanese takes, decoded, total secs, max peak', check)
    assert.equal(check[0], check[1])
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
