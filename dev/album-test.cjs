const { chromium } = require('playwright-core'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 880 } })
    p.on('pageerror', (e) => console.error(e.message))
    await p.context().setOffline(true)
    await p.goto(pathToFileURL(path.resolve('assets/ink3/原画册.html')).href)
    for (const [cat, n] of [
      ['场景', 10],
      ['装备', 42],
      ['废品', 52],
    ]) {
      await p.locator('[data-f="' + cat + '"]').click()
      assert.equal(await p.locator('#grid button').count(), n)
      await p
        .locator('#grid img')
        .first()
        .evaluate((e) => e.decode())
      if (n === 42) await p.screenshot({ path: 'dev/album.png' })
      await p.locator('#grid button').first().click()
      await p.locator('#hero').evaluate((e) => e.decode())
      await p.locator('#scale').click()
      assert.equal(await p.locator('#hero').evaluate((el) => el.width), n === 10 ? 256 : 128)
      await p.keyboard.press('ArrowRight')
      await p.keyboard.press('Escape')
    }
    await p.fill('#search', '螺丝')
    assert.equal(await p.locator('#grid button').count(), 1)
    console.log('Gallery OK')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
