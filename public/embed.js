/* Raveproof embed widget
 * Usage: <div data-raveproof="your-wall-slug"></div><script src="https://YOUR-RAVEPROOF-HOST/embed.js" async></script>
 * Renders inside a Shadow DOM so host page styles never leak in or out.
 */
(function () {
  'use strict'
  var script = document.currentScript
  if (!script) {
    var all = document.getElementsByTagName('script')
    for (var i = all.length - 1; i >= 0; i--) {
      if (/\/embed\.js(\?|$)/.test(all[i].src)) { script = all[i]; break }
    }
  }
  if (!script) return
  var origin = new URL(script.src, location.href).origin

  var THEMES = {
    light: { ink: '#1d1620', muted: '#6c6173', card: '#ffffff', line: '#eadfd3', shadow: '0 1px 0 rgba(29,22,32,.03), 0 22px 44px -30px rgba(60,40,20,.35)', chip: '#f4ece2', chipInk: '#5c4b45', star: '#ef9d12', badge: 'rgba(255,255,255,.9)', minimal: false },
    midnight: { ink: '#f7f1ff', muted: '#b3a6c7', card: '#1c142b', line: '#33264b', shadow: '0 24px 48px -32px rgba(0,0,0,.8)', chip: '#2a1f3f', chipInk: '#d9cbef', star: '#ffd166', badge: 'rgba(28,20,43,.9)', minimal: false },
    editorial: { ink: '#1b1612', muted: '#6b6152', card: 'transparent', line: '#d9cfbf', shadow: 'none', chip: '#eae2d3', chipInk: '#5a4f41', star: '#b07c22', badge: 'rgba(244,239,229,.9)', minimal: true },
    sunset: { ink: '#2a1334', muted: '#5e4468', card: 'rgba(255,255,255,.74)', line: 'rgba(42,19,52,.12)', shadow: '0 24px 44px -32px rgba(80,30,90,.4)', chip: 'rgba(255,255,255,.62)', chipInk: '#4b2a5a', star: '#e27c16', badge: 'rgba(255,255,255,.74)', minimal: false }
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }
  function safeUrl(value) {
    try {
      var raw = String(value == null ? '' : value).trim()
      if (!raw) return ''
      var url = new URL(raw, location.href)
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : ''
    } catch (e) { return '' }
  }
  function bestText(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return '#1a101c'
    function ch(i) { var c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
    var L = 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5)
    return (L + 0.05) / 0.056 >= 1.05 / (L + 0.05) ? '#1a101c' : '#ffffff'
  }
  function initials(name) {
    var cleaned = String(name || '').replace(/[^\p{L}\p{N}\s,]/gu, ' ').trim()
    if (!cleaned) return '?'
    var comma = cleaned.lastIndexOf(',')
    var source = comma >= 0 ? cleaned.slice(comma + 1) : cleaned
    var words = source.split(/\s+/).filter(Boolean)
    if (!words.length) return '?'
    if (words.length === 1) return words[0].charAt(0).toUpperCase()
    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase()
  }
  function hue(name) {
    var h = 0, s = String(name || '?')
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
    return Math.abs(h) % 360
  }
  function starIcon(on) {
    return '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="opacity:' + (on ? 1 : 0.22) + '"><path fill="currentColor" d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z"/></svg>'
  }
  function stars(rating) {
    var out = '<span class="rp-stars" role="img" aria-label="' + rating + ' out of 5 stars">'
    for (var n = 1; n <= 5; n++) out += starIcon(n <= rating)
    return out + '</span>'
  }
  function avatar(name, url) {
    var h = hue(name)
    var bg = 'hsl(' + h + ' 68% 86%)', fg = 'hsl(' + h + ' 52% 24%)'
    var image = safeUrl(url)
    var img = image ? '<img src="' + esc(image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : ''
    return '<span class="rp-av" style="background:' + bg + ';color:' + fg + '">' + esc(initials(name)) + img + '</span>'
  }
  function heart() {
    return '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M12 20.5S3.5 15.2 3.5 9.3A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.7c0 5.9-8.5 11.2-8.5 11.2z"/></svg>'
  }

  function styles(t, accent) {
    var bgRule = ''
    if (t === THEMES.midnight) {
      bgRule = '.rp { background: radial-gradient(700px 380px at 12% 0%, ' + accent + '40, transparent 62%), radial-gradient(600px 360px at 92% 4%, rgba(139,92,246,.22), transparent 60%), #0f0a18; padding: clamp(24px, 4vw, 46px); border-radius: 28px; }'
    } else if (t === THEMES.sunset) {
      bgRule = '.rp { background: radial-gradient(560px 320px at 6% 0%, rgba(255,170,120,.55), transparent 60%), radial-gradient(560px 360px at 96% 4%, rgba(190,150,255,.55), transparent 62%), linear-gradient(165deg, #ffe9da 0%, #ffdce3 48%, #e9dcff 100%); padding: clamp(24px, 4vw, 46px); border-radius: 28px; }'
    } else {
      bgRule = '.rp { padding: 8px 0; }'
    }
    return ':host{display:block}' +
      '*,*::before,*::after{box-sizing:border-box}' +
      bgRule +
      '.rp{font-family:"Segoe UI",system-ui,-apple-system,sans-serif;color:' + t.ink + ';line-height:1.5;-webkit-font-smoothing:antialiased;max-width:1120px;margin:0 auto;text-align:left}' +
      '.rp-head{text-align:center;max-width:720px;margin:0 auto 28px}' +
      '.rp-eyebrow{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:750;letter-spacing:.16em;text-transform:uppercase;color:' + accent + ';background:color-mix(in srgb,' + accent + ' 14%,transparent);padding:6px 12px;border-radius:999px;margin-bottom:14px}' +
      '.rp h2{font-size:clamp(1.7rem,3.6vw,2.5rem);line-height:1.08;letter-spacing:-.03em;margin:0 0 10px;font-weight:800;text-wrap:balance}' +
      '.rp-sub{margin:0;font-size:1rem;line-height:1.6;color:' + t.muted + '}' +
      '.rp-grid{columns:3;column-gap:18px}' +
      '@media(max-width:980px){.rp-grid{columns:2}}' +
      '@media(max-width:640px){.rp-grid{columns:1}}' +
      '.rp-card{break-inside:avoid;margin:0 0 18px;padding:22px 22px 20px;background:' + t.card + ';border:1px solid ' + t.line + ';border-radius:20px;box-shadow:' + t.shadow + '}' +
      '.rp-card.rp-featured{border-color:color-mix(in srgb,' + accent + ' 55%,' + t.line + ')}' +
      '.rp-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}' +
      '.rp-stars{display:inline-flex;gap:2px;color:' + t.star + '}' +
      '.rp-chip{background:' + t.chip + ';color:' + t.chipInk + ';font-size:11.5px;font-weight:650;padding:3px 9px;border-radius:999px}' +
      '.rp blockquote{margin:0;font-size:16.5px;line-height:1.62;text-wrap:pretty}' +
      '.rp-foot-row{display:flex;align-items:center;gap:12px;margin-top:18px}' +
      '.rp-av{position:relative;width:40px;height:40px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-weight:750;font-size:13px;flex:none;overflow:hidden}' +
      '.rp-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.rp-name{font-weight:700;font-size:15px;line-height:1.25}' +
      '.rp-role{font-size:13px;color:' + t.muted + ';margin-top:2px;line-height:1.3}' +
      '.rp-video{display:inline-flex;align-items:center;gap:4px;margin-left:auto;padding:4px 10px;border-radius:999px;background:' + accent + ';font-size:11.5px;font-weight:700;text-decoration:none;flex:none}' +
      '.rp-cta-wrap{text-align:center;margin-top:28px}' +
      '.rp-cta{display:inline-flex;align-items:center;gap:6px;padding:13px 22px;border-radius:999px;background:' + accent + ';font-weight:700;font-size:15px;text-decoration:none;box-shadow:0 14px 28px -14px ' + accent + 'b0}' +
      '.rp-cta:hover{filter:brightness(1.06)}' +
      '.rp-empty{text-align:center;border:1px dashed ' + t.line + ';border-radius:24px;padding:44px 20px;color:' + t.muted + ';margin:0}' +
      '.rp-foot{text-align:center;margin-top:26px}' +
      '.rp-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:' + t.badge + ';border:1px solid ' + t.line + ';color:' + t.muted + ';font-size:12px;font-weight:600;text-decoration:none}' +
      '.rp-badge:hover{color:' + t.ink + '}' +
      (t.minimal
        ? '.rp-eyebrow{color:' + accent + ';background:transparent;padding:0}.rp-card{border-radius:0;border:0;border-top:1.5px solid ' + t.ink + ';padding:18px 0 24px;background:transparent;box-shadow:none;margin-bottom:8px}.rp-card.rp-featured{border-top-color:' + accent + '}.rp blockquote{font-family:Georgia,"Times New Roman",serif;font-size:20px;line-height:1.44;letter-spacing:-.005em}.rp h2{font-family:Georgia,"Times New Roman",serif;font-weight:600;letter-spacing:-.02em}'
        : '')
  }

  function renderHtml(data, slug) {
    var wall = data.wall || {}
    var theme = THEMES[wall.theme] || THEMES.light
    var accent = /^#[0-9a-fA-F]{6}$/.test(wall.accent || '') ? wall.accent : '#FF3D6E'
    var onAccent = bestText(accent)
    var items = Array.isArray(data.testimonials) ? data.testimonials : []
    var cards = items.map(function (t) {
      var tags = String(t.tags || '').split(',').filter(Boolean)
      var meta = ''
      if (wall.showStars && t.rating > 0) meta += stars(t.rating)
      for (var i = 0; i < tags.length && i < 3; i++) meta += '<span class="rp-chip">' + esc(tags[i]) + '</span>'
      var videoUrl = safeUrl(t.videoUrl)
      var video = videoUrl ? '<a class="rp-video" href="' + esc(videoUrl) + '" target="_blank" rel="noopener noreferrer" style="color:' + onAccent + '">▶ Video</a>' : ''
      var roleLine = [t.authorRole, t.authorCompany].filter(Boolean).map(esc).join(' · ')
      return '<article class="rp-card' + (t.featured ? ' rp-featured' : '') + '">' +
        (meta ? '<div class="rp-meta">' + meta + '</div>' : '') +
        '<blockquote><p style="margin:0">“' + esc(t.quote) + '”</p></blockquote>' +
        '<div class="rp-foot-row">' + avatar(t.authorName, t.avatarUrl) +
        '<div style="min-width:0;flex:1"><div class="rp-name">' + esc(t.authorName) + '</div>' +
        (roleLine ? '<div class="rp-role">' + roleLine + '</div>' : '') + '</div>' + video + '</div></article>'
    }).join('')
    var ctaUrl = safeUrl(wall.ctaUrl)
    var cta = wall.ctaLabel && ctaUrl
      ? '<div class="rp-cta-wrap"><a class="rp-cta" data-rp-cta href="' + esc(ctaUrl) + '" target="_blank" rel="noopener noreferrer" style="background:' + accent + ';color:' + onAccent + '">' + esc(wall.ctaLabel) + ' →</a></div>'
      : ''
    var badge = data.branding
      ? '<div class="rp-foot"><a class="rp-badge" href="' + esc(origin) + '/?utm_source=embed&utm_medium=widget&utm_campaign=' + encodeURIComponent(slug) + '" target="_blank" rel="noopener">' + heart() + ' Made with Raveproof · Create your wall</a></div>'
      : ''
    return '<style>' + styles(theme, accent) + '</style>' +
      '<div class="rp' + (theme.minimal ? ' rp-minimal' : ' rp-' + esc(wall.theme || 'light')) + '">' +
      '<div class="rp-head"><div class="rp-eyebrow">' + heart() + ' Wall of love</div>' +
      '<h2>' + esc(wall.headline || wall.title || 'What our customers say') + '</h2>' +
      (wall.subheadline ? '<p class="rp-sub">' + esc(wall.subheadline) + '</p>' : '') + '</div>' +
      (items.length ? '<div class="rp-grid">' + cards + '</div>' : '<p class="rp-empty">No testimonials published yet.</p>') +
      cta + badge + '</div>'
  }

  function wire(shadow, slug) {
    var cta = shadow.querySelector('[data-rp-cta]')
    if (!cta) return
    cta.addEventListener('click', function () {
      try {
        fetch(origin + '/api/public/walls/' + encodeURIComponent(slug) + '/click', { method: 'POST', keepalive: true, mode: 'cors', credentials: 'omit' }).catch(function () {})
      } catch (e) { /* tracking must never block the link */ }
    })
  }

  function mount(el, slug) {
    if (el.getAttribute('data-raveproof-ready')) return
    el.setAttribute('data-raveproof-ready', '1')
    var root = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el
    root.innerHTML = '<div style="padding:28px 0;text-align:center;font:14px system-ui,sans-serif;color:#8b7f93">Loading testimonials…</div>'
    fetch(origin + '/api/public/walls/' + encodeURIComponent(slug) + '/embed', { mode: 'cors', credentials: 'omit' })
      .then(function (res) {
        if (!res.ok) throw new Error('unavailable')
        return res.json()
      })
      .then(function (data) {
        root.innerHTML = renderHtml(data, slug)
        wire(root, slug)
      })
      .catch(function () {
        root.innerHTML = '<div style="padding:28px 0;text-align:center;font:14px system-ui,sans-serif;color:#8b7f93">Testimonials are unavailable right now.</div>'
      })
  }

  function init() {
    var nodes = document.querySelectorAll('[data-raveproof]')
    for (var i = 0; i < nodes.length; i++) {
      var slug = nodes[i].getAttribute('data-raveproof')
      if (slug) mount(nodes[i], slug)
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
