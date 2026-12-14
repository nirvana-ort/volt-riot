'use strict'

// Cel registration in source pixels. The last three numbers define the pivot at
// ground level and the height of the standing figure, independent of the pose.
const sheets = {
  stance: [
    [72, 0, 318, 435, 231, 427, 420],
    [522, 0, 305, 435, 675, 427, 420],
    [960, 0, 331, 436, 1119, 427, 420],
    [1403, 0, 323, 436, 1563, 427, 420],
    [35, 438, 381, 448, 232, 872, 420],
    [486, 435, 301, 390, 648, 824, 416],
    [901, 447, 418, 439, 1090, 871, 420],
    [1352, 571, 413, 316, 1543, 872, 417],
  ],
  stride: [
    [1, 2, 485, 417, 225, 416, 425],
    [432, 10, 450, 433, 674, 423, 425],
    [878, 9, 410, 426, 1119, 423, 425],
    [1328, 5, 419, 431, 1560, 425, 425],
    [0, 450, 506, 416, 233, 868, 425],
    [419, 456, 444, 431, 683, 873, 425],
    [857, 454, 424, 433, 1119, 873, 425],
    [1308, 450, 416, 437, 1560, 870, 425],
  ],
  stagger: [
    [30, 16, 370, 429, 214, 424, 389],
    [488, 1, 346, 442, 660, 424, 393],
    [937, 50, 342, 388, 1115, 425, 392],
    [1406, 32, 330, 407, 1580, 425, 390],
    [39, 465, 379, 416, 228, 860, 392],
    [430, 451, 453, 350, 655, 793, 392],
    [910, 595, 398, 281, 1117, 859, 390],
    [1325, 685, 446, 188, 1548, 860, 390],
  ],
  invoke: [
    [0, 33, 444, 403, 207, 415, 355],
    [447, 31, 444, 405, 650, 416, 355],
    [893, 0, 437, 431, 1090, 416, 355],
    [1332, 53, 442, 386, 1554, 417, 355],
    [55, 460, 388, 420, 194, 859, 355],
    [455, 453, 436, 425, 629, 856, 355],
    [920, 491, 410, 387, 1082, 853, 355],
    [1331, 573, 443, 304, 1558, 850, 355],
  ],
  dash: [
    [1, 127, 402, 303, 218, 399, 397],
    [446, 57, 394, 362, 646, 414, 393],
    [840, 80, 519, 317, 1076, 375, 395],
    [1320, 73, 450, 344, 1540, 393, 395],
    [34, 436, 383, 439, 209, 859, 395],
    [483, 470, 410, 407, 699, 864, 397],
    [900, 464, 429, 358, 1110, 797, 397],
    [1328, 566, 396, 308, 1555, 857, 397],
  ],
  turn: [
    [8, 82, 414, 352, 222, 416, 412],
    [443, 8, 425, 429, 672, 415, 416],
    [881, 3, 448, 382, 1124, 365, 417],
    [1419, 8, 355, 427, 1528, 410, 417],
    [1, 449, 474, 428, 236, 856, 414],
    [471, 440, 409, 439, 619, 866, 418],
    [884, 438, 456, 447, 1063, 868, 419],
    [1252, 538, 522, 345, 1514, 859, 418],
  ],
  oniRun: [
    [17, 110, 429, 291, 186, 384, 304],
    [446, 92, 454, 314, 619, 387, 305],
    [909, 84, 428, 319, 1063, 383, 305],
    [1360, 59, 414, 348, 1515, 382, 306],
    [0, 492, 450, 320, 175, 797, 308],
    [452, 500, 448, 339, 626, 819, 308],
    [913, 502, 430, 341, 1070, 821, 313],
    [1361, 486, 413, 360, 1524, 827, 314],
  ],
  combo: [
    [4, 4, 401, 415, 221, 412, 399],
    [409, 26, 443, 395, 647, 410, 407],
    [865, 36, 501, 377, 1077, 410, 408],
    [1298, 96, 476, 319, 1522, 397, 401],
    [2, 559, 413, 317, 150, 858, 400],
    [423, 505, 465, 375, 656, 864, 406],
    [899, 413, 438, 469, 1074, 869, 407],
    [1344, 442, 402, 441, 1542, 869, 409],
  ],
  punch: [
    [73, 7, 331, 435, 234, 428, 409],
    [499, 47, 347, 393, 677, 428, 408],
    [921, 21, 375, 422, 1100, 427, 408],
    [1357, 43, 413, 398, 1541, 428, 408],
    [9, 463, 422, 419, 223, 860, 408],
    [408, 468, 499, 410, 680, 860, 408],
    [876, 475, 493, 402, 1144, 860, 408],
    [1394, 457, 374, 417, 1585, 860, 408],
  ],
  cleave: [
    [0, 65, 447, 352, 204, 399, 325],
    [448, 58, 445, 352, 632, 399, 326],
    [926, 0, 410, 419, 1073, 399, 325],
    [1344, 6, 430, 409, 1518, 399, 326],
    [0, 429, 443, 444, 198, 851, 325],
    [445, 495, 453, 383, 649, 851, 325],
    [897, 525, 435, 355, 1115, 853, 325],
    [1330, 518, 444, 355, 1523, 853, 326],
  ],
}
// Some sword tips and boots share a bounding rectangle, never a silhouette.
const boundaries = {
  dash1: [
    [0, 0],
    [394, 0],
    [394, 197],
    [330, 277],
    [330, 365],
    [0, 365],
  ],
  stride0: [
    [0, 0],
    [410, 0],
    [410, 238],
    [497, 292],
    [497, 450],
    [0, 450],
  ],
  stride1: [
    [0, 0],
    [450, 0],
    [450, 450],
    [100, 450],
    [100, 305],
    [0, 278],
  ],
  stride4: [
    [0, 0],
    [390, 0],
    [390, 238],
    [506, 306],
    [506, 440],
    [0, 440],
  ],
  stride5: [
    [0, 0],
    [450, 0],
    [450, 440],
    [110, 440],
    [110, 288],
    [0, 260],
  ],
  turn6: [
    [0, 0],
    [456, 0],
    [456, 238],
    [340, 270],
    [340, 447],
    [0, 447],
  ],
  turn7: [
    [120, 0],
    [522, 0],
    [522, 345],
    [0, 345],
    [0, 205],
    [120, 158],
  ],
  dash2: [
    [0, 0],
    [528, 0],
    [528, 146],
    [427, 162],
    [427, 336],
    [0, 336],
  ],
  dash3: [
    [90, 0],
    [450, 0],
    [450, 344],
    [0, 344],
    [0, 181],
    [90, 155],
  ],
  combo2: [
    [0, 0],
    [510, 0],
    [510, 246],
    [427, 287],
    [427, 406],
    [0, 406],
  ],
  combo3: [
    [0, 0],
    [500, 0],
    [500, 340],
    [0, 340],
    [0, 194],
    [95, 135],
    [95, 0],
  ],
  punch4: [
    [0, 0],
    [390, 0],
    [390, 240],
    [425, 270],
    [425, 433],
    [0, 433],
  ],
  punch5: [
    [0, 0],
    [490, 0],
    [440, 230],
    [505, 310],
    [505, 420],
    [39, 420],
    [39, 272],
    [0, 199],
  ],
  punch6: [
    [0, 0],
    [520, 0],
    [520, 430],
    [55, 430],
    [55, 238],
    [0, 223],
  ],
}
function addCels() {
  for (const [sheet, specs] of Object.entries(sheets)) {
    specs.forEach(([x, y, w, h, px, py, size], index) => {
      const id = sheet + index
      const im = document.createElement('canvas')
      im.width = w
      im.height = h
      const d = im.getContext('2d')
      if (boundaries[id]) {
        d.beginPath()
        for (const [x, y] of boundaries[id]) d.lineTo(x, y)
        d.clip()
      }
      d.drawImage(art[sheet], x, y, w, h, 0, 0, w, h)
      // Suppress the translucent paper left around the summoning poses.
      if (sheet === 'invoke') {
        const pixels = d.getImageData(0, 0, w, h)
        for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = (pixels.data[i] - 181) * 4.8
        d.putImageData(pixels, 0, 0)
      }
      frames[id] = { im, x: x - px, y: y - py, size }
    })
  }
  for (const f of Object.values(frames)) inkCel(f)
}
// Bake the contour once. A slightly heavier downstroke preserves the outline
// against light backgrounds, including on tiny in-between frames.
function inkCel(f) {
  const original = f.im,
    w = original.width,
    h = original.height
  const silhouette = document.createElement('canvas')
  silhouette.width = w
  silhouette.height = h
  const s = silhouette.getContext('2d')
  s.drawImage(original, 0, 0)
  s.globalCompositeOperation = 'source-in'
  s.fillStyle = '#080710'
  s.fillRect(0, 0, w, h)
  const result = document.createElement('canvas')
  result.width = w + 12
  result.height = h + 12
  const ctx = result.getContext('2d')
  for (const [dx, dy] of [
    [0, -2],
    [-2, 0],
    [2, 0],
    [-2, 2],
    [1, 3],
  ])
    ctx.drawImage(silhouette, 6 + dx, 6 + dy)
  ctx.drawImage(original, 6, 6)
  f.im = result
  f.x -= 6
  f.y -= 6
  f.flash = null
}
function flashArt(f) {
  if (f.flash) return f.flash
  const im = (f.flash = document.createElement('canvas'))
  im.width = f.im.width
  im.height = f.im.height
  const d = im.getContext('2d')
  d.drawImage(f.im, 0, 0)
  d.globalCompositeOperation = 'source-in'
  d.fillStyle = '#fffcef'
  d.fillRect(0, 0, im.width, im.height)
  return im
}
const selectCel = (clip, k) => clip[clamp(Math.floor(k * clip.length), 0, clip.length - 1)]
function timedCel(clip, t) {
  for (const [until, key] of clip) if (t < until) return key
  return clip.at(-1)[1]
}

