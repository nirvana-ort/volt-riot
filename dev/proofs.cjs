const fs = require('node:fs'),
  sharp = require('sharp')
;(async () => {
  for (const stage of [true, false]) {
    const w = stage ? 350 : 128,
      h = stage ? 197 : 128,
      cols = stage ? 3 : 10,
      N = stage ? 10 : 94,
      panels = []
    for (let j = 0; j < N; j++) {
      const id = (stage ? 's' : 'i') + String(j + Number(stage)).padStart(2, '0')
      const file = 'assets/ink3/' + id + '.png'
      if (!fs.existsSync(file)) continue
      const input = await sharp(file).resize(w, h, { fit: 'contain', background: 'white' }).png().toBuffer()
      panels.push({ input, left: (j % cols) * (w + 3), top: Math.floor(j / cols) * (h + 3) })
    }
    console.log(panels.length, N)
    await sharp({
      create: {
        width: (w + 3) * cols,
        height: (h + 3) * Math.ceil(N / cols),
        channels: 3,
        background: '#a8a4a5',
      },
    })
      .composite(panels)
      .png()
      .toFile('dev/proof' + (stage ? 'S' : 'I') + '.png')
  }
})()
