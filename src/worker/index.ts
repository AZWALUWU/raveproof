import { Hono, type Context, type MiddlewareHandler } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { z } from 'zod'
import {
  DAY, DEFAULT_ACCENT, EVENT_TYPES, PLANS, THEME_KEYS, WALL_THEMES,
  canAddForm, canAddTestimonial, canAddWall, canHideBranding, canUseTheme, canUseVideo, effectivePlan,
  firstError, limitMessage, makeSlug, normalizeHttpUrl, normalizeTags, normalizeVideoUrl, summarizeAnalytics,
  toCsv, utcDay, type EventType, type PlanKey, type ThemeKey,
} from '../shared/board'

type Bindings = { DB: D1Database; ASSETS: Fetcher }
type Variables = { userId: string; email: string; workspaceId: string }
type AppContext = { Bindings: Bindings; Variables: Variables }
type Row = Record<string, unknown>

const app = new Hono<AppContext>()
const cookieName = 'raveproof_session'
const SESSION_MS = 30 * DAY
const DEMO_TTL_MS = 2 * DAY
const DEMO_EMAIL_DOMAIN = 'raveproof.local'

// ---------- small helpers ----------
const hex = (bytes: Uint8Array) => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('')
const randomId = (length = 16) => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return [...crypto.getRandomValues(new Uint8Array(length))].map(b => alphabet[b % alphabet.length]).join('')
}
const clientIp = (c: Context<AppContext>) => c.req.header('CF-Connecting-IP') ?? 'local'
const isSecure = (c: Context<AppContext>) => new URL(c.req.url).protocol === 'https:'

async function hashIp(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`raveproof:${ip}`))
  return hex(new Uint8Array(digest).slice(0, 8))
}

async function limited(db: D1Database, action: string, ip: string, max: number, windowMs: number): Promise<boolean> {
  const key = `${action}:${await hashIp(ip)}:${Math.floor(Date.now() / windowMs)}`
  const row = await db.prepare('INSERT INTO rate_limits (key, hits) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET hits = hits + 1 RETURNING hits').bind(key).first<{ hits: number }>()
  return (row?.hits ?? 0) > max
}

async function derivePassword(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  // Workers caps PBKDF2 at 100k iterations in production; above that deriveBits throws NotSupportedError.
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, key, 256)
  return hex(new Uint8Array(bits))
}

const saltFromHex = (value: string) => Uint8Array.from(value.match(/../g) ?? [], h => parseInt(h, 16))

async function readBody<T>(c: Context<AppContext>, schema: z.ZodType<T>): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  let raw: unknown
  try {
    raw = await c.req.json()
  } catch {
    return { ok: false, error: 'Send a valid JSON body.' }
  }
  const parsed = schema.safeParse(raw)
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, error: firstError(parsed.error) }
}

async function track(db: D1Database, workspaceId: string, type: EventType): Promise<void> {
  await db.prepare(
    'INSERT INTO analytics_daily (workspace_id, day, type, count) VALUES (?, ?, ?, 1) ON CONFLICT(workspace_id, day, type) DO UPDATE SET count = count + 1',
  ).bind(workspaceId, utcDay(Date.now()), type).run()
}

// ---------- validation ----------
const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address.').max(254)
const passwordSchema = z.string().min(8, 'Password needs at least 8 characters.').max(128)
const hexColor = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Accent must be a hex colour like #FF3D6E.')
const slugSchema = z.string().trim().toLowerCase()
  .min(3, 'Link needs at least 3 characters.')
  .max(40, 'Link can be at most 40 characters.')
  .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, 'Use lowercase letters, numbers and dashes only.')
const googleableUrl = (label: string) => z.string().trim().max(300).default('')
  .refine(v => v === '' || normalizeHttpUrl(v) !== null, `${label} must be a valid http(s) URL.`)
const videoUrlField = z.string().trim().max(300).default('')
  .refine(v => v === '' || normalizeVideoUrl(v) !== null, 'Video must be a YouTube or Vimeo link.')

const registerSchema = z.object({ email: emailSchema, password: passwordSchema })
const loginSchema = z.object({ email: emailSchema, password: passwordSchema })
const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: passwordSchema,
})

const workspaceSchema = z.object({
  name: z.string().trim().min(2, 'Workspace name needs at least 2 characters.').max(60),
  brandName: z.string().trim().min(2, 'Brand name needs at least 2 characters.').max(60),
  website: googleableUrl('Website'),
  logoUrl: googleableUrl('Logo URL'),
  accent: hexColor,
})

const wallSchema = z.object({
  title: z.string().trim().min(2, 'Give the wall a title.').max(80),
  slug: slugSchema,
  headline: z.string().trim().min(2, 'Add a headline for the wall.').max(120),
  subheadline: z.string().trim().max(240).default(''),
  theme: z.enum(['light', 'midnight', 'editorial', 'sunset']).default('light'),
  accent: hexColor.default(DEFAULT_ACCENT),
  showStars: z.boolean().default(true),
  ctaLabel: z.string().trim().max(40).default(''),
  ctaUrl: z.string().trim().max(300).default('').refine(v => v === '' || normalizeHttpUrl(v) !== null, 'Button link must be a valid http(s) URL.'),
  footer: z.string().trim().max(200).default(''),
  hideBranding: z.boolean().default(false),
})

const formSchema = z.object({
  title: z.string().trim().min(2, 'Give the form a title.').max(80),
  slug: slugSchema,
  prompt: z.string().trim().min(4, 'Write the question you want answered.').max(160),
  intro: z.string().trim().max(240).default(''),
  thankYou: z.string().trim().min(2, 'Add a short thank-you message.').max(240),
})

const testimonialSchema = z.object({
  authorName: z.string().trim().min(1, 'Add the customer name.').max(80),
  authorRole: z.string().trim().max(80).default(''),
  authorCompany: z.string().trim().max(80).default(''),
  avatarUrl: googleableUrl('Avatar URL'),
  quote: z.string().trim().min(10, 'Quote should be at least 10 characters.').max(1200),
  rating: z.number().int().min(1, 'Pick a rating from 1 to 5.').max(5, 'Pick a rating from 1 to 5.').default(5),
  videoUrl: videoUrlField,
  tags: z.string().max(300).default(''),
  status: z.enum(['pending', 'approved', 'hidden']).default('approved'),
  featured: z.boolean().default(false),
})

