import { EVENT_TYPES, type EventType } from '../../shared/board'
import { formatInt } from '../api'
import { Icon, type IconName } from '../icons'
import type { TabProps } from './shared'

const STATS: { key: EventType; label: string; icon: IconName; hint: string; tone: string }[] = [
  { key: 'wall_view', label: 'Wall views', icon: 'wall', hint: 'Hosted /w/ pages opened', tone: 'bg-rose/15 text-[#ff9bb2]' },
  { key: 'widget_load', label: 'Widget loads', icon: 'code', hint: 'Embeds rendered on other sites', tone: 'bg-tangerine/15 text-[#ffc08a]' },
  { key: 'cta_click', label: 'Button clicks', icon: 'bolt', hint: 'Call-to-action clicks on walls', tone: 'bg-lemon/15 text-lemon' },
  { key: 'form_view', label: 'Form views', icon: 'form', hint: 'Public form pages opened', tone: 'bg-grape/20 text-[#cbb6ff]' },
  { key: 'form_submit', label: 'Form submits', icon: 'mail', hint: 'Testimonials sent in', tone: 'bg-mint/15 text-mint' },
]

export function AnalyticsTab({ data, goTab }: TabProps) {
  const { totals, series, conversion } = data.analytics
  const totalEvents = EVENT_TYPES.reduce((sum, type) => sum + totals[type], 0)
  const maxReach = Math.max(1, ...series.map(day => Math.max(day.wall_view, day.widget_load)))
  const maxForm = Math.max(1, totals.form_view, totals.form_submit)
  const pct = (value: number, max: number) => (value > 0 ? `${Math.max(3, Math.round((value / max) * 100))}%` : '0%')
  const submitRate = totals.form_view > 0 ? Math.round((totals.form_submit / totals.form_view) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Analytics</h1>
        <p className="m-0 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-mist">
          The last 14 days of proof at work: how many people opened your walls, loaded your embeds, clicked your button and sent you a note. Counts only — no cookies, no profiles.
        </p>
      </div>

      {totalEvents === 0 && (
        <div className="card flex flex-col gap-4 border-dashed p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="m-0 font-bold">No activity in the last 14 days yet</p>
            <p className="m-0 mt-1 text-sm leading-relaxed text-mist">Once you share a wall link, embed a widget or send a form link, views and submissions show up here within a minute.</p>
          </div>
          <div className="flex flex-none flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => goTab('walls')}>Get wall links</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => goTab('forms')}>Get form link</button>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {STATS.map(stat => (
          <div key={stat.key} className="card p-4">
            <div className="flex items-center gap-2.5">
              <span className={`grid h-8 w-8 flex-none place-items-center rounded-xl ${stat.tone}`}><Icon name={stat.icon} size={16} /></span>
              <span className="text-[0.76rem] font-bold uppercase tracking-[0.08em] text-mist">{stat.label}</span>
            </div>
            <p className="m-0 mt-3 font-display text-[2rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{formatInt(totals[stat.key])}</p>
            <p className="m-0 mt-1.5 text-xs leading-snug text-faint">{stat.hint}</p>
          </div>
        ))}
        <div className="card border-rose/35 bg-[linear-gradient(160deg,rgba(255,61,110,0.16),rgba(34,26,49,0.9)_60%)] p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 flex-none place-items-center rounded-xl bg-rose/20 text-[#ff9bb2]"><Icon name="chart" size={16} /></span>
            <span className="text-[0.76rem] font-bold uppercase tracking-[0.08em] text-mist">Conversion</span>
          </div>
          <p className="m-0 mt-3 font-display text-[2rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{conversion}<span className="text-lg text-mist">%</span></p>
          <p className="m-0 mt-1.5 text-xs leading-snug text-faint">Submits ÷ form views over 14 days</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="chart-reach-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="chart-reach-title" className="m-0 font-display text-lg font-extrabold tracking-tight">Reach over the last 14 days</h2>
              <p className="m-0 mt-1 text-xs text-faint">Daily wall views and embed loads · UTC days</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-mist">
              <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-rose" aria-hidden="true" /> Wall views</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-lemon" aria-hidden="true" /> Widget loads</span>
            </div>
          </div>

          <div className="mt-6 flex h-[190px] items-end gap-[3px] sm:gap-1.5" role="img" aria-label={`Daily reach for the last 14 days. Wall views total ${formatInt(totals.wall_view)}, widget loads total ${formatInt(totals.widget_load)}.`}>
            {series.map((day, i) => (
              <div key={day.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <div className="flex h-full w-full items-end justify-center gap-[2px] sm:gap-1">
                  <span
                    className="w-[42%] max-w-[14px] rounded-t-[4px] bg-gradient-to-t from-rose/55 to-rose transition-[height] duration-500"
                    style={{ height: day.wall_view > 0 ? `${Math.max(4, (day.wall_view / maxReach) * 100)}%` : '0%' }}
                    title={`${day.day}: ${formatInt(day.wall_view)} wall view${day.wall_view === 1 ? '' : 's'}`}
                  />
                  <span
                    className="w-[42%] max-w-[14px] rounded-t-[4px] bg-gradient-to-t from-lemon/45 to-lemon transition-[height] duration-500"
                    style={{ height: day.widget_load > 0 ? `${Math.max(4, (day.widget_load / maxReach) * 100)}%` : '0%' }}
                    title={`${day.day}: ${formatInt(day.widget_load)} widget load${day.widget_load === 1 ? '' : 's'}`}
                  />
                </div>
                <span className={`h-4 text-[0.62rem] tabular-nums text-faint ${i % 2 === 0 || i === series.length - 1 ? '' : 'invisible'}`}>{Number(day.day.slice(8, 10))}</span>
              </div>
            ))}
          </div>
          <p className="m-0 mt-2 text-center text-[0.66rem] text-faint">Day of month · hover a bar for the exact count</p>
        </section>

        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="chart-funnel-title">
          <h2 id="chart-funnel-title" className="m-0 font-display text-lg font-extrabold tracking-tight">Form funnel</h2>
          <p className="m-0 mt-1 text-xs text-faint">From opening a form to sending a note</p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-cream">Form views</span>
                <span className="font-display text-xl font-extrabold tabular-nums">{formatInt(totals.form_view)}</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/6">
                <div className="h-full rounded-full bg-gradient-to-r from-grape to-[#b79bff]" style={{ width: pct(totals.form_view, maxForm) }} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-cream">Notes submitted</span>
                <span className="font-display text-xl font-extrabold tabular-nums">{formatInt(totals.form_submit)}</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/6">
                <div className="h-full rounded-full bg-gradient-to-r from-rose to-tangerine" style={{ width: pct(totals.form_submit, maxForm) }} />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-ink/40 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-mist">Submit rate</span>
              <span className="font-display text-2xl font-extrabold tracking-tight">{submitRate}%</span>
            </div>
            <p className="m-0 mt-1.5 text-xs leading-relaxed text-faint">
              {totals.form_view === 0
                ? 'No form views in this window yet. Share a form link to start the funnel.'
                : `${formatInt(totals.form_submit)} note${totals.form_submit === 1 ? '' : 's'} from ${formatInt(totals.form_view)} form view${totals.form_view === 1 ? '' : 's'}.`}
            </p>
          </div>

          {totals.cta_click > 0 && (
            <p className="m-0 mt-4 text-xs leading-relaxed text-faint">
              <Icon name="bolt" size={12} className="mr-1 inline text-lemon" />
              Your wall button was clicked {formatInt(totals.cta_click)} time{totals.cta_click === 1 ? '' : 's'} in the last 14 days.
            </p>
          )}
        </section>
      </div>

      <section className="card p-5 sm:p-6">
        <h2 className="m-0 font-display text-lg font-extrabold tracking-tight">How these numbers are counted</h2>
        <div className="mt-4 grid gap-x-8 gap-y-3 text-[0.88rem] leading-relaxed text-mist sm:grid-cols-2">
          <p className="m-0"><strong className="text-cream">Wall view</strong> — a hosted wall page at /w/your-wall finished loading.</p>
          <p className="m-0"><strong className="text-cream">Widget load</strong> — the embed script rendered your wall inside another website.</p>
          <p className="m-0"><strong className="text-cream">Button click</strong> — someone clicked the call-to-action button on a hosted wall or embed.</p>
          <p className="m-0"><strong className="text-cream">Form view</strong> — a customer opened your public form at /c/your-form.</p>
          <p className="m-0"><strong className="text-cream">Form submit</strong> — a customer sent a note (it still needs your approval before it goes public).</p>
          <p className="m-0"><strong className="text-cream">Privacy</strong> — aggregate counters stored per workspace per UTC day. No cookies, no fingerprinting and no third-party trackers on public walls or embeds.</p>
        </div>
      </section>
    </div>
  )
}
