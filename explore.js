'use strict'
let atlasPage = 0
function drawMap(i = here().district) {
  atlasPage = i
  const d = districts[i],
    districtNodes = nodes.filter((n) => n.district === i)
  const path = routeTo(destination()),
    minCol = Math.min(...districtNodes.filter(known).map((n) => n.col)),
    maxCol = Math.max(...districtNodes.filter(known).map((n) => n.col)),
    spacing = 872 / (maxCol - minCol + 1),
    x = (n) => 78 + (n.col - minCol + 0.5) * spacing,
    y = (n) => 73 + (2 - n.floor) * 148
  const tabs = districts
    .map((zone, k) => {
      const unlocked = g.visited.has(zone.from)
      return `<button data-do="district-${k}" ${unlocked ? '' : 'disabled'} class="${k === i ? 'active' : ''}">0${k + 1}　${unlocked ? zone.name : '未抵达'} ${g.cleared.has(zone.boss) ? '✓' : ''}</button>`
    })
    .join('')
  let routes = '',
    rooms = ''
  for (const n of districtNodes) {
    if (!known(n)) continue
    for (const l of n.links) {
      const m = nodes[l.to]
      if (!access(l) || m.id < n.id || m.district !== i || !known(m)) continue
      const visited = g.visited.has(m.id) && g.visited.has(n.id)
      const highlight =
        path.includes(m.id) && Math.abs(path.indexOf(m.id) - path.indexOf(n.id)) === 1 && path.includes(n.id)
      routes += `<path d="M${x(n)} ${y(n)} L${x(m)} ${y(m)}" stroke="${highlight ? blue : visited ? ink : '#9c9ba2'}" stroke-width="${highlight ? 8 : 5}" ${!highlight && !visited ? 'stroke-dasharray="7 6"' : ''}/>`
    }
    const done = g.cleared.has(n.id),
      visited = g.visited.has(n.id),
      now = g.place === n.id,
      locked = sealed(n),
      pin = g.pin === n.id
    const kind = now
      ? '当前位置'
      : done
        ? '已肃清'
        : locked
          ? '封锁'
          : n.secret
            ? g.collected.has(n.id)
              ? '已取用'
              : '密室'
            : n.rest
              ? g.collected.has(n.id)
                ? '已取用'
                : '补给'
              : n.boss || n.id === 26
                ? '首领'
                : n.key
                  ? '供电战'
                  : n.arena != null
                    ? '战斗'
                    : visited
                      ? '已探索'
                      : '未探索'
    rooms += `<button data-do="pin-${n.id}" class="station ${now ? 'you' : visited ? 'been' : ''} ${pin ? 'pinned' : ''}" style="width:${Math.min(170, spacing - 27)}px;left:${x(n)}px;top:${y(n)}px"><small>${icon(now ? 'play' : done ? 'check' : locked ? 'lock' : n.secret ? 'star' : n.rest ? 'heart' : n.key ? 'bolt' : n.arena != null ? 'sword' : 'wave')} ${kind}${pin ? ' · 目标' : ''}</small>${n.name}</button>`
  }
  panel(
    'atlas',
    '街区地图',
    '0' + (i + 1) + '   //   ' + d.en,
    `<div class="atlasTabs">${tabs}<b>已探索　${districtNodes.filter((n) => g.visited.has(n.id)).length} / ${districtNodes.filter(known).length}</b></div>
 <div class="railLayout"><div class="railMap"><svg width="960" height="445">${routes}</svg>
 ${['2F', '1F', 'B1'].map((t, j) => `<i style="top:${y({ floor: 2 - j }) - 19}px">${t}</i>`).join('')}${rooms}</div>
 <aside><small>本区任务</small><h3>${objective(i)}</h3>
 <small>${g.pin == null ? '推荐路线' : '已标记 · ' + nodes[g.pin].name}</small>
 <p>${path.length > 1 ? '下一站　' + nodes[path[1]].name : here().id === 27 && g.roam ? '右侧交付' : g.roam ? '已抵达' : '先清理当前房间'}</p>
 <small>本区战斗</small><p>${districtNodes.filter((n) => g.cleared.has(n.id)).length} / ${districtNodes.filter((n) => n.arena != null).length}　已肃清</p>
 </aside></div>
 <div class="atlasFoot"><span>点击房间标记路线</span>${button('unpin', '自动指路', '', 'retry')}${button('resume', '返回　M', 'yellow', 'back')}</div>`,
    'atlas',
  )
}

