'use strict'
// VOICEVOX:四国めたん. The packer embeds original Japanese performances next to the Chinese captions.
const voiceClips = /*clips*/ {}
const bond = () => (save.rinTime < 63 ? 0 : save.rinTime < 174 ? 1 : save.rinTime < 330 ? 2 : 3)
const followups = { talk1: 'talk2', talk4: 'talk5', talk18: 'talk19', in24: 'moon', tiptoe: 'almost' }
let rinAudio = null,
  voiceScene = ''
function voiceStop() {
  if (rinAudio) {
    rinAudio.pause()
    rinAudio = null
  }
  voiceScene = ''
  if (bgm && ac)
    bgm.gain.setTargetAtTime(
      (save.music / 100) * (mode === 'fight' && !g.roam ? 1 : 0.57),
      ac.currentTime,
      0.24,
    )
}
function clearSpeech() {
  voiceStop()
  if (g) {
    g.bubble = null
    g.nextPart = null
  }
}
function syncVoice() {
  const a = rinAudio
  if (!a) return
  a.volume = save.voice / 100
  const play =
    !document.hidden &&
    !save.mute &&
    save.voice > 0 &&
    (voiceScene ? screenName === voiceScene : mode === 'fight' && save.talk)
  if (!play) a.pause()
  else if (a.paused && !a.ended) a.play().catch(() => {})
  if (ac && bgm && play)
    bgm.gain.setTargetAtTime(
      (save.music / 100) * (mode === 'fight' && !g.roam ? 0.46 : 0.27),
      ac.currentTime,
      0.06,
    )
}
function voicePlay(id, panelName = '') {
  voiceStop()
  if (!voiceClips[id] || save.mute || !save.voice || !save.talk) return
  voiceScene = panelName
  const a = (rinAudio = new Audio(voiceClips[id]))
  a.onloadedmetadata = () => {
    if (a === rinAudio && g?.bubble?.id === id && Number.isFinite(a.duration))
      g.bubble.life = Math.max(g.bubble.life, a.duration + 0.38)
  }
  a.onended = a.onerror = () => {
    if (a === rinAudio) voiceStop()
  }
  syncVoice()
}
function arrivalLine(n, first, stay) {
  const b = bond()
  if (n.id === g.rinGoal && g.roam) {
    g.rinGoal = null
    return 'picked' + n.id
  }
  if (n.secret) return null
  if (b === 1 && !stay && g.sayClock < g.sayNext - 7) return null
  if (stay) {
    if (n.id === 4 && g.first) return 'relief'
    if (b === 0) return null
    if (n.id === 27) return 'last'
    if (n.id === 26) return 'both'
    if (n.boss) return 'boss'
    if (n.key) return districts[n.district].keys.every((id) => g.cleared.has(id)) ? 'spare' : 'power'
    if (b === 1) return 'ready0'
    return g.loot.at(-1)?.q === 3 ? 'loot' : 'clear'
  }
  if (g.first && n.id === 4 && first) return null
  if (n.id === 4 && first) return b === 0 ? 'alone' : b === 1 ? 'hi' : pick(['hi', 'again', 'backIn'])
  if (b === 0) return null
  if (first) {
    if (b === 1 && ![3, 6, 9, 13, 14, 17, 19, 21, 23, 32].includes(n.id)) return null
    return 'in' + n.id
  }
  if (g.cleared.has(27) && !g.heard.has('afterboss')) return 'afterboss'
  if (b >= 2 && g.sayClock >= g.sayNext) return ['turn', 'lost', 'back'].find((k) => !g.heard.has(k))
}
function say(id, story = false, repeat = false) {
  if (
    !save.talk ||
    !rinLines[id] ||
    g.end ||
    (!story && (save.talk < 2 || g.bubble || g.sayClock < g.sayNext))
  )
    return false
  if (
    g.heard.has(id) &&
    !repeat &&
    ![
      'crackL',
      'crackR',
      'quietL',
      'quietR',
      'hidden',
      'secret',
      'shy',
      'paper',
      'heavy',
      'metal',
      'boss',
      'power',
    ].includes(id)
  )
    return false
  clearSpeech()
  const [mood, text] = rinLines[id]
  g.heard.add(id)
  g.bubble = { id, mood, text, t: 0, life: Math.max(2.35, 1.13 + text.length * 0.145) }
  const b = bond()
  g.sayNext = g.sayClock + rand([21, 17, 12, 8.5][b], [32, 25, 18, 13][b])
  if (followups[id]) g.nextPart = { id: followups[id], when: g.sayClock + g.bubble.life + 0.78 }
  if (id === 'ask') g.answerBy = g.sayClock + 7
  if (id === 'snack') g.snack = true
  voicePlay(id)
  return true
}
function firstControl(dt, axesNow) {
  const [x, y] = axesNow,
    b = input.buffer
  if (!save.met) {
    if (!x && !y && !b.dash && !b.switch && !b.spin && !b.attack && !input.held && !key('KeyJ')) return
    save.met = true
    g.beforeFight = 4.35
    g.firstLine = b.attack || input.held || key('KeyJ') || b.spin ? 'hand' : b.dash ? 'startle' : 'foot'
    persist()
  }
  g.beforeFight -= dt
  if (g.firstLine && g.beforeFight < 4.05) {
    say(g.firstLine, true)
    g.firstLine = null
  }
  if (g.beforeFight <= 0) {
    g.quiet = false
    g.roomStart = g.time
    g.age = 0
    sendWave()
  }
}
function talkTick(dt) {
  if (g.end) return
  const motion = axes()
  if (g.quiet) firstControl(dt, motion)
  g.dodgeMood = Math.max(0, (g.dodgeMood || 0) - dt)
  g.sayClock += dt
  const busy = motion[0] || motion[1] || p.attack || p.spin || p.dash > 0 || input.held || key('KeyJ')
  if (save.met && ((!g.roam && !g.quiet) || busy) && g.intro <= 0) {
    save.rinTime += dt
    if (Math.floor(save.rinTime / 12) !== g.stored) {
      g.stored = Math.floor(save.rinTime / 12)
      persist()
    }
  }
  if (!save.talk) return
  const b = bond()
  if (g.bubble && (g.bubble.t += dt) > g.bubble.life) {
    g.bubble = null
    voiceStop()
  }
  if (g.quiet) return
  if (g.roomCue && (g.cueDelay -= dt) <= 0) {
    const id = g.roomCue
    g.roomCue = null
    if (!g.bubble) say(id, true)
  }
  if (g.letterLeft && g.place === g.letterLeft && p.x < 554 && motion[0] < 0 && !g.heard.has('answered'))
    say('answered', true)
  if (g.intro > 0 || g.alert > 1 || g.ult > 0) return
  if (g.answerBy > g.sayClock && g.heard.has('ask') && !g.bubble && motion[0]) {
    g.answerBy = 0
    say(motion[0] < 0 ? 'left' : 'right', true)
  }
  if (g.bubble) return
  if (g.nextPart && g.sayClock > g.nextPart.when) {
    const id = g.nextPart.id
    g.nextPart = null
    say(id, true)
    return
  }
  if (g.snack && busy && g.roam) {
    g.snack = false
    say('return', true)
    return
  }
  if (g.sayClock < g.sayNext || g.age < 2.3) return
  if (b === 0) {
    if (g.roam && g.restT > 8) say('wait0')
    else if (g.roam && g.restT > 3) say('free')
    else if (!busy && g.heard.has('foot') && save.rinTime < 25) say('blink')
    else if (g.hurt > 0.02) say('stop0', true)
    else if (save.rinTime > 15) say(g.heard.has('who') ? 'nod' : 'who', true)
    return
  }
  if (b === 1) {
    if (!save.named) {
      if (say('name', true)) {
        save.named = true
        persist()
      }
      return
    }
    const line = [
      p.hp < hpMax() * 0.35 && 'miss0',
      g.perfect && 'saved',
      g.roam && 'ask',
      g.roam && g.restT > 4 && 'fingers',
      'rightnow',
      'eye',
      'ready0',
      'laugh',
    ].find((id) => id && !g.heard.has(id))
    if (line) say(line, line === 'ask')
    return
  }
  if (!save.partner && say('partner', true)) {
    save.partner = true
    persist()
    return
  }
  if (save.talk < 2) return
  if (b === 3 && !save.chatter && say('talk1')) {
    save.chatter = true
    persist()
    return
  }
  const boss = g.enemies.find((e) => e.boss)
  const ev = g.roam
    ? [
        g.restT > 28 && 'closed',
        g.restT > 11 && 'tiptoe',
        g.restT > 6 && 'snack',
        g.restT > 3 && 'rain',
        p.run > 1.2 && 'chair',
        g.turns >= 4 && 'random',
      ]
    : [
        p.hp < hpMax() * 0.26 && 'warning',
        p.hp < hpMax() * 0.3 && 'low',
        g.wasLow && p.hp > hpMax() * 0.55 && 'recover',
        boss && (boss.kind !== 'B' || boss.phase) && 'boss' + boss.kind,
        g.dodgeMood > 0 && 'brag',
        p.combo >= 50 && 'combo',
        g.brokenUntil > g.sayClock && 'combo2',
        g.hurt > 0 && 'hurt',
        g.hurt > 0 && 'ouch',
        g.hurt > 0 && 'fear',
        p.combo >= 31 && 'combo3',
        p.combo >= 18 && 'rush',
        p.energy === 100 && 'ready',
        g.perfect && 'dodge',
        g.dodgeMood > 0 && 'risk',
        p.switchCd > 0 && 'swap',
        p.guard === 2 && 'shielded',
        g.shots.length > 3 && 'danger',
        g.enemies.some((e) => e.x < p.x) && g.enemies.some((e) => e.x > p.x) && 'via',
      ]
  const line = ev.find((id) => id && !g.heard.has(id))
  if (line) {
    say(line)
    return
  }
  if (g.sayClock < g.sayNext + 1.25) return
  const pool = [
    'talk4',
    'talk8',
    'talk10',
    'talk13',
    'talk14',
    'talk15',
    'talk18',
    ...(!g.roam
      ? [
          'talk3',
          'talk6',
          'talk7',
          'talk11',
          'talk12',
          'talk16',
          ['steel', 'fist', 'hoop', 'hammer'][weapons.indexOf(arm)],
        ]
      : ['talk9', 'rain', 'tiptoe']),
    ...(here().district === 2 ? ['talk20'] : []),
    ...(b === 3 ? ['talk17', 'chair'] : []),
  ].filter((id) => id && !g.heard.has(id))
  if (pool.length) say(pick(pool))
  else g.sayNext = g.sayClock + 4
}
function rinFace(x, y, w, h) {
  const b = g.bubble || { mood: g.quiet ? 6 : 5, t: 1 },
    face = g.hurt > 0.04 ? 4 : g.dodgeMood > 0 ? 2 : b.mood,
    sw = art.faces.width / 4,
    sh = art.faces.height / 2
  const bounce = Math.sin(Math.min(1, b.t / 0.28) * Math.PI) * (save.shake ? 5 : 0)
  c.drawImage(
    art.faces,
    (face % 4) * sw + 4,
    Math.floor(face / 4) * sh + 10,
    sw - 8,
    sh - 18,
    x - 1,
    y - 2 - bounce,
    w + 3,
    h + 5 + bounce,
  )
}
function bubble() {
  const b = g.bubble
  if (!b || g.ult > 0 || g.alert > 1.04 || g.intro > 0.28 || g.outro > 0) return
  const lines =
    b.text.length <= 17
      ? [b.text]
      : (() => {
          let cut = b.text.slice(7, 16).search(/[，。？！…]/)
          cut = cut < 0 ? Math.ceil(b.text.length / 2) : cut + 8
          if (b.text[cut] === '…') cut++
          return [b.text.slice(0, cut), b.text.slice(cut)]
        })()
  const w = 44 + Math.max(...lines.map((s) => s.length)) * 22,
    h = lines.length * 29 + 21
  c.save()
  c.translate(30, 138)
  const f = clamp(Math.min(b.t, b.life - b.t) * 8, 0, 1)
  c.globalAlpha = f
  c.scale(0.92 + 0.08 * f, 0.92 + 0.08 * f)
  const path = new Path2D(
    `M25 0 L48 0 L53 -17 L78 0 H${w - 27} Q${w + 2} 0 ${w} ${h / 2} Q${w - 1} ${h} ${w - 28} ${h} L25 ${h} Q0 ${h} 0 ${h / 2} Q0 0 25 0Z`,
  )
  c.fillStyle = ink
  c.translate(3, 4)
  c.fill(path)
  c.translate(-3, -4)
  c.fillStyle = '#fffef8'
  c.strokeStyle = ink
  c.lineWidth = 3.5
  c.fill(path)
  c.stroke(path)
  lines.forEach((s, i) => label(s, w / 2, 26 + 29 * i, 22, ink))
  c.restore()
}
