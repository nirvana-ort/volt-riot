'use strict'
const canvas = document.getElementById('screen'),
  c = canvas.getContext('2d', { alpha: false })
const art = {},
  files = {
    climb: 'assets/city/climb.webp',
    faces: 'assets/city/faces.webp',
    c0: 'assets/city/c0.webp',
    c1: 'assets/city/c1.webp',
    c2: 'assets/city/c2.webp',
    c5: 'assets/city/c5.webp',
    c6: 'assets/city/c6.webp',
    c7: 'assets/city/c7.webp',
    c9: 'assets/city/c9.webp',
    c10: 'assets/city/c10.webp',
    c11: 'assets/city/c11.webp',
    c12: 'assets/city/c12.webp',
    c13: 'assets/city/c13.webp',
    c15: 'assets/city/c15.webp',
    c17: 'assets/city/c17.webp',
    c18: 'assets/city/c18.webp',
    c19: 'assets/city/c19.webp',
    c20: 'assets/city/c20.webp',
    c21: 'assets/city/c21.webp',
    c22: 'assets/city/c22.webp',
    c24: 'assets/city/c24.webp',
    c25: 'assets/city/c25.webp',
    c30: 'assets/city/c30.webp',
    c31: 'assets/city/c31.webp',
    c32: 'assets/city/c32.webp',
    c33: 'assets/city/c33.webp',
    c34: 'assets/city/c34.webp',
    c35: 'assets/city/c35.webp',
    fist: 'assets/fist.webp',
    halo: 'assets/halo.webp',
    maul: 'assets/maul.webp',
    wild: 'assets/wild.webp',
    astral: 'assets/astral.webp',
    scene0: 'assets/ink3/s01.webp',
    scene1: 'assets/ink3/s02.webp',
    scene2: 'assets/ink3/s03.webp',
    scene3: 'assets/ink3/s04.webp',
    scene4: 'assets/ink3/s05.webp',
    scene5: 'assets/ink3/s06.webp',
    scene6: 'assets/ink3/s07.webp',
    scene7: 'assets/ink3/s08.webp',
    scene8: 'assets/ink3/s09.webp',
    scene9: 'assets/ink3/s10.webp',
    vendor: 'assets/vendor.webp',
    fistFlow: 'assets/fistFlow.webp',
    maulFlow: 'assets/maulFlow.webp',
    haloFlow: 'assets/haloFlow.webp',
    cover: 'assets/cover.webp',
    foes: 'assets/foes.webp',
    hero: 'assets/hero.webp',
    gear: 'assets/ink3/items.webp',
    run: 'assets/run.webp',
    motion: 'assets/motion.webp',
    chase: 'assets/chase.webp',
    combo: 'assets/combo.webp',
    punch: 'assets/punch.webp',
    cleave: 'assets/cleave.webp',
    turn: 'assets/turn.webp',
    dash: 'assets/dash.webp',
    stagger: 'assets/stagger.webp',
    stride: 'assets/stride.webp',
    stance: 'assets/stance.webp',
    oniRun: 'assets/oniRun.webp',
    invoke: 'assets/invoke.webp',
  }
let frames = [],
  loaded = 0
