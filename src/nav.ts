export function go(to: string): void {
  const current = location.pathname + location.search + location.hash
  if (to !== current) history.pushState(null, '', to)
  window.dispatchEvent(new Event('rb:navigate'))
}