function discover() {
  const n = here()
  if (g.collected.has(n.id)) return
  if (n.rest) {
    panel(
      'discover',
      '柠檬汽水',
      'SODA   //   ' + n.name,
      '<div class="foot">' +
        button('sip-0', '原味　生命 +60', 'yellow', 'heart') +
        button('sip-1', '加冰　能量充满', '', 'bolt') +
        button('sip-2', '分一口　重抽 +1', '', 'retry') +
        '</div>',
    )
    return
  }
  const key = g.prizes[n.id]
  g.collected.add(n.id)
  g.roomCue = null
  clearSpeech()
  if (!key) {
    const { q } = rollLoot()
    persist()
    sfx('loot')
    pop(p.x, p.y - 168, quality[q] + ' · 未鉴定', q === 3 ? yellow : white, 25)
    if (bond() >= 2) say(pick(['metal', 'heavy']), true)
    return
  }
  // Only opening the object tells the player what it contained.
  if (!save.letters.includes(key)) save.letters.push(key)
  save.foundAt ??= {}
  save.foundAt[key] = n.id
  g.rerolls++
  persist()
  const [, title, desc, body, after] = letters[key]
  const response = bond() < 2 ? 'hidden' : pick(['secret', 'shy', 'paper'])
  if (key === 7) g.letterLeft = n.id
  panel(
    'discover',
    title,
    'RIN   //   ' + n.name,
    '<p class="tip">' +
      desc +
      '</p><p class="quote written">' +
      body +
      '</p><p>' +
      after +
      '</p>' +
      '<div class="foot">' +
      (save.talk ? '<span>凛　「' + rinLines[response][1] + '」</span>' : '') +
      button('resume', '收好　·　重抽 +1', 'yellow', 'check') +
      '</div>',
  )
  voicePlay(response, 'discover')
}
function askPassage() {
  panel(
    'passage',
    '确认交付？',
    'FINAL DELIVERY',
    '<p class="info">交付后结束本局，鉴定随身的 ' +
      g.loot.length +
      ' 件装备和寄存品。</p><div class="foot">' +
      button('resume', '再走走', '', 'back') +
      button('pass', '交付并鉴定', 'yellow', 'play') +
      '</div>',
  )
}
function deliver() {
  if (!g.roam || g.place !== 27 || !g.cleared.has(27) || g.delivered) return
  g.win = g.delivered = true
  bankLoot(true)
  save.coins += g.pay || 0
  save.wins++
  save.streak = Math.max(save.streak, g.top)
  if (!g.hard) save.best = Math.min(save.best || Infinity, g.time)
  persist()
  clearSpeech()
  switchMode('result')
  sfx('loot')
  result()
}

