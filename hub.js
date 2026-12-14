'use strict'
let uiBack = '',
  selling = false,
  filterSlot = -1,
  selected = 0,
  pageNo = 0,
  offer = [],
  shopTab = 'skin',
  sample = 0
const amount = (n) => `<b class="money">墨币　¥ ${n.toLocaleString()}</b>`
function pic(a) {
  if (!a) return '<i class="emptySlot">＋</i>'
  return `<i class="item" style="background-image:var(--gear);background-size:1000% 1000%;background-position:${((a.art % 10) * 100) / 9}% ${(Math.floor(a.art / 10) * 100) / 9}%"></i>`
}
function titleOf(a) {
  return a.junk ? a.name : setNames[a.set] + ' · ' + a.name
}
function typeOf(a) {
  return a.slot ? slots[a.slot] : weapons[a.type].short
}
function attrText([k, n]) {
  return attributes[k][0] + ' +' + n + (k === 'hp' ? '' : '%')
}
function prep() {
  const cards = weapons
    .map((w, i) => {
      const a = usableWeapon(i)
      const cd = outfit()
        .filter((t) => t.slot)
        .concat(a)
        .reduce((sum, t) => sum + (t.stats.find(([k]) => k === 'cd')?.[1] || 0), 0)
      return `<button data-do="weapon-${i}" class="weapon ${arm === w ? 'chosen' : ''}">
     <div><span>0${i + 1}　/　${w.style}</span>${arm === w ? icon('check') : ''}</div>${pic(a)}
     <h2>${w.name}</h2><b>${titleOf(a)}　${quality[a.q]}</b>
     <h3>E　${w.skill}　${(w.cd * (1 - Math.min(55, cd) / 100)).toFixed(1)}s</h3><p>${w.desc}</p></button>`
    })
    .join('')
  const hard = save.wins
    ? button('run-1', '极限 · 高品质', 'dark', 'bolt')
    : '<span class="tip">通关解锁极限难度</span>'
  panel(
    'prep',
    '选择武器',
    'LOADOUT   //   03 DISTRICTS',
    `
 <div class="arms">${cards}</div>
 <div class="info">主线约 10 分钟　/　36 间可探索，每战掉 1 件，交付鉴定。失败随机遗失一半。　已寄存 ${save.sealed.length} 件</div>
 <div class="foot">${button('gear', '装备库', '', 'case')}${hard}${button('run-0', '普通行动', 'yellow', 'play')}</div>`,
    'hub',
  )
}
function seals(items) {
  return `<div class="seals">${items.map(({ q }) => `<i title="${quality[q]} · 未鉴定" style="background:${rareColors[q]}">?</i>`).join('')}</div>`
}
function dropHTML() {
  const { q } = g.loot.at(-1)
  return `<div class="drop"><div><h3 style="color:${rareColors[q]}">${quality[q]}　/　未鉴定装备</h3><p class="tip">在赤日神社交付后统一鉴定</p></div>
 ${seals(g.loot)}<div class="dropInfo"><b>随身　${g.loot.length} 件</b><p class="tip">失败随机丢失一半，余下寄存</p></div></div>`
}
function pauseMenu() {
  if (g.outro > 0) return
  const sets = setNames.filter((_, i) => hasSet(i))
  const perks = g.mods
    .map((k) => mods.find((m) => m[0] === k))
    .map((m) => `<div><b>${m[1]}</b>${m[3]}</div>`)
    .join('')
  const resonate = g.pairs
    .map((n, i) => (n >= 2 ? `<div><b>${branches[i]}共鸣</b>${pairEffects[i]}</div>` : ''))
    .join('')
  panel(
    'pause',
    '行动暂停',
    `${timeStr(g.time)}  //  ${here().name}  //  ${arm.name}`,
    `
 <div class="loadbar">${save.equip.map((id, i) => `<div>${pic(item(id))}${item(id)?.name || slots[i] + '空位'}</div>`).join('')}</div>
 <div class="info">${sets.length ? '套装生效　' + sets.join(' / ') : '穿戴同系列两件可激活套装'}　　随身 ${g.loot.length} 件　/　寄存 ${save.sealed.length} 件　　战技 · ${arm.skill}</div>
 <div class="perks2">${perks + resonate || '<p class="tip">每次清场后获得一次强化。</p>'}</div>
 <div class="foot">${button('quit', '结束本局') + button('atlas', '街区地图') + button('help', '指南') + button('settings', '设置') + button('resume', '继续行动', 'yellow', 'play')}</div>`,
    'hub',
  )
}
function result() {
  const stats = [
    ['战斗时间', timeStr(g.time)],
    ['击破', g.kills],
    ['最高连击', g.top],
    ['极限闪避', g.perfect],
  ]
  const win = g.win
  const results = win
    ? `<div class="info">本局 ${g.loot.length} 件 ＋ 寄存 ${g.carried} 件　/　全部鉴定入库${g.pay ? '　墨币 +' + g.pay : ''}　　${g.hard ? '极限行动完成' : '极限已解锁　普通最佳 ' + timeStr(save.best)}</div>
 <div class="finds">${g.found
   .map((id) => {
     const a = item(id)
     return a
       ? `<button data-do="inspect-${id}">${pic(a)}<div><b style="color:${rareColors[a.q]}">${quality[a.q]} · ${a.junk ? '废品' : typeOf(a)}</b><p>${a.name}</p></div></button>`
       : '<span>已售出</span>'
   })
   .join('')}</div>`
    : `
 <div class="info">新寄存 ${g.kept.length} 件，累计 ${save.sealed.length} 件。下一次通关时一起鉴定。</div>
 <div class="line"><b>已保住</b>${g.kept.length ? seals(g.kept) : '暂无'}</div>
 <div class="line"><b>已遗失</b>${g.lost.length ? seals(g.lost) : '无'}</div>
 <p class="tip">只会损失本局随身的未鉴定装备。可在红色预警填满前冲刺，触发极限闪避。</p>`
  panel(
    'result',
    win ? '鉴定完成' : '行动中断',
    `${win ? 'VICTORY' : here().name}   //   ${g.hard ? 'OVERDRIVE' : 'NORMAL'}   //   探索 ${g.visited.size} / 36`,
    `
 <div class="statrow">${stats.map(([k, v]) => `<div><p>${k}</p><b>${v}</b></div>`).join('')}</div>
 ${results}
 <div class="foot">${button('home', '主菜单') + button('gear', '装备库', '', 'case') + button('market', '回收市场', '', 'trade') + button('play', '再来一局', 'yellow', 'retry')}</div>`,
    'hub',
    false,
  )
}