async function loadArt() {
  await Promise.all(
    Object.entries(files).map(async ([k, url]) => {
      const img = (art[k] = new Image())
      img.src = url
      await img.decode()
      document.querySelector('#loading i').style.width = (++loaded / Object.keys(files).length) * 100 + '%'
    }),
  )
  const specs = [
    [0, 0, 433, 501, 235, 494, 488],
    [456, 25, 541, 465, 735, 447, 465],
    [1001, 80, 535, 410, 1297, 465, 448],
    [0, 576, 609, 448, 223, 1002, 472],
    [486, 500, 500, 524, 682, 1002, 480],
    [887, 709, 649, 315, 1189, 977, 437],
    [151, 0, 354, 354, 332, 350, 348],
    [826, 0, 455, 353, 1040, 342, 347],
    [1514, 0, 605, 350, 1833, 344, 340],
    [0, 355, 664, 369, 308, 718, 357],
    [765, 356, 645, 368, 1039, 713, 345],
    [1490, 354, 682, 370, 1844, 718, 335],
    [0, 0, 535, 493, 273, 481, 460],
    [505, 0, 466, 494, 779, 480, 460],
    [1005, 0, 492, 494, 1277, 480, 460],
    [0, 531, 570, 487, 301, 966, 457],
    [517, 531, 487, 487, 781, 987, 460],
    [1008, 531, 508, 487, 1271, 985, 460],
    [0, 0, 477, 459, 243, 443, 439],
    [532, 0, 492, 497, 705, 480, 479],
    [1052, 0, 484, 500, 1281, 480, 446],
    [53, 458, 389, 566, 214, 1000, 467],
    [507, 522, 390, 502, 720, 990, 423],
    [917, 625, 619, 399, 1232, 985, 428],
    [123, 0, 511, 362, 365, 355, 364],
    [850, 0, 442, 362, 1067, 354, 364],
    [1608, 0, 381, 362, 1799, 354, 364],
    [117, 369, 509, 355, 347, 718, 354],
    [831, 369, 471, 355, 1075, 718, 354],
    [1572, 372, 490, 352, 1818, 718, 351],
  ]
  frames = specs.map(([x, y, w, h, ax, ay, size], i) => {
    const im = document.createElement('canvas')
    im.width = w
    im.height = h
    const d = im.getContext('2d')
    if (i === 3 || i === 4) {
      d.beginPath()
      for (let [a, b] of i === 3
        ? [
            [0, 0],
            [610, 0],
            [610, 270],
            [425, 370],
            [425, 450],
            [0, 450],
          ]
        : [
            [0, 285],
            [129, 255],
            [129, 0],
            [500, 0],
            [500, 355],
            [383, 460],
            [0, 524],
          ])
        d.lineTo(a, b)
      d.clip()
    }
    if (i === 12 || i === 15) {
      d.beginPath()
      d.moveTo(0, 0)
      d.lineTo(480, 0)
      d.lineTo(480, 320)
      d.lineTo(w, 320)
      d.lineTo(w, h)
      d.lineTo(0, h)
      d.clip()
    }
    if (i === 13 || i === 16) {
      d.beginPath()
      d.moveTo(0, 0)
      d.lineTo(w, 0)
      d.lineTo(w, h)
      d.lineTo(72, h)
      d.lineTo(72, 280)
      d.lineTo(0, 280)
      d.clip()
    }
    d.drawImage(
      [art.hero, art.foes, art.run, art.motion, art.chase][Math.floor(i / 6)],
      x,
      y,
      w,
      h,
      0,
      0,
      w,
      h,
    )
    return { im, x: x - ax, y: y - ay, size }
  })
  addCels()
  buildInk()
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function poly(coords, color, stroke, l = 2) {
  c.beginPath()
  for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1])
  c.closePath()
  if (color) {
    c.fillStyle = color
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = l
    c.stroke()
  }
}
function line(a, b, x, y, col, w = 2) {
  c.beginPath()
  c.moveTo(a, b)
  c.lineTo(x, y)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function oval(x, y, rx, ry, col, out, w = 2) {
  c.beginPath()
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2)
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (out) {
    c.lineWidth = w
    c.strokeStyle = out
    c.stroke()
  }
}
const zh = '"Microsoft YaHei", "PingFang SC", sans-serif',
  latin = 'Impact, "Arial Black", sans-serif'
