# 逆电 VOLT RIOT

《逆电》是一个单人横版动作肉鸽 Demo。玩家与快递员凛一起穿过分层城区，在战斗、构筑与探索之间选择路线，并将未鉴定战利品带到终点交付。

| 入口 | 内容 |
| --- | --- |
| [离线游戏](<逆电 VOLT RIOT.html>) | 在文件页选择 **Download raw file**，下载后用 Edge 或 Chrome 打开 |
| [游戏设计文档](docs/game-design.md) | 系统策划作品集，包含体验目标、系统规则与验收用例 |
| [Word 版设计文档](<逆电 VOLT RIOT 游戏设计文档.docx>) | 可下载的投递版 |
| [操作手册](开始游戏.md) | 按键、存档和系统说明 |

Demo 5.0 有四类武器、三个分层街区、36 个场景和六个随机入口的密室。凛在第一次察觉操控后会随有效游戏时间逐渐熟悉玩家。角色对白使用中文字幕和日语合成语音。

## 构建与验证

使用 Windows 和 Node.js 在仓库根目录运行：

```powershell
npm ci --prefix dev
node dev/pack.cjs
node dev/explore.cjs
node dev/companion.cjs
node dev/bond.cjs
node dev/verify.cjs
```

打包生成可离线运行的单文件 HTML。分离源码可通过本地 HTTP 服务运行。上面的浏览器测试使用 Windows 版 Edge，路径可在 `dev/check.cjs` 调整。

## 署名

日语合成配音　**VOICEVOX:四国めたん**。语音使用条件与制作说明见 [配音说明](voice/录音说明.md)。
