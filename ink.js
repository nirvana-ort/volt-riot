'use strict'
// The ink textures are repeatable. No random values from combat are consumed
// by brush grain, and a stopped contact frame keeps its ink marks fixed.
let pressInk, pressWhite, edgePaper, inkShadow, bigHit
const grain = (n) => {
  const x = Math.sin(n * 78.972 + 12.065) * 6748.71
  return x - Math.floor(x)
}
function inkSurface(w, h, paint) {
  const im = document.createElement('canvas')
  im.width = w
  im.height = h
  paint(im.getContext('2d'))
  return im
}
function wedge(d, x, y, x1, y1, x2, y2, col) {
  d.fillStyle = col
  d.beginPath()
  d.moveTo(x, y)
  d.lineTo(x1, y1)
  d.lineTo(x2, y2)
  d.fill()
}
function buildInk() {
  edgePaper = inkSurface(W, H, (d) => {
    // Small screentone clusters & dry pen strokes at panel corners.
    for (let k = 0; k < 4; k++) {
      d.save()
      d.translate(k % 2 ? W : 0, k >= 2 ? H : 0)
      d.scale(k % 2 ? -1 : 1, k >= 2 ? -1 : 1)
      d.fillStyle = '#080612a6'
      d.beginPath()
      for (let j = 0; j < 64; j++)
        for (let i = 0; i < 48; i++) {
          const x = i * 7 + (j % 2) * 3.5,
            y = j * 6
          const r = 2.45 * (1 - x / 242 - y / 351)
          if (r < 0.36) continue
          d.moveTo(x + r, y)
          d.arc(x, y, r, 0, Math.PI * 2)
        }
      d.fill()
      for (let n = 0; n < 27; n++) {
        const x = grain(n + 4) * 91,
          y = grain(n) * 125,
          h = grain(n + 44) ** 3 * 7 + 0.7
        wedge(d, x, -1, x + h, -1, x + 81 + grain(n * 57) * 102, grain(n + 3) * 92, '#090710bf')
        wedge(d, 0, y, 0, y + h, grain(n + 34) * 146, 90 + y + grain(64 + n) * 86, '#08061194')
      }
      d.restore()
    }
    for (let side = 0; side < 4; side++) {
      d.save()
      d.translate(side % 2 ? W : 0, side > 1 ? H : 0)
      d.scale(side % 2 ? -1 : 1, side > 1 ? -1 : 1)
      for (let i = 0; i < 60; i++) {
        const y = grain(i + 33) * 413,
          x = grain(i + 4) * 730
        wedge(d, 0, y, grain(i + 11) * 5 + 2, y - 35, 0, y + 155, ink)
        wedge(d, x, 0, x + 203, 0, x + 25, grain(i + 7) * 5 + 2, ink)
      }
      d.restore()
    }
  })
  pressInk = inkSurface(W, H, (d) => {
    d.translate(720, 465)
    for (let i = 0; i < 149; i++) {
      const angle = i * 2.39996 + grain(i + 99) * 0.049
      d.save()
      d.rotate(angle)
      const stop = Math.min(
        724 / Math.abs(Math.cos(angle)),
        (Math.sin(angle) < 0 ? 467 : 347) / Math.abs(Math.sin(angle)),
      )
      const from = stop * (0.46 + grain(i + 5) * 0.52),
        w = 0.4 + grain(i * 6 + 7) ** 4 * 18
      wedge(d, from, 0, stop + 10, -w, stop + 10, 1, ink)
      for (let n = 0; n < 4; n++)
        wedge(
          d,
          from + grain(n + i) * 47,
          n * 1.6,
          stop + 5,
          w * 0.68 + n * 4,
          stop + 5,
          w * 0.68 + n * 4 + 1.8,
          ink,
        )
      d.restore()
    }
  })
  pressWhite = inkSurface(W, H, (d) => {
    d.drawImage(pressInk, 0, 0)
    d.globalCompositeOperation = 'source-in'
    d.fillStyle = white
    d.fillRect(0, 0, W, H)
  })
  inkShadow = inkSurface(268, 48, (d) => {
    d.translate(134, 24)
    for (let i = 0; i < 64; i++) {
      const x = grain(i + 31) * 204 - 102,
        y = (grain(i + 345) - 0.5) * (27 - Math.abs(x) * 0.18)
      wedge(d, x - 26, y, x + grain(i + 19) * 51, y - 2, x + 13, y + 3, ink)
    }
    for (let i = 0; i < 47; i++) {
      let x = -98 + i * 4.2,
        h = grain(64 + i) * (15 - Math.abs(x) * 0.08)
      wedge(d, x - h, h, x + h, -h, x + h + 1.5, -h, ink)
    }
  })
  bigHit = inkSurface(300, 184, (d) => {
    d.translate(150, 92)
    d.scale(1, 0.7)
    for (let j = 0; j < 3; j++) {
      d.save()
      let scale = [1, 0.94, 0.81][j]
      d.scale(scale, scale)
      d.beginPath()
      for (let i = 0; i < 36; i++) {
        const r = i % 2 ? 57 + grain(i) * 8 : 80 + grain(i + 31) * 46
        d.lineTo(Math.cos((i * Math.PI) / 18) * r * 1.16, Math.sin((i * Math.PI) / 18) * r)
      }
      d.closePath()
      d.fillStyle = [white, ink, white][j]
      d.fill()
      d.restore()
    }
    d.clip()
    d.fillStyle = '#0b0a1740'
    for (let i = -42; i < 42; i++)
      for (let j = -23; j < 23; j++) {
        d.beginPath()
        d.arc(i * 5 + (j % 2) * 2.5, j * 5, 1.6, 0, 7)
        d.fill()
      }
  })
}
function inkMargin() {
  c.drawImage(edgePaper, 0, 0)
}
function groundInk(h, airborne) {
  c.save()
  c.globalAlpha *= airborne ? 0.49 : 0.84
  const w = h * (airborne ? 0.76 : 1.12)
  c.drawImage(inkShadow, -w / 2, -15, w, 32)
  c.restore()
}
function gatherInk(x, y, f) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 17; i++) {
    c.rotate(2.4)
    const r = 108 + grain(i) * 55 - 70 * ((i * 0.37 + f * 3) % 1)
    poly([r, 0, r + 44, -4, r + 76, 2], i % 3 === 0 ? red : ink)
  }
  c.restore()
}
function smashInk() {
  c.drawImage(bigHit, -123, -75, 246, 150)
}
function dashHatch(l, col) {
  for (let i = 0; i < 22; i++) {
    const x = (grain(i + 14) * 1.43 - 0.42) * l,
      y = (i % 2 ? -1 : 1) * (16 + grain(i) * 38)
    const w = 26 + grain(i + 31) * 175
    poly([x - w, y, x, y - 1.6, x + w * 0.19, y + grain(i + 54) * 5], i % 3 ? ink : col)
  }
}
function cut(f, u) {
  const scale = f.spin ? 1.53 : f.big ? 1.24 : f.small ? 0.72 : 1,
    seed = (f.step || 0) * 131
  c.scale(f.dir * scale, scale)
  c.rotate(f.ang)
  c.scale(1, f.rev ? -1 : 1)
  // These tapered edges deliberately leave slivers of the paper showing.
  const start = -2.8 + u * 3.32,
    end = Math.min(2.48, 0.45 + u * 6.7)
  const ry = f.spin ? 0.36 : f.step === 2 ? 0.63 : 0.48
  function curve(radius, width, off, color, lo = 0, hi = 1, rough = 1) {
    let outside = [],
      inside = []
    for (let i = 0; i <= 31; i++) {
      const a = i / 31,
        q = lo + (hi - lo) * a,
        t = start + (end - start) * q + off,
        z = Math.sin(a * Math.PI) ** 0.78,
        ca = Math.cos(t),
        sa = Math.sin(t) * ry
      const r = radius + (grain(i + seed + radius) - 0.5) * rough * z
      const b = r - width * z * (1 + (grain(i + seed + 9) - 0.5) * 0.15)
      outside.push(ca * r, sa * r)
      inside.unshift(ca * b, sa * b)
    }
    poly(outside.concat(inside), color)
  }
  curve(206, 61, 0.03, ink, 0, 1, 8)
  curve(200, 44, 0, f.c, 0, 0.99, 5)
  curve(193, 21, -0.01, white, 0.08, 0.97, 3)
  curve(162, 9, 0.04, ink, 0.48, 1, 6)
  curve(216, 5, -0.11, ink, 0.03, 0.8, 5)
  curve(219, 2, -0.22, f.c, 0.12, 0.73)
  curve(130, 5, 0.09, ink, 0.29, 0.8, 8)
  curve(145, 4, 0.18, white, 0.29, 0.97, 5)
  for (let i = 0; i < 24; i++) {
    const t = start + (end - start) * grain(i + seed),
      r = grain(i + 98) * 67 + 150,
      a = t + 0.085 + grain(i + 134) * 0.3,
      z = i % 2 ? 2 : 4.5
    poly(
      [
        r * Math.cos(t),
        r * Math.sin(t) * ry,
        (r - z) * Math.cos(t),
        (r - z) * Math.sin(t) * ry,
        r * Math.cos(a),
        r * Math.sin(a) * ry,
      ],
      i % 4 === 0 ? white : i % 7 === 0 ? f.c : ink,
    )
  }
  for (let i = 0; i < 17; i++) {
    const t = start + grain(i + 31) * (end - start),
      r = 217 + grain(i + 71) * 39
    oval(Math.cos(t) * r, Math.sin(t) * ry * r, grain(i + 8) * 4, grain(i + 5) * 2, i % 2 ? ink : f.c)
  }
}
function impactStar(f, u) {
  const s = f.s * (1 - u * 0.78)
  c.rotate(f.a)
  c.scale(s, s)
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4 + grain(i),
      r = (21 + grain(i + 21) ** 2 * 96) * (1 - u),
      l = r + grain(i) * 30
    const x = Math.cos(a),
      y = Math.sin(a),
      w = 1 + grain(i + 24) * 5
    poly([x * 4 - y * w, y * 4 + x * w, x * l, y * l, x * 5 + y * w, y * 5 - x * w], i % 3 ? ink : yellow)
    oval(x * (l + 5), y * (l + 5), grain(i + 31) * 3.7, 1.9, ink)
  }
  for (let j = 0; j < 3; j++) {
    const pts = [],
      z = [1, 0.92, 0.57][j]
    for (let k = 0; k < 20; k++) {
      const a = (k * Math.PI) / 10,
        r = (k % 2 ? 14 : 35 + grain(k + 1) * 61) * z
      pts.push(Math.cos(a) * r, Math.sin(a) * r)
    }
    poly(pts, [ink, f.c, white][j])
  }
}
