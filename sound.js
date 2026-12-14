'use strict'
// Procedurally sequenced score and effects. The audio context opens on the first gesture.
let ac,
  master,
  noiseBuf,
  bgm,
  sounds,
  stepIndex = 0,
  nextBeat = 0,
  musicTimer
function audioStart() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume().catch(() => {})
    return
  }
  try {
    ac = new AudioContext()
    master = ac.createGain()
    const comp = ac.createDynamicsCompressor()
    comp.threshold.value = -15
    comp.ratio.value = 6
    comp.attack.value = 0.004
    comp.release.value = 0.14
    bgm = ac.createGain()
    sounds = ac.createGain()
    bgm.connect(master)
    sounds.connect(master)
    master.connect(comp)
    comp.connect(ac.destination)
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    let d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    volume()
    nextBeat = ac.currentTime + 0.05
    musicTimer = setInterval(sequence, 32)
  } catch {}
}
function volume() {
  if (!master) {
    syncVoice()
    return
  }
  const time = ac.currentTime
  master.gain.setTargetAtTime(save.mute || document.hidden ? 0 : 0.78, time, 0.02)
  sounds.gain.setTargetAtTime(save.effects / 100, time, 0.025)
  bgm.gain.setTargetAtTime((save.music / 100) * (mode === 'fight' && !g.roam ? 1 : 0.57), time, 0.14)
  syncVoice()
}
function note(type, pitch, end, sec, vol, delay = 0, music = false, filter = 5000) {
  if (!ac || !master || save.mute || document.hidden) return
  const start = ac.currentTime + Math.max(0, delay),
    a = ac.createGain(),
    f = ac.createBiquadFilter(),
    noise = type === 'noise',
    o = noise ? ac.createBufferSource() : ac.createOscillator()
  if (noise) {
    o.buffer = noiseBuf
    f.type = 'bandpass'
    f.frequency.setValueAtTime(pitch, start)
    f.frequency.exponentialRampToValueAtTime(end, start + sec)
    f.Q.value = 0.82
  } else {
    o.type = type
    o.frequency.setValueAtTime(pitch, start)
    o.frequency.exponentialRampToValueAtTime(end, start + sec)
    f.type = 'lowpass'
    f.frequency.value = filter
  }
  a.gain.setValueAtTime(0.00001, start)
  a.gain.exponentialRampToValueAtTime(vol, start + 0.008)
  a.gain.exponentialRampToValueAtTime(0.0001, start + sec)
  o.connect(f)
  f.connect(a)
  a.connect(music ? bgm : sounds)
  o.start(start, noise ? Math.random() * 0.37 : 0)
  o.stop(start + sec + 0.02)
}
function sequence() {
  const fight = mode === 'fight' && !g.roam && !g.quiet,
    boss = fight && (g.room === FINAL || g.bounty)
  if (!ac || document.hidden) return
  const now = ac.currentTime,
    s = 60 / (fight ? (boss ? 177 : 162) : 109) / 4
  if (nextBeat < now - 0.1) nextBeat = now + 0.02
  while (nextBeat < now + 0.14) {
    const i = stepIndex % 16,
      b = Math.floor(stepIndex / 16) % 8,
      d = nextBeat - now
    const midi = (n) => 440 * 2 ** ((n - 69) / 12)
    const bass = [38, 34, 41, 36, 38, 34, 31, 33][b],
      freq = midi(bass)
    if ((fight ? [0, 3, 7, 10, 14] : [0, 7, 10]).includes(i)) {
      note('sine', 170, 32, 0.31, 1, d, true)
      note('noise', 1500, 160, 0.06, 0.32, d, true)
    }
    if (i === 4 || i === 12) {
      note('noise', 3100, 780, 0.24, 0.48, d, true)
      note('triangle', 232, 106, 0.21, 0.6, d, true)
      note('noise', 6500, 2600, 0.11, 0.16, d + 0.022, true)
    }
    if (i % 2 === 0 || fight)
      note('noise', 11000, 8000, i % 4 === 2 ? 0.14 : 0.05, i % 2 ? 0.044 : 0.119, d, true)
    if ([0, 3, 6, 8, 10, 14].includes(i)) {
      note('sawtooth', freq, freq, 0.36, 0.33, d, true, fight ? 650 : 310)
      note('sine', freq / 2, freq / 2, 0.32, 0.49, d, true)
      if (fight) note('square', freq * 1.5, freq * 1.5, 0.18, 0.096, d, true, 1050)
    }
    if (i === 0 || i === 8)
      for (let k of [0, b === 0 || b === 4 || b === 6 ? 3 : 4, 7]) {
        const n = midi(bass + 12 + k)
        note('triangle', n, n * 1.005, 1.18, 0.153, d, true)
      }
    if ([0, 3, 6, 7, 10, 12, 14].includes(i)) {
      const melody = [
        [74, 77, 81, 84, 81, 77, 76],
        [74, 77, 81, 86, 84, 81, 77],
        [72, 76, 77, 81, 84, 81, 79],
        [79, 76, 72, 74, 76, 79, 81],
      ][b % 4]
      const f = midi(melody[[0, 3, 6, 7, 10, 12, 14].indexOf(i)] - (b < 4 ? 12 : 0))
      note(fight ? 'sawtooth' : 'triangle', f, f, 0.33, fight ? 0.114 : 0.18, d, true, 1850)
      note('triangle', f, f, 0.36, 0.062, d + s * 3, true)
    }
    nextBeat += s
    stepIndex++
  }
}
function sfx(name) {
  if (!ac || save.mute) return
  const n = (a, b, c, d, t) => note('noise', a, b, c, d, t),
    s = (a, b, c, d, t) => note('sine', a, b, c, d, t),
    w = (a, b, c, d, t) => note('sawtooth', a, b, c, d, t, false, 2100)
  switch (name) {
    case 'hover':
      s(880, 1200, 0.055, 0.09)
      break
    case 'click':
      s(580, 1080, 0.105, 0.25)
      s(1400, 1650, 0.07, 0.12, 0.052)
      n(6000, 1000, 0.08, 0.23)
      break
    case 'cut':
      n(650, 9300, 0.15, 0.54)
      s(rand(350, 510), 94, 0.12, 0.25)
      break
    case 'heavy':
      n(260, 8000, 0.22, 0.72)
      w(203, 33, 0.25, 0.26)
      break
    case 'hit':
      s(180, 42, 0.19, 0.82)
      n(3100, 330, 0.143, 0.65)
      s(1920, 920, 0.076, 0.15)
      break
    case 'dash':
      n(9500, 310, 0.33, 0.84)
      s(133, 590, 0.15, 0.32)
      break
    case 'kill':
      n(2780, 180, 0.38, 0.89)
      w(116, 26, 0.31, 0.33)
      s(136, 37, 0.47, 0.91)
      break
    case 'hurt':
      n(850, 146, 0.38, 0.78)
      w(290, 42, 0.35, 0.45)
      break
    case 'spin':
      w(77, 386, 0.51, 0.23)
      n(1300, 6900, 0.52, 0.68)
      break
    case 'tell':
      s(544, 519, 0.14, 0.25)
      s(544, 519, 0.13, 0.22, 0.11)
      break
    case 'electric':
      for (let i = 0; i < 4; i++) n(5400, 500, 0.09, 0.5, 0.04 * i)
      w(1100, 65, 0.14, 0.12)
      break
    case 'ult':
      w(85, 1160, 0.91, 0.31)
      n(220, 9800, 1.1, 0.9)
      s(640, 41, 1, 0.6)
      s(1600, 860, 0.6, 0.24, 0.32)
      break
    case 'warning':
      w(210, 90, 0.75, 0.4)
      n(6000, 230, 0.63, 0.66)
      break
    case 'perfect':
      n(7200, 200, 0.41, 0.67)
      s(2750, 2220, 0.52, 0.22)
      s(1840, 1640, 0.64, 0.21)
      s(540, 41, 0.51, 0.65)
      break
    case 'ready':
    case 'loot':
    case 'start':
      ;[440, 659, 880, 1109].forEach((f, i) => {
        s(f, f * 1.03, 0.34, 0.24, i * 0.061)
        s(f * 2, f * 2, 0.22, 0.1, i * 0.061)
      })
      break
  }
}