const patchTestimonialSchema = z.object({
  status: z.enum(['pending', 'approved', 'hidden']).optional(),
  featured: z.boolean().optional(),
}).refine(v => v.status !== undefined || v.featured !== undefined, 'Nothing to update.')

const submissionSchema = z.object({
  authorName: z.string().trim().min(2, 'Please add your name.').max(80),
  authorRole: z.string().trim().max(80).default(''),
  authorCompany: z.string().trim().max(80).default(''),
  quote: z.string().trim().min(10, 'Tell us a little more — at least 10 characters.').max(1200),
  rating: z.number().int().min(1, 'Pick a star rating.').max(5, 'Pick a star rating.').default(5),
  videoUrl: videoUrlField,
  website: z.string().max(200).default(''),
})

const leadSchema = z.object({
  email: emailSchema,
  plan: z.enum(['pro', 'agency']).default('pro'),
  note: z.string().trim().max(300).default(''),
})

// ---------- row mapping ----------
type Workspace = {
  id: string; userId: string; name: string; slug: string; brandName: string; website: string; logoUrl: string
  accent: string; plan: PlanKey; isDemo: boolean; expiresAt: number | null; createdAt: number
}
type Wall = {
  id: string; title: string; slug: string; headline: string; subheadline: string; theme: ThemeKey; accent: string
  showStars: boolean; ctaLabel: string; ctaUrl: string; footer: string; hideBranding: boolean; createdAt: number; updatedAt: number
}
type Form = { id: string; title: string; slug: string; prompt: string; intro: string; thankYou: string; createdAt: number }
type Testimonial = {
  id: string; formId: string | null; authorName: string; authorRole: string; authorCompany: string; avatarUrl: string
  quote: string; rating: number; videoUrl: string; source: string; status: string; featured: boolean; tags: string
  createdAt: number; updatedAt: number
}

const toWorkspace = (row: Row): Workspace => ({
  id: row.id as string, userId: row.user_id as string, name: row.name as string, slug: row.slug as string,
  brandName: row.brand_name as string, website: row.website as string, logoUrl: row.logo_url as string,
  accent: row.accent as string, plan: row.plan as PlanKey, isDemo: Boolean(row.is_demo),
  expiresAt: (row.expires_at as number | null) ?? null, createdAt: row.created_at as number,
})
const toWall = (row: Row): Wall => ({
  id: row.id as string, title: row.title as string, slug: row.slug as string, headline: row.headline as string,
  subheadline: row.subheadline as string, theme: row.theme as ThemeKey, accent: row.accent as string,
  showStars: Boolean(row.show_stars), ctaLabel: row.cta_label as string, ctaUrl: row.cta_url as string,
  footer: row.footer as string, hideBranding: Boolean(row.hide_branding), createdAt: row.created_at as number, updatedAt: row.updated_at as number,
})
const toForm = (row: Row): Form => ({
  id: row.id as string, title: row.title as string, slug: row.slug as string, prompt: row.prompt as string,
  intro: row.intro as string, thankYou: row.thank_you as string, createdAt: row.created_at as number,
})
const toTestimonial = (row: Row): Testimonial => ({
  id: row.id as string, formId: (row.form_id as string | null) ?? null, authorName: row.author_name as string,
  authorRole: row.author_role as string, authorCompany: row.author_company as string, avatarUrl: row.avatar_url as string,
  quote: row.quote as string, rating: row.rating as number, videoUrl: row.video_url as string, source: row.source as string,
  status: row.status as string, featured: Boolean(row.featured), tags: row.tags as string,
  createdAt: row.created_at as number, updatedAt: row.updated_at as number,
})
const publicTestimonial = (t: Testimonial) => ({
  id: t.id, authorName: t.authorName, authorRole: t.authorRole, authorCompany: t.authorCompany, avatarUrl: t.avatarUrl,
  quote: t.quote, rating: t.rating, videoUrl: t.videoUrl, featured: t.featured, tags: t.tags, createdAt: t.createdAt,
})

async function workspaceForUser(db: D1Database, userId: string): Promise<Workspace | null> {
  const row = await db.prepare('SELECT * FROM workspaces WHERE user_id = ?').bind(userId).first<Row>()
  return row ? toWorkspace(row) : null
}

async function wallWithOwner(db: D1Database, slug: string): Promise<{ wall: Wall; workspace: Workspace } | null> {
  const wallRow = await db.prepare('SELECT * FROM walls WHERE slug = ?').bind(slug).first<Row>()
  if (!wallRow) return null
  const wsRow = await db.prepare('SELECT * FROM workspaces WHERE id = ?').bind(wallRow.workspace_id as string).first<Row>()
  if (!wsRow) return null
  return { wall: toWall(wallRow), workspace: toWorkspace(wsRow) }
}

async function approvedTestimonials(db: D1Database, workspaceId: string): Promise<Testimonial[]> {
  const { results } = await db.prepare(
    "SELECT * FROM testimonials WHERE workspace_id = ? AND status = 'approved' ORDER BY featured DESC, created_at DESC LIMIT 500",
  ).bind(workspaceId).all<Row>()
  return results.map(toTestimonial)
}

async function formWithOwner(db: D1Database, slug: string): Promise<{ form: Form; workspace: Workspace } | null> {
  const formRow = await db.prepare('SELECT * FROM forms WHERE slug = ?').bind(slug).first<Row>()
  if (!formRow) return null
  const wsRow = await db.prepare('SELECT * FROM workspaces WHERE id = ?').bind(formRow.workspace_id as string).first<Row>()
  if (!wsRow) return null
  return { form: toForm(formRow), workspace: toWorkspace(wsRow) }
}

async function countTestimonials(db: D1Database, workspaceId: string): Promise<number> {
  const row = await db.prepare('SELECT COUNT(*) AS n FROM testimonials WHERE workspace_id = ?').bind(workspaceId).first<{ n: number }>()
  return row?.n ?? 0
}

async function cleanupDemos(db: D1Database, now: number): Promise<void> {
  await db.prepare('DELETE FROM users WHERE email LIKE ? AND created_at <= ?').bind(`demo-%@${DEMO_EMAIL_DOMAIN}`, now - DEMO_TTL_MS - 60_000).run()
}

