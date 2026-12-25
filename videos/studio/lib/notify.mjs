// Failure/success notifications for finished runs: desktop balloon on Windows + optional webhook (Slack/Discord/Zapier/email relay).
import { spawn } from 'node:child_process'
import { appendFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { LOGS_DIR } from './util.mjs'

function psQuote(s) {
  return String(s).replace(/'/g, "''").replace(/[\r\n]+/g, ' ').slice(0, 240)
}

export async function notifyRunEnd({ status, command, message = '', cfg, event } = {}) {
  const ncfg = cfg?.notifications || {}
  const payload = {
    event: event || 'run.end',
    status,
    command: command || 'run',
    message: String(message || '').slice(0, 400),
    at: new Date().toISOString(),
    runId: ncfg.runId || null,
  }
  const results = { desktop: false, webhook: null, logged: false }
  try {
    mkdirSync(LOGS_DIR, { recursive: true })
    appendFileSync(path.join(LOGS_DIR, 'notifications.log'), JSON.stringify(payload) + '\n')
    results.logged = true
  } catch {}

  const wantDesktop = ncfg.desktop !== false && (status === 'failed' ? ncfg.notifyOnFailure !== false : ncfg.notifyOnSuccess !== false)
  if (wantDesktop) {
    if (process.platform === 'win32') {
      const title = status === 'failed' ? 'Raveproof Studio — RUN GAGAL' : 'Raveproof Studio — RUN SELESAI'
      const body = `${command || 'run'}${message ? ': ' + message : ''}`
      const ps = `Add-Type -AssemblyName System.Windows.Forms; Add-Type -AssemblyName System.Drawing; $n=New-Object System.Windows.Forms.NotifyIcon; $n.Icon=[System.Drawing.SystemIcons]::Information; $n.Visible=$true; $n.ShowBalloonTip(6000,'${psQuote(title)}','${psQuote(body)}',[System.Windows.Forms.ToolTipIcon]::${status === 'failed' ? 'Error' : 'Info'}); Start-Sleep -Seconds 7; $n.Dispose()`
      try {
        const child = spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', ps], { detached: true, stdio: 'ignore', windowsHide: true })
        child.unref()
        results.desktop = true
      } catch {}
    } else {
      // Best-effort desktop notification on Linux/macOS when available; never fail the run.
      try {
        const cmd = process.platform === 'darwin' ? 'osascript' : 'notify-send'
        const args = process.platform === 'darwin' ? ['-e', `display notification "${psQuote(body)}" with title "${psQuote('Raveproof Studio')}"`] : ['Raveproof Studio', body]
        const child = spawn(cmd, args, { detached: true, stdio: 'ignore' }); child.unref(); results.desktop = true
      } catch {}
    }
  }

  const webhook = process.env.STUDIO_WEBHOOK_URL || ncfg.webhookUrl || ''
  if (webhook && (status === 'failed' ? ncfg.notifyOnFailure !== false : ncfg.notifyOnSuccess !== false)) {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 10000)
    try {
      const res = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal })
      results.webhook = { ok: res.ok, status: res.status }
    } catch (err) {
      results.webhook = { ok: false, error: String(err?.message || err).slice(0, 160) }
    } finally {
      clearTimeout(timer)
    }
  }
  return results
}
