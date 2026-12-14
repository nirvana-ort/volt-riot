const { chromium } = require('playwright-core'),
  { pathToFileURL } = require('url'),
  path = require('path')
async function newGame(opts = {}) {
  let browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    args: ['--disable-gpu', '--mute-audio'],
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, ...opts })
  if (process.argv[1]?.endsWith('showcase.cjs'))
    await page.addInitScript(() => {
      let randomState = 42
      Math.random = () => (randomState = (randomState * 16807) % 2147483647) / 2147483647
    })
  await page.context().setOffline(true)
  page.on('console', (m) => {
    if (m.type() !== 'warning') console.log('browser:', m.text().slice(0, 300))
  })
  page.on('pageerror', (err) => console.log('ERR', err.stack?.slice(0, 550)))
  const url = pathToFileURL(
    path.resolve(process.argv.includes('source') ? 'index.html' : '逆电 VOLT RIOT.html'),
  ).href
  await page.goto(url, { waitUntil: 'load' })
  await page.waitForFunction(() => window.eval('loadedReady'), null, { timeout: 20000 })
  const snap = async (name, ms = 325) => {
    await page.waitForTimeout(ms)
    await page.screenshot({ path: 'dev/' + name + '.png' })
  }
  const click = async (a) =>
    page
      .locator('[data-do="' + a + '"]:visible')
      .last()
      .click({ timeout: 4000 })
  return { browser, page, snap, click }
}
module.exports = newGame
if (require.main === module)
  (async () => {
    let { browser, page, snap, click } = await newGame()
    try {
      await snap('home', 800)
      await click('gear')
      await snap('gear')
      await click('close')
      await click('help')
      await snap('help')
      await click('close')
      await click('play')
      await click('run-0')
      await snap('combat', 1350)
      await page.keyboard.down('KeyD')
      await page.keyboard.down('KeyJ')
      await snap('cut', 600)
      await page.keyboard.up('KeyD')
      await page.keyboard.up('KeyJ')
      await page.keyboard.press('Escape')
      await snap('pause')
      console.log(await page.evaluate(() => [mode, screenName, g.time, p.hp, p.combo]))
    } finally {
      await browser.close()
    }
  })().catch((e) => {
    console.error(e)
    process.exit(1)
  })