// ---------- sessions ----------
async function startSession(c: Context<AppContext>, userId: string): Promise<void> {
  const sid = crypto.randomUUID()
  const now = Date.now()
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(sid, userId, now + SESSION_MS, now),
    c.env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
  ])
  setCookie(c, cookieName, sid, { httpOnly: true, secure: isSecure(c), sameSite: 'Lax', path: '/', maxAge: Math.floor(SESSION_MS / 1000) })
}

const auth: MiddlewareHandler<AppContext> = async (c, next) => {
  const sid = getCookie(c, cookieName)
  if (!sid || !/^[0-9a-f-]{36}$/i.test(sid)) return c.json({ error: 'Please sign in again.' }, 401)
  const row = await c.env.DB.prepare(
    `SELECT users.id AS id, users.email AS email, workspaces.id AS workspace_id, workspaces.is_demo AS is_demo, workspaces.expires_at AS expires_at
     FROM sessions JOIN users ON users.id = sessions.user_id JOIN workspaces ON workspaces.user_id = users.id
     WHERE sessions.id = ? AND sessions.expires_at > ?`,
  ).bind(sid, Date.now()).first<{ id: string; email: string; workspace_id: string; is_demo: number; expires_at: number | null }>()
  if (!row) return c.json({ error: 'Your session has expired. Please sign in again.' }, 401)
  if (row.is_demo && (row.expires_at ?? 0) <= Date.now()) return c.json({ error: 'This demo workspace has expired. Start a fresh one or create your free account.' }, 401)
  c.set('userId', row.id)
  c.set('email', row.email)
  c.set('workspaceId', row.workspace_id)
  await next()
}

app.onError((error, c) => {
  console.error(error)
  return c.json({ error: 'Something went wrong. Please try again.' }, 500)
})

// Same-origin guard for cookie-authenticated mutations. Public embed routes are intentionally open (CORS).
app.use('/api/*', async (c, next) => {
  const method = c.req.method
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && !c.req.path.startsWith('/api/public/')) {
    const origin = c.req.header('Origin')
    if (origin) {
      try {
        if (new URL(origin).host !== new URL(c.req.url).host) return c.json({ error: 'Cross-origin request blocked.' }, 403)
      } catch {
        return c.json({ error: 'Cross-origin request blocked.' }, 403)
      }
    }
  }
  await next()
})

app.use('/api/public/*', async (c, next) => {
  if (c.req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400',
      },
    })
  }
  await next()
  c.header('Access-Control-Allow-Origin', '*')
  c.header('Cache-Control', 'no-store')
})

app.get('/api/health', c => c.json({ ok: true }))

// ---------- auth ----------
app.post('/api/auth/register', async c => {
  const db = c.env.DB
  const body = await readBody(c, registerSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  if (await limited(db, 'register', clientIp(c), 5, 3_600_000)) return c.json({ error: 'Too many sign-ups from this connection. Try again later.' }, 429)
  const existing = await db.prepare('SELECT id FROM users WHERE email = ?').bind(body.data.email).first<{ id: string }>()
  if (existing) return c.json({ error: 'That email is already registered. Sign in instead.' }, 409)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const userId = crypto.randomUUID()
  const workspaceId = crypto.randomUUID()
  const now = Date.now()
  const local = body.data.email.split('@')[0] ?? 'my brand'
  const brandName = local.replace(/[._-]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase()).trim().slice(0, 40) || 'My brand'
  const workspaceSlug = makeSlug(local, randomId(5)) || `ws-${randomId(6)}`
  try {
    await db.batch([
      db.prepare('INSERT INTO users (id, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(userId, body.data.email, await derivePassword(body.data.password, salt), hex(salt), now),
      db.prepare('INSERT INTO workspaces (id, user_id, name, slug, brand_name, website, logo_url, accent, plan, is_demo, expires_at, created_at) VALUES (?, ?, ?, ?, ?, \'\', \'\', ?, \'free\', 0, NULL, ?)')
        .bind(workspaceId, userId, 'My workspace', workspaceSlug, brandName, DEFAULT_ACCENT, now),
    ])
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error))) return c.json({ error: 'That email is already registered. Sign in instead.' }, 409)
    throw error
  }
  await startSession(c, userId)
  return c.json({ user: { id: userId, email: body.data.email } }, 201)
})