function label(t, x, y, size, col = white, align = 'center', edge = 0, eng = false, italic = false) {
  c.font = (italic ? 'italic ' : '') + (eng ? '' : '900 ') + size + 'px ' + (eng ? latin : zh)
  c.textAlign = align
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  if (edge) {
    c.lineWidth = edge
    c.strokeStyle = ink
    c.strokeText(t, x, y)
  }
  c.fillStyle = col
  c.fillText(t, x, y)
}
function skewBox(x, y, w, h, col, slant = 11, outline = null, l = 3) {
  poly([x + slant, y, x + w + slant, y, x + w, y + h, x, y + h], col, outline, l)
}
function sprite(i, height, dir, opacity = 0) {
  let f = frames[i]
  c.save()
  c.scale((dir * height) / f.size, height / f.size)
  if (i === 'cleave2') {
    c.save()
    c.translate(f.x + 6, f.y + 6)
    poly([136, 19, 149, -21, 176, -63, 165, 17], ink, ink, 4)
    poly([140, 16, 151, -18, 173, -54, 162, 16], '#af1721')
    poly([145, 12, 151, -12, 171, -49, 150, 11], '#ff5656')
    c.restore()
  }
  c.drawImage(paintedFrame(i), f.x, f.y)
  if (opacity) {
    c.globalAlpha *= opacity
    c.drawImage(flashArt(f), f.x, f.y)
  }
  c.restore()
}
function drone(t, hit, a) {
  c.save()
  const aiming = a.ai === 'wind',
    k = aiming ? 1 - a.t / a.len : 0,
    recoil = a.ai === 'recover' ? clamp(a.t / 0.44, 0, 1) : 0
  c.translate(-a.dir * (24 * recoil + 8 * k), -102 + Math.sin(t * 5) * 7 - k * 17)
  c.rotate(0.07 * Math.sin(t * 6) + a.dir * (k * 0.15 - recoil * 0.27))
  for (let s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    c.translate(20, -3)
    c.rotate(-0.86 * k - 0.29 * recoil + Math.cos(t * 8) * 0.12)
    poly([0, -2, 30, -27, 43, -24, 37, -8, 15, 4], ink, ink, 3)
    poly([7, -3, 31, -24, 41, -23, 34, -17], red)
    line(3, -3, 31, -21, white, 2)
    c.restore()
  }
  for (let s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    poly([12, 0, 50, -28, 60, -22, 47, 8, 22, 17], hit ? white : '#353251', ink, 4)
    poly([42, -17, 63, -16, 57, 3, 38, 4], white, ink, 3)
    poly([45, 4, 57, 4, 47, 28 + Math.sin(t * 34) * 8], red)
    line(30, -24, 78, -24, ink, 4)
    c.restore()
  }
  poly([-34, -12, -22, -26, 14, -26, 35, -12, 25, 17, 0, 29, -23, 20], hit ? white : '#53546b', ink, 5)
  poly([-33, -14, -21, -27, 13, -27, 33, -14, 7, -17, 0, -9, -8, -17], white, ink, 2)
  oval(0, 1, 22, 20, ink)
  oval(0, 1, 16, 14, red)
  oval(0, 1, 8, 7, white)
  line(-38, 2, 38, 2, '#ff416d', 2)
  if (aiming) {
    oval(0, 1, 11 + 26 * k, 11 + 26 * k, null, red, 3)
    oval(0, 1, 6 + 9 * k, 6 + 9 * k, white)
  }
  c.restore()
}
function drawActor(a, death) {
  const hero = a === p,
    dead = death !== undefined,
    h = hero ? 181 : a.h,
    time = hero ? g.clock : g.sceneTime + a.seed,
    bob = Math.sin(time * 4.6),
    s = 0.907 + (a.y - 534) * 0.00079
  c.save()
  c.translate(a.x, a.y)
  c.scale(s, s)
  if (!dead) groundInk(h, hero && (p.spin > 0 || g.ult > 0))
  if (hero) {
    if (p.guard) {
      oval(0, -80, 80 + Math.sin(time * 6) * 4, 86, '#28bfff22', cyan, 3)
      if (p.guard === 2) oval(0, -80, 85, 91, null, '#ffffff80', 2)
    }
    if (p.inv > 0 && !p.spin && !p.dash && !g.ult && Math.sin(time * 34) > 0.4) c.globalAlpha *= 0.8
    const pose = rinPose()
    c.save()
    c.translate(pose.dx, pose.dy)
    sprite(pose.key, h, pose.facing, p.flash > 0.15 ? 0.21 : 0)
    c.restore()
  } else {
    c.save()
    if (a.drone) drone(time, a.flash > 0.04, a)
    else {
      const key = enemyPose(a, death)
      if (!dead && a.air) c.translate(0, a.air)
      if (!dead && a.unsteady > 0) c.rotate(a.dir * 0.17)
      if (a.kind === 'b' && a.ai === 'wind' && !dead) {
        const size = 1 + 0.34 * (1 - a.t / a.len)
        c.scale(size, size)
      }
      if (!dead && ['a', 'h', 'b'].includes(a.kind)) c.translate(0, -8 + bob * 5)
      if (!dead && a.walk) c.translate(0, -3 * (1 + Math.cos(4 * Math.PI * a.stride)))
      if (!dead && a.ai === 'wind') {
        const f = 1 - a.t / a.len
        if (a.boss && a.type === 'rain' && f > 0.44) gatherInk(-a.dir * 4, -h + 12, f)
        if (a.boss && a.type === 'nova') gatherInk(0, -h * 0.45, f)
        if (a.type === 'punch' || a.type === 'charge') c.translate(-a.dir * 13 * Math.sin(f * Math.PI), 0)
      }
      sprite(key, h, -a.dir, dead ? 0 : Math.max(0, a.flash / 0.09) * 0.54)
      if (a.elite)
        for (let i = 0; i < 3; i++)
          poly([-10 + i * 11, -h - 6, -5 + i * 11, -h - 17, i * 11, -h - 6], yellow, ink)
    }
    c.restore()
    if (!dead) {
      if (!a.boss) {
        const w = a.elite ? 91 : 68,
          y = -h - 24
        skewBox(-w / 2, y, w, 10, ink, 4, ink, 3)
        skewBox(-w / 2, y, (w * a.hp) / a.max, 8, a.elite ? yellow : red, 4)
      }
      telegraph(a, h)
    }
  }
  c.restore()
}
function warning(x, y, x2, y2, r, k) {
  c.save()
  c.translate(x, y)
  c.scale(1, 1 / 1.65)
  const a = Math.atan2((y2 - y) * 1.65, x2 - x),
    l = length(x - x2, (y - y2) * 1.65)
  c.rotate(a)
  c.beginPath()
  c.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5)
  c.arc(l, 0, r, -Math.PI / 2, Math.PI / 2)
  c.closePath()
  c.fillStyle = '#ff003c4d'
  c.fill()
  c.lineWidth = 6
  c.strokeStyle = ink
  c.stroke()
  c.lineWidth = 3.6
  c.strokeStyle = '#ff264b'
  c.stroke()
  if (l > 0) {
    const w = r * k
    c.beginPath()
    c.arc(0, 0, w, Math.PI / 2, Math.PI * 1.5)
    c.arc(l, 0, w, -Math.PI / 2, Math.PI / 2)
    c.closePath()
    c.fillStyle = '#ff003c5c'
    c.fill()
    c.lineWidth = 2
    c.strokeStyle = k > 0.72 ? white : red
    c.stroke()
    for (let i = 35; i < l - 18; i += 63)
      poly([i - 15, -23, i + 4, 0, i - 15, 23, i - 2, 23, i + 17, 0, i - 2, -23], k > 0.73 ? white : red)
  } else oval(0, 0, r * k, r * k, '#ff002255', k > 0.73 ? white : red, 5)
  c.restore()
}
function drawFx(f) {
  const u = 1 - f.t / f.life,
    q = 1 - u,
    t = f.life * u
  c.save()
  c.translate(f.x, f.y)
  c.globalAlpha = Math.min(1, q * 3)
  switch (f.type) {
    case 'motif': {
      c.rotate(f.a)
      c.translate(32 + u * 150, 9 * Math.sin(u * 9))
      c.rotate(5 * u)
      c.scale(q * f.s, q * f.s)
      if (f.style === 1)
        poly([-1.5, 0, -0.25, -0.8, 0.96, -0.55, 0.6, 0, 0.96, 0.55, -0.22, 0.75], f.c, ink, 0.16)
      else if (f.style === 3) poly([-2, 0, 0, -0.87, 1.12, 0, 0, 0.67], f.c, white, 0.15)
      else
        poly(
          [-2, 0, -0.36, -0.34, 0, -1.5, 0.36, -0.34, 2, 0, 0.36, 0.34, 0, 1.5, -0.36, 0.34],
          f.c,
          ink,
          0.14,
        )
      break
    }
    case 'disc': {
      const t = 1 - q * q
      line(0, 0, (f.x2 - f.x) * t, (f.y2 - f.y) * t, f.c + 'b5', 6 * q)
      c.translate((f.x2 - f.x) * t, (f.y2 - f.y) * t - 38 * Math.sin(Math.PI * t))
      c.rotate(u * 7)
      oval(0, 0, 41, 26, null, ink, 11)
      oval(0, 0, 41, 26, null, f.c, 7)
      oval(0, 0, 35, 21, null, white, 3)
      break
    }
    case 'slash':
      cut(f, u)
      break
    case 'dash': {
      const l = length(f.x2 - f.x, f.y2 - f.y)
      c.rotate(Math.atan2(f.y2 - f.y, f.x2 - f.x))
      c.scale(1, q)
      poly([-85, -10, l * 0.47, -31, l + 75, 0, l * 0.42, 25], ink)
      poly([-110, -14, l * 0.4, -25, l + 98, 1, l * 0.57, 20], f.c)
      poly([-60, 0, l * 0.56, -8, l + 108, 0, l * 0.56, 10], white)
      dashHatch(l, f.c)
      line(-30, 24, l * 0.81, 28, f.c, 4)
      line(20, -32, l * 0.92, -26, f.c, 3)
      break
    }
    case 'dust':
      c.scale(f.dir, 1)
      for (let j = 0; j < 5; j++) {
        const x = -u * (52 + j * 16) - 30,
          y = -18 * Math.sin((j + 1) * 2.43) * u
        poly(
          [x - 37, y - 2, x + 12, y - 4 * q, x + 30, y + 2, x, y + 4 * q],
          j % 2 ? white + 'b0' : ink + '88',
        )
      }
      break
    case 'smash': {
      c.rotate(-0.16 * f.dir)
      smashInk()
      let z = 1.1 - 0.33 * q + 0.15 * Math.sin(u * Math.PI)
      c.scale(z, z)
      label('KRAK!', 0, 0, 46, yellow, 'center', 10, true, true)
      poly([-62, 23, 85, 17, -44, 28], ink)
      break
    }
    case 'spark':
      c.translate(f.vx * t, f.vy * t + 510 * t * t)
      c.rotate(Math.atan2(f.vy + 1020 * t, f.vx))
      c.scale(f.s * q, f.s * q)
      poly([-5, 0, 0, -0.48, 1, 0, 0, 0.48], f.c)
      break
    case 'rushprint':
      c.globalAlpha = q * 0.28
      sprite(f.key, f.h, -f.dir, 0.42)
      break
    case 'ghost':
      c.globalAlpha = q * 0.34
      sprite(arm.art ? arm.art + ((f.phase % 2) + 1) : dashCels[f.phase], 181, f.dir, 0.48)
      break
    case 'ripple': {
      const r = f.r + (1 - q) * 8
      oval(0, 0, r, r / 1.65, null, ink, 9 * q)
      oval(0, 0, r, r / 1.65, null, f.c, 6 * q)
      if (f.inner) oval(0, 0, f.inner, f.inner / 1.65, null, f.c, 7 * q)
      break
    }
    case 'ring':
      oval(0, 0, f.r * (1 - q * q), f.r * (1 - q * q) * 0.52, null, f.c, 24 * q)
      break
    case 'hit':
      impactStar(f, u)
      break
    case 'death': {
      const travel = f.e.boss ? 24 : 104
      c.translate(
        f.dir * (1 - q * q) * travel,
        -Math.sin(Math.min(1, u / 0.72) * Math.PI) * (f.e.boss ? 10 : 59),
      )
      c.translate(-f.x, -f.y)
      c.globalAlpha = Math.min(1, q * 3.6)
      drawActor(f.e, u)
      break
    }
    case 'arc': {
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i <= 16; i++) {
        let k = i / 16,
          n = i === 16 ? 0 : Math.sin(i * 35.73 + f.seed + Math.floor(u * 4)) * 32
        c.lineTo((f.x2 - f.x) * k + n, (f.y2 - f.y) * k + n * 0.67)
      }
      c.lineJoin = 'miter'
      for (const [width, color] of [
        [23, f.c === cyan ? blue : ink],
        [13, f.c],
        [5, white],
      ]) {
        c.lineWidth = width * q
        c.strokeStyle = color
        c.stroke()
      }
      break
    }
    case 'pop': {
      c.translate(f.vx * u, -(1 - q * q) * 80 + u * u * 30)
      c.transform(1, 0, -0.14, 1, 0, 0)
      const z = 1 + 0.32 * Math.sin(Math.min(u * 6, 1) * Math.PI)
      c.scale(z, z)
      label(f.text, 0, 0, f.size, f.c, 'center', 7, /^[0-9!+−]+$/.test(f.text))
      break
    }
    case 'perfect':
      c.translate(clamp(f.x, 220, 1210) - f.x, -260)
      c.rotate(-0.12)
      skewBox(-117, -28, 232, 56, ink)
      label('极限闪避', 0, 0, 38, yellow, 'center', 0, false, true)
      break
  }
  c.restore()
}
function streaks(amount, col = ink) {
  c.save()
  c.globalAlpha = parseInt(amount, 16) / 255
  c.drawImage(col === white ? pressWhite : pressInk, 0, 0)
  c.restore()
}
function portrait(x, y, w, h, border = true) {
  c.save()
  let pts = [x + 14, y, x + w, y, x + w - 14, y + h, x, y + h]
  poly(pts, ink)
  c.clip()
  if (mode === 'fight' && (g?.bubble || bond() === 0)) rinFace(x, y, w, h)
  else c.drawImage(art.cover, 756, 89, 423, 371, x, y, w, h)
  c.restore()
  if (border) poly(pts, null, ink, 5)
}
function bar(x, y, w, h, t, col) {
  skewBox(x + 2, y + 4, w, h, ink, 9, ink, 4)
  skewBox(x, y, w, h, '#303144', 9, ink, 4)
  if (t > 0) skewBox(x, y, w * clamp(t, 0, 1), h, col, 9)
}
function hud() {
  const boss = g.enemies.find((e) => e.boss)
  skewBox(42, 30, 362, 84, ink, 23)
  portrait(24, 24, 114, 99)
  label('凛', 150, 46, 27, white, 'left', 0, false, true)
  label('RIN', 190, 47, 19, yellow, 'left', 0, true, true)
  label(p.hp + '  /  ' + hpMax(), 398, 47, 21, white, 'right', 0, true)
  bar(138, 67, 256, 19, p.hp / hpMax(), p.hp <= 30 ? red : yellow)
  bar(132, 96, 256, 10, p.energy / 100, p.energy === 100 ? yellow : cyan)
  for (let i = 1; i < 8; i++) line(138 + i * 32, 86, 147 + i * 32, 67, ink + '90', 2)
  if (p.guard > 0 && !g.roam) label('盾×' + p.guard, 257, 47, 17, cyan)
  skewBox(529, 21, 368, 51, ink, 15)
  skewBox(529, 21, 89, 51, yellow, 15, ink, 4)
  label('0' + (here().district + 1) + ' / ' + levelName(here()), 582, 48, 22, ink, 'center', 0, true, true)
  label(here().name, 710, 47, 23, white, 'center', 0, false, true)
  label(timeStr(g.time), 847, 48, 24, yellow, 'center', 0, true)
  bubble()
  if (g.quiet) {
    if (!save.met && g.age > 5 && !save.touch) label('W A S D', p.x, p.y + 43, 17, white, 'center', 4, true)
    return
  }
  if (g.roam) {
    roamHUD()
    return
  }
  if (boss) {
    const other = g.enemies.find((a) => a.boss && a !== boss)
    if (other) {
      bar(478, 174, 472, 13, other.hp / other.max, red)
      label(bossNames[other.kind] + (other.phase ? '  //  暴走' : ''), 720, 154, 21, white, 'center', 5)
    }
    bar(478, 118, 472, 15, boss.hp / boss.max, red)
    label(
      bossNames[boss.kind] + (boss.phase ? '  //  暴走' : ''),
      720,
      97,
      24,
      white,
      'center',
      6,
      false,
      true,
    )
  } else {
    skewBox(606, 73, 218, 31, blue, 9, ink)
    label(
      (g.hard ? '极限 ' : '') +
        '第 ' +
        g.wave +
        ' 波   /   ' +
        (remaining() ? '守住 ' + Math.ceil(remaining()) + 's' : g.bounty ? '首领来袭' : '清场'),
      720,
      89,
      17,
    )
  }
  if (p.combo > 1) {
    const rank = p.combo > 49 ? 'SS' : p.combo > 29 ? 'S' : p.combo > 18 ? 'A' : p.combo > 9 ? 'B' : 'C'
    c.save()
    c.translate(1303, 188)
    c.rotate(-0.12)
    label(rank, 11, -6, 106, yellow, 'center', 13, true, true)
    label(rank, 11, -6, 106, yellow, 'center', 0, true, true)
    skewBox(-94, 37, 181, 42, ink)
    label(p.combo + '  HITS', 0, 59, 33, white, 'center', 0, true, true)
    skewBox(-94, 79, (180 * p.comboT) / (mod('flow') ? 4.6 : 2.6), 6, yellow, 3)
    c.restore()
  }
  if (!save.touch) {
    // Leave the bottom clear apart from a small cooldown strip.
    const abilities = [
      ['R', arm.short, 1 - p.switchCd / 0.33],
      ['K', '冲刺 ×' + Math.floor(p.charge), p.charge / 2],
      [
        'E',
        p.skill > 0 ? p.skill.toFixed(1) + ' s' : arm.skill,
        1 - p.skill / (arm.cd * (1 - Math.min(55, totals.cd) / 100) * (mod('storm') ? 0.7 : 1)),
      ],
      ['Q', Math.floor(p.energy) + '%', p.energy / 100],
    ]
    for (let i = 0; i < 4; i++) {
      const [key, title, t] = abilities[i],
        x = 880 + i * 131
      skewBox(x, 752, 119, 36, ink + 'ed', 9)
      label(key, x + 23, 771, 21, yellow, 'center', 0, true)
      label(title, x + 75, 770, 16, white)
      skewBox(x, 788, 119 * clamp(t, 0, 1), 3, i === 3 ? yellow : cyan, 1)
    }
  }
}
function drawGear(id, x, y, w) {
  const a = item(id)
  if (!a) {
    label('—', x + w / 2, y + w / 2, 18, ink)
    return
  }
  const size = art.gear.width / 10
  c.drawImage(art.gear, (a.art % 10) * size, Math.floor(a.art / 10) * size, size, size, x, y, w, w)
}
function ribbon(title, sub, color, op) {
  c.save()
  c.globalAlpha = clamp(op, 0, 1)
  c.translate(720, 309)
  c.rotate(-0.07)
  poly(
    [-858, -52, 583, -76, 539, -56, 902, -66, 713, -12, 801, 43, -694, 66, -558, 44, -856, 60, -644, 11],
    ink,
  )
  skewBox(-212, 48, 420, 38, color, 16, ink, 4)
  label(sub, 0, 68, 25, ink, 'center', 0, true, true)
  label(title, 0, -4, 74, white, 'center', 0, false, true)
  c.restore()
}
function cinema() {
  if (g.ult > 0.85) {
    const k = (1.64 - g.ult) / 0.79,
      s = clamp(Math.min(k * 6, (1 - k) * 7), 0, 1)
    c.save()
    rect(0, 0, W, H, '#020526cf')
    c.translate(720, 353)
    c.rotate(-0.098)
    c.scale(1, s)
    rect(-900, -163, 1800, 326, yellow)
    rect(-900, -148, 1800, 296, ink)
    c.drawImage(art.cover, 497 + 105 * k, 147, 913, 181, -780, -135, 1570, 270)
    c.restore()
    streaks('a1')
    label('逆 电', 1103, 505, 132, yellow, 'center', 19, false, true)
    label('V O L T   R I O T', 1108, 590, 37, white, 'center', 10, true, true)
  } else if (g.ult > 0) streaks('d0', white)
}
function render() {
  const bg = art[here().art]
  const j = save.shake ? g.shake : 0,
    dx = rand(-j, j),
    dy = rand(-j, j) * 0.65
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalAlpha = 1
  rect(0, 0, W, H, ink)
  c.save()
  c.translate(dx, dy)
  const zoom = 0.047 + (g.ult > 0 ? 0.052 : 0) + (save.shake ? Math.min(0.035, j * 0.003) : 0)
  c.translate(p.x, 617)
  c.scale(1 + zoom, 1 + zoom)
  c.translate(-p.x, -617)
  // Match the floor break to the playable belt without moving the actors.
  const cut = Math.round(
    bg.height *
      ({
        0: 0.747,
        1: 0.762,
        2: 0.735,
        5: 0.699,
        6: 0.704,
        7: 0.695,
        9: 0.734,
        10: 0.699,
        11: 0.698,
        12: 0.72,
        13: 0.717,
        15: 0.661,
        17: 0.72,
        18: 0.716,
        19: 0.767,
        20: 0.692,
        21: 0.722,
        22: 0.646,
        24: 0.62,
        25: 0.664,
        30: 0.667,
        31: 0.738,
        32: 0.71,
        33: 0.682,
        34: 0.66,
        35: 0.664,
      }[g.place] ?? [0.721, 0.708, 0.741, 0.748, 0.709, 0.75, 0.778, 0.74, 0.709, 0.74][g.room]),
  )
  const left = -21 + (720 - p.x) * 0.022
  c.drawImage(bg, 0, 0, bg.width, cut, left, -10, 1482, 478)
  c.drawImage(bg, 0, cut, bg.width, bg.height - cut, left, 467, 1482, 366)
  drawPassages()
  if (g.slow > 0 && !g.outro) rect(-30, -30, 1500, 880, '#0d126c66')
  if (g.ult > 0) rect(-30, -30, 1500, 880, '#050521a4')
  for (const s of g.queue) if (s.t < 0.7) warning(s.x, s.y, s.x, s.y, 41, 1 - s.t / 0.7)
  for (const m of g.shots) drawMark(m)
  for (const f of g.fx) if (['death', 'ghost', 'rushprint'].includes(f.type)) drawFx(f)
  const all = [...g.enemies].sort((a, b) => a.y - b.y)
  all.push(p)
  for (const a of all)
    if (a === p && g.trip?.t >= 0.18) drawClimb()
    else drawActor(a)
  if (!g.roam && mod('blade'))
    for (const s of [-1, 1]) {
      const a = bladePos(s)
      c.save()
      c.translate(a.x, a.y - 79)
      c.rotate(g.clock * 13)
      drawGear(save.equip[0], -27, -27, 54)
      c.restore()
    }
  for (const f of g.fx) if (!['death', 'ghost', 'rushprint', 'pop', 'perfect'].includes(f.type)) drawFx(f)
  for (const f of g.fx) if (f.type === 'pop' || f.type === 'perfect') drawFx(f)
  c.restore()
  if (g.impact > 0 && !g.outro) {
    c.save()
    c.globalAlpha = Math.min(0.86, 10 * g.impact)
    c.drawImage(pressInk, 0, 0)
    c.restore()
  }
  if ((p.dash > 0 || g.slow > 0 || j > 9) && !g.outro) streaks('8a')
  if (g.hurt > 0) {
    let r = c.createRadialGradient(720, 470, 260, 720, 470, 807)
    r.addColorStop(0, 'transparent')
    r.addColorStop(1, red)
    c.globalAlpha = g.hurt * 2
    rect(0, 0, W, H, r)
    c.globalAlpha = 1
  }
  if (g.flash > 0) {
    c.globalAlpha = g.flash * 3
    rect(0, 0, W, H, white)
    c.globalAlpha = 1
  }
  hud()
  if (g.intro > 0.28 && (here().boss || g.place === 26))
    ribbon(
      g.room === FINAL ? '赤魇 · 鬼武者' : here().name,
      g.room === FINAL
        ? 'WARNING   //   BOSS'
        : districtNow().en + '     //     ' + levelName(here()) + '     //     FIGHT',
      g.room === FINAL ? red : yellow,
      (g.intro - 0.28) * 3,
    )
  if (g.alert > 0 && g.alert > 1.04)
    ribbon(g.alertTitle, 'DANGER   //   PHASE  02', red, (g.alert - 1.04) * 5)
  if (g.ult > 0) cinema()
  if (g.outro > 0 && g.win && g.loot.length) {
    const { q } = g.loot.at(-1),
      t = 1.28 - g.outro,
      xx = clamp(p.x + (p.x > 720 ? -185 : 185), 155, 1280),
      yy = 564 + Math.cos(t * 9) * 6
    c.save()
    c.translate(xx, yy)
    c.globalAlpha = clamp(t * 4, 0, 1)
    const halo = c.createLinearGradient(0, 100, 0, -185)
    halo.addColorStop(0, yellow)
    halo.addColorStop(1, '#fff90000')
    poly([-21, 78, 21, 78, 77, -184, -77, -184], halo)
    oval(0, 78, 58, 10, ink + 'cc', yellow, 3)
    c.translate(0, -Math.sin(clamp(t * 3, 0, 1) * Math.PI) * 39)
    c.rotate(-0.14)
    skewBox(-47, -44, 86, 85, white, 9, ink, 5)
    skewBox(-39, -37, 70, 71, rareColors[q], 7)
    label('?', 0, 0, 61, yellow, 'center', 5, true, true)
    skewBox(-88, -86, 171, 37, ink, 10)
    label(quality[q] + ' · 未鉴定', 0, -66, 22, yellow)
    c.restore()
  }
  if (g.outro > 0 && (!g.win || here().boss))
    ribbon(
      g.win ? (g.room === FINAL ? '赤魇击破' : '区域肃清') : '信号中断',
      g.win ? 'S T A G E   C L E A R' : 'S Y S T E M   D O W N',
      g.win ? yellow : red,
      1,
    )
  if (g.slide > 0) pageTurn()
}