// Fractions are local to the move, so attack-speed bonuses do not change
// which drawing is held by hit stop. End one stroke in the next stroke's setup.
const swings = [
  null,
  [
    [0.12, 'combo0'],
    [0.24, 'combo1'],
    [0.43, 'combo2'],
    [0.63, 3],
    [0.8, 'combo3'],
    [1, 'combo4'],
  ],
  [
    [0.14, 'combo4'],
    [0.27, 'combo5'],
    [0.45, 4],
    [0.66, 'combo6'],
    [0.85, 21],
    [1, 'combo7'],
  ],
  [
    [0.15, 'combo7'],
    [0.28, 20],
    [0.47, 'turn7'],
    [0.65, 19],
    [0.83, 'turn6'],
    [1, 'turn0'],
  ],
  [
    [0.12, 'dash0'],
    [0.22, 'dash1'],
    [0.32, 'dash2'],
    [0.5, 23],
    [0.65, 5],
    [0.81, 'dash3'],
    [1, 'dash7'],
  ],
]
const dashCels = ['dash0', 'dash1', 'dash2', 23, 5]
const rotations = [
  'turn0',
  'turn1',
  'turn2',
  'turn3',
  'turn4',
  'turn5',
  'turn6',
  19,
  'turn1',
  'turn2',
  'turn3',
  'turn4',
  'turn5',
  'turn6',
  'turn7',
]
const sprint = ['stride0', 'stride1', 'stride2', 'stride3', 'stride4', 'stride5', 'stride6', 'stride7']
const breakfall = ['dash4', 22, 'dash5', 'dash6', 'dash7']
const flight = [
  'stance4',
  'stance5',
  'turn1',
  'turn2',
  'turn3',
  'turn4',
  'turn5',
  'turn6',
  19,
  21,
  'stance5',
  'stance6',
  'stance7',
]
function rinPose() {
  if (arm.art && p.hp && g.ult <= 0) return alternatePose()
  const dir = p.dir
  let key,
    dy = 0,
    dx = 0,
    facing = dir
  if (!p.hp) {
    const f = 1 - g.outro / 1.32
    key = timedCel(
      [
        [0.14, 'dash5'],
        [0.4, 'dash6'],
        [1, 'dash7'],
      ],
      f,
    )
    dy = -Math.sin(Math.PI * clamp(f / 0.4, 0, 1)) * 30
  } else if (p.dash > 0) {
    const f = 1 - p.dash / 0.14
    key = selectCel(dashCels, f)
    dy = -Math.sin(Math.PI * f) * 13
  } else if (g.ult > 0) {
    const f = clamp(1 - g.ult / 0.908, 0, 1)
    key = selectCel(flight, f)
    dy = -138 * Math.sin(f * Math.PI) ** 0.7
    dx = dir * 48 * Math.sin(f * Math.PI * 2)
  } else if (p.flash > 0.056 && p.spin <= 0) {
    const t = (0.2 - p.flash) / 0.144
    key = selectCel(breakfall, t)
    dy = -Math.sin(Math.PI * t) * 13
  } else if (p.spin > 0) {
    const f = 1 - p.spin / 0.48
    key = selectCel(rotations, f)
    facing = p.spinDir
    dy = -Math.sin(f * Math.PI) * 53
  } else if (p.attack > 0) {
    const t = 1 - p.attack / p.swing
    key = timedCel(swings[p.step], t)
    if (p.step === 2) dy = -22 * Math.sin(Math.PI * clamp((t - 0.35) / 0.65, 0, 1))
    if (p.step === 3) dy = -Math.sin(Math.PI * t) * 31
    if (p.step === 4 && t < 0.55) dy = -Math.sin((Math.PI * t) / 0.55) * 12
  } else if (p.run) {
    key = selectCel(sprint, p.stride % 1)
    dy = -4 * (1 + Math.cos(4 * Math.PI * p.stride))
  } else if (p.follow > 0) {
    const recover = [
      [],
      ['combo4', 'combo1', 'combo0'],
      ['combo7', 'stance4', 'stance3'],
      ['turn0', 'turn0', 'combo1'],
      ['dash7', 'combo1', 'combo0'],
    ]
    key = selectCel(recover[p.step], 1 - p.follow / 0.16)
  } else if (p.brake > 0) {
    key = selectCel(['dash3', 'dash7', 'combo1'], 1 - p.brake / 0.125)
  } else if (p.land > 0) {
    key = selectCel(['stance7', 'combo4', 'combo1'], 1 - p.land / 0.17)
  } else {
    const f = (g.clock % 2.66) / 2.66
    key = timedCel(
      [
        [0.18, 'stance0'],
        [0.36, 'stance1'],
        [0.39, 'stance2'],
        [0.52, 'stance1'],
        [0.76, 'stance0'],
        [0.86, 'stance3'],
        [1, 'stance0'],
      ],
      f,
    )
  }
  return { key, dx, dy, facing }
}
const foxRun = [24, 7, 25, 26, 24, 7, 25, 26]
const bossStride = ['oniRun1', 'oniRun0', 'oniRun2', 'oniRun3', 'oniRun4', 'oniRun5', 'oniRun6', 'oniRun7']
const foxWind = [
  [0.17, 'punch0'],
  [0.34, 'punch1'],
  [0.52, 'punch2'],
  [0.79, 'punch3'],
  [0.91, 27],
  [1, 'punch4'],
]
const foxRecover = [
  [0.2, 'punch5'],
  [0.38, 8],
  [0.52, 'punch6'],
  [0.67, 'punch4'],
  [0.84, 'punch7'],
  [1, 'punch0'],
]
const oniMoves = {
  cleave: [
    [
      [0.1, 'cleave0'],
      [0.27, 'cleave1'],
      [0.42, 'cleave2'],
      [0.72, 'cleave3'],
      [0.88, 'cleave4'],
      [1, 'cleave5'],
    ],
    [
      [0.22, 11],
      [0.45, 'cleave6'],
      [0.7, 'cleave7'],
      [0.87, 'cleave1'],
      [1, 'cleave0'],
    ],
  ],
  charge: [
    [
      [0.25, 'invoke4'],
      [0.49, 'cleave7'],
      [0.78, 'oniRun0'],
      [0.86, 'oniRun3'],
      [0.92, 10],
      [1, 'oniRun4'],
    ],
    [
      [0.21, 11],
      [0.41, 'oniRun5'],
      [0.6, 'oniRun6'],
      [0.8, 'cleave7'],
      [1, 'cleave0'],
    ],
  ],
  rain: [
    [
      [0.2, 'invoke0'],
      [0.45, 'invoke1'],
      [0.88, 'invoke2'],
      [1, 'invoke3'],
    ],
    [
      [0.37, 'invoke3'],
      [0.61, 'invoke1'],
      [0.78, 'invoke0'],
      [1, 9],
    ],
  ],
  nova: [
    [
      [0.17, 'invoke6'],
      [0.41, 'invoke4'],
      [0.6, 'cleave2'],
      [0.85, 'cleave3'],
      [0.94, 'cleave4'],
      [1, 'cleave5'],
    ],
    [
      [0.33, 'cleave6'],
      [0.58, 'invoke6'],
      [0.76, 'cleave7'],
      [1, 9],
    ],
  ],
}
function enemyPose(a, death) {
  if (a.kind in mobRow) return newMobCel(a, death)
  const boss = a.boss
  if (death !== undefined)
    return selectCel(
      boss
        ? ['invoke5', 'invoke4', 'invoke6', 'invoke7']
        : ['stagger4', 'stagger5', 'stagger5', 'stagger6', 'stagger7'],
      death,
    )
  const t = g.sceneTime + a.seed
  if (a.ai === 'wind') {
    const f = 1 - a.t / a.len
    return timedCel(boss ? oniMoves[a.type][0] : foxWind, f)
  }
  if (a.ai === 'recover')
    return timedCel(boss ? oniMoves[a.type][1] : foxRecover, 1 - a.t / (boss ? 0.41 : 0.44))
  if (a.flash > 0.032 && boss && !a.walk) return 'invoke5'
  if (a.stun > 0) {
    const flinch = [
      [],
      ['stagger0', 'stagger2', 'punch1'],
      ['stagger1', 'stagger1', 'punch7'],
      ['stagger0', 'stagger3', 'stagger2'],
      ['stagger4', 'stagger1', 'punch0'],
    ]
    return selectCel(flinch[a.reaction || 1], 1 - a.stun / 0.125)
  }
  if (a.elite && a.flash > 0.008) return 'stagger0'
  if (a.walk) return selectCel(boss ? bossStride : foxRun, a.stride % 1)
  return selectCel(
    boss
      ? [9, 9, 'cleave0', 'cleave0', 9, 'invoke0', 'invoke0', 9]
      : ['punch0', 6, 'punch7', 'punch1', 'punch7', 6],
    (t * 0.83) % 1,
  )
}