app.post('/api/auth/login', async c => {
  const db = c.env.DB
  const body = await readBody(c, loginSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  if (await limited(db, 'login', clientIp(c), 12, 600_000)) return c.json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
  const user = await db.prepare('SELECT id, email, password_hash, password_salt FROM users WHERE email = ?').bind(body.data.email)
    .first<{ id: string; email: string; password_hash: string; password_salt: string }>()
  const salt = user && user.password_salt ? saltFromHex(user.password_salt) : crypto.getRandomValues(new Uint8Array(16))
  const candidate = await derivePassword(body.data.password, salt)
  if (!user || !user.password_hash || candidate !== user.password_hash) return c.json({ error: 'Email or password is incorrect.' }, 401)
  await startSession(c, user.id)
  return c.json({ user: { id: user.id, email: user.email } })
})

app.post('/api/auth/logout', async c => {
  const sid = getCookie(c, cookieName)
  if (sid && /^[0-9a-f-]{36}$/i.test(sid)) await c.env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(sid).run()
  deleteCookie(c, cookieName, { path: '/', secure: isSecure(c), sameSite: 'Lax' })
  return c.json({ ok: true })
})

app.get('/api/auth/me', async c => {
  const sid = getCookie(c, cookieName)
  if (!sid || !/^[0-9a-f-]{36}$/i.test(sid)) return c.json({ user: null })
  const row = await c.env.DB.prepare(
    `SELECT users.id AS id, users.email AS email, workspaces.is_demo AS is_demo, workspaces.expires_at AS expires_at
     FROM sessions JOIN users ON users.id = sessions.user_id JOIN workspaces ON workspaces.user_id = users.id
     WHERE sessions.id = ? AND sessions.expires_at > ?`,
  ).bind(sid, Date.now()).first<{ id: string; email: string; is_demo: number; expires_at: number | null }>()
  if (!row || (row.is_demo && (row.expires_at ?? 0) <= Date.now())) return c.json({ user: null })
  return c.json({ user: { id: row.id, email: row.email, demo: Boolean(row.is_demo), demoExpiresAt: row.expires_at } })
})

// ---------- demo workspace ----------
type SeedTestimonial = {
  name: string; role: string; company: string; quote: string; rating: number
  status: 'approved' | 'pending' | 'hidden'; featured?: boolean; tags: string; daysAgo: number; videoUrl?: string; source?: 'form' | 'manual'
}

const DEMO_STORIES: SeedTestimonial[] = [
  { name: 'Maya Kusuma', role: 'Founder', company: 'Bloom & Co.', quote: 'Halcyon took our half-formed idea and gave us a brand we are proud to put on everything. Our launch waitlist filled in four days.', rating: 5, status: 'approved', featured: true, tags: 'Branding,Launch', daysAgo: 3, source: 'form' },
  { name: 'Dimas Prasetyo', role: 'CEO', company: 'Aruna Logistics', quote: 'They rebuilt our booking site in three weeks. Enquiries are up, support tickets are down, and the whole team finally knows how to update the site.', rating: 5, status: 'approved', tags: 'Web design', daysAgo: 5, source: 'form' },
  { name: 'Sarah Lim', role: 'Head of Marketing', company: 'Kopi Kita', quote: 'The clearest design process I have been through. Every review felt calm, focused, and one step ahead of what we actually needed.', rating: 5, status: 'approved', featured: true, tags: 'Process', daysAgo: 8, source: 'form' },
  { name: 'Rizky Ramadhan', role: 'Founder', company: 'Nadi Health', quote: 'Our app used to feel like a spreadsheet. Now patients tell us it feels like a friend. Worth every rupiah.', rating: 5, status: 'approved', tags: 'Product design,App', daysAgo: 11, source: 'form' },
  { name: 'Nadia Putri', role: 'Owner', company: 'Studio Amara', quote: 'I came for a logo and left with a brand playbook, a website, and a launch plan I still use a year later.', rating: 5, status: 'approved', tags: 'Branding', daysAgo: 14, source: 'form' },
  { name: 'Kevin Tan', role: 'COO', company: 'Loka Travel', quote: 'Conversion on our landing page doubled after the redesign. They asked better questions than agencies twice their size.', rating: 5, status: 'approved', tags: 'Web design,Results', daysAgo: 18, source: 'form', videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
  { name: 'Putu Ayu', role: 'Director', company: 'Sari Ceramics', quote: 'They listened to our story and made it feel modern without losing where we come from. Our online orders have never been stronger.', rating: 5, status: 'approved', tags: 'Branding,E-commerce', daysAgo: 22, source: 'form' },
  { name: 'Arif Hidayat', role: 'Co-founder', company: 'Rumbai Coffee', quote: 'Fast, thoughtful, and genuinely invested. Even our regulars noticed the new menu and packaging.', rating: 4, status: 'approved', tags: 'Packaging', daysAgo: 27, source: 'form' },
  { name: 'Clara Wijaya', role: 'Marketing Lead', company: 'Teduh Home', quote: 'Every touchpoint now sounds like one brand. The style guide alone has saved our team weeks.', rating: 5, status: 'approved', tags: 'Brand system', daysAgo: 31, source: 'form' },
  { name: 'Bima Santoso', role: 'Founder', company: 'Karib Finance', quote: 'They turned a complicated product into a landing page my mother could understand. Demo bookings jumped in the first month.', rating: 5, status: 'approved', tags: 'Web design,Fintech', daysAgo: 36, source: 'form' },
  { name: 'Intan Permata', role: 'Owner', company: 'Bunga Floral', quote: 'Working with Halcyon felt like adding a senior design partner to our tiny team. I only wish we had started sooner.', rating: 5, status: 'approved', tags: 'Retainer', daysAgo: 42, source: 'form' },
  { name: 'Yoga Pratama', role: 'GM', company: 'Selera Group', quote: 'Clear timelines, zero drama, and a website that finally looks as good as our food tastes.', rating: 5, status: 'approved', tags: 'Web design', daysAgo: 49, source: 'form' },
  { name: 'Tiara Anggraini', role: 'Community Manager', company: 'Baca Bareng', quote: 'Our reading club’s new site is so warm and easy to use. Members keep telling me how lovely it looks.', rating: 5, status: 'pending', tags: 'Web design', daysAgo: 1, source: 'form' },
  { name: 'Fajar Nugroho', role: 'Founder', company: 'Lumbung Farm', quote: 'The new identity helped us get into three supermarkets. Really grateful for the guidance.', rating: 5, status: 'pending', tags: 'Branding', daysAgo: 2, source: 'form' },
  { name: 'Dewi Lestari', role: 'Owner', company: 'Rumah Tenun', quote: 'Beautiful work and a team that actually replies on WhatsApp. The wall of love is a great touch.', rating: 4, status: 'pending', tags: 'Branding', daysAgo: 4, source: 'form' },
  { name: 'Bagus Setiawan', role: 'Former client', company: '', quote: 'We had a bumpy start with timing, but the final result came together nicely in the end.', rating: 3, status: 'hidden', tags: 'Feedback', daysAgo: 6, source: 'manual' },
]

app.post('/api/auth/demo', async c => {
  const db = c.env.DB
  if (await limited(db, 'demo', clientIp(c), 6, 3_600_000)) return c.json({ error: 'Too many demo sessions from this connection. Try again later.' }, 429)
  const now = Date.now()
  await cleanupDemos(db, now)
  const short = randomId(6)
  const userId = crypto.randomUUID()
  const workspaceId = crypto.randomUUID()
  const email = `demo-${short}@${DEMO_EMAIL_DOMAIN}`
  const expiresAt = now + DEMO_TTL_MS
  const statements: D1PreparedStatement[] = [
    db.prepare("INSERT INTO users (id, email, password_hash, password_salt, created_at) VALUES (?, ?, '', '', ?)").bind(userId, email, now),
    db.prepare(`INSERT INTO workspaces (id, user_id, name, slug, brand_name, website, logo_url, accent, plan, is_demo, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, '', ?, 'free', 1, ?, ?)`)
      .bind(workspaceId, userId, 'Halcyon Studio (Demo)', `demo-${short}`, 'Halcyon Studio', 'https://halcyon.example', '#FF3D6E', expiresAt, now),
  ]

  const formId = crypto.randomUUID()
  const form2Id = crypto.randomUUID()
  statements.push(
    db.prepare('INSERT INTO forms (id, workspace_id, title, slug, prompt, intro, thank_you, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(formId, workspaceId, 'Share your Halcyon story', `halcyon-${short}-story`, 'What did you love about working with Halcyon Studio?', 'It takes about a minute. Your words might be featured on our wall of love.', 'Thank you! Your kind words mean the world to us.', now),
    db.prepare('INSERT INTO forms (id, workspace_id, title, slug, prompt, intro, thank_you, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(form2Id, workspaceId, 'Quick check-in', `halcyon-${short}-checkin`, 'How did we do? Tell us in a sentence or two.', 'You just wrapped a project with Halcyon — how did it go?', 'Thanks for the note! We read every one.', now),
  )

  const wallId = crypto.randomUUID()
  const wall2Id = crypto.randomUUID()
  statements.push(
    db.prepare(`INSERT INTO walls (id, workspace_id, title, slug, headline, subheadline, theme, accent, show_stars, cta_label, cta_url, footer, hide_branding, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'light', '#FF3D6E', 1, ?, ?, ?, 0, ?, ?)`)
      .bind(wallId, workspaceId, 'Wall of Love', `halcyon-${short}-love`, 'Brands that bloomed with Halcyon', 'Real notes from founders and teams we have had the joy of designing with.', 'Start a project', 'https://halcyon.example/contact', 'Halcyon Studio · Brand & web design for teams who care.', now, now),
    db.prepare(`INSERT INTO walls (id, workspace_id, title, slug, headline, subheadline, theme, accent, show_stars, cta_label, cta_url, footer, hide_branding, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'midnight', '#FF8A3D', 1, '', '', '', 0, ?, ?)`)
      .bind(wall2Id, workspaceId, 'Client Stories', `halcyon-${short}-stories`, 'Why teams keep coming back', 'The results clients talk about after launch.', now, now),
  )

  DEMO_STORIES.forEach((story, index) => {
    const createdAt = now - story.daysAgo * DAY - index * 3600_000
    statements.push(
      db.prepare(`INSERT INTO testimonials (id, workspace_id, form_id, author_name, author_role, author_company, avatar_url, quote, rating, video_url, source, status, featured, tags, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(crypto.randomUUID(), workspaceId, story.source === 'manual' ? null : formId, story.name, story.role, story.company, story.quote, story.rating, story.videoUrl ?? '', story.source ?? 'form', story.status, story.featured ? 1 : 0, story.tags, createdAt, createdAt),
    )
  })

  for (let ago = 6; ago >= 0; ago--) {
    const day = utcDay(now - ago * DAY)
    const counts: Record<EventType, number> = {
      wall_view: 26 + ago * 4 + (ago % 3) * 5,
      widget_load: 14 + ago * 2 + (ago % 2) * 3,
      cta_click: 3 + (ago % 3),
      form_view: 9 + (ago % 4) * 2,
      form_submit: 2 + (ago % 2),
    }
    for (const type of EVENT_TYPES) {
      statements.push(db.prepare('INSERT INTO analytics_daily (workspace_id, day, type, count) VALUES (?, ?, ?, ?)').bind(workspaceId, day, type, counts[type]))
    }
  }

  await db.batch(statements)
  await startSession(c, userId)
  return c.json({ user: { id: userId, email }, demo: { slug: workspaceId, wallSlug: `halcyon-${short}-love`, formSlug: `halcyon-${short}-story`, expiresAt } }, 201)
})

// ---------- app data ----------
const planPayload = (workspace: Workspace) => {
  const key = effectivePlan(workspace.plan)
  return {
    key,
    billingPlan: workspace.plan,
    beta: effectivePlan('free') !== 'free',
    limits: PLANS[key],
    themes: WALL_THEMES,
    canHideBranding: canHideBranding(key),
    canVideo: canUseVideo(key),
  }
}

app.get('/api/app', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const [wallsRes, formsRes, testimonialsRes, analyticsRes] = await db.batch([
    db.prepare('SELECT * FROM walls WHERE workspace_id = ? ORDER BY created_at ASC').bind(workspace.id),
    db.prepare('SELECT * FROM forms WHERE workspace_id = ? ORDER BY created_at ASC').bind(workspace.id),
    db.prepare('SELECT * FROM testimonials WHERE workspace_id = ? ORDER BY created_at DESC LIMIT 2000').bind(workspace.id),
    db.prepare('SELECT day, type, count FROM analytics_daily WHERE workspace_id = ? ORDER BY day ASC').bind(workspace.id),
  ])
  const walls = (wallsRes.results as Row[]).map(toWall)
  const forms = (formsRes.results as Row[]).map(toForm)
  const testimonials = (testimonialsRes.results as Row[]).map(toTestimonial)
  const analyticsRows = (analyticsRes.results as Row[]).map(r => ({ day: r.day as string, type: r.type as string, count: r.count as number }))
  return c.json({
    workspace, plan: planPayload(workspace), walls, forms, testimonials,
    analytics: summarizeAnalytics(analyticsRows, Date.now(), 14), serverNow: Date.now(),
  })
})

app.put('/api/workspace', auth, async c => {
  const body = await readBody(c, workspaceSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  await c.env.DB.prepare('UPDATE workspaces SET name = ?, brand_name = ?, website = ?, logo_url = ?, accent = ? WHERE id = ?')
    .bind(d.name, d.brandName, normalizeHttpUrl(d.website) ?? '', normalizeHttpUrl(d.logoUrl) ?? '', d.accent.toUpperCase(), c.get('workspaceId')).run()
  const workspace = await workspaceForUser(c.env.DB, c.get('userId'))
  return c.json({ workspace, plan: workspace ? planPayload(workspace) : null })
})

app.post('/api/workspace/password', auth, async c => {
  const db = c.env.DB
  const body = await readBody(c, passwordChangeSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const user = await db.prepare('SELECT password_hash, password_salt FROM users WHERE id = ?').bind(c.get('userId')).first<{ password_hash: string; password_salt: string }>()
  if (!user || !user.password_hash || !user.password_salt) return c.json({ error: 'This workspace has no password to change.' }, 400)
  if (await limited(db, 'password', clientIp(c), 10, 600_000)) return c.json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
  if (await derivePassword(body.data.currentPassword, saltFromHex(user.password_salt)) !== user.password_hash) {
    return c.json({ error: 'Current password is incorrect.' }, 400)
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  await db.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(await derivePassword(body.data.newPassword, salt), hex(salt), c.get('userId')).run()
  return c.json({ ok: true })
})

app.delete('/api/workspace', auth, async c => {
  const db = c.env.DB
  await db.batch([
    db.prepare('DELETE FROM workspaces WHERE id = ?').bind(c.get('workspaceId')),
    db.prepare('DELETE FROM users WHERE id = ?').bind(c.get('userId')),
  ])
  deleteCookie(c, cookieName, { path: '/', secure: isSecure(c), sameSite: 'Lax' })
  return c.json({ ok: true })
})

app.get('/api/workspace/export', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const { results } = await db.prepare('SELECT * FROM testimonials WHERE workspace_id = ? ORDER BY created_at DESC').bind(workspace.id).all<Row>()
  const testimonials = results.map(toTestimonial)
  if (c.req.query('format') === 'json') {
    return c.json({ brand: workspace.brandName, exportedAt: new Date().toISOString(), testimonials })
  }
  const csv = toCsv(testimonials)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="raveproof-testimonials.csv"',
    },
  })
})

app.post('/api/leads', auth, async c => {
  const body = await readBody(c, leadSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  await c.env.DB.prepare(
    `INSERT INTO leads (id, workspace_id, email, plan, note, created_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(workspace_id, email) DO UPDATE SET plan = excluded.plan, note = excluded.note, created_at = excluded.created_at`,
  ).bind(crypto.randomUUID(), c.get('workspaceId'), body.data.email, body.data.plan, body.data.note, Date.now()).run()
  return c.json({ ok: true, message: 'You are on the list. We will email you when checkout opens.' }, 201)
})

// ---------- testimonials ----------
app.post('/api/testimonials', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const body = await readBody(c, testimonialSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const plan = effectivePlan(workspace.plan)
  const existing = await countTestimonials(db, workspace.id)
  if (!canAddTestimonial(plan, existing)) return c.json({ error: limitMessage('testimonials', plan) }, 403)
  const videoUrl = normalizeVideoUrl(d.videoUrl)
  if (videoUrl === null) return c.json({ error: 'Video must be a YouTube or Vimeo link.' }, 400)
  if (videoUrl && !canUseVideo(plan)) return c.json({ error: limitMessage('video', plan) }, 403)
  const avatarUrl = normalizeHttpUrl(d.avatarUrl)
  if (avatarUrl === null) return c.json({ error: 'Avatar URL must be a valid http(s) URL.' }, 400)
  const now = Date.now()
  const id = crypto.randomUUID()
  await db.prepare(`INSERT INTO testimonials (id, workspace_id, form_id, author_name, author_role, author_company, avatar_url, quote, rating, video_url, source, status, featured, tags, created_at, updated_at)
    VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'manual', ?, ?, ?, ?, ?)`)
    .bind(id, workspace.id, d.authorName, d.authorRole, d.authorCompany, avatarUrl, d.quote, d.rating, videoUrl, d.status, d.featured ? 1 : 0, normalizeTags(d.tags), now, now).run()
  const row = await db.prepare('SELECT * FROM testimonials WHERE id = ?').bind(id).first<Row>()
  return c.json({ testimonial: row ? toTestimonial(row) : null }, 201)
})

app.put('/api/testimonials/:id', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const current = await db.prepare('SELECT * FROM testimonials WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), workspace.id).first<Row>()
  if (!current) return c.json({ error: 'Testimonial not found.' }, 404)
  const body = await readBody(c, testimonialSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const plan = effectivePlan(workspace.plan)
  const videoUrl = normalizeVideoUrl(d.videoUrl)
  if (videoUrl === null) return c.json({ error: 'Video must be a YouTube or Vimeo link.' }, 400)
  if (videoUrl && !canUseVideo(plan)) return c.json({ error: limitMessage('video', plan) }, 403)
  const avatarUrl = normalizeHttpUrl(d.avatarUrl)
  if (avatarUrl === null) return c.json({ error: 'Avatar URL must be a valid http(s) URL.' }, 400)
  await db.prepare(`UPDATE testimonials SET author_name = ?, author_role = ?, author_company = ?, avatar_url = ?, quote = ?, rating = ?, video_url = ?, status = ?, featured = ?, tags = ?, updated_at = ? WHERE id = ? AND workspace_id = ?`)
    .bind(d.authorName, d.authorRole, d.authorCompany, avatarUrl, d.quote, d.rating, videoUrl, d.status, d.featured ? 1 : 0, normalizeTags(d.tags), Date.now(), current.id as string, workspace.id).run()
  const row = await db.prepare('SELECT * FROM testimonials WHERE id = ?').bind(current.id as string).first<Row>()
  return c.json({ testimonial: row ? toTestimonial(row) : null })
})

app.patch('/api/testimonials/:id', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const current = await db.prepare('SELECT * FROM testimonials WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), workspace.id).first<Row>()
  if (!current) return c.json({ error: 'Testimonial not found.' }, 404)
  const body = await readBody(c, patchTestimonialSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const status = body.data.status ?? (current.status as string)
  const featured = body.data.featured !== undefined ? (body.data.featured ? 1 : 0) : (current.featured as number)
  await db.prepare('UPDATE testimonials SET status = ?, featured = ?, updated_at = ? WHERE id = ? AND workspace_id = ?')
    .bind(status, featured, Date.now(), current.id as string, workspace.id).run()
  const row = await db.prepare('SELECT * FROM testimonials WHERE id = ?').bind(current.id as string).first<Row>()
  return c.json({ testimonial: row ? toTestimonial(row) : null })
})

app.delete('/api/testimonials/:id', auth, async c => {
  const result = await c.env.DB.prepare('DELETE FROM testimonials WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), c.get('workspaceId')).run()
  if (!result.meta.changes) return c.json({ error: 'Testimonial not found.' }, 404)
  return c.json({ ok: true })
})

// ---------- walls ----------
function wallConflicts(plan: PlanKey, d: z.infer<typeof wallSchema>): string | null {
  if (!canUseTheme(plan, d.theme)) return limitMessage('theme', plan, d.theme)
  if (d.hideBranding && !canHideBranding(plan)) return limitMessage('branding', plan)
  if ((d.ctaLabel && !d.ctaUrl) || (!d.ctaLabel && d.ctaUrl)) return 'Add both a button label and a link, or leave both empty.'
  return null
}

app.post('/api/walls', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const body = await readBody(c, wallSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const plan = effectivePlan(workspace.plan)
  const count = await db.prepare('SELECT COUNT(*) AS n FROM walls WHERE workspace_id = ?').bind(workspace.id).first<{ n: number }>()
  if (!canAddWall(plan, count?.n ?? 0)) return c.json({ error: limitMessage('walls', plan) }, 403)
  const conflict = wallConflicts(plan, d)
  if (conflict) return c.json({ error: conflict }, 403)
  const taken = await db.prepare('SELECT id FROM walls WHERE slug = ?').bind(d.slug).first<{ id: string }>()
  if (taken) return c.json({ error: 'That wall link is already taken. Try another one.' }, 409)
  const now = Date.now()
  const id = crypto.randomUUID()
  try {
    await db.prepare(`INSERT INTO walls (id, workspace_id, title, slug, headline, subheadline, theme, accent, show_stars, cta_label, cta_url, footer, hide_branding, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, workspace.id, d.title, d.slug, d.headline, d.subheadline, d.theme, d.accent.toUpperCase(), d.showStars ? 1 : 0, d.ctaLabel, normalizeHttpUrl(d.ctaUrl) ?? '', d.footer, d.hideBranding ? 1 : 0, now, now).run()
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error))) return c.json({ error: 'That wall link is already taken. Try another one.' }, 409)
    throw error
  }
  const row = await db.prepare('SELECT * FROM walls WHERE id = ?').bind(id).first<Row>()
  return c.json({ wall: row ? toWall(row) : null }, 201)
})

app.put('/api/walls/:id', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const existing = await db.prepare('SELECT id FROM walls WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), workspace.id).first<{ id: string }>()
  if (!existing) return c.json({ error: 'Wall not found.' }, 404)
  const body = await readBody(c, wallSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const plan = effectivePlan(workspace.plan)
  const conflict = wallConflicts(plan, d)
  if (conflict) return c.json({ error: conflict }, 403)
  const taken = await db.prepare('SELECT id FROM walls WHERE slug = ? AND id != ?').bind(d.slug, existing.id).first<{ id: string }>()
  if (taken) return c.json({ error: 'That wall link is already taken. Try another one.' }, 409)
  try {
    await db.prepare(`UPDATE walls SET title = ?, slug = ?, headline = ?, subheadline = ?, theme = ?, accent = ?, show_stars = ?, cta_label = ?, cta_url = ?, footer = ?, hide_branding = ?, updated_at = ? WHERE id = ? AND workspace_id = ?`)
      .bind(d.title, d.slug, d.headline, d.subheadline, d.theme, d.accent.toUpperCase(), d.showStars ? 1 : 0, d.ctaLabel, normalizeHttpUrl(d.ctaUrl) ?? '', d.footer, d.hideBranding ? 1 : 0, Date.now(), existing.id, workspace.id).run()
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error))) return c.json({ error: 'That wall link is already taken. Try another one.' }, 409)
    throw error
  }
  const row = await db.prepare('SELECT * FROM walls WHERE id = ?').bind(existing.id).first<Row>()
  return c.json({ wall: row ? toWall(row) : null })
})

app.delete('/api/walls/:id', auth, async c => {
  const result = await c.env.DB.prepare('DELETE FROM walls WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), c.get('workspaceId')).run()
  if (!result.meta.changes) return c.json({ error: 'Wall not found.' }, 404)
  return c.json({ ok: true })
})

// ---------- forms ----------
app.post('/api/forms', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const body = await readBody(c, formSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const plan = effectivePlan(workspace.plan)
  const count = await db.prepare('SELECT COUNT(*) AS n FROM forms WHERE workspace_id = ?').bind(workspace.id).first<{ n: number }>()
  if (!canAddForm(plan, count?.n ?? 0)) return c.json({ error: limitMessage('forms', plan) }, 403)
  const taken = await db.prepare('SELECT id FROM forms WHERE slug = ?').bind(d.slug).first<{ id: string }>()
  if (taken) return c.json({ error: 'That form link is already taken. Try another one.' }, 409)
  const id = crypto.randomUUID()
  try {
    await db.prepare('INSERT INTO forms (id, workspace_id, title, slug, prompt, intro, thank_you, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, workspace.id, d.title, d.slug, d.prompt, d.intro, d.thankYou, Date.now()).run()
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error))) return c.json({ error: 'That form link is already taken. Try another one.' }, 409)
    throw error
  }
  const row = await db.prepare('SELECT * FROM forms WHERE id = ?').bind(id).first<Row>()
  return c.json({ form: row ? toForm(row) : null }, 201)
})

app.put('/api/forms/:id', auth, async c => {
  const db = c.env.DB
  const workspace = await workspaceForUser(db, c.get('userId'))
  if (!workspace) return c.json({ error: 'Workspace not found.' }, 404)
  const existing = await db.prepare('SELECT id FROM forms WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), workspace.id).first<{ id: string }>()
  if (!existing) return c.json({ error: 'Form not found.' }, 404)
  const body = await readBody(c, formSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  const taken = await db.prepare('SELECT id FROM forms WHERE slug = ? AND id != ?').bind(d.slug, existing.id).first<{ id: string }>()
  if (taken) return c.json({ error: 'That form link is already taken. Try another one.' }, 409)
  try {
    await db.prepare('UPDATE forms SET title = ?, slug = ?, prompt = ?, intro = ?, thank_you = ? WHERE id = ? AND workspace_id = ?')
      .bind(d.title, d.slug, d.prompt, d.intro, d.thankYou, existing.id, workspace.id).run()
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error))) return c.json({ error: 'That form link is already taken. Try another one.' }, 409)
    throw error
  }
  const row = await db.prepare('SELECT * FROM forms WHERE id = ?').bind(existing.id).first<Row>()
  return c.json({ form: row ? toForm(row) : null })
})

