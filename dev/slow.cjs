const { execFileSync } = require('node:child_process')
const ff = 'dev/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
// No synthesized frames: show each 60 Hz contact or recovery drawing at 30 Hz.
const beats = [
  [472, 582, 100, 482, 218, 992],
  [993, 1108, 168, 440, 241, 976],
  [1589, 1712, 284, 243, 227, 976],
  [1955, 2070, 4, 250, 237, 1008],
  [2148, 2242, 50, 164, 220, 1024],
  [2860, 2975, 186, 195, 201, 1024],
  [3486, 3577, 97, 243, 226, 976],
  [3704, 3842, 282, 42, 245, 944],
]
const vf =
  beats
    .map(([a, b, left, right, top, w], i) => {
      const t = '(n/' + (b - a) + ')'
      return (
        '[0:v]trim=start_frame=' +
        a +
        ':end_frame=' +
        b +
        ',setpts=PTS-STARTPTS,crop=' +
        w +
        ':' +
        (w * 9) / 16 +
        ':x=' +
        left +
        '+' +
        (right - left) +
        '*' +
        t +
        '*' +
        t +
        '*(3-2*' +
        t +
        '):y=' +
        top +
        ',scale=1280:720:flags=lanczos,setsar=1[c' +
        i +
        ']'
      )
    })
    .join(';') +
  ';' +
  beats.map((_, i) => '[c' + i + ']').join('') +
  'concat=n=' +
  beats.length +
  ':v=1:a=0,setpts=2*PTS[v]'
execFileSync(
  ff,
  [
    '-loglevel',
    'error',
    '-y',
    '-i',
    '逆电-实机预览.mp4',
    '-filter_complex',
    vf,
    '-map',
    '[v]',
    '-r',
    '30',
    '-vcodec',
    'libx264',
    '-crf',
    '17',
    '-preset',
    'veryfast',
    '-threads',
    '5',
    '-movflags',
    '+faststart',
    '逆电-半速动作特写.mp4',
  ],
  { stdio: 'inherit' },
)