function stock() {
  return save.bag
    .filter(
      (a) =>
        (!selling || (!a.star && !save.equip.includes(a.id))) &&
        (filterSlot === -1 || filterSlot === a.slot || (filterSlot === 6 && a.junk)),
    )
    .reverse()
}
function inventory() {
  const all = stock()
  const total = Math.max(1, Math.ceil(all.length / 12))
  const index = all.findIndex((a) => a.id === selected)
  pageNo = index >= 0 ? Math.floor(index / 12) : Math.min(pageNo, total - 1)
  const list = all.slice(12 * pageNo, 12 * pageNo + 12)
  if (index < 0) selected = list[0]?.id
  const a = item(selected)
  const tabs = ['全部', ...slots, '废品']
    .map((s, i) => button('tab-' + i, s, filterSlot === i - 1 ? 'dark' : ''))
    .join('')
  const tiles = list
    .map(
      (t) => `
 <button class="cargo ${selected === t.id ? 'sel' : ''}" data-do="item-${t.id}" style="--q:${rareColors[t.q]}">
 ${pic(t)}<em>${t.junk ? '废品' : quality[t.q]}</em>${save.equip.includes(t.id) ? icon('check') : t.locked || t.star ? icon('lock') : ''}
 <b>${t.name}</b></button>`,
    )
    .join('')
  const junk = save.bag.filter((t) => t.junk && removable(t))
  const menu = `<div class="sort">${tabs}</div>
 <div class="storegrid ${selling ? 'tradegrid' : ''}">
 ${selling ? `<div class="trader"><b>阿橙　//　回收商</b><p>${a ? '铁皮也好，古董也行。只要你肯卖，我就肯收！' : '有新货再来找我！'}</p></div>` : ''}
 <div>
 <div class="cargoGrid">${tiles || `<div class="nada">${selling ? '暂无可售物品' : '本分类暂无物品'}<p>${selling ? '已穿戴与初始武器受保护' : '通关行动即可鉴定掉落'}</p></div>`}</div>
 <div class="pager">${button('prev', '‹')}<b>${pageNo + 1} / ${total}　·　共 ${all.length} 件</b>${button('next', '›')}</div>
 </div>
 <div class="specs">${a ? inspectGear(a) : `<div class="nada">寄存 ${save.sealed.length} 件<p>下次通关时统一鉴定</p></div>`}</div></div>`
  const shortcuts = selling
    ? button('bulk', '出售全部废品 ×' + junk.length, '', 'trade') +
      button('shop', '外观商城', 'yellow', 'star')
    : mode === 'loot'
      ? button('close', '返回选卡', 'yellow')
      : button('market', '回收市场', '', 'trade') + button('play', '选择武器', 'yellow', 'play')
  panel(
    selling ? 'market' : 'gear',
    selling ? '回收市场' : '装备库',
    `${selling ? 'SCRAP MARKET' : 'ARMORY'}　 //　 寄存 ${save.sealed.length} 件`,
    menu +
      `<div class="foot shelf">${amount(save.coins)}${selling ? '<span>只收已鉴定物品</span>' : button('stats', '属性总览', '', 'focus')}${shortcuts}</div>`,
    'hub store',
  )
}
function inspectGear(a) {
  const worn = save.equip.includes(a.id),
    cur = item(save.equip[a.slot]),
    s = a.set
  const affixes = a.stats.map((t, i) => `<div><b>${i ? '词条' : '主属性'}</b> ${attrText(t)}</div>`).join('')
  const comparison =
    cur && cur !== a
      ? `<p>在用　${cur.name}　/　${cur.stats.map(attrText).join('　')}</p>`
      : `<p>${worn ? '已装备　/　' + (a.slot ? slots[a.slot] : weapons[a.type].skill) : '该部位尚未穿戴装备'}</p>`
  const bonus = a.junk ? '废品　/　无套装加成' : `${setNames[s]}　${totals.sets[s]}/2　${setBonus[s]}`
  const left = a.star ? '' : button('lock-' + a.id, a.locked ? '解锁' : '锁定', '', 'lock')
  const right = selling
    ? a.locked
      ? '<b>已保护</b>'
      : button('sell-' + a.id, '出售 ¥ ' + a.price, 'yellow', 'trade')
    : worn
      ? a.star
        ? '<b>已穿戴</b>'
        : button('remove-' + a.id, '卸下')
      : button('wear-' + a.id, '立即装备', 'yellow', 'check')
  return `<div class="labelrow">${pic(a)}<div>
 <b style="color:${rareColors[a.q]}">${quality[a.q]} / ${typeOf(a)}　${a.star ? '初始武器' : '¥ ' + a.price}</b>
 <h2>${titleOf(a)}</h2></div></div>
 <div class="affix">${affixes}</div>${a.sigil ? '<div class="sigil">' + sigils[a.sigil].join('　') + '</div>' : ''}<div class="setline ${s >= 0 && hasSet(s) ? 'lit' : ''}">${bonus}</div>
 ${comparison}<div class="actions">${left}${right}</div>`
}
function summaryGear() {
  const stats = Object.keys(attributes)
    .map((k) => {
      const n = k === 'atk' || k === 'move' ? Math.round((totals[k] - 1) * 100) : totals[k]
      return `<div><b>${attributes[k][0]}</b> +${n}${k === 'hp' ? '' : '%'}</div>`
    })
    .join('')
  const bonus = setNames
    .map((s, i) => `<div class="line"><b>${s}　${totals.sets[i]}/2</b>${setBonus[i]}</div>`)
    .join('')
  panel(
    'stats',
    '装备加成',
    'STATS  //  ' + arm.name,
    `<div class="agg">${stats}</div>${bonus}<div class="info">特殊词条　${Array.from(totals.special, (k) => sigils[k][0]).join(' / ') || '无'}　（同名只生效一次）</div><div class="foot">${button('returnbag', '返回装备库', 'yellow')}</div>`,
    'wide',
  )
}
function confirmSale(list) {
  offer = list.filter(removable).map((a) => a.id)
  if (!offer.length) return toast('暂无可售废品')
  const label = offer.length > 1 ? '全部未锁定的闲置废品' : titleOf(item(offer[0]))
  panel(
    'confirmSell',
    '确认交易',
    'SCRAP MARKET',
    `<div class="line">${label}　× ${offer.length}　　+ ${amount(offer.reduce((v, i) => v + item(i).price, 0))}</div>
 <p class="info">出售后无法赎回。</p><div class="foot">${button('returnbag', '再想想') + button('cash', '确认出售', 'yellow', 'trade')}</div>`,
  )
}
function openBag(trade = false, id = null) {
  uiBack = screenName
  selling = trade
  filterSlot = -1
  pageNo = 0
  selected = id
  inventory()
}

