const sharp = require('sharp')
async function bounds(name) {
  const {
    data,
    info: { width: w, height: h },
  } = await sharp('assets/' + name + '.png')
    .extractChannel('alpha')
    .raw()
    .toBuffer({ resolveWithObject: true })
  const stack = new Int32Array(w * h),
    shapes = []
  for (let n = 0; n < data.length; n++) {
    if (data[n] < (name === 'invoke' ? 185 : 78)) continue
    let left = w,
      right = 0,
      top = h,
      bottom = 0,
      size = 0,
      k = 1
    stack[0] = n
    data[n] = 0
    while (k > 0) {
      let p = stack[--k],
        x = p % w,
        y = (p - x) / w
      size++
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
      for (const q of [p - w, p + w, p + 1, p - 1])
        if (data[q] >= (name === 'invoke' ? 185 : 78)) {
          stack[k++] = q
          data[q] = 0
        }
    }
    if (size > 325) shapes.push([left, top, right, bottom, size])
  }
  shapes.sort((a, b) => Math.floor((a[1] + a[3]) / h) - Math.floor((b[1] + b[3]) / h) || a[0] - b[0])
  console.log(name, w, h, JSON.stringify(shapes))
  await sharp('assets/' + name + '.png')
    .resize(880)
    .flatten({ background: '#bfc0cd' })
    .png()
    .toFile('dev/' + name + '.png')
}
;(async () => {
  for (const n of process.argv.slice(2)) await bounds(n)
})()
