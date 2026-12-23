---
description: Build a lifecycle or launch email sequence with subject lines and deliverability notes
agent: email-marketer
---

Design an email sequence for: $ARGUMENTS

Read the Raveproof context files, `marketing/data/emails.json`, existing flows (do not duplicate IDs) and the relevant strategy doc. Define the audience, trigger, goal and one primary metric per email. Write 3–7 emails with `id`, `sequence`, `step`, `send_after_days`, `audience`, `goal`, `subject` (≤45 chars where possible), `preheader`, `body` (plain-text-friendly), `cta_label`, `cta_url`, `ps` and `status: draft`.

Rules: only opted-in recipients; include `{{unsubscribe_url}}`; one idea and one main CTA per email; no fake urgency, fake "Re:", invented proof or "free forever"; accurate beta status; useful even if nobody clicks. Add deliverability notes (spam-trigger words avoided, link count, plain-text ratio) and A/B subject-line ideas with distinct angles, not synonyms. Save to `marketing/data/emails.json` when asked or when adding to the library (valid JSON, append-only). Return a sequence table and next-agent handoff.