app.delete('/api/forms/:id', auth, async c => {
  const result = await c.env.DB.prepare('DELETE FROM forms WHERE id = ? AND workspace_id = ?').bind(c.req.param('id'), c.get('workspaceId')).run()
  if (!result.meta.changes) return c.json({ error: 'Form not found.' }, 404)
  return c.json({ ok: true })
})

// ---------- public: walls ----------
app.get('/api/public/walls/:slug', async c => {
  const db = c.env.DB
  const found = await wallWithOwner(db, c.req.param('slug'))
  if (!found) return c.json({ error: 'That wall does not exist.' }, 404)
  const { wall, workspace } = found
  await track(db, workspace.id, 'wall_view').catch(() => {})
  const testimonials = await approvedTestimonials(db, workspace.id)
  return c.json({
    wall: { ...wall, id: undefined },
    brand: { name: workspace.brandName, website: workspace.website, logoUrl: workspace.logoUrl, accent: workspace.accent },
    testimonials: testimonials.map(publicTestimonial),
    branding: !(wall.hideBranding && canHideBranding(workspace.plan)),
  })
})

app.get('/api/public/walls/:slug/embed', async c => {
  const db = c.env.DB
  const found = await wallWithOwner(db, c.req.param('slug'))
  if (!found) return c.json({ error: 'That wall does not exist.' }, 404)
  const { wall, workspace } = found
  await track(db, workspace.id, 'widget_load').catch(() => {})
  const testimonials = await approvedTestimonials(db, workspace.id)
  return c.json({
    wall: { ...wall, id: undefined, workspaceId: undefined },
    brand: { name: workspace.brandName, website: workspace.website, logoUrl: workspace.logoUrl },
    testimonials: testimonials.map(publicTestimonial),
    branding: !(wall.hideBranding && canHideBranding(workspace.plan)),
  })
})

