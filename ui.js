'use strict'
const $ = (s) => document.querySelector(s),
  stage = $('#stage'),
  overlay = $('#overlay'),
  toolsBar = $('#tools'),
  home = $('#home'),
  touch = $('#touch')
const paths = {
  mail: 'M2 4H22V20H2ZM2 5L12 13L22 5M2 20L9 11M22 20L15 11',
  atlas: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  trade: 'M2 9L6 4H18L22 9V12H2ZM4 12V21H20V12M9 21V15H15V21M9 4L8 12M15 4L16 12',
  play: 'M5 3 21 12 5 21Z',
  case: 'M3 7H21V21H3ZM8 7V4H16V7M3 12H21M10 11V14H14V11',
  book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M5 9L9 10M15 10L19 9',
  sound: 'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
  settings:
    'M9 3H15L16 6L19 6L22 11L20 13L21 16L17 20L14 19L12 22L7 20L7 17L3 16L2 11L5 9L5 6L8 6ZM15.5 12A3.5 3.5 0 1 0 8.5 12A3.5 3.5 0 1 0 15.5 12',
  full: 'M4 10V4H10M14 4H20V10M4 14V20H10M14 20H20V14',
  exit: 'M10 4V10H4M20 10H14V4M4 14H10V20M14 20V14H20',
  close: 'M5 5L19 19M5 19L19 5',
  pause: 'M8 4V20M16 4V20',
  bolt: 'M14 2 4 14H11L8 22 21 9H13Z',
  wave: 'M1 12H6L10 4L14 20L18 12H23',
  battery: 'M8 3H16V6H19V22H5V6H8ZM9 14H15M12 11V17',
  heart: 'M12 21 3 12C-2 4 7 1 12 7C17 1 26 4 21 12Z',
  focus: 'M20 12A8 8 0 1 0 4 12A8 8 0 1 0 20 12M12 1V8M12 16V23M1 12H8M16 12H23',
  burst: 'M12 2 14 9 21 5 17 12 23 15 15 16 15 23 10 17 3 21 7 14 1 10 9 10Z',
  fast: 'M3 4L10 12L3 20M12 4L19 12L12 20',
  dash: 'M1 8H9M3 12H6M1 16H8M8 20L16 4H22L14 20Z',
  clock: 'M21 12A9 9 0 1 0 3 12A9 9 0 1 0 21 12M12 6V12L17 15',
  shield: 'M12 2 21 6 19 16 12 22 5 16 3 6Z M8 12L11 15L16 9',
  star: 'M12 2 16 9 22 12 15 15 12 22 9 15 2 12 9 9ZM11 12H13',
  combo: 'M2 5H11L6 19H15M14 5H22L19 12H13L10 19H20',
  spin: 'M20 7C15 1 5 3 3 11S9 24 16 20 21 8 14 8 7 15 12 15',
  sword: 'M3 21L8 16M4 12L12 20M7 15L17 4L22 2L20 8L9 17',
  snow: 'M12 1V23M2 6L22 18M2 18L22 6M8 3L12 6L16 3M8 21L12 18L16 21',
  check: 'M3 12L9 18L21 5',
  back: 'M10 4L2 12L10 20M2 12H22',
  retry: 'M4 10A8 8 0 1 1 5 18M4 3V10H11',
  lock: 'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17',
}
function icon(k) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${k === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${k === 'pause' ? 4 : 2.2}" stroke-linecap="square" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
}
const button = (a, t, cl = '', i = '') =>
  `<button data-do="${a}" class="${cl}">${i ? icon(i) : ''}${t}</button>`
const square = (a, t, i) =>
  `<button aria-label="${t}" title="${t}" data-do="${a}" class="square">${icon(i)}</button>`
