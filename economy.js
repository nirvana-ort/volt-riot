'use strict'
// The bag holds instances. Seals store only rarity until a successful extraction.
const weapons = [
  {
    name: '脉冲太刀',
    short: '太刀',
    art: '',
    skill: '回旋斩',
    style: '突进 / 群攻',
    desc: '四段追斩，末段穿扫身后。战技可移动，连续四次环斩。',
    speed: [0.192, 0.18, 0.206, 0.302],
    reach: 208,
    lung: 49,
    cd: 4.5,
    color: cyan,
  },
  {
    name: '爆燃拳铠',
    short: '拳铠',
    art: 'fist',
    skill: '彗星连打',
    style: '贴身 / 连击',
    desc: '短距连拳，连击越高伤害越高。战技向前突进，打出七连拳。',
    speed: [0.135, 0.135, 0.145, 0.19],
    reach: 167,
    lung: 65,
    cd: 3.7,
    color: '#ff7623',
  },
  {
    name: '星轨飞环',
    short: '飞环',
    art: 'halo',
    skill: '星轨牢笼',
    style: '远程 / 弹射',
    desc: '自动瞄准，弹向附近另两名敌人。战技锁定目标区域，持续六次脉冲。',
    speed: [0.26, 0.23, 0.24, 0.31],
    reach: 620,
    lung: 0,
    cd: 5.4,
    color: '#52ffbb',
  },
  {
    name: '逆重力锤',
    short: '重锤',
    art: 'maul',
    skill: '地壳崩解',
    style: '重击 / 破防',
    desc: '大范围重砸，无视盾卫减伤。战技跃起震地，打断非首领并眩晕。',
    speed: [0.35, 0.375, 0.415, 0.5],
    reach: 267,
    lung: 55,
    cd: 5,
    color: '#bd79ff',
  },
]
const attributes = {
  atk: ['伤害', 5],
  hp: ['生命', 13],
  move: ['移速', 7],
  crit: ['暴击率', 5],
  cd: ['战技冷却缩减', 6],
  armor: ['减伤', 4],
  speed: ['攻速', 6],
  power: ['战技伤害', 10],
  charge: ['闪避充能', 9],
  gain: ['能量获取', 10],
  fin: ['终结伤害', 12],
  fatal: ['暴击伤害', 12],
}
const sigils = {
  mark: ['斩灭', '目标生命低于 30% 时增伤 28%'],
  charge: ['超载', '满能量时，直接命中增伤 22%'],
  shield: ['保险', '每场首次濒死时保留 1 生命，免伤 2 秒'],
  reset: ['回响', '极限闪避后立即刷新战技'],
  rush: ['狂飙', '冲刺后的 1.8 秒内，额外增加 20% 攻速'],
  heat: ['灼心', '生命低于一半时，额外增加 25% 暴击率'],
  burst: ['共振', '战技释放后返还 12 点能量'],
  spark: ['落雷', '第 4 段普攻命中后，追加一道 88 点落雷'],
}
const powered = (k) => totals.special.has(k)
const baseAttr = ['atk', 'hp', 'move', 'armor', 'power', 'crit']
const bases = [
  ['弧光', '噬焰', '断秒', '烈电', '拳鬼', '零拍', '浮雷', '绯月', '星轨', '天鸣', '炽星', '坠时'],
  ['雷池', '罗刹', '永昼', '雨燕', '饕餮', '流沙'],
  ['追电', '烬行', '飞隼', '逐光', '业火', '踏雪'],
  ['云层', '逆火', '流星', '残响', '朱雀', '摆渡'],
  ['极光', '深红', '时之泪', '暴雨', '炽心', '昼星'],
  ['紫电', '阎罗', '初刻', '雷暴', '赤潮', '无界'],
]
const scraps = [
  '弯曲的尺子 塑料模型 晒衣杆 退役拳套 拆线手套 蒸汽手套 豁口飞盘 瓶盖 掉漆光碟 生锈镇纸 橡皮玩具 裂纹石锤',
  '报废灯泡 废旧电池 不响的闹钟 故障收音机 生锈螺丝 烧焦电容 旧磁带 残缺芯片',
  '纸板木屐 漏水雨靴 磨穿的鞋 过期鞋垫 失踪的左鞋 打结鞋带 错码拖鞋 泡水跑鞋',
  '破洞风衣 湿报纸 旧雨披 褪色队服 纸质披风 补丁夹克 丢扣子大衣 沾墨围裙',
  '过期车票 断弦吊坠 拉环项链 接头失灵的耳机 缺角吊牌 空白工牌 坏掉的怀表 塑料哨子',
  '弯曲钥匙圈 罐头拉环 漆皮指套 松动螺帽 褪色彩戒 无主垫圈 折断的发箍 铁丝圈',
].map((s) => s.split(' '))
const iconNames = [...bases.flat(), ...scraps.flat()]
function makeItem(slot, idx, q, junk = false, starter = false) {
  const type = slot === 0 ? Math.floor((idx % 12) / 3) : 0
  const set = junk ? -1 : idx % 3
  const name = (junk ? scraps : bases)[slot][idx]
  const primary = baseAttr[slot]
  const main = Math.max(1, Math.round(attributes[primary][1] * (junk ? 0.22 : [0.8, 1.25, 1.75, 2.4][q])))
  const stats = [[primary, main]]
  const pool = Object.keys(attributes).filter((k) => k !== primary)
  const n = junk ? 1 : 1 + Math.floor((q + 1) / 2)
  for (let i = 0; i < n; i++) {
    const k = pool.splice(int(0, pool.length - 1), 1)[0]
    stats.push([
      k,
      Math.max(1, Math.round(attributes[k][1] * (junk ? 0.13 : (0.62 + 0.115 * q) * rand(0.6, 1.21)))),
    ])
  }
  const art = iconNames.indexOf(name)
  const item = {
    id: ++save.serial,
    slot,
    type,
    name,
    star: starter,
    q,
    set,
    art,
    stats,
    junk,
    locked: false,
    price: starter ? 0 : Math.round((junk ? [9, 14, 24, 42] : [17, 28, 54, 101])[q] * rand(0.88, 1.17)),
  }
  if (!junk && q >= 2) item.sigil = pick(Object.keys(sigils))
  save.bag.push(item)
  return item
}
function item(id) {
  return save.bag.find((a) => a.id === id)
}
const outfit = () => save.equip.map(item).filter(Boolean)
const gearStats = () => totals
const hpMax = () => 120 + totals.hp
const hasSet = (s) => totals.sets[s] >= 2
let totals, arm
function refreshGear() {
  const val = Object.fromEntries(Object.keys(attributes).map((k) => [k, 0]))
  val.sets = [0, 0, 0]
  val.special = new Set()
  for (const a of outfit()) {
    if (a.sigil) val.special.add(a.sigil)
    if (a.set >= 0) val.sets[a.set]++
    for (const [k, n] of a.stats) val[k] += n
  }
  val.atk = 1 + val.atk / 100
  val.move = 1 + val.move / 100
  val.armor = Math.min(50, val.armor)
  val.cd = Math.min(55, val.cd)
  totals = val
  arm = weapons[item(save.equip[0]).type]
}
function wear(a) {
  if (!a) return
  save.equip[a.slot] = a.id
  if (!a.slot) save.loadout[a.type] = a.id
  refreshGear()
  persist()
}
function usableWeapon(i) {
  return item(save.loadout[i]) || save.bag.find((a) => a.star && a.type === i)
}
function removable(a) {
  return !!a && !a.star && !a.locked && !save.equip.includes(a.id)
}
function sellItems(ids) {
  const chosen = new Set(ids),
    sale = save.bag.filter((a) => chosen.has(a.id) && removable(a))
  const n = sale.reduce((t, a) => t + a.price, 0)
  if (!n) return 0
  save.bag = save.bag.filter((a) => !sale.includes(a))
  save.loadout = weapons.map((_, i) => usableWeapon(i).id)
  save.coins += n
  persist()
  return n
}
function rollQuality() {
  const v = Math.random() + g.room * 0.024 + (g.hard ? 0.115 : 0)
  return g.room === FINAL || v > 1.1 ? 3 : v > 0.84 ? 2 : v > 0.53 ? 1 : 0
}
function appraise(drop) {
  const q = drop.q,
    junk = Math.random() < [0.73, 0.46, 0.19, 0][q]
  const slot = pick([0, 0, 1, 2, 3, 4, 5])
  return makeItem(slot, int(0, (junk ? scraps : bases)[slot].length - 1), q, junk).id
}
function recoverSeals(drops) {
  const copy = drops.slice()
  const lost = []
  for (let i = 0; i < Math.floor(drops.length / 2); i++) lost.push(copy.splice(int(0, copy.length - 1), 1)[0])
  save.sealed.push(...copy)
  save.inFlight = []
  return { lost, kept: copy }
}
function bankLoot(win) {
  if (win) {
    g.carried = save.sealed.length
    g.found = [...g.loot, ...save.sealed].map(appraise)
    save.inFlight = []
    save.sealed = []
  } else Object.assign(g, recoverSeals(g.loot))
}
const skins = [
  ['原点蓝', 0, null],
  ['海盐薄荷', 100, [26, 224, 166]],
  ['绯红逆流', 185, [248, 33, 85]],
  ['紫夜星云', 250, [161, 61, 255]],
  ['日冕金', 390, [255, 171, 18]],
]
const trails = [
  ['原装电弧', 0, null],
  ['樱花飞舞', 110, '#ff78b5'],
  ['苍绿星芒', 160, '#56ffa3'],
  ['熔核火花', 210, '#ff731d'],
  ['极光棱镜', 350, '#cc92ff'],
]
function effectColor() {
  return trails[save.trail][2] || arm.color
}
function loadBag() {
  if (!Array.isArray(save.bag)) {
    const old = save.equip.slice()
    save.legacyBest = save.best
    save.best = 0
    Object.assign(save, {
      version: 2,
      serial: 0,
      coins: 0,
      bag: [],
      equip: Array(6).fill(null),
      sealed: [],
      inFlight: [],
      skin: 0,
      trail: 0,
      owned: { skin: [0], trail: [0] },
      loadout: [],
    })
    save.levels.forEach((q, i) => {
      if (q < 0) return
      const a = makeItem(i % 3, Math.floor(i / 3), q, false, i === 0 && q === 0)
      if (old.includes(i)) save.equip[a.slot] = a.id
    })
    if (!save.bag.some((a) => a.star)) makeItem(0, 0, 0, false, true)
    for (let i = 1; i <= 3; i++) makeItem(0, i * 3 + (i % 3), 0, false, true)
    save.loadout = weapons.map((_, i) => usableWeapon(i).id)
    save.loadout[0] = save.equip[0]
    delete save.levels
  }
  for (const a of save.bag) a.art = iconNames.indexOf(a.name)
  save.version = 5
  if (save.inFlight.length) recoverSeals(save.inFlight)
  refreshGear()
}
loadBag()
