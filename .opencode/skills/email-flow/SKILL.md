---
name: Email Flow Builder
description: Design and write ethical lifecycle, launch and newsletter email sequences for Raveproof with subject lines, preheaders, deliverability notes and opt-in compliance.
---

# Email Flow Builder

Use for welcome/onboarding sequences, beta invites, waitlist nurture, launch announcements, newsletters and win-back flows.

## Define before writing
- **Audience:** who is on the list, how they opted in, what they already know about Raveproof.
- **Trigger & goal:** e.g. "new signup → first wall published", "waitlist → demo click", "newsletter subscriber → try demo".
- **Sequence length & timing:** typically 3–7 emails over 7–14 days. One email = one job.
- **Primary metric:** click rate on one primary action; secondary open rate. Do not optimize opens at the cost of trust (no misleading subjects).

## Per-email schema (`marketing/data/emails.json`)
`id`, `sequence`, `step`, `send_after_days`, `audience`, `goal`, `subject`, `preheader`, `body`, `cta_label`, `cta_url`, `ps`, `status: "draft"`.

## Writing rules
- Subject ≤45 chars where possible; preheader extends the thought instead of repeating the subject; no fake "Re:"/"Fwd:", no ALL CAPS, no "last chance" unless a real deadline exists (beta has none).
- Body: plain-text-friendly, short paragraphs, one idea, one primary CTA. Useful even if nobody clicks. Sign from a human ("— Azwa, Raveproof").
- Personalization like `{{first_name}}` optional; copy must read fine when blank.
- Raveproof truth: public beta, Pro features unlocked free, no card, billing not wired, Agency waitlist. Never promise "free forever" or a billing date.
- No fabricated customers, quotes, stats, or "10,000 makers use…". If referencing Fern & Field / Halcyon Studio, label demo/sample content.
- Ethical & legal: only opted-in recipients; include `{{unsubscribe_url}}`; add physical address placeholder for the sending tool; no misleading headers; avoid spam trigger language; keep HTML simple.

## Deliverability checklist
- Subject + preheader not repetitive or clickbait; avoid "FREE!!!", "guarantee", "act now", excessive exclamation, all-caps, too many links.
- Plain-text feel, one clear link destination (plus unsubscribe), consistent From name/domain, reply-friendly.
- Don't send launch emails to cold/scraped lists. For partnerships/outreach, use separate 1:1 plain-text templates (not this flow).

## Output
Sequence table (step, send day, subject, preheader, goal, CTA, metric) + full copy for each email + 3–5 A/B subject ideas with distinct angles + deliverability/compliance notes. Append to `marketing/data/emails.json` when asked; never break existing JSON.
