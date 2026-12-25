// Self-contained 1080x1920 short-video page for videos/tools/render-dom.mjs (window.VIDEO + window.seek(t)).
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { STUDIO_DIR } from './util.mjs'

const FONT_DIR = path.resolve(STUDIO_DIR, '..', 'fonts')
let fontCache = null
function fonts() {
  if (!fontCache) {
    const enc = n => `data:font/woff2;base64,${readFileSync(path.join(FONT_DIR, n)).toString('base64')}`
    fontCache = { fraunces: enc('fraunces.woff2'), italic: enc('fraunces-italic.woff2'), inter: enc('inter-var.woff2') }
  }
  return fontCache
}

export function buildShortHtml({ script, timeline, accent = '#FF3D6E', handle = '' }) {
  const f = fonts()
  const safe = v => JSON.stringify(v).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<style>
@font-face{font-family:Fraunces;src:url(${f.fraunces}) format('woff2');font-weight:100 900}
@font-face{font-family:Fraunces;font-style:italic;src:url(${f.italic}) format('woff2');font-weight:100 900}
@font-face{font-family:Inter;src:url(${f.inter}) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#16091f;color:#fbf6ec;font-family:Inter,sans-serif}
#stage{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(900px 700px at 88% 6%,${accent}55,transparent 65%),radial-gradient(800px 700px at 4% 96%,#6C4CF144,transparent 62%),linear-gradient(160deg,#1d0b2b 0%,#12071a 58%,#0d0514 100%)}
#grain{position:absolute;inset:0;opacity:.09;background-image:radial-gradient(#fff 1px,transparent 1.4px);background-size:26px 26px}
#top{position:absolute;top:96px;left:84px;right:84px;display:flex;align-items:center;justify-content:space-between}
#kicker{font:700 30px/1 Inter;letter-spacing:.16em;text-transform:uppercase;padding:18px 28px;border-radius:999px;background:${accent};color:#16091f}
#hbrand{font:600 30px/1 Inter;letter-spacing:.02em;color:#fbf6ec;opacity:.75}
#center{position:absolute;left:84px;right:84px;top:50%;transform:translateY(-50%)}
.scene{position:absolute;left:0;right:0;top:0;opacity:0;will-change:opacity,transform}
.word{font-family:Fraunces,serif;font-weight:700;font-size:132px;line-height:.98;letter-spacing:-.03em;color:#fbf6ec;margin-bottom:40px;overflow-wrap:anywhere}
.word em{font-style:italic;color:${accent}}
.body{font:500 58px/1.22 Inter;letter-spacing:-.02em;color:#f4e9dc;max-width:890px}
.rule{width:132px;height:12px;border-radius:999px;background:${accent};margin-top:56px}
#foot{position:absolute;left:84px;right:84px;bottom:96px;display:flex;flex-direction:column;gap:26px}
#segs{display:flex;gap:12px}
.seg{height:10px;flex:1;border-radius:999px;background:#ffffff26;overflow:hidden}
.seg i{display:block;height:100%;width:0;background:${accent};border-radius:999px}
#handle{font:600 28px/1 Inter;color:#fbf6ec;opacity:.62;display:flex;justify-content:space-between}
#glow{position:absolute;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle,${accent}33,transparent 68%);filter:blur(10px);pointer-events:none}
</style></head>
<body><div id="stage">
<div id="grain"></div><div id="glow"></div>
<div id="top"><div id="kicker"></div><div id="hbrand"></div></div>
<div id="center"><div id="scenes"></div></div>
<div id="foot"><div id="segs"></div><div id="handle"><span></span><span>${escapeText(handle)}</span></div></div>
</div>
<script>
const SCRIPT=${safe(script)};
const TL=${safe(timeline)};
const SCENES=SCRIPT.scenes;
window.VIDEO={w:1080,h:1920,duration:TL.duration};
const kicker=document.getElementById('kicker'), brand=document.getElementById('hbrand'), host=document.getElementById('scenes'), segs=document.getElementById('segs');
kicker.textContent=SCRIPT.kicker||'RAVEPROOF'; brand.textContent=SCRIPT.accountName||'';
const nodes=SCENES.map((s,i)=>{
  const d=document.createElement('div'); d.className='scene';
  const w=document.createElement('div'); w.className='word'; w.textContent=s.word;
  const b=document.createElement('div'); b.className='body'; b.textContent=s.text;
  const r=document.createElement('div'); r.className='rule';
  d.append(w,b,r); host.append(d);
  const seg=document.createElement('div'); seg.className='seg'; const fill=document.createElement('i'); seg.append(fill); segs.append(seg);
  return {d,fill};
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>1-Math.pow(1-clamp(t),3);
window.seek=t=>{
  const sc=TL.scenes;
  for(let i=0;i<sc.length;i++){
    const s=sc[i], n=nodes[i], local=t-s.start, dur=s.end-s.start, p=local/dur;
    const visible=local>=0 && local<dur;
    const inP=ease(clamp(local/0.45)), outP=1-ease(clamp((local-(dur-0.3))/0.3));
    n.d.style.opacity=visible?String(Math.min(inP,outP)):'0';
    n.d.style.transform='translateY('+((1-inP)*46)+'px) scale('+(0.97+0.03*inP)+')';
    n.fill.style.width=(clamp(p)*100).toFixed(2)+'%';
  }
  const g=document.getElementById('glow');
  g.style.left=(-160+Math.sin(t*0.55)*220).toFixed(1)+'px';
  g.style.top=(420+Math.cos(t*0.42)*260).toFixed(1)+'px';
};
window.buildAudio=async ctx=>{
  const dur=TL.duration, master=ctx.createGain(); master.gain.value=0.24; master.connect(ctx.destination);
  const roots=[196,164.81,220,174.61];
  for(let seg=0;seg<Math.ceil(dur/4);seg++){
    const root=roots[seg%roots.length], start=seg*4, end=Math.min(dur,start+4.6);
    for(const [mult,vol] of [[1,0.18],[1.5,0.10],[2,0.06]]){
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.value=root*mult;
      g.gain.setValueAtTime(0,start); g.gain.linearRampToValueAtTime(vol,start+0.8); g.gain.setValueAtTime(vol,Math.max(start+0.8,end-0.9)); g.gain.linearRampToValueAtTime(0,end);
      o.connect(g).connect(master); o.start(start); o.stop(end);
    }
  }
  const plucks=[293.66,349.23,440,392,329.63,261.63];
  for(let t=0.5,k=0;t<dur-0.4;t+=0.5,k++){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.value=plucks[k%plucks.length]*(k%8===7?0.5:1);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.09,t+0.015); g.gain.exponentialRampToValueAtTime(0.0008,t+0.42);
    o.connect(g).connect(master); o.start(t); o.stop(t+0.45);
  }
};
window.seek(0);
</script></body></html>`
}

function escapeText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