function callRin() {
  const id = 'q' + g.place
  clearSpeech()
  panel(
    'radio',
    '凛的来电',
    here().name + '   //   RIN',
    '<p class="quote">「' +
      rinLines[id][1] +
      '」</p><div class="foot">' +
      button('lead-0', '1　先按原路线走') +
      button('lead-1', '2　这次听你的', 'yellow', 'atlas') +
      '</div>',
  )
  voicePlay(id, 'radio')
}
function worldAction(k, i) {
  if (k === 'lead' && screenName === 'radio') {
    g.called.add(g.place)
    if (i) {
      g.rinGoal = g.pin = receivers[g.place]
      g.guide = routeTo(destination())
    }
    g.roomCue = null
    battleScreen()
    say((i ? 'lead' : 'follow') + g.place, true)
    return true
  }
  if (mode === 'home' && ['mail', 'letter', 'reply'].includes(k)) {
    if (!save.letters.length) return true
    mailbook(k === 'letter' ? i : k === 'reply' ? 35 : undefined, k === 'reply' ? i : null)
    return true
  }
  if (k === 'chat') {
    save.talk = (save.talk + 1) % 3
    if (!save.talk && g) clearSpeech()
    persist()
    settings()
    return true
  }
  if (k === 'atlas') {
    if (!g.outro) drawMap()
    return true
  }
  if (screenName === 'atlas') {
    if (k === 'district') drawMap(i)
    else if (k === 'pin' || k === 'unpin') {
      if (k === 'pin' && sealed(nodes[i])) {
        toast(objective(atlasPage))
        return true
      }
      g.pin = k === 'unpin' || g.pin === i || i === g.place ? null : i
      g.guide = routeTo(destination())
      drawMap(atlasPage)
    } else return false
    return true
  }
  if (k === 'pass' && screenName === 'passage') {
    const at = nearby()
    if (at?.type === 'deliver') deliver()

    return true
  }
  if (k === 'sip' && here().rest && screenName === 'discover' && !g.collected.has(g.place)) {
    g.collected.add(g.place)
    if (i === 0) heal(60)
    else if (i === 1) energy(100)
    else g.rerolls++
    g.roomCue = null
    battleScreen()
    sfx('loot')
    say(bond() < 2 ? 'drink' : ['lemon', 'ice', 'share'][i], true)
    return true
  }
  return false
}
function stairUp() {
  // Suspension cables and header above the climbable section
  for (const x of [-54, 54]) {
    line(x, -312, x, -580, ink, 8)
    line(x - 1, -315, x - 1, -580, '#6d7d95', 3)
    rect(x - 6, -321, 12, 31, ink)
  }
  oval(0, 0, 64, 9, '#16183245')
  // Rails, cross-pieces and the upper maintenance platform.
  for (let j = 0; j < 10; j++) {
    const y = -18 - j * 29
    line(-40, y, 40, y, ink, 11)
    line(-39, y - 1, 39, y - 1, '#ced7e4', 5)
  }
  for (const s of [-1, 1]) {
    const x = 42 * s
    rect(x - 8, -312, 16, 312, ink)
    rect(x - 4, -308, 7, 303, '#5871a0')
    rect(x - 4, -308, 3, 303, white)
    rect(x - 12, -13, 24, 16, ink)
    rect(x - 8, -10, 16, 6, yellow)
    for (let i = 1; i <= 3; i++) {
      rect(x - 9, -82 * i, 18, 13, ink)
      rect(x - 6, -82 * i, 12, 8, yellow)
    }
  }
  poly([-74, -311, 74, -311, 63, -291, -65, -291], ink, ink, 3)
  for (let i = 0; i < 6; i++)
    poly([-68 + i * 23, -308, -55 + i * 23, -308, -62 + i * 23, -295, -75 + i * 23, -295], yellow)
  for (const x of [-51, 51]) {
    line(x, -311, x, -345, ink, 10)
    line(x, -311, x, -343, white, 3)
  }
}
function stairDown() {
  poly([-80, 4, 80, 4, 105, 48, -105, 48], '#5a6680', ink, 4)
  poly([-70, 7, 70, 7, 91, 42, -91, 42], ink)
  for (let j = 0; j < 3; j++) line(-30, 15 + j * 12, 30, 15 + j * 12, '#66759c', 4)
  for (const x of [-37, 37]) {
    line(x, 34, x, -45, ink, 13)
    line(x, 30, x, -42, yellow, 6)
  }
  line(-37, -33, 37, -33, ink, 10)
  line(-36, -33, 36, -33, white, 4)
  for (let j = -4; j < 4; j++) poly([j * 22, 41, j * 22 + 11, 41, j * 22 + 5, 47, j * 22 - 6, 47], yellow)
}
function kiosk(type, used) {
  oval(0, 1, 73, 9, '#16183244')
  if (type === 'radio') {
    rect(-14, -90, 28, 92, ink)
    rect(-46, -9, 92, 12, ink)
    line(33, -118, 50, -181, ink, 6)
    oval(51, -182, 6, 6, yellow, ink, 3)
    skewBox(-50, -141, 95, 82, blue, 3, ink, 5)
    rect(-34, -129, 65, 22, ink)
    for (let j = 0; j < 9; j++) {
      const a = 3 + 5 * Math.abs(Math.sin(g.clock * 5 + j * 2))
      line(-26 + j * 6, -118 - a, -26 + j * 6, -118 + a, cyan, 3)
    }
    for (const x of [-23, 17]) oval(x, -84, 12, 12, white, ink, 4)
    for (let j = 0; j < 2; j++) {
      const k = (g.clock * 1.3 + j * 0.5) % 1
      c.globalAlpha = 1 - k
      c.strokeStyle = ink
      c.lineWidth = 4
      c.beginPath()
      c.arc(51, -182, 10 + k * 24, -1.8, -0.17)
      c.stroke()
    }
  } else if (type === 'cache') {
    poly([-54, -51, -33, -69, 53, -69, 65, -52, 45, -37], '#e7ca95', ink, 4)
    poly([46, -51, 65, -52, 65, -8, 46, 0], '#896844', ink, 4)
    rect(-55, -53, 102, 54, ink)
    rect(-51, -49, 94, 46, '#ce9958')
    poly([-15, -49, 3, -67, 24, -67, 5, -49, 5, -25, -16, -25], white, ink, 2)
    line(14, -14, 34, -14, ink, 3)
    line(15, -9, 30, -9, ink, 2)
  } else if (type === 'deliver') {
    rect(-8, -93, 16, 93, ink)
    skewBox(-48, -105, 91, 61, blue, 6, ink, 5)
    rect(-34, -91, 67, 33, yellow)
    poly([-34, -91, 0, -70, 33, -91], null, ink, 4)
    rect(-27, -10, 54, 11, ink)
  } else {
    poly([-56, 0, -56, -182, 44, -182, 59, -172, 59, 0], '#52668d', ink, 5)
    rect(-50, -178, 94, 175, used ? '#a2a9b6' : yellow)
    rect(-42, -166, 76, 22, ink)
    label('SODA', -4, -154, 17, white, 'center', 0, true, true)
    rect(-41, -135, 76, 68, ink)
    if (!used)
      for (let i = 0; i < 6; i++) {
        const x = -36 + (i % 3) * 24,
          y = -130 + Math.floor(i / 3) * 31
        rect(x, y, 17, 24, white)
        rect(x, y + 4, 17, 15, [red, blue, yellow][i % 3])
        line(x + 3, y + 6, x + 3, y + 13, white, 3)
      }
    rect(-35, -39, 58, 24, ink)
    rect(-28, -34, 44, 6, '#556080')
    rect(8, -60, 25, 14, ink)
    rect(14, -57, 13, 7, used ? red : cyan)
  }
}

