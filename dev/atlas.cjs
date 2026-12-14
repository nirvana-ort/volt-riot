// Preserve original standalone white-background PNGs. Only the in-game
// sprite atlas keys out paper that is connected to the outside edge.
const fs = require('node:fs'),
  sharp = require('sharp')
const folder = 'assets/ink3/'
const id = (kind, n) => kind + String(n).padStart(2, '0')
const stageFiles = Array.from({ length: 10 }, (_, i) => 'ink3/' + id('s', i + 1))
const illustrations = [...stageFiles, 'ink3/items']
function keyPaper(pixels, w) {
  const visit = new Uint32Array(w * w)
  let count = 0
  function edge(i) {
    const n = 4 * i
    if (pixels[n + 3] && Math.min(pixels[n], pixels[n + 1], pixels[n + 2]) > 220) {
      pixels[n + 3] = 0
      visit[count++] = i
    }
  }
  for (let i = 0; i < w; i++) {
    edge(i)
    edge(i + w * w - w)
    edge(i * w)
    edge(i * w + w - 1)
  }
  for (let k = 0; k < count; k++) {
    const i = visit[k]
    edge(i - 1)
    edge(i + 1)
    edge(i - w)
    edge(i + w)
  }
}
async function compile() {
  for (const name of stageFiles) {
    const input = 'assets/' + name + '.png',
      out = 'assets/' + name + '.webp'
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(input).mtimeMs)
      await sharp(input).resize(1600, 900, { fit: 'fill' }).webp({ quality: 93, effort: 5 }).toFile(out)
  }
  const icons = Array.from({ length: 94 }, (_, i) => folder + id('i', i) + '.png')
  const dest = folder + 'items.webp'
  if (fs.existsSync(dest) && icons.every((n) => fs.statSync(n).mtimeMs < fs.statSync(dest).mtimeMs)) return
  const size = 240,
    atlas = []
  for (let i = 0; i < icons.length; i++) {
    const raw = { width: size, height: size, channels: 4 }
    const input = await sharp(icons[i])
      .resize(size, size, { fit: 'contain', background: 'white' })
      .ensureAlpha()
      .raw()
      .toBuffer()
    keyPaper(input, size)
    atlas.push({ input, raw, left: (i % 10) * size, top: Math.floor(i / 10) * size })
  }
  await sharp({ create: { width: size * 10, height: size * 10, channels: 4, background: '#0000' } })
    .composite(atlas)
    .webp({ quality: 96, alphaQuality: 100, effort: 5 })
    .toFile(dest)
}
module.exports = { compile, illustrations }
if (require.main === module)
  compile().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
