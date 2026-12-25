import type { ReactNode } from 'react'
import { Logo } from '../components/icons'

const CONTACT = 'https://github.com/AZWALUWU/raveproof/issues'

function LegalShell({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="stage-bg min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href="/" className="no-underline" style={{ color: 'inherit' }} aria-label="Raveproof home"><Logo className="text-[1.05rem]" /></a>
          <a href="/register" className="btn btn-primary btn-sm">Start free</a>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="eyebrow m-0">Legal</p>
        <h1 className="m-0 mt-2 font-display text-4xl font-semibold leading-tight sm:text-5xl">{title}</h1>
        <p className="m-0 mt-3 text-sm text-faint">Last updated: {updated}</p>
        <div className="legal-prose mt-8 space-y-5 border-t border-line pt-8 text-[0.97rem] leading-relaxed text-mist">{children}</div>
        <p className="m-0 mt-10 rounded-lg border border-line bg-card p-4 text-sm leading-relaxed text-mist">
          Questions about this page? Open an issue at{' '}
          <a href={CONTACT} target="_blank" rel="noopener noreferrer" className="font-semibold text-cream underline underline-offset-2">github.com/AZWALUWU/raveproof</a>.
        </p>
      </main>
      <footer className="border-t border-line bg-card px-5 py-6 text-center text-xs text-faint sm:px-8">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <a href="/" className="text-mist no-underline hover:text-cream">Home</a>
          <a href="/privacy" className="text-mist no-underline hover:text-cream">Privacy</a>
          <a href="/terms" className="text-mist no-underline hover:text-cream">Terms</a>
          <span>© 2026 Raveproof</span>
        </div>
      </footer>
    </div>
  )
}

export function Privacy() {
  return (
    <LegalShell title="Privacy Policy" updated="December 2026">
      <p>This page explains what Raveproof stores when you use the app, why we store it, and how you can take it with you or remove it. It describes how the hosted service at raveproof.app-test2.workers.dev behaves today.</p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details: your email address and a password hash. Passwords are hashed with PBKDF2 and a per-account salt, and are never stored in plain text.</li>
        <li>Workspace content: your workspace and brand name, website and logo URLs, brand accent, walls, collection forms, testimonials you add or receive, tags, ratings and video links.</li>
        <li>Aggregate analytics: counts of wall views, widget loads, button clicks, form views and form submissions, stored per workspace per UTC day.</li>
        <li>Waitlist details: if you join the Pro or Agency waitlist, the email address, chosen plan and optional note you submit.</li>
      </ul>

      <h2>What we do not collect</h2>
      <ul>
        <li>No cookies or third-party ad trackers on public walls or embeds.</li>
        <li>No advertising profiles or data sales.</li>
        <li>No payment details during the public beta, because billing is not open yet.</li>
      </ul>

      <h2>How data is used</h2>
      <p>We use your data to run the product: render your walls and forms, deliver testimonial submissions to your inbox, show your own analytics, export your data when you ask, and contact you about the waitlist if you joined it.</p>

      <h2>Where data is stored</h2>
      <p>Raveproof runs on Cloudflare Workers with a Cloudflare D1 database. Data is stored in that database on Cloudflare infrastructure.</p>

      <h2>Demo workspaces</h2>
      <p>Demo workspaces use a temporary session and a sample brand. They expire automatically 48 hours after creation and can be deleted earlier from Settings.</p>

      <h2>Your choices</h2>
      <ul>
        <li>Export all testimonials, including pending and hidden notes, as CSV or JSON from Settings.</li>
        <li>Delete a workspace from Settings. Deletion removes the workspace, its walls, forms, testimonials and analytics, and its public links stop working immediately.</li>
        <li>Edit or remove testimonials from your inbox at any time.</li>
      </ul>

      <h2>Public content</h2>
      <p>Only testimonials you approve appear on public walls or embeds. What a customer writes in a submission, including their name, role, company and optional video link, becomes visible if you approve it. Review submissions before approving them.</p>

      <h2>Changes</h2>
      <p>If this policy changes in a meaningful way, we will update this page and its date. This is a plain-language description of current practice, not legal advice.</p>
    </LegalShell>
  )
}

export function Terms() {
  return (
    <LegalShell title="Terms of Service" updated="December 2026">
      <p>These terms cover your use of Raveproof during its public beta. By creating an account or using the service, you agree to them.</p>

      <h2>The service</h2>
      <p>Raveproof lets you collect testimonials through shareable forms, curate them in an inbox, publish hosted walls of love and embed walls on other websites. The service is in public beta: features may change, and billing is not open yet.</p>

      <h2>Beta and billing</h2>
      <p>During the public beta, every workspace has Pro-level features unlocked at no cost. No card is collected and nothing is charged automatically. Before paid plans open, we will email waitlist members before any charge and describe the limits that apply. Free workspaces will keep a free tier.</p>

      <h2>Your account</h2>
      <ul>
        <li>Provide accurate account details and keep your password private.</li>
        <li>You are responsible for activity in your workspace.</li>
        <li>Do not share a demo workspace link as if it were a permanent account.</li>
      </ul>

      <h2>Genuine testimonials only</h2>
      <p>Raveproof is for real customer feedback. You agree not to publish fabricated, AI-invented, coerced or misleading reviews. Editing a note is allowed for fixing typos or removing private details, not for changing what a customer meant. We may remove content or suspend a workspace that breaks this rule.</p>

      <h2>Your content</h2>
      <p>You keep ownership of the testimonials, brand assets and other content you put into Raveproof. You give us permission to host, display and transmit that content only as needed to provide the service to you. Customers who submit a testimonial should understand that their words may be published on your wall if you approve them.</p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Do not use the service to break the law, infringe others' rights or distribute malware.</li>
        <li>Do not attempt to disrupt the service, bypass limits or access another workspace's data.</li>
        <li>Do not use forms or walls to send spam.</li>
      </ul>

      <h2>Availability</h2>
      <p>The service is provided as is during the beta, without warranties of uninterrupted availability or fitness for a particular purpose. We work to keep it reliable, but you should keep copies of important content using CSV or JSON export.</p>

      <h2>Ending use</h2>
      <p>You can stop using Raveproof and delete your workspace from Settings at any time. We may suspend or end the service for violations of these terms or during beta changes, with notice where practical.</p>

      <h2>Changes</h2>
      <p>We may update these terms as the product evolves. When we do, we will update the date on this page. This is a plain-language description of current terms, not legal advice.</p>
    </LegalShell>
  )
}