app.post('/api/public/walls/:slug/click', async c => {
  const db = c.env.DB
  const wall = await db.prepare('SELECT workspace_id FROM walls WHERE slug = ?').bind(c.req.param('slug')).first<{ workspace_id: string }>()
  if (!wall) return c.json({ error: 'That wall does not exist.' }, 404)
  await track(db, wall.workspace_id, 'cta_click')
  return c.json({ ok: true })
})

// ---------- public: forms ----------
app.get('/api/public/forms/:slug', async c => {
  const db = c.env.DB
  const found = await formWithOwner(db, c.req.param('slug'))
  if (!found) return c.json({ error: 'That form does not exist.' }, 404)
  const { form, workspace } = found
  await track(db, workspace.id, 'form_view').catch(() => {})
  return c.json({
    form: { ...form, id: undefined },
    brand: { name: workspace.brandName, logoUrl: workspace.logoUrl, accent: workspace.accent, website: workspace.website },
    allowVideo: canUseVideo(effectivePlan(workspace.plan)),
  })
})

app.post('/api/public/forms/:slug/submit', async c => {
  const db = c.env.DB
  const found = await formWithOwner(db, c.req.param('slug'))
  if (!found) return c.json({ error: 'That form does not exist.' }, 404)
  const { form, workspace } = found
  const body = await readBody(c, submissionSchema)
  if (!body.ok) return c.json({ error: body.error }, 400)
  const d = body.data
  if (d.website) return c.json({ ok: true, thankYou: form.thankYou }, 201)
  if (await limited(db, 'submit', clientIp(c), 8, 3_600_000)) return c.json({ error: 'Too many notes from this connection. Please try again later.' }, 429)
  const plan = effectivePlan(workspace.plan)
  const videoUrl = normalizeVideoUrl(d.videoUrl)
  if (videoUrl === null) return c.json({ error: 'Video must be a YouTube or Vimeo link.' }, 400)
  if (videoUrl && !canUseVideo(plan)) return c.json({ error: 'Video links are not enabled for this form.' }, 400)
  const count = await countTestimonials(db, workspace.id)
  if (!canAddTestimonial(plan, count)) return c.json({ error: 'This form is not accepting new testimonials right now.' }, 403)
  const now = Date.now()
  await db.batch([
    db.prepare(`INSERT INTO testimonials (id, workspace_id, form_id, author_name, author_role, author_company, avatar_url, quote, rating, video_url, source, status, featured, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, 'form', 'pending', 0, '', ?, ?)`)
      .bind(crypto.randomUUID(), workspace.id, form.id, d.authorName, d.authorRole, d.authorCompany, d.quote, d.rating, videoUrl, now, now),
    db.prepare('INSERT INTO analytics_daily (workspace_id, day, type, count) VALUES (?, ?, ?, 1) ON CONFLICT(workspace_id, day, type) DO UPDATE SET count = count + 1')
      .bind(workspace.id, utcDay(now), 'form_submit'),
  ])
  return c.json({ ok: true, thankYou: form.thankYou }, 201)
})

// ---------- hosted wall meta tags ----------
app.get('/w/:slug', async c => {
  let assetResponse: Response
  try {
    assetResponse = await c.env.ASSETS.fetch(new Request(new URL('/', c.req.url).toString()))
  } catch (error) {
    console.error('ASSETS fetch failed', error)
    return c.text('Not found', 404)
  }
  const found = await wallWithOwner(c.env.DB, c.req.param('slug')).catch(() => null)
  if (!found) return assetResponse
  const { wall, workspace } = found
  const title = `${wall.headline} · ${workspace.brandName}`
  const description = wall.subheadline || `Read what customers say about ${workspace.brandName}.`
  const pageUrl = new URL(c.req.url).toString()
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title) } })
    .on('meta[name="description"]', { element(el) { el.setAttribute('content', description) } })
    .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', title) } })
    .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', description) } })
    .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', pageUrl) } })
    .on('meta[property="og:type"]', { element(el) { el.setAttribute('content', 'website') } })
    .transform(assetResponse)
})

app.notFound(c => {
  if (c.req.path.startsWith('/api/')) return c.json({ error: 'Not found.' }, 404)
  return c.text('Not found', 404)
})

export default app