function drawPassages() {
  if (!g.roam) return
  c.save()
  c.globalAlpha = clamp(g.age / 0.2, 0, 1)
  for (const l of points()) {
    if (l.type === 'listen') continue
    c.save()
    c.translate(l.x, 497)
    if (l.type === 'up') stairUp()
    else if (l.type === 'down') stairDown()
    else kiosk(l.type, g.collected.has(g.place))
    c.restore()
  }
  // Dead ends share a silhouette. A draft or an actual impact reveals the fracture.
  for (const side of [-1, 1]) {
    const l = here().links.find((l) => sideOf(l) === side && access(l))
    if (l && !sealed(nodes[l.to])) continue
    const w = g.walls[g.place]
    const broken = w?.side === side && (w.hits || w.hinted)
    c.save()
    c.translate(side < 0 ? 0 : 1440, 468)
    c.scale(-side, 1)
    poly([-25, 5, 24, -19, 55, 4, 55, 365, -25, 365], '#19233b', ink, 5)
    for (let j = 0; j < 6; j++)
      poly([2, 24 + 60 * j, 42, 43 + 60 * j, 42, 67 + 60 * j, 2, 48 + 60 * j], l ? red : '#748197')
    line(55, 6, 55, 363, ink, 6)
    if (broken) {
      const size = Math.min(1, 0.44 + 0.19 * w.hits)
      c.translate(55, 109)
      c.scale(size, size)
      poly([0, -96, 28, -23, 18, 2, 65, 17, 22, 58, 42, 131, 9, 67, 38, 26, 0, 12], ink)
      line(4, -15, 23, 16, white, 3)
      if (w.hits >= 2) poly([31, 18, 84, -18, 68, 2, 124, -19, 67, 14, 80, 0, 36, 32], ink)
    }
    c.restore()
  }
  c.restore()
}
function pointName(l) {
  if (l.type === 'radio') return '接听'
  if (l.type === 'drink') return '汽水'
  if (l.type === 'deliver') return '交付'
  if (l.type === 'cache') return '查看'
  if (l.type === 'listen') return '推开'
  return (l.type === 'up' ? '↑  ' : '↓  ') + nodes[l.to].name
}
function roamHUD() {
  if (g.trip) return
  const at = nearby()
  if (at && !(at.type === 'drink' && g.collected.has(g.place))) {
    const title = pointName(at)
    const w = title.length * 19 + 62,
      x = clamp(at.x, w / 2 + 28, W - w / 2 - 28)
    const y =
      at.type === 'down'
        ? 346
        : at.type === 'up'
          ? 267
          : at.type === 'listen'
            ? 308
            : at.type === 'radio'
              ? 268
              : 317
    c.save()
    c.translate(x, y)
    skewBox(-w / 2, -17, w, 37, ink, 7, ink, 2)
    skewBox(3 - w / 2, -14, 33, 31, yellow, 6)
    label(save.touch ? '点' : 'E', 21 - w / 2, 2, 20, ink, 'center', 0, !save.touch)
    label(title, 21, 2, 19, white)
    c.restore()
  }
  if (g.bump > 0) {
    c.save()
    c.globalAlpha = clamp(g.bump * 4, 0, 1)
    const t = objective(here().district)
    skewBox(720 - t.length * 9 - 21, 81, t.length * 18 + 40, 35, ink, 8)
    label(t, 720, 99, 17, yellow)
    c.restore()
  }
}
function pageTurn() {
  if (!save.shake) return
  const t = Math.pow(g.slide / 0.32, 2)
  c.save()
  c.translate(720, 405)
  if (g.slideDir === 'up' || g.slideDir === 'down') c.rotate(g.slideDir === 'up' ? Math.PI / 2 : -Math.PI / 2)
  else if (g.slideDir === 'right') c.rotate(Math.PI)
  c.translate(820 - 1710 * t, 0)
  poly([0, 800, 170, -800, 2200, -800, 2200, 800], ink)
  poly([-27, 800, 149, -800, 165, -800, -14, 800], yellow)
  c.restore()
}

