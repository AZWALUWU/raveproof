// Terminal + local web views for videos/studio/state/progress.json.
const C = {
  reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m', cyan: '\x1b[36m', green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', magenta: '\x1b[35m', gray: '\x1b[90m',
}

function bar(percent, width = 28) {
  const p = Math.max(0, Math.min(100, Number(percent) || 0))
  const filled = Math.round((p / 100) * width)
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

function fmtDur(ms) {
  if (!Number.isFinite(ms) || ms < 0) ms = 0
  const s = Math.floor(ms / 1000)
  if (s < 60) return `${s} dtk`
  const m = Math.floor(s / 60), r = s % 60
  if (m < 60) return `${m}m ${String(r).padStart(2, '0')}s`
  const h = Math.floor(m / 60)
  return `${h}j ${String(m % 60).padStart(2, '0')}m`
}

function hhmmss(iso) {
  if (!iso) return '--:--:--'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '--:--:--'
  return d.toLocaleTimeString('id-ID', { hour12: false })
}

const STATUS_LABEL = { running: 'BERJALAN', done: 'SELESAI', failed: 'GAGAL', idle: 'IDLE', pending: 'menunggu', skipped: 'dilewati' }
const icon = status => status === 'running' ? '▶' : status === 'done' ? '✔' : status === 'failed' ? '✖' : status === 'skipped' ? '–' : '·'

export function renderProgressText(all, { color = false } = {}) {
  const paint = (code, text) => color ? `${C[code]}${text}${C.reset}` : text
  const run = all?.run, tick = all?.tick || { status: 'idle' }
  const lines = []
  lines.push(paint('bold', 'Raveproof Content Studio'))
  if (!run || !run.status || run.status === 'idle') {
    lines.push(paint('gray', 'Belum ada run yang tercatat. Jalankan: node videos/studio/cli.mjs run'))
  } else {
    const st = run.status
    const stColor = st === 'running' ? 'cyan' : st === 'done' ? 'green' : st === 'failed' ? 'red' : 'gray'
    const start = Date.parse(run.startedAt || run.updatedAt || '') || Date.now()
    const end = st === 'running' ? Date.now() : (Date.parse(run.finishedAt || run.updatedAt || '') || start)
    const overall = run.overall?.percent ?? 0
    lines.push(`${paint(stColor, '● ' + (STATUS_LABEL[st] || st))}  ${paint('bold', run.command || '-')}  ${paint('gray', `run ${run.runId || ''}`)}`)
    lines.push(paint('gray', `Mulai ${hhmmss(run.startedAt)} · selesai ${run.finishedAt ? hhmmss(run.finishedAt) : '-'} · durasi ${fmtDur(end - start)} · update ${hhmmss(run.updatedAt)}`))
    lines.push(`${paint('bold', 'Overall ')}[${paint(stColor, bar(overall, 32))}] ${String(overall).padStart(3)}%  ${paint('gray', `(${run.overall?.doneStages ?? 0}/${run.overall?.totalStages ?? (run.stages || []).length} tahap)`)}`)
    if (run.current) lines.push(`${paint('cyan', 'Tahap aktif:')} ${run.current.label || run.current.stage} ${run.current.percent ?? 0}%${run.current.detail ? paint('gray', ' — ' + run.current.detail) : ''}`)
    lines.push('')
    lines.push(paint('bold', 'Tahapan'))
    for (const s of run.stages || []) {
      const col = s.status === 'running' ? 'cyan' : s.status === 'done' ? 'green' : s.status === 'failed' ? 'red' : 'gray'
      lines.push(`  ${paint(col, icon(s.status))} ${String(s.id).padEnd(9)} [${bar(s.percent || 0, 18)}] ${String(s.percent || 0).padStart(3)}%  ${s.detail || (STATUS_LABEL[s.status] || '')}`)
    }
    const jobs = Object.values(run.jobs || {}).sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')))
    if (jobs.length) {
      lines.push('')
      lines.push(paint('bold', `Jobs (${jobs.filter(j => j.status === 'done').length}/${jobs.length} selesai)`))
      for (const j of jobs) {
        const col = j.status === 'running' ? 'cyan' : j.status === 'done' ? 'green' : j.status === 'failed' ? 'red' : 'gray'
        lines.push(`  ${paint(col, icon(j.status))} ${String(j.id).replace(/^\d{4}-\d{2}-\d{2}-/, '').padEnd(19)} [${bar(j.percent || 0, 14)}] ${String(j.percent || 0).padStart(3)}%  ${j.label || ''}`)
        if (j.detail) lines.push(paint('gray', `        ${j.detail}`))
      }
    }
    const events = (run.recentEvents || []).slice(-8)
    if (events.length) {
      lines.push('')
      lines.push(paint('bold', 'Event terakhir'))
      for (const e of events) lines.push(paint('gray', `  ${hhmmss(e.at)}  ${e.message}`))
    }
  }
  lines.push('')
  const tcol = tick.status === 'running' ? 'cyan' : tick.status === 'failed' ? 'red' : tick.status === 'done' ? 'green' : 'gray'
  lines.push(`${paint('bold', 'Posting tick')}  ${paint(tcol, icon(tick.status) + ' ' + (STATUS_LABEL[tick.status] || tick.status))}${tick.total !== undefined ? ` · ${tick.processed || 0}/${tick.total} post` : ''}${tick.message ? ' · ' + tick.message : ''}${tick.finishedAt ? paint('gray', ` · ${hhmmss(tick.finishedAt)}`) : ''}`)
  return lines.join('\n')
}

export function dashboardHtml() {
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Raveproof Studio — Progress</title>
<style>
:root{--bg:#150b20;--card:#211231;--line:#3a2552;--ink:#fbf6ec;--muted:#b9a8cc;--accent:#ff4d6d;--ok:#41d68a;--warn:#ffc857;--bad:#ff5d6c;--info:#7dd3fc}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(900px 500px at 90% 0,#4a1d5c55,transparent),radial-gradient(700px 500px at 0 100%,#6c4cf133,transparent),var(--bg);color:var(--ink);font:15px/1.5 Inter,system-ui,Segoe UI,Roboto,sans-serif;min-height:100vh}
.wrap{max-width:1100px;margin:0 auto;padding:28px 20px 60px}
header{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px 16px;margin-bottom:18px}
h1{font-size:24px;margin:0;letter-spacing:-.02em}.brand{color:var(--accent)}
.pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:#ffffff14;color:var(--muted)}
.pill.running{color:#08131d;background:var(--info)}.pill.done{color:#062015;background:var(--ok)}.pill.failed{color:#2a070c;background:var(--bad)}
.meta{color:var(--muted);font-size:13px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 20px 50px -36px #000}
.grid{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}@media(max-width:820px){.grid{grid-template-columns:1fr}}
.big{font-size:42px;font-weight:800;letter-spacing:-.03em;line-height:1}
.track{height:14px;border-radius:999px;background:#ffffff16;overflow:hidden;margin:12px 0 6px}
.fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#ff4d6d,#ff9f6b);transition:width .35s ease}
.fill.running{background:linear-gradient(90deg,#38bdf8,#818cf8)}.fill.done{background:linear-gradient(90deg,#34d399,#a3e635)}.fill.failed{background:linear-gradient(90deg,#ff5d6c,#ff9f6b)}
h2{font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:var(--muted);margin:0 0 12px}
.row{display:grid;grid-template-columns:22px 92px 1fr 52px;align-items:center;gap:10px;padding:8px 0;border-top:1px dashed #ffffff12}.row:first-of-type{border-top:0}
.row .name{font-weight:600}.row .pct{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}.row .detail{display:block;color:var(--muted);font-size:12px}
.mini{height:8px;border-radius:999px;background:#ffffff16;overflow:hidden}.mini i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s}
.ico{font-weight:800}.st-running{color:var(--info)}.st-done{color:var(--ok)}.st-failed{color:var(--bad)}.st-pending,.st-skipped{color:var(--muted)}
.jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px}
.job{background:#ffffff08;border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.job .top{display:flex;justify-content:space-between;gap:10px;font-weight:700;font-size:13px}.job .id{color:var(--muted);font-size:11px;font-family:ui-monospace,Consolas,monospace}
.job .detail{color:var(--muted);font-size:12px;margin-top:6px;min-height:32px}.job .mini{margin-top:8px}
.log{font-family:ui-monospace,Consolas,monospace;font-size:12px;color:var(--muted);display:flex;flex-direction:column;gap:5px}.log b{color:var(--ink);font-weight:600}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block;background:var(--muted)}.dot.live{background:var(--ok);animation:pulse 1.4s infinite}
@keyframes pulse{50%{opacity:.25}}
.stat{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-top:1px dashed #ffffff12;font-size:14px}.stat:first-of-type{border-top:0}.stat b{font-variant-numeric:tabular-nums}
.admin{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.admin input{flex:1;min-width:200px;background:#150b20;border:1px solid var(--line);color:var(--ink);border-radius:10px;padding:10px 12px;font:inherit}
.admin button{background:var(--accent);color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer}
.admin button:disabled{opacity:.4;cursor:not-allowed}.admin .msg{flex-basis:100%;color:var(--muted);font-size:13px;min-height:20px}.admin .msg.err{color:var(--bad)}.admin .msg.ok{color:var(--ok)}
</style></head><body><div class="wrap">
<header><h1><span class="brand">Raveproof</span> Studio</h1><span id="statusPill" class="pill">memuat…</span><span id="conn" class="meta"></span></header>
<div class="card">
  <h2>Admin — mulai manual</h2>
  <div class="meta" style="margin-bottom:10px">Tidak ada auto-start. Hanya admin dengan key yang dapat memulai run harian. Jika proses lain masih berjalan, tombol ini menolak start dan proses lama tetap dilanjutkan sampai selesai.</div>
  <div class="admin">
    <input id="adminKey" type="password" placeholder="Admin key" autocomplete="off">
    <button id="startBtn" disabled>Mulai run harian</button>
    <div id="startMsg" class="msg"></div>
  </div>
</div>
<div class="grid">
  <div class="card">
    <div class="meta" id="cmdline">—</div>
    <div class="big" id="overall">0%</div>
    <div class="track"><div class="fill" id="overallFill"></div></div>
    <div class="meta" id="overallMeta">—</div>
    <div class="meta" id="current" style="margin-top:10px"></div>
  </div>
  <div class="card"><h2>Posting tick</h2><div id="tickBox"></div><h2 style="margin-top:16px">Queue</h2><div id="queueBox"></div></div>
</div>
<div class="card"><h2>Tahapan</h2><div id="stages"></div></div>
<div class="card"><h2>Jobs</h2><div class="jobs" id="jobs"></div></div>
<div class="card"><h2>Event terakhir</h2><div class="log" id="events"></div></div>
</div>
<script>
const $=id=>document.getElementById(id)
const ST={running:'BERJALAN',done:'SELESAI',failed:'GAGAL',idle:'IDLE',pending:'MENUNGGU',skipped:'DILEWATI'}
const ICON={running:'▶',done:'✔',failed:'✖',pending:'·',skipped:'–'}
const el=(tag,cls,text)=>{const e=document.createElement(tag); if(cls)e.className=cls; if(text!==undefined)e.textContent=text; return e}
function dur(a,b){const ms=Math.max(0,(b?Date.parse(b):Date.now())-(Date.parse(a)||Date.now())); const s=Math.floor(ms/1000); return s<60?s+' dtk':Math.floor(s/60)+'m '+(s%60)+'s'}
function tm(iso){try{return new Date(iso).toLocaleTimeString('id-ID',{hour12:false})}catch{return '-'}}
function pctEl(percent,status){const w=el('div','mini'); const i=el('i'); i.style.width=Math.max(0,Math.min(100,Number(percent)||0))+'%'; if(status==='done')i.style.background='var(--ok)'; if(status==='failed')i.style.background='var(--bad)'; w.append(i); return w}
function lockedInfo(d){
  if(!d||!d.lock?.active&&!d.tickLock?.active) return ''
  const l=d.lock?.active?d.lock.lock:d.tickLock.lock
  return 'Proses lain aktif: '+(l?.command||'run')+' '+(l?.runId||'')+' (pid '+(l?.pid||'?')+', mulai '+tm(l?.startedAt)+'). Proses lama tetap dilanjutkan sampai selesai.'
}
function row(icon,status,label,percent,detail){const r=el('div','row'); const ic=el('span','ico st-'+status,icon); const left=el('span','name',label); const mid=el('span'); mid.append(pctEl(percent,status)); if(detail)mid.append(el('span','detail',detail)); r.append(ic,left,mid,el('span','pct',Math.round(Number(percent)||0)+'%')); return r}
let busyNow=false
const keyInput=$('adminKey'); keyInput.value=sessionStorage.getItem('studioAdminKey')||''
const startBtn=$('startBtn'), startMsg=$('startMsg')
function setMsg(text,cls){ startMsg.textContent=text; startMsg.className='msg'+(cls?' '+cls:'') }
function syncBtn(){ startBtn.disabled = busyNow || !keyInput.value.trim() }
keyInput.addEventListener('input',()=>{ sessionStorage.setItem('studioAdminKey',keyInput.value); setMsg(''); syncBtn() })
startBtn.addEventListener('click', async()=>{
  startBtn.disabled=true; setMsg('Meminta start ke server…')
  try{
    const r=await fetch('/api/start',{method:'POST',headers:{'Content-Type':'application/json','x-studio-admin-key':keyInput.value.trim()},body:'{}'})
    const d=await r.json().catch(()=>({}))
    if(r.ok){ setMsg('Run dimulai. Memantau progres…','ok'); setTimeout(poll,300) }
    else { setMsg(d.error||('Gagal start ('+r.status+')'),'err') }
  }catch(e){ setMsg('Gagal terhubung ke server: '+e.message,'err') }
  finally{ syncBtn() }
})
function render(d){
  const run=d.run
  const pill=$('statusPill')
  busyNow = !!(run&&run.status==='running') || !!(d.lock?.active) || !!(d.tickLock?.active)
  syncBtn()
  if(lockedInfo(d)) $('cmdline').textContent = lockedInfo(d)
  if(!run||!run.status||run.status==='idle'){ pill.className='pill'; pill.textContent=d.lock?.active||d.tickLock?.active?'PROSES LAIN AKTIF':'IDLE'; if(!lockedInfo(d)) $('cmdline').textContent='Belum ada run yang tercatat.'; $('overall').textContent='0%'; return }
  const st=run.status
  pill.className='pill '+st; pill.textContent=(ST[st]||st)+' · '+(run.command||'run')
  $('conn').textContent='update '+tm(run.updatedAt)+(st==='running'?' · durasi '+dur(run.startedAt):' · total '+dur(run.startedAt,run.finishedAt))
  $('cmdline').textContent='Run '+(run.runId||'')+' · mulai '+tm(run.startedAt)+(run.finishedAt?' · selesai '+tm(run.finishedAt):'')
  const overall=Math.round(run.overall?.percent||0)
  $('overall').textContent=overall+'%'
  const fill=$('overallFill'); fill.className='fill '+st; fill.style.width=overall+'%'
  $('overallMeta').textContent=(run.overall?.doneStages??0)+'/'+(run.overall?.totalStages??(run.stages||[]).length)+' tahap selesai'+(run.overall?.detail?' · '+run.overall.detail:'')
  $('current').textContent=run.current?('Tahap aktif: '+run.current.label+' ('+run.current.percent+'%)'+(run.current.detail?' — '+run.current.detail:'')):''
  const stages=$('stages'); stages.replaceChildren()
  for(const s of run.stages||[]) stages.append(row(ICON[s.status]||'·',s.status,s.id+' · '+s.label,s.percent||0,s.detail))
  const jobs=$('jobs'); jobs.replaceChildren()
  const list=Object.values(run.jobs||{}).sort((a,b)=>String(a.startedAt||'').localeCompare(String(b.startedAt||'')))
  if(!list.length) jobs.append(el('div','meta','Belum ada job video pada run ini.'))
  for(const j of list){
    const card=el('div','job'); const top=el('div','top'); top.append(el('span','', (ICON[j.status]||'·')+' '+(j.label||j.id))); top.append(el('span','pct',(j.percent||0)+'%'))
    const pct=(j.percent||0); const m=el('div','mini'); const i=el('i'); i.style.width=pct+'%'; if(j.status==='done')i.style.background='var(--ok)'; if(j.status==='failed')i.style.background='var(--bad)'; m.append(i)
    card.append(el('div','id',j.id),top,m,el('div','detail',(j.status==='running'?'▶ ':j.status==='done'?'✔ ':j.status==='failed'?'✖ ':'· ')+(j.detail||ST[j.status]||'')))
    jobs.append(card)
  }
  const events=$('events'); events.replaceChildren()
  for(const e of (run.recentEvents||[]).slice(-14).reverse()){const line=el('div'); line.append(el('b','',tm(e.at)+'  '),document.createTextNode(e.message)); events.append(line)}
  const tick=d.tick||{}; const tb=$('tickBox'); tb.replaceChildren()
  const stat=(k,v)=>{const r=el('div','stat'); r.append(el('span','',k),el('b','',v)); tb.append(r)}
  stat('Status',(tick.status||'idle').toUpperCase()); stat('Progress',(tick.processed||0)+'/'+(tick.total||0)+' post'); if(tick.message)stat('Pesan',tick.message); if(tick.finishedAt)stat('Terakhir',tm(tick.finishedAt))
  const qb=$('queueBox'); qb.replaceChildren()
  const q=d.queue||{}; const qstat=(k,v)=>{const r=el('div','stat'); r.append(el('span','',k),el('b','',v)); qb.append(r)}
  qstat('Total post',String(q.total||0)); for(const [k,v] of Object.entries(q.byStatus||{})) qstat(k,String(v)); if(q.next)qstat('Jadwal berikutnya',q.next.replace('T',' ').slice(0,16))
  document.querySelector('#conn').insertAdjacentHTML('afterbegin',''); $('conn').style.color=st==='failed'?'var(--bad)':''
}
async function poll(){
  try{ const r=await fetch('/api/progress',{cache:'no-store'}); if(!r.ok)throw new Error('HTTP '+r.status); render(await r.json()) }
  catch(e){ $('conn').textContent='koneksi terputus: '+e.message }
}
poll(); setInterval(poll,1000)
</script></body></html>`
}
