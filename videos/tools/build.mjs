// Build self-contained video pages: inline local CSS/JS and embed the woff2 fonts as base64.
// Usage: node videos/tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const videos = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const fonts = path.join(videos, 'fonts')
const tokens = {
  __INTER__: 'inter-var.woff2',
  __FRAUNCES__: 'fraunces.woff2',
  __FRAUNCES_ITALIC__: 'fraunces-italic.woff2',
}
const cache = {}
const dataUrl = name => {
  if (!cache[name]) cache[name] = `data:font/woff2;base64,${readFileSync(path.join(fonts, name)).toString('base64')}`
  return cache[name]
}

function assemble(file, dir) {
  let html = readFileSync(file, 'utf8')
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) => `<style>\n${readFileSync(path.resolve(dir, href), 'utf8')}\n</style>`)
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
    const js = readFileSync(path.resolve(dir, src), 'utf8').replace(/<\/script/gi, '<\\/script')
    return `<script>\n${js}\n</script>`
  })
  for (const [token, font] of Object.entries(tokens)) html = html.replaceAll(token, dataUrl(font))
  return html
}

const src = path.join(videos, 'src')
for (const entry of readdirSync(src, { withFileTypes: true })) {
  let file, name, dir = src
  if (entry.isDirectory()) {
    file = path.join(src, entry.name, 'index.html'); dir = path.join(src, entry.name); name = entry.name + '.html'
  } else if (entry.name.endsWith('.html')) {
    file = path.join(src, entry.name); name = entry.name
  } else continue
  if (!existsSync(file)) continue
  const html = assemble(file, dir)
  writeFileSync(path.join(videos, name), html)
  console.log(`${entry.name} -> videos/${name} (${(html.length / 1024).toFixed(0)} kB)`)
}