function shop() {
  const skin = shopTab === 'skin',
    choices = skin ? skins : trails
  const list = choices
    .map(([name, cost, col], i) => {
      const value = skin && col ? 'rgb(' + col.join(',') + ')' : col || arm.color
      const label = save[shopTab] === i ? '使用中' : save.owned[shopTab].includes(i) ? '已拥有' : '¥ ' + cost
      return `<button class="merch ${sample === i ? 'sel' : ''}" data-do="preview-${i}"><i style="background:${i === 0 && skin ? blue : value}"></i>${name}<span>${label}</span></button>`
    })
    .join('')
  const use =
    save[shopTab] === sample
      ? '正在使用'
      : save.owned[shopTab].includes(sample)
        ? '立即使用'
        : '购买并使用　¥ ' + choices[sample][1]
  panel(
    'shop',
    '外观商城',
    'STREET COUTURE  //  ' + (skin ? 'SKINS' : 'EFFECTS'),
    `
 <div class="showroom"><div class="preview"><canvas width="566" height="440" id="sample"></canvas>
 <b>凛　/　${choices[sample][0]}</b></div>
 <div><div class="row">${button('skins', '角色配色', skin ? 'dark' : '', 'case') + button('effectsFX', '技能特效', skin ? '' : 'dark', 'star')}</div>
 <div class="goods">${list}</div></div></div>
 <div class="foot shelf">${amount(save.coins)}<span>仅改变战斗外观</span>${button('market', '回收市场') + button('buy', use, 'yellow', 'check')}</div>`,
    'hub',
  )
  const im = jacket(frames[arm.art ? arm.art + '0' : 'stance0'].im, skin ? sample : save.skin)
  const trail = skin ? save.trail : sample
  const d = document.querySelector('#sample').getContext('2d')
  const color = trails[trail][2] || arm.color
  const scale = Math.min(350 / im.height, 411 / im.width)
  const w = im.width * scale,
    h = im.height * scale
  const renderSample = (t) => {
    if (!d.canvas.isConnected) return
    d.clearRect(0, 0, 566, 440)
    d.drawImage(im, 283 - w / 2, 388 - h + Math.sin(t / 270) * 4, w, h)
    for (let i = 0; i < 3; i++) {
      d.save()
      d.translate(280, 282)
      d.rotate(-0.31)
      d.lineWidth = 6 - i * 1.5
      d.strokeStyle = i === 1 ? 'white' : color
      d.beginPath()
      d.ellipse(0, 0, 246 + 9 * i, 72 + 4 * i, 0, 0.08, 2.96)
      d.stroke()
      d.restore()
    }
    for (let i = 0; i < 34; i++) {
      const f = (i * 0.717 + t / 1660) % 1
      d.save()
      d.translate(
        283 + (185 + 45 * Math.sin(i * 6)) * (i % 2 ? -1 : 1) + 49 * Math.sin(f * 8 + i),
        423 - 426 * f,
      )
      d.globalAlpha = Math.sin(Math.PI * f)
      d.rotate(f * 5 + i)
      d.fillStyle = trail === 4 ? [yellow, cyan, '#ff78b5', '#bd79ff'][i % 4] : color
      const shape = [
        'M-11 0L0 -3L8 0L0 3Z',
        'M-11 0Q-2 -10 9 -5L6 0L9 5Q-2 10 -11 0',
        'M-14 0L-3 -3L0 -10L3 -3L14 0L3 3L0 10L-3 3Z',
        'M-13 0L0 -5L9 0L0 5Z',
      ]
      d.fill(new Path2D(shape[trail === 4 ? 2 : trail]))
      d.restore()
    }
    requestAnimationFrame(renderSample)
  }
  requestAnimationFrame(renderSample)
}
function buy() {
  const list = shopTab === 'skin' ? skins : trails
  if (save[shopTab] === sample) return
  const price = list[sample][1]
  if (!save.owned[shopTab].includes(sample)) {
    if (save.coins < price) return toast('还差 ¥ ' + (price - save.coins) + '，可去回收市场出售装备')
    save.coins -= price
    save.owned[shopTab].push(sample)
  }
  save[shopTab] = sample
  persist()
  sfx('loot')
  shop()
  toast('已使用 · ' + list[sample][0])
}
function hubAction(k, i) {
  switch (k) {
    case 'abort':
      bankLoot(false)
      g.win = false
      g.end = true
      persist()
      switchMode('result')
      result()
      break
    case 'weapon':
      wear(usableWeapon(i))
      prep()
      break
    case 'gear':
      openBag()
      break
    case 'market':
      openBag(true)
      break
    case 'inspect':
      openBag(false, i)
      break
    case 'item':
      selected = i
      inventory()
      break
    case 'tab':
      filterSlot = i - 1
      selected = null
      pageNo = 0
      inventory()
      break
    case 'prev':
    case 'next':
      pageNo = clamp(pageNo + (k === 'next' ? 1 : -1), 0, Math.max(0, Math.ceil(stock().length / 12) - 1))
      selected = null
      inventory()
      break
    case 'remove': {
      const a = item(i),
        prev = hpMax()
      if (a.slot) save.equip[a.slot] = null
      else wear(save.bag.find((t) => t.star && t.type === a.type))
      refreshGear()
      if (mode === 'loot') p.hp = clamp(p.hp + hpMax() - prev, 1, hpMax())
      persist()
      inventory()
      break
    }
    case 'wear': {
      const prev = hpMax()
      wear(item(i))
      if (mode === 'loot') p.hp = clamp(p.hp + hpMax() - prev, 1, hpMax())
      sfx('loot')
      inventory()
      break
    }
    case 'stats':
      summaryGear()
      break
    case 'lock':
      item(i).locked = !item(i).locked
      persist()
      inventory()
      break
    case 'sell':
      confirmSale([item(i)])
      break
    case 'bulk':
      confirmSale(save.bag.filter((a) => a.junk))
      break
    case 'cash': {
      const sum = sellItems(offer)
      offer = []
      inventory()
      sfx('loot')
      toast('交易完成　+ ¥ ' + sum)
      break
    }
    case 'returnbag':
      inventory()
      break
    case 'shop':
    case 'skins':
    case 'effectsFX':
      shopTab = k === 'effectsFX' ? 'trail' : 'skin'
      sample = save[shopTab]
      shop()
      break
    case 'preview':
      sample = i
      shop()
      break
    case 'buy':
      buy()
      break
    default:
      return false
  }
  return true
}

