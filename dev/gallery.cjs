const fs = require('node:fs')
const root = 'assets/ink3/'
const items = fs
  .readFileSync(root + '原画提示词.md', 'utf8')
  .split(/^## /m)
  .slice(1)
  .map((a, i) => {
    const [id, title, ...body] = a.trim().split(/　|\r?\n/)
    const family = i < 10 ? '场景' : i < 52 ? '装备' : '废品'
    const type =
      i < 10
        ? '区域 ' + id.slice(1)
        : i < 22
          ? ['太刀', '拳铠', '飞环', '重锤'][Math.floor((i - 10) / 3)]
          : ['核心', '战靴', '外套', '项链', '指环'][Math.floor((i - 22) / 6)] || '回收品'
    const prompt = a.trim().split(/\r?\n/).slice(1).join('\n').trim()
    if (!title || !prompt || !fs.existsSync(root + id + '.png')) throw Error('Missing ' + id)
    return { id, title, family, type, prompt }
  })
if (items.length !== 104) throw Error('Incomplete catalogue')
const page = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>逆电 · 原画册</title>
<style>
*{box-sizing:border-box}
:root{--black:#101119;--y:#fff318;--blue:#2035f7;--white:#fffaf0}
body{margin:0;background:var(--white);font:700 16px/1.5 'Microsoft YaHei',sans-serif;color:var(--black)}
header{background:var(--black);color:white;border-bottom:6px solid var(--blue)}
header>div,main{width:min(1440px,92%);margin:auto}
header>div{display:flex;align-items:center;gap:25px;padding:25px 0 15px}
h1{font-size:clamp(25px,4vw,49px);font-weight:1000;letter-spacing:.05em;font-style:italic;margin:0}
header b{font:italic 18px Impact;color:var(--y);letter-spacing:.1em}
header b:last-child{margin-left:auto}
nav{margin:24px 0;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
button,input,a{border:3px solid var(--black);box-shadow:3px 3px var(--black);font:inherit;cursor:pointer;background:white;padding:8px 18px;color:inherit;text-decoration:none}
button:hover,button.on,a:hover{background:var(--y)}
input{cursor:text;margin-left:auto;width:212px}
#grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:16px;margin-bottom:36px}
#grid.scenes{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
#grid button{padding:0;overflow:hidden}
#grid button:hover{transform:translateY(-3px)}
#grid img{width:100%;aspect-ratio:1;object-fit:contain;display:block;background:white}
#grid.scenes img{aspect-ratio:16/9;object-fit:cover}
#grid span{display:flex;align-items:center;justify-content:space-between;padding:9px 13px;border-top:2px solid}
#grid i{font:italic 17px Impact;letter-spacing:.05em;color:var(--blue)}
dialog{width:min(1360px,96%);padding:0;border:4px solid;box-shadow:8px 8px var(--blue);background:var(--white)}
dialog::backdrop{background:#050719db}
.wrap{display:grid;grid-template-columns:1.55fr 1fr}
figure{display:grid;place-items:center;background:white;margin:0;border-right:3px solid;min-height:400px}
figure img{max-width:100%;width:100%;object-fit:contain;height:min(75vh,780px)}
figure img.small{width:128px;height:128px}
figure img.wide{width:256px;height:144px}
aside{padding:22px;min-width:0}
h2{margin:5px 0;font-size:29px;font-style:italic}
small{color:var(--blue)}
pre{font:500 15px/1.7 'Microsoft YaHei',sans-serif;white-space:pre-wrap;max-height:44vh;overflow:auto;color:#252638;border-top:2px dashed var(--black);padding-top:11px}
.ops{display:flex;gap:10px;flex-wrap:wrap}
.ops>*{padding:6px 10px}
.close{float:right;padding:4px 11px}
@media(max-width:800px){header b:last-child{display:none}.wrap,#grid.scenes{grid-template-columns:1fr}figure{min-height:145px;border:0;border-bottom:3px solid}figure img{max-height:39vh}input{margin-left:0}header b{font-size:14px}}
</style>
<header><div><h1>逆电　原画册</h1><b>VOLT RIOT　/　03</b><b>104　ORIGINALS</b></div></header>
<main>
<nav><button data-f="场景">场景　10</button><button data-f="装备">装备　42</button><button data-f="废品">废品　52</button><input id="search" type="search" placeholder="搜索名称或类型" aria-label="搜索名称或类型"></nav>
<div id="grid"></div></main>
<dialog id="detail"><div class="wrap"><figure><img id="hero"></figure><aside>
<button aria-label="关闭" class="close" onclick="detail.close()">×</button><small id="tag"></small><h2 id="heading"></h2>
<pre id="desc"></pre>
<div class="ops"><button id="prev">上一张</button><button id="next">下一张</button><button id="scale"></button><a id="full" target="_blank">打开原图 ↗</a></div>
</aside></div></dialog>
<script>
const records=${JSON.stringify(items)}
let category='场景',current=[],i=0
function browse(){
 const word=search.value.trim().toLowerCase()
 current=records.filter(a=>category===a.family&&[a.title,a.type,a.id].join('').toLowerCase().includes(word))
 grid.className=category==='场景'?'scenes':''
 grid.innerHTML=current.map((a,i)=>'<button onclick="openAt('+i+')"><img loading="lazy" src="'+a.id+'.png" alt="'+a.title+'"><span>'+a.title+'<i>'+a.id.toUpperCase()+'</i></span></button>').join('')||'该分类没有匹配的原画'
 document.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===category))
}
function openAt(n){
 i=(current.length+n)%current.length
 const a=current[i]
 heading.textContent=a.title
 tag.textContent=a.id.toUpperCase()+'   //   '+a.type+'　·　'+(i+1)+' / '+current.length
 desc.textContent=a.prompt
 desc.scrollTop=0
 full.href=hero.src=a.id+'.png'
 hero.alt=a.title
 const scene=a.family==='场景'
 hero.className=''
 const label=scene?'256 px':'128 px'
 scale.textContent=label
 scale.onclick=()=>{hero.className=hero.className?'':scene?'wide':'small';scale.textContent=hero.className?'适应窗口':label}
 if(!detail.open)detail.showModal()
}
prev.onclick=()=>openAt(i-1)
next.onclick=()=>openAt(i+1)
document.onkeydown=e=>{if(detail.open){if(e.key==='ArrowLeft')openAt(i-1);if(e.key==='ArrowRight')openAt(i+1)}}
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{category=b.dataset.f;search.value='';browse()})
search.oninput=browse
browse()
</script></html>`
fs.writeFileSync(root + '原画册.html', page)
