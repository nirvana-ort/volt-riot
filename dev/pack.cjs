const fs = require('node:fs')
const sharp = require('sharp')
const { compile, illustrations } = require('./atlas.cjs')
const assets = [
  ...'cover logo hero foes run motion chase combo punch cleave turn dash stance oniRun invoke stride stagger fist halo maul wild astral vendor fistFlow maulFlow haloFlow'.split(
    ' ',
  ),
  ...illustrations,
  'city/climb',
  ...[
    'city/faces',
    'city/c0',
    'city/c1',
    'city/c2',
    'city/c5',
    'city/c6',
    'city/c7',
    'city/c9',
    'city/c10',
    'city/c11',
    'city/c12',
    'city/c13',
    'city/c15',
    'city/c17',
    'city/c18',
    'city/c19',
    'city/c20',
    'city/c21',
    'city/c22',
    'city/c24',
    'city/c25',
    'city/c30',
    'city/c31',
    'city/c32',
    'city/c33',
    'city/c34',
    'city/c35',
  ],
]
;(async () => {
  await compile()
  for (const name of assets) {
    const webp = 'assets/' + name + '.webp'
    if (
      !fs.existsSync(webp) ||
      (name.startsWith('city/') && fs.statSync(webp).mtimeMs < fs.statSync('assets/' + name + '.png').mtimeMs)
    )
      await sharp('assets/' + name + '.png')
        .resize({
          width: name.startsWith('city/') ? (name.endsWith('faces') ? 1200 : 1440) : undefined,
          withoutEnlargement: true,
        })
        .webp({
          quality: name.startsWith('city/') ? 90 : ['cover', 'roof', 'night', 'sun'].includes(name) ? 91 : 95,
          alphaQuality: 100,
          effort: 5,
        })
        .toFile(webp)
  }
  if (!fs.existsSync('ui.js')) return
  require('./voices.cjs')
  const read = (p) => fs.readFileSync(p, 'utf8')
  let html = read('index.html')
    .replace(/<link rel="stylesheet" href="(.*?)">/, (_, f) => '<style>' + read(f) + '</style>')
    .replace(/<script src="(.+?)"><\/script>/g, (_, f) => '<script>\n' + read(f) + '\n</script>')
  const voices = {}
  if (fs.existsSync('voice'))
    for (const file of fs.readdirSync('voice')) {
      if (/^[a-zA-Z0-9_]+\.mp3$/.test(file))
        voices[file.slice(0, -4)] =
          'data:audio/mpeg;base64,' + fs.readFileSync('voice/' + file).toString('base64')
    }
  html = html.replace(/\/\*clips\*\/\s*\{\}/, () => JSON.stringify(voices))
  if (!html.includes('const voiceClips = {')) throw Error('Missing voice manifest')
  for (const name of assets) {
    const file = 'assets/' + name + '.webp'
    const data = 'data:image/webp;base64,' + fs.readFileSync(file).toString('base64')
    html = html.replaceAll(file, data)
  }
  fs.writeFileSync('逆电 VOLT RIOT.html', html)
})()
