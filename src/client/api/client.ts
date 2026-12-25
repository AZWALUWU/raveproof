import type { DaySeries, EventType, Plan, PlanKey, ThemeKey } from '../../shared/board'
import { initialsOf, avatarHue } from '../../shared/board'

export type User = { id: string; email: string; demo?: boolean; demoExpiresAt?: number | null }

export type Workspace = {
  id: string; name: string; slug: string; brandName: string; website: string; logoUrl: string; accent: string
  plan: PlanKey; isDemo: boolean; expiresAt: number | null; createdAt: number
}

export type Wall = {
  id: string; title: string; slug: string; headline: string; subheadline: string; theme: ThemeKey; accent: string
  showStars: boolean; ctaLabel: string; ctaUrl: string; footer: string; hideBranding: boolean
  createdAt: number; updatedAt: number
}

export type WallInput = Omit<Wall, 'id' | 'createdAt' | 'updatedAt'>

export type Form = { id: string; title: string; slug: string; prompt: string; intro: string; thankYou: string; createdAt: number }
export type FormInput = Omit<Form, 'id' | 'createdAt'>

export type Testimonial = {
  id: string; formId: string | null; authorName: string; authorRole: string; authorCompany: string; avatarUrl: string
  quote: string; rating: number; videoUrl: string; source: 'form' | 'manual' | string; status: 'pending' | 'approved' | 'hidden' | string
  featured: boolean; tags: string; createdAt: number; updatedAt: number
}

export type TestimonialInput = {
  authorName: string; authorRole: string; authorCompany: string; avatarUrl: string; quote: string; rating: number
  videoUrl: string; tags: string; status: 'pending' | 'approved' | 'hidden'; featured: boolean
}

export type PublicTestimonial = {
  id: string; authorName: string; authorRole: string; authorCompany: string; avatarUrl: string; quote: string
  rating: number; videoUrl: string; featured: boolean; tags: string; createdAt: number
}

export type AnalyticsData = { totals: Record<EventType, number>; series: DaySeries[]; conversion: number }

export type PlanInfo = {
  key: PlanKey; billingPlan: PlanKey; beta: boolean; limits: Plan
  themes: readonly { key: ThemeKey; label: string; blurb: string; plan: PlanKey }[]
  canHideBranding: boolean; canVideo: boolean
}

export type AppData = {
  workspace: Workspace; plan: PlanInfo; walls: Wall[]; forms: Form[]; testimonials: Testimonial[]
  analytics: AnalyticsData; serverNow: number
}

export type PublicWallData = {
  wall: WallInput & { createdAt?: number; updatedAt?: number }
  brand: { name: string; website: string; logoUrl: string; accent: string }
  testimonials: PublicTestimonial[]
  branding: boolean
}

export type PublicFormData = {
  form: FormInput
  brand: { name: string; logoUrl: string; accent: string; website: string }
  allowVideo: boolean
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, init)
  const text = await res.text()
  let data: unknown = null
  try { data = text ? JSON.parse(text) : null } catch { data = null }
  if (!res.ok) throw new ApiError((data as { error?: string } | null)?.error ?? 'Request failed. Please try again.', res.status)
  return data as T
}

export const json = (method: string, body: unknown): RequestInit => ({
  method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
})

export async function startDemo(): Promise<void> {
  await api('/api/auth/demo', { method: 'POST' })
}

export function formatInt(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function timeAgo(ms: number, now = Date.now()): string {
  const diff = Math.max(0, now - ms)
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 14) return `${days}d ago`
  return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function shortDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return `${d}/${m}` + (y ? '' : '')
}

export function avatarStyle(name: string): { background: string; color: string } {
  const hue = avatarHue(name || '?')
  return { background: `hsl(${hue} 68% 86%)`, color: `hsl(${hue} 52% 24%)` }
}

export function avatarInitials(name: string): string {
  return initialsOf(name || '?')
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string }

export async function attempt<T>(promise: Promise<T>): Promise<ApiResult<T>> {
  try {
    return { ok: true, data: await promise }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Something went wrong. Please try again.' }
  }
}
