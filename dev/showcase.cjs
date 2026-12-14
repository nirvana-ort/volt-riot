// Record all animations through the same offline game. Intro, rooftop, neon bridge, boss.
const fs = require('node:fs'),
  { spawn, execFileSync } = require('node:child_process'),
  { once } = require('node:events'),
  open = require('./check.cjs')
const ff = 'dev/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const dry = process.argv.includes('dry')
;(async () => {
  const { browser, page } = await open()
  try {
    await page.waitForTimeout(600)
    await page.evaluate(() => {
      window.requestAnimationFrame = () => {}
      window.idx = 0
      window.off = new OfflineAudioContext(1, 48000 * 98, 48000)
      window.AudioContext = class {
        constructor() {
          return new Proxy(off, {
            get(t, k) {
              if (k === 'currentTime') return idx / 60
              const v = t[k]
              return typeof v === 'function' ? v.bind(t) : v
            },
          })
        }
      }
      audioStart()
      clearInterval(musicTimer)
      window.cueTimes = []
      // Record Web Audio against frame time. Mix each actual dubbed take at its cue frame.
      window.voicePlay = (id, panel) => {
        if (
          !save.mute &&
          voiceClips[id] &&
          [
            'foot',
            'relief',
            'power',
            'boss',
            'in14',
            'empty',
            'in28',
            'in29',
            'bossF',
            'in27',
            'last',
          ].includes(id)
        )
          cueTimes.push([idx, id])
      }
      window.seed = 12677
      Math.random = () => (window.seed = (window.seed * 16807) % 2147483647) / 2147483647
      window.roll = (recording) => {
        const e = nearest(),
          d = e ? Math.max(1, dist(p, e)) : 0
        input.axis = d > arm.reach * 0.72 ? [(e.x - p.x) / d, ((e.y - p.y) * 1.65) / d] : [0, 0]
        if (g.quiet && idx >= 201 && idx < 235) input.axis = [1, 0]
        input.held = !!e
        if (e && !p.spin && p.skill <= 0 && d < (arm.art === 'halo' ? 590 : 290) && g.age > 2.37)
          press('spin')
        if (e && p.energy >= 100 && g.age > 4.5) press('ult')
        const risk =
          g.enemies.some((a) => a.ai === 'wind' && a.t < 0.19 && inZone(a, p)) ||
          g.shots.some((s) => s.wait < 0.19 && inMark(s, p))
        if (risk && !p.inv) press('dash')
        for (let j = 0; j < 2 && mode === 'fight'; j++) update(1 / 120)
        if (mode === 'fight' && recording) render()
      }
    })
    let child
    if (!dry)
      child = spawn(
        ff,
        [
          '-loglevel',
          'error',
          '-y',
          '-r',
          '60',
          '-f',
          'image2pipe',
          '-c:v',
          'mjpeg',
          '-i',
          '-',
          '-an',
          '-pix_fmt',
          'yuv420p',
          '-vcodec',
          'libx264',
          '-crf',
          '19',
          '-preset',
          'veryfast',
          '-threads',
          '5',
          'dev/highlights.mp4',
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      )
    async function feed(jpeg) {
      if (!dry && !child.stdin.write(jpeg)) await once(child.stdin, 'drain')
    }
    async function still(n) {
      await page.waitForTimeout(290)
      const buf = await page.screenshot({ type: 'jpeg', quality: 97 })
      for (let j = 0; j < n; j++) await feed(buf)
      await page.evaluate((n) => {
        for (let j = 0; j < n; j++) {
          sequence()
          idx++
        }
      }, n)
    }

    async function roam(n, action, show = true) {
      for (let j = 0; j < n; j += 15) {
        const pack = await page.evaluate(
          ({ amount, action, show, dry }) => {
            const frames = []
            for (let i = 0; i < amount; i++) {
              const t = window.goal
              input.held = action === 'attack'
              input.axis =
                action === 'walk' && g.place === t.from
                  ? [sideOf(t) || (Math.abs(t.x - p.x) > 5 ? Math.sign(t.x - p.x) : 0), 0]
                  : [0, 0]
              if (mode === 'fight') {
                update(1 / 120)
                if (mode === 'fight') update(1 / 120)
              }
              if (show) {
                render()
                if (!dry) frames.push(canvas.toDataURL('image/jpeg', 0.94).split(',')[1])
                sequence()
                idx++
              }
            }
            return frames
          },
          { amount: Math.min(15, n - j), action, show, dry },
        )
        for (const f of pack) await feed(Buffer.from(f, 'base64'))
      }
    }
    async function walkTo(target, show, type = 'gate', hold = 0) {
      const [count, side] = await page.evaluate(
        ({ target, type }) => {
          const l =
            type === 'gate'
              ? here().links.find((l) => l.to === target)
              : points().find((l) => l.type === type)
          if (!g.roam || !l) throw Error('no link ' + g.place + ' to ' + target)
          window.goal = { ...l, from: g.place }
          return [Math.ceil((Math.abs(l.x - p.x) / (462 * gearStats().move)) * 60) + 3, sideOf(l)]
        },
        { target, type },
      )
      if (hold) await roam(hold, 'stand', show)
      await roam(side ? count : Math.max(count, 27), 'walk', show)
      if (!side) {
        await page.evaluate(() => {
          input.axis = [0, 0]
          press('spin')
        })
        await roam(type === 'gate' ? 49 : 2, 'stand', show)
      }
      if (type === 'deliver') {
        await still(100)
        await page.evaluate(() => act('pass'))
      } else if (target >= 0 && (await page.evaluate(() => g.place)) !== target)
        throw Error('Failed travel to ' + target)
    }
    let hidden = false
    async function wallScene() {
      if (hidden) return
      const found = await page.evaluate(() => {
        const w = g.walls[g.place]
        if (!w) return
        window.goal = { ...w.door, from: g.place }
        return [g.place, w.door.to, Math.ceil((Math.abs(w.door.x - p.x) / (462 * gearStats().move)) * 60) + 3]
      })
      if (!found) return
      hidden = true
      const [host, id, t] = found
      await roam(65, 'stand')
      await roam(t, 'walk')
      await roam(89, 'attack')
      await roam(28, 'stand')
      await walkTo(id, true)
      await roam(85, 'stand')
      await walkTo(host, false)
    }
    await still(65)
    await page.evaluate(() => {
      act('play')
    })
    await still(102)
    await page.evaluate(() => act('run-0'))
    console.log('layout', await page.evaluate(() => save.lastWalls))
    for (let k = 0; k < 10; k++) {
      const ranges = [
        [0, 450],
        [30, 218],
        [39, 224],
        [56, 246],
        [63, 233],
        [37, 205],
        [71, 199],
        [41, 262],
        [34, 242],
        [50, 320],
      ]
      const [start, end] = ranges[k]
      const state = await page.evaluate(
        ({ start }) => {
          save.mute = true
          if (captains[g.room])
            for (let f = 0; f < 6800 && mode === 'fight' && !g.enemies.some((e) => e.boss); f++) roll(false)
          for (let i = 0; i < start && mode === 'fight'; i++) roll(false)
          save.mute = false
          return [idx, g.room, arm.short, g.age, g.wave, p.x, p.y]
        },
        { start },
      )
      console.log(state)
      for (let j = start; j < end; j += 12) {
        const frames = await page.evaluate(
          ({ n, dry }) => {
            const list = []
            for (let i = 0; i < n && mode === 'fight'; i++) {
              roll(true)
              if (!dry) list.push(canvas.toDataURL('image/jpeg', 0.95).split(',')[1])
              sequence()
              idx++
            }
            return list
          },
          { n: Math.min(12, end - j), dry },
        )
        for (const f of frames) await feed(Buffer.from(f, 'base64'))
      }
      const meta = await page.evaluate(() => {
        save.mute = true
        for (let i = 0; i < 12000 && mode === 'fight'; i++) roll(false)
        save.mute = false
        return [mode, g.win, g.room, p.hp, g.kills, g.time, idx]
      })
      console.log(meta)
      if (!meta[1]) throw Error('failed extraction')
      if (k === 1) await still(94)
      await page.evaluate((k) => {
        const which = [0, 1, 1, 3, 2, 3, 1, 2, 3, 0][k + 1]
        if (k !== 9) wear(usableWeapon(which))
        const prefer = [
          'vamp',
          'flow',
          'fury',
          'chain',
          'blade',
          'shield',
          'focus',
          'pulse',
          'freeze',
          'echo',
          'loop',
          'storm',
          'drain',
          'burst',
          'rage',
        ]
        choose(
          g.choices.indexOf(g.choices.slice().sort((a, b) => prefer.indexOf(a[0]) - prefer.indexOf(b[0]))[0]),
        )
      }, k)
      if (k === 0) {
        await page.evaluate(() => {
          drawMap()
        })
        await still(125)
        await page.evaluate(() => battleScreen())
      }
      const roads = [[0], [1, 2, 3], [16], [17, 13, 14], [18, 19, 23], [28], [29], [25, 26], [27], []]
      await wallScene()
      for (const dest of roads[k]) {
        const show = [0, 1, 2, 16, 18, 19, 25].includes(dest)
        await walkTo(dest, show, 'gate', dest === 0 ? 119 : dest === 16 ? 96 : dest === 2 ? 72 : 0)
        if (await page.evaluate(() => g.roam)) await wallScene()
      }
      if (k === 9) await walkTo(-1, true, 'deliver', 133)
    }
    await still(105)
    await page.evaluate(() => act('market'))
    await still(108)
    await page.evaluate(() => {
      window.requestAnimationFrame = () => {}
      act('bulk')
      if (screenName === 'confirmSell') act('cash')
      act('shop')
      window.requestAnimationFrame = (fn) => {
        window.requestAnimationFrame = () => {}
        fn(663)
      }
      act('preview-1')
    })
    await still(103)
    await page.evaluate(() => {
      toHome()
      settings()
    })
    await still(104)
    const cues = await page.evaluate(() => cueTimes)
    console.log('takes', JSON.stringify(cues))
    if (dry) return
    child.stdin.end()
    await once(child, 'close')
    const total = await page.evaluate(async () => {
      const r = await off.startRendering(),
        a = r.getChannelData(0)
      window.samples = new Int16Array(idx * 800)
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.round(clamp(a[i] * 0.79, -1, 1) * 32766 * Math.min(1, (samples.length - i) / 23000))
      return samples.length
    })
    const buffers = []
    for (let n = 0; n < total; n += 120000) {
      const chunk = await page.evaluate((n) => {
        let a = new Uint8Array(samples.buffer, n * 2, Math.min(240000, (samples.length - n) * 2)),
          s = ''
        for (let i = 0; i < a.length; i += 12000) s += String.fromCharCode(...a.subarray(i, i + 12000))
        return btoa(s)
      }, n)
      buffers.push(Buffer.from(chunk, 'base64'))
    }
    const track = Buffer.concat(buffers)
    for (let i = 0; i < cues.length; i++) {
      const [frame, id] = cues[i],
        begin = frame * 800
      const pcm = execFileSync(ff, [
        '-v',
        'error',
        '-i',
        'voice/' + id + '.mp3',
        '-ar',
        '48000',
        '-ac',
        '1',
        '-f',
        's16le',
        'pipe:1',
      ])
      const count = Math.min(
        track.length / 2 - begin,
        pcm.length / 2,
        (cues[i + 1]?.[0] ?? Infinity) * 800 - begin,
      )
      if (count < pcm.length / 2 - 3000) continue
      for (let j = 0; j < count; j++) {
        const at = (begin + j) * 2,
          edge = Math.min(1, j / 950, (count - j) / 3300)
        const v = track.readInt16LE(at) * (1 - edge * 0.5) + pcm.readInt16LE(j * 2) * 1.47 * edge
        track.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v))), at)
      }
    }
    fs.writeFileSync('dev/track.pcm', track)
    execFileSync(
      ff,
      [
        '-loglevel',
        'error',
        '-y',
        '-i',
        'dev/highlights.mp4',
        '-f',
        's16le',
        '-ar',
        '48000',
        '-ac',
        '1',
        '-i',
        'dev/track.pcm',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-metadata',
        'comment=Japanese voice VOICEVOX:四国めたん',
        '-movflags',
        '+faststart',
        '逆电-实机预览.mp4',
      ],
      { stdio: 'inherit' },
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