function drawClimb() {
  const { l, t } = g.trip,
    up = l.type === 'up',
    u = clamp((t - 0.18) / 0.6, 0, 1)
  const step = Math.min(7, Math.floor(u * 8)),
    index = up ? step : 7 - step
  const sx = [245, 743, 1237, 1736][index % 4] - 192
  const progress = (step + 0.5 - 0.5 * Math.cos(Math.PI * (8 * u - step))) / 8
  const y = up ? 521 - 206 * progress : 541 + 181 * progress
  c.save()
  if (!up) {
    c.beginPath()
    c.rect(-10, -50, 1460, 590)
    c.clip()
  }
  c.translate(l.x, y)
  if (index % 4 >= 2) c.scale(-1, 1)
  const img = art.climb
  c.drawImage(img, (sx * img.width) / 1983, 0, (384 * img.width) / 1983, img.height, -50, -207, 100, 207)
  c.restore()
}

// Keep signed letters independently of the equipment at risk on a run.
function mailbook(id, answer) {
  const ids = Object.keys(letters).map(Number),
    owned = ids.filter((k) => save.letters.includes(k))
  if (!owned.includes(id)) id = owned[0]
  const tabs = ids
    .map((n, j) => {
      const read = owned.includes(n)
      return (
        '<button ' +
        (read ? 'data-do="letter-' + n + '"' : 'disabled') +
        ' class="' +
        (id === n ? 'yellow' : '') +
        '">' +
        icon(read ? 'mail' : 'lock') +
        (read ? letters[n][1] : '第' + '一二三四五六'[j] + '封 · 未签收') +
        '</button>'
      )
    })
    .join('')
  const src = id && art[nodes[save.foundAt?.[id] ?? id].art].src
  const paper = id
    ? '<h2>' +
      nodes[save.foundAt?.[id] ?? id].name +
      '</h2><p>' +
      letters[id][2] +
      '</p><p class="written">' +
      letters[id][3] +
      '</p><b>' +
      letters[id][4] +
      '</b>'
    : ''
  let foot = '<span></span>'
  if (owned.length === 6)
    foot = answer
      ? '<span>凛　「' + rinLines[answer === 1 ? 'signoff' : 'tomorrow'][1] + '」</span>'
      : '<span>回信</span>' + button('reply-1', '我在') + button('reply-2', '明天见')
  panel(
    'mail',
    '凛的信箱',
    'LETTERS   //   ' + owned.length + ' OF 6',
    '<div class="mailgrid"><div>' +
      tabs +
      '</div><section><div class="stamp"></div>' +
      paper +
      '</section></div><div class="foot">' +
      foot +
      button('close', '返回', 'yellow', 'back') +
      '</div>',
    'mailbook',
  )
  if (answer) voicePlay(answer === 1 ? 'signoff' : 'tomorrow', 'mail')
  overlay.querySelector('.stamp').style.backgroundImage = 'url("' + (src || art.c7.src) + '")'
}