function fieldGuide() {
  const notes = Object.fromEntries(Object.entries(tactics).map(([k, v]) => [k, v[1]]))
  const cards = Object.keys(notes)
    .map(
      (k) =>
        `<div><canvas data-foe="${k}" width="110" height="102"></canvas><section><b>${enemyTitles[k]}</b><p>${notes[k]}</p></section></div>`,
    )
    .join('')
  panel(
    'manual',
    '敌人图鉴',
    'WANTED  //  12',
    `<div class="foebook">${cards}</div><div class="foot">${button('help', '战斗指南', 'yellow', 'back')}</div>`,
    'hub',
  )
  for (const tile of document.querySelectorAll('[data-foe]')) {
    const k = tile.dataset.foe
    const key =
      k === 'B' ? 9 : k === 'm' ? 6 : k === 'd' ? null : k === 'e' ? 7 : newMobCel({ kind: k, ai: 'walk' })
    const d = tile.getContext('2d')
    if (k === 'd') {
      d.translate(55, 51)
      for (const s of [1, -1]) {
        d.save()
        d.scale(s, 1)
        d.fillStyle = ink
        d.fill(new Path2D('M8 0L35 -22L52 -22L46 -13L42 -13L33 24L24 13Z'))
        d.fillStyle = red
        d.fill(new Path2D('M10 -2L37 -19L47 -19L25 -6L34 19L22 11Z'))
        d.restore()
      }
      for (const [r, color] of [
        [23, ink],
        [19, '#59586f'],
        [14, ink],
        [10, red],
        [5, white],
      ]) {
        d.fillStyle = color
        d.beginPath()
        d.arc(0, 0, r, 0, 2 * Math.PI)
        d.fill()
      }
    } else {
      const source = frames[key].im
      const scale = Math.min(102 / source.width, 96 / source.height)
      const w = scale * source.width,
        h = scale * source.height
      d.drawImage(source, (110 - w) / 2, (102 - h) / 2, w, h)
    }
  }
}