// Authored ground anchors keep a character's feet on its lane during windup and contact.
const sheetClips = {
  fist: [
    [90, 4, 264, 434, 220, 431, 426],
    [460, 16, 386, 407, 604, 411, 427],
    [948, 19, 319, 416, 1087, 422, 431],
    [1406, 94, 302, 334, 1546, 416, 423],
    [24, 468, 396, 410, 191, 866, 425],
    [469, 466, 408, 410, 638, 866, 425],
    [921, 441, 352, 438, 1070, 867, 427],
    [1368, 463, 380, 359, 1534, 814, 430],
  ],
  halo: [
    [81, 3, 283, 428, 225, 421, 414],
    [464, 49, 372, 371, 635, 412, 415],
    [936, 47, 299, 374, 1066, 410, 419],
    [1383, 55, 339, 370, 1541, 413, 418],
    [15, 499, 474, 367, 185, 853, 417],
    [504, 456, 357, 423, 681, 871, 422],
    [943, 443, 296, 438, 1078, 869, 416],
    [1271, 468, 461, 391, 1454, 850, 421],
  ],
  maul: [
    [41, 5, 316, 433, 214, 429, 422],
    [459, 9, 377, 429, 624, 429, 424],
    [968, 24, 288, 413, 1076, 428, 421],
    [1313, 75, 410, 363, 1531, 427, 422],
    [6, 495, 437, 383, 179, 869, 423],
    [444, 550, 429, 329, 584, 867, 423],
    [880, 436, 348, 445, 1058, 868, 422],
    [1258, 582, 506, 295, 1450, 869, 424],
  ],
}
Object.assign(sheets, sheetClips, {
  fistFlow: [
    [89, 5, 260, 438, 202, 433, 425],
    [458, 17, 369, 421, 625, 429, 427],
    [890, 13, 429, 396, 1107, 404, 424],
    [1417, 18, 300, 422, 1554, 428, 422],
    [84, 454, 319, 386, 212, 833, 428],
    [456, 473, 364, 409, 633, 872, 425],
    [920, 447, 356, 436, 1097, 873, 426],
    [1348, 497, 400, 387, 1534, 869, 425],
  ],
  maulFlow: [
    [40, 3, 306, 434, 191, 428, 422],
    [447, 8, 400, 429, 624, 428, 422],
    [891, 10, 438, 395, 1109, 396, 424],
    [1435, 16, 307, 421, 1552, 428, 423],
    [9, 510, 345, 368, 212, 868, 422],
    [445, 510, 434, 368, 608, 867, 422],
    [911, 440, 321, 384, 1117, 820, 421],
    [1338, 560, 412, 320, 1493, 868, 425],
  ],
  haloFlow: [
    [45, 16, 300, 433, 177, 439, 420],
    [436, 37, 341, 400, 602, 426, 418],
    [867, 29, 471, 382, 1100, 403, 418],
    [1353, 31, 358, 407, 1541, 429, 419],
    [42, 471, 390, 410, 235, 871, 420],
    [453, 477, 411, 405, 637, 869, 416],
    [905, 430, 338, 456, 1067, 878, 417],
    [1287, 553, 460, 327, 1457, 858, 417],
  ],
})
const mobRow = { w: 0, g: 1, b: 2, n: 3, a: 4, h: 5, F: 6, M: 7 }
sheets.wild = []
sheets.astral = []
;[
  [
    [28, 83, 298, 282, 161],
    [324, 89, 611, 281, 454],
    [634, 83, 925, 278, 773],
    [943, 64, 1254, 268, 1100],
  ],
  [
    [35, 363, 277, 602, 155],
    [345, 361, 604, 601, 469],
    [624, 361, 932, 594, 784],
    [942, 360, 1253, 598, 1094],
  ],
  [
    [50, 696, 248, 881, 154],
    [343, 697, 595, 875, 467],
    [650, 679, 899, 896, 781],
    [936, 638, 1237, 921, 1092],
  ],
  [
    [41, 964, 295, 1243, 146],
    [334, 987, 615, 1236, 470],
    [630, 980, 919, 1243, 774],
    [935, 968, 1254, 1241, 1098],
  ],
  [
    [24, 11, 281, 308, 147],
    [324, 21, 617, 302, 472],
    [634, 8, 924, 308, 780],
    [931, 19, 1253, 307, 1104],
  ],
  [
    [50, 333, 260, 617, 155],
    [335, 346, 617, 568, 451],
    [648, 334, 915, 595, 768],
    [929, 335, 1253, 597, 1137],
  ],
  [
    [18, 645, 303, 912, 142],
    [314, 651, 621, 896, 433],
    [621, 636, 930, 906, 759],
    [931, 626, 1252, 906, 1088],
  ],
  [
    [9, 943, 294, 1238, 151],
    [315, 956, 613, 1232, 461],
    [622, 934, 910, 1236, 758],
    [905, 965, 1254, 1236, 1119],
  ],
].forEach((row, j) =>
  row.forEach(([x, y, r, b, px]) => {
    const h = [190, 230, 186, 269, 287, 273, 260, 282][j]
    ;(j < 4 ? sheets.wild : sheets.astral).push([x, y, r - x, b - y, px, b - 6, h])
  }),
)
function newMobCel(a, death) {
  const row = mobRow[a.kind]
  const f = a.ai === 'wind' ? 1 - a.t / a.len : 0
  const idx =
    death !== undefined
      ? death > 0.4
        ? 2
        : 1
      : a.ai === 'wind'
        ? f > 0.87
          ? 3
          : 2
        : a.ai === 'recover'
          ? a.t > 0.16
            ? 3
            : 0
          : a.stun > 0
            ? 2
            : a.walk && a.stride % 1 < 0.54
              ? 1
              : 0
  return (row < 4 ? 'wild' : 'astral') + (4 * (row % 4) + idx)
}
function alternatePose() {
  const art = arm.art,
    hammer = art === 'maul',
    fist = art === 'fist',
    dir = p.dir
  let i = 0,
    dy = 0,
    dx = 0
  if (p.dash > 0) {
    const t = 1 - p.dash / 0.14
    i = selectCel([3, 2, 10, 10, 1, 11], t)
    dy = -14 * Math.sin(t * Math.PI)
  } else if (p.spin > 0) {
    const t = 1 - p.spin / 0.48
    i = selectCel(
      hammer
        ? [12, 6, 14, 14, 14, 6, 7, 7, 15]
        : fist
          ? [3, 4, 13, 5, 12, 4, 6, 7, 15]
          : [3, 12, 5, 14, 6, 7, 4, 15],
      t,
    )
    dy = -Math.sin(Math.PI * clamp(t / (hammer ? 0.68 : 1), 0, 1)) * (hammer ? 84 : fist ? 21 : 42)
  } else if (p.flash > 0.06) i = 3
  else if (p.attack > 0) {
    const t = 1 - p.attack / p.swing,
      step = p.step
    const winds = hammer
      ? [
          [3, 12],
          [12, 6],
          [15, 3],
          [6, 14],
        ]
      : fist
        ? [
            [3, 13],
            [13, 13],
            [3, 13],
            [12, 12],
          ]
        : [
            [3, 13],
            [12, 12],
            [5, 14],
            [13, 3],
          ]
    const impact = hammer
      ? [
          [4, 13, 5],
          [5, 15, 12],
          [13, 4, 3],
          [7, 15, 12],
        ]
      : fist
        ? [
            [4, 4, 13],
            [5, 5, 3],
            [6, 14, 12],
            [7, 15, 3],
          ]
        : [
            [4, 4, 12],
            [5, 5, 12],
            [6, 14, 3],
            [7, 7, 15],
          ]
    i =
      t < p.contact
        ? selectCel(winds[step - 1], t / p.contact)
        : selectCel(impact[step - 1], (t - p.contact) / (1 - p.contact))
    if (hammer && step % 2 === 0) dy = -Math.sin(Math.PI * clamp(t / p.contact, 0, 1)) * 37
    else if (step === 4) dy = -22 * Math.sin(t * Math.PI)
    dx = dir * 15 * Math.sin(Math.PI * t)
  } else if (p.run) {
    const t = p.stride % 1
    i = selectCel([9, 11, 2, 1, 10, 11, 2, 1], t)
    dy = -11 * Math.sin(t * Math.PI) ** 2
  } else if (p.brake > 0 || p.land > 0 || p.follow > 0.08) i = hammer ? 12 : 3
  else if (p.follow > 0) i = 8
  else dy = -2 - 2 * Math.sin(g.clock * 5)
  return { key: i > 7 ? art + 'Flow' + (i - 8) : art + i, dy, dx, facing: dir }
}
// Recolour the jacket ink while retaining shadow density and line art.
function jacket(im, id) {
  if (!id) return im
  const out = document.createElement('canvas')
  out.width = im.width
  out.height = im.height
  const d = out.getContext('2d')
  d.drawImage(im, 0, 0)
  const pixels = d.getImageData(0, 0, out.width, out.height),
    a = pixels.data,
    col = skins[id][2]
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 2] < 50 || a[i + 2] < a[i + 1] * 1.24 || a[i + 2] < a[i] * 1.34) continue
    const light = a[i + 2] / 233,
      low = Math.min(a[i], a[i + 1]) * 0.48
    for (let k = 0; k < 3; k++) a[i + k] = col[k] * light + low
  }
  d.putImageData(pixels, 0, 0)
  return out
}
function paintedFrame(i) {
  const f = frames[i]
  if (
    !save.skin ||
    !(typeof i === 'number'
      ? i < 6 || (i >= 12 && i < 24)
      : /^(stride|turn|combo|dash|stance|fist|halo|maul)/.test(i))
  )
    return f.im
  if (f.skin !== save.skin) {
    f.tint = jacket(f.im, save.skin)
    f.skin = save.skin
  }
  return f.tint
}