function resize() {
  document.documentElement.style.setProperty('--scale', Math.min(innerWidth / W, innerHeight / H))
}
resize()
window.addEventListener('resize', resize)
function toolbar() {
  const audio = square('mute', save.mute ? '开启声音' : '静音', save.mute ? 'mute' : 'sound')
  toolsBar.innerHTML =
    mode === 'home'
      ? (save.letters.length ? square('mail', '凛的信箱', 'mail') : '') +
        audio +
        square('settings', '设置', 'settings') +
        square(
          'full',
          document.fullscreenElement ? '退出全屏' : '全屏',
          document.fullscreenElement ? 'exit' : 'full',
        )
      : mode === 'fight'
        ? square('atlas', '街区地图 · M', 'atlas') + audio + square('pause', '暂停 · Esc', 'pause')
        : ''
}
let toastTimer
function toast(t) {
  const el = $('#notice')
  el.textContent = t
  el.className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (el.className = ''), 1660)
}
function switchMode(m) {
  if (voiceScene) voiceStop()
  resetInput()
  mode = m
  home.hidden = m !== 'home'
  overlay.hidden = m === 'home' || m === 'fight'
  touch.hidden = m !== 'fight' || !save.touch
  if (m === 'home' || m === 'fight') {
    screenName = ''
    overlay.innerHTML = ''
  }
  toolbar()
  volume()
}
function panel(name, title, en, body, cls = '', close = true) {
  if (voiceScene && name !== voiceScene) voiceStop()
  if (screenName !== name) $('#notice').classList.remove('show')
  if (mode === 'fight') switchMode('pause')
  const same = screenName === name
  screenName = name
  overlay.hidden = false
  toolsBar.hidden = true
  overlay.innerHTML = `<article class="paper ${cls}" ${same ? 'style="animation:none"' : ''}><div class="head"><h1>${title}</h1><em>${en}</em>${close ? square('close', '返回', 'close') : ''}</div>${body}</article>`
}
function closePanel() {
  if (screenName === 'manual') {
    help()
    return
  }
  if (screenName === 'stats' || screenName === 'confirmSell') {
    inventory()
    return
  }
  if (screenName === 'gear' && uiBack === 'prep') {
    prep()
    return
  }
  if (['pause', 'atlas', 'passage', 'discover', 'radio'].includes(screenName)) {
    battleScreen()
    return
  }
  if (['loot', 'result'].includes(screenName)) return
  if (mode === 'pause') {
    pauseMenu()
    return
  }
  if (mode === 'result') {
    result()
    return
  }
  if (mode === 'loot') {
    choiceScreen()
    return
  }
  toHome()
}
function toHome() {
  toolsBar.hidden = false
  switchMode('home')
}
function battleScreen() {
  toolsBar.hidden = false
  switchMode('fight')
}
function help() {
  const how = [
    ['WASD / 方向键', '移动', '左右奔跑，上下换道。靠近敌人后会自动转身瞄准。'],
    ['J / 鼠标左键', '普攻', '按住连续攻击，自动锁敌。冲刺可以取消出招。'],
    ['空格 / K', '冲刺', '两次充能。在红区即将填满时冲刺，触发极限闪避。'],
    ['E / L / 右键', '战技', '四类武器各有专属战技，出招时短暂无敌。'],
    ['R / 1 – 4', '换武器', 'R 循环切换，数字键直选。连击与战技冷却保留。'],
    ['Q / I', '逆电', '能量满后释放全屏终结技。命中和极限闪避可充能。'],
    ['E / 右键', '探索', '清场后左右走到底换房，靠近梯子或物品交互。M 查看地图。'],
    ['Tab / Esc', '暂停', '查看构筑、装备或更改设置。V 静音，F 全屏。'],
  ]
  panel(
    'help',
    '战斗指南',
    'FIELD MANUAL',
    how
      .map(
        ([k, t, d]) =>
          `<div class="line guide"><label><kbd>${k}</kbd></label><b>${t}</b><span>${d}</span></div>`,
      )
      .join('') +
      '<p class="info">每区任选一处供电，击败首领后换乘，随时可以回头。每次清场恢复 18 生命并获得 1 件未鉴定装备，最终交付时鉴定。失败随机遗失一半，余下寄存。</p><div class="foot">' +
      button('manual', '敌人图鉴', '', 'book') +
      button('close', '知道了', 'yellow', 'check') +
      '</div>',
    'wide',
  )
}
function settings() {
  let html = [
    ['music', '音乐音量'],
    ['effects', '音效音量'],
    ...(Object.keys(voiceClips).length ? [['voice', '角色语音']] : []),
  ]
    .map(
      ([k, t]) =>
        `<div class="line"><label>${t}</label><input aria-label="${t}" type="range" min="0" max="100" value="${save[k]}" data-volume="${k}"><output>${save[k]}%</output></div>`,
    )
    .join('')
  html +=
    '<div class="line"><b>凛的对话</b>' +
    button('chat', ['关闭', '仅剧情', '全部'][save.talk], save.talk ? 'on' : '') +
    '</div>'
  html += [
    ['mute', '全局静音'],
    ['shake', '画面震动'],
    ['touch', '触屏按键'],
    ['full', '全屏显示'],
  ]
    .map(([k, t]) => {
      let on = k === 'full' ? document.fullscreenElement : save[k]
      return '<div class="line"><b>' + t + '</b>' + button(k, on ? '开启' : '关闭', on ? 'on' : '') + '</div>'
    })
    .join('')
  panel(
    'settings',
    '系统设置',
    'OPTIONS',
    html +
      '<div class="tip credit">日语配音　VOICEVOX:四国めたん</div><div class="foot">' +
      button('close', '返回', 'yellow', 'back') +
      '</div>',
  )
}
const supplies = [
  ['life', '急救补给', '补给', '立刻回复 80 点生命。', 'heart', 1],
  ['power', '全功率', '补给', '将终结技能量充满。', 'bolt', 0],
  ['ticket', '加急报酬', '补给', '成功交付时额外获得 25 枚墨币。', 'trade', 2],
]
function rollChoices() {
  if (g.mods.length >= 10) {
    g.choices = supplies
    return
  }
  let pool = mods.filter((m) => !mod(m[0]) && !g.choices?.includes(m))
  if (pool.length < 3) pool = mods.filter((m) => !mod(m[0]))
  g.choices = Array.from({ length: 3 }, () => pool.splice(int(0, pool.length - 1), 1)[0])
}
function showRewards() {
  if (!g.win) {
    switchMode('result')
    sfx(g.win ? 'loot' : 'warning')
    result()
    return
  }
  switchMode('loot')
  sfx('loot')
  rollChoices()
  choiceScreen()
}
function choiceScreen() {
  const cards = g.choices
    .map(
      ([k, t, cat, d, i, s], j) =>
        `<button data-do="pick-${j}" class="card s${s}"><div class="badge"><span>${cat}${g.choices === supplies ? '' : '　' + Math.min(2, g.pairs[s]) + '/2'}</span><kbd>${j + 1}</kbd></div><div class="glyph">${icon(i)}</div><h2>${t}</h2><p>${d}</p><aside class="${g.pairs[s] ? 'lit' : ''}">${g.choices === supplies ? '强化已满，补给可额外领取' : (g.pairs[s] === 0 ? '凑齐两张' : g.pairs[s] === 1 ? '激活' : '已激活') + '　' + pairEffects[s]}</aside></button>`,
    )
    .join('')
  panel(
    'loot',
    g.choices === supplies ? '选取补给' : '选取强化',
    here().name + '  //  AREA CLEAR',
    dropHTML() +
      '<div class="choice">' +
      cards +
      '</div><div class="foot"><span>生命 ' +
      p.hp +
      ' / ' +
      hpMax() +
      (p.hp === hpMax() ? '　已满' : '　+' + Math.min(18, hpMax() - p.hp)) +
      '</span>' +
      button('gear', '装备库', '', 'case') +
      (g.choices === supplies
        ? ''
        : g.rerolls
          ? button('reroll', '重抽 ×' + g.rerolls, '', 'retry')
          : '<span>重抽已用尽</span>') +
      '</div>',
    'reward',
    false,
  )
}
function choose(j) {
  const m = g.choices[j][0]
  if (g.choices !== supplies) g.mods.push(m)
  sfx('start')
  freeRoom()
  if (m === 'life') heal(80)
  if (m === 'power') energy(100)
  if (m === 'ticket') g.pay = (g.pay || 0) + 25
  if (m === 'drain') energy(35)
  if (m === 'vamp') heal(22)
}
function act(a) {
  const [k, v] = a.split('-'),
    i = +v
  sfx('click')
  if (worldAction(k, i) || hubAction(k, i)) return
  switch (k) {
    case 'play':
      prep()
      break
    case 'run':
      save.hard = !!i
      persist()
      startRun()
      sfx('start')
      break
    case 'home':
      toHome()
      break
    case 'close':
      closePanel()
      break
    case 'resume':
      battleScreen()
      break
    case 'quit':
      panel(
        'quit',
        '结束本局？',
        'ABORT',
        '<p>本局强化与进度将丢失。主动撤退也会随机丢失本局一半未鉴定装备，其余寄存至下次胜利。</p><div class="foot">' +
          button('abort', '结束本局') +
          button('close', '返回', 'yellow') +
          '</div>',
      )
      break
    case 'pause':
      pauseMenu()
      break
    case 'settings':
      settings()
      break
    case 'manual':
      fieldGuide()
      break
    case 'help':
      help()
      break
    case 'pick':
      choose(i)
      break
    case 'reroll':
      if (g.rerolls > 0 && g.choices !== supplies) {
        g.rerolls--
        rollChoices()
        choiceScreen()
      }
      break
    case 'mute':
    case 'shake':
    case 'touch':
      save[k] = !save[k]
      persist()
      volume()
      if (screenName === 'settings') settings()
      else toolbar()
      break
    case 'full':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
      )?.catch(() => toast('当前浏览器不支持全屏'))
      break
  }
}
document.addEventListener('fullscreenchange', () => {
  if (screenName === 'settings') settings()
  else toolbar()
})
document.addEventListener('pointerover', (e) => {
  const b = e.target.closest('button')
  if (b && !b.contains(e.relatedTarget)) sfx('hover')
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (b) act(b.dataset.do)
})
document.addEventListener('input', (e) => {
  const k = e.target.dataset.volume
  if (k) {
    save[k] = Number(e.target.value)
    e.target.nextElementSibling.textContent = save[k] + '%'
    if (save[k]) {
      save.mute = false
      const b = overlay.querySelector('[data-do="mute"]')
      if (b) {
        b.textContent = '关闭'
        b.classList.remove('on')
      }
    }
    persist()
    volume()
  }
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
const actionKeys = {
  KeyR: 'switch',
  KeyJ: 'attack',
  Space: 'dash',
  KeyK: 'dash',
  ShiftLeft: 'dash',
  KeyE: 'spin',
  KeyL: 'spin',
  KeyQ: 'ult',
  KeyI: 'ult',
}
window.addEventListener('keydown', (e) => {
  if (!loadedReady || e.ctrlKey || e.altKey || e.metaKey) return
  audioStart()
  const k = e.code
  if (mode !== 'fight') {
    if (k === 'Tab' && screenName !== 'pause') {
      e.preventDefault()
      const list = Array.from((overlay.hidden ? stage : overlay).querySelectorAll('button,input')).filter(
        (x) => x.offsetWidth > 0,
      )
      if (list.length) {
        const idx = list.indexOf(document.activeElement)
        list[(idx + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus()
      }
      return
    }
    if ((k === 'Enter' || k === 'Space') && document.activeElement.matches('button:focus-visible')) return
  }
  if (['Tab', 'Space', 'Escape', 'Enter'].includes(k) || mode === 'fight') e.preventDefault()
  if (e.repeat) return
  if (k === 'Escape' || (k === 'Tab' && mode !== 'home')) {
    if (screenName) closePanel()
    else if (mode === 'fight') pauseMenu()
    return
  }
  if (k === 'KeyM' && (mode === 'fight' || screenName === 'atlas' || screenName === 'pause')) {
    if (screenName === 'atlas') battleScreen()
    else if (!g.outro) drawMap()
    return
  }
  if (k === 'KeyV') {
    act('mute')
    return
  }
  if (k === 'KeyF') {
    act('full')
    return
  }
  if (screenName) {
    if (screenName === 'radio' && /^Digit[12]$/.test(k)) act('lead-' + (k === 'Digit1' ? 0 : 1))
    else if (screenName === 'loot') {
      if (/^Digit[123]$/.test(k)) choose(Number(k.slice(-1)) - 1)
      else if (k === 'KeyR') act('reroll')
    } else if (k === 'Enter') {
      if (screenName === 'passage') act('pass')
      else if (screenName === 'discover' && here().secret) act('resume')
      else if (screenName === 'result') act('play')
      else if (screenName === 'prep') act('run-0')
      else closePanel()
    }
    return
  }
  if (mode === 'home') {
    if (k === 'Enter' || k === 'Space') act('play')
    return
  }
  if (mode === 'fight') {
    if (/^Digit[1234]$/.test(k)) press('switch', Number(k.at(-1)) - 1)
    input.keys.add(k)
    if (actionKeys[k]) press(actionKeys[k])
  }
})
window.addEventListener('keyup', (e) => input.keys.delete(e.code))
let stickId = null
function updateStick(e) {
  const r = $('#joystick').getBoundingClientRect(),
    x = (e.clientX - r.left - r.width / 2) / (r.width * 0.32),
    y = (e.clientY - r.top - r.height / 2) / (r.height * 0.32)
  const l = Math.max(length(x, y), 1)
  input.axis = [x / l, y / l]
  $('#joystick i').style.translate = (x / l) * 57 + 'px ' + (y / l) * 57 + 'px'
}
window.addEventListener('pointerdown', (e) => {
  audioStart()
  if (mode !== 'fight') return
  if (e.target.closest('#joystick')) {
    stickId = e.pointerId
    updateStick(e)
    return
  }
  const touchKey = e.target.closest('[data-key]')?.dataset.key
  if (!touchKey && e.target !== canvas) return
  const a = touchKey || (e.button === 2 ? 'spin' : 'attack')
  press(a)
  if (a === 'attack') {
    input.held = true
    input.pointerId = e.pointerId
  }
})
window.addEventListener('pointermove', (e) => {
  if (mode === 'home' && !screenName)
    $('#poster').style.translate =
      (0.5 - e.clientX / innerWidth) * 11 + 'px ' + (0.5 - e.clientY / innerHeight) * 7 + 'px'
  if (e.pointerId === stickId) updateStick(e)
})
function release(e) {
  if (stickId === e.pointerId) {
    stickId = null
    input.axis = [0, 0]
    $('#joystick i').style.translate = '0 0'
  }
  if (e.pointerId === input.pointerId) input.held = false
}
window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)
function blurGame() {
  if (g && mode === 'fight') persist()
  resetInput()
  if (mode === 'fight' && g.outro <= 0) pauseMenu()
}
window.addEventListener('blur', blurGame)
window.addEventListener('pagehide', () => {
  if (g && mode === 'fight') persist()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blurGame()
  volume()
})
let last = 0,
  loadedReady = false
function frame(now) {
  let dt = clamp((now - last) / 1000, 0, 0.05)
  last = now
  if (mode === 'fight') {
    while (dt > 0 && mode === 'fight') {
      const step = Math.min(dt, 1 / 90)
      update(step)
      dt -= step
    }
    if (mode === 'fight') {
      render()
      if (save.touch) {
        $('#swap').textContent = '换 · ' + arm.short
        touch.classList.toggle('roam', g.roam)
        $('#ability').textContent = g.roam ? '交互' : p.skill > 0 ? p.skill.toFixed(1) : '战技'
        $('#ability').hidden = g.roam && !nearby()
        $('#rush').textContent = '冲刺·' + Math.floor(p.charge)
        $('#super').textContent = p.energy >= 100 ? '逆电' : Math.floor(p.energy) + '%'
      }
    }
  }
  requestAnimationFrame(frame)
}
async function boot() {
  document.querySelectorAll('[data-icon]').forEach((n) => (n.innerHTML = icon(n.dataset.icon)))
  touch.innerHTML =
    '<div id="joystick"><i></i></div><b id="swap" data-key="switch">换装</b><b id="rush" data-key="dash">冲刺</b><b id="ability" data-key="spin">战技</b><b id="super" data-key="ult">逆电</b><b id="strike" data-key="attack">普攻</b>'
  $('#embers').innerHTML = Array.from(
    { length: 29 },
    (_, i) =>
      `<i style="left:${rand(0, 110)}%;top:${rand(0, 110)}%;width:${rand(8, 43)}px;height:${rand(4, 19)}px;--c:${[yellow, ink, white, blue][i % 4]};--d:-${rand(0, 6)}s;--t:${rand(1.6, 4)}s"></i>`,
  ).join('')
  await loadArt()
  for (const key of ['gear', 'vendor']) stage.style.setProperty('--' + key, 'url("' + art[key].src + '")')
  persist()
  $('#poster').style.backgroundImage = 'url("' + art.cover.src + '")'
  await $('#brand img').decode()
  $('#loading').hidden = true
  toHome()
  loadedReady = true
  requestAnimationFrame(frame)
}
boot().catch((e) => {
  $('#loading').innerHTML = '素材读取失败，请重新打开游戏文件'
  console.error(e)
})
