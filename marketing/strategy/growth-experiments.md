---
title: Raveproof Growth Experiment Backlog
date: 2026-12-23
tags: [raveproof, marketing, experiments, growth, cro]
status: active
---

# Growth Experiment Backlog

Every card follows the rule: **one hypothesis, one variable, one primary metric, guardrails, sample/duration, decision rule.** Because Raveproof is in public beta with billing off and small traffic, most experiments are **directional** and time-boxed. Never call noise a winner. Use `/growth-review` to update. Result fields stay `not started` / `running` / `done` with raw counts — no invented data.

Status legend: `proposed` · `ready` · `running` · `decided: ship/iterate/kill` · `parked`
Guardrails for all experiments: no fake urgency/proof, no dark patterns, no list harm, no accessibility regressions, no claims outside the fact sheet.

---

## EXP-001 — Demo-first hero CTA vs Start-free CTA
- **Stage:** Landing conversion (interest → demo)
- **Status:** proposed · **Owner:** `cro-copywriter` + `growth-analyst`
- **Hypothesis:** If the hero primary CTA says "Open a demo wall" / "Try the live demo" instead of "Start free", then more cold visitors will click because seeing a working wall is lower-commitment than creating an account.
- **Change (one variable):** primary CTA label + destination (demo wall or demo start) — keep headline/layout fixed.
- **Primary metric:** demo starts per 1,000 landing visits (or demo CTA clicks per 1,000 if no session data).
- **Guardrails:** signup starts don't drop >25%; bounce doesn't rise; no confusing pricing.
- **Sample / duration:** 3 weeks or ≥600 sessions per arm (whichever comes first); if traffic is too low, run sequential 2-week blocks and label it directional.
- **Decision rule:** Ship if demo starts/1,000 is higher by ≥25% with no guardrail breach; iterate if 0–25%; kill if lower or guardrail breach.
- **Notes:** current landing has "Try live demo" and signup CTAs; inspect hero before changing. Beta pricing wording must remain.

## EXP-002 — Hero angle: outcome vs control vs pain
- **Stage:** Landing hero clarity
- **Status:** proposed · **Owner:** `cro-copywriter`
- **Hypothesis:** Outcome-led ("A wall of love that sells, minus the bloat") vs control-led ("You approve every word before it goes live") vs pain-led ("Your best proof is stuck in a chat") differ in demo click rate; control-led will win with trust-sensitive coaches/agencies.
- **Change:** headline + subhead only; same CTA.
- **Primary metric:** demo CTA clicks / visits (or demo starts).
- **Guardrails:** scroll depth/bounce, no drop in plan views.
- **Sample / duration:** 3 weeks or ≥500 sessions per arm; sequential if needed.
- **Decision rule:** Ship winner if one beats current by ≥20% and is consistent across two weeks; else iterate.

## EXP-003 — Pricing wording "Free during public beta" vs "Pro features unlocked free"
- **Stage:** Pricing/CTA comprehension → signup or waitlist
- **Status:** proposed · **Owner:** `cro-copywriter` + `proof-steward`
- **Hypothesis:** Saying "Pro features unlocked free while we finish billing — no card" is clearer than "Free during public beta" alone and increases workspace signups without increasing support confusion.
- **Change:** pricing card badge/subline only.
- **Primary metric:** signup starts per 1,000 pricing views; qualitative confusion in feedback.
- **Guardrails:** zero misleading claims; proof-steward PASS; no "free forever".
- **Sample / duration:** 4 weeks; qualitative check with ≥5 new users.
- **Decision rule:** Ship if signups up and no confusion; revert if users ask "will I be charged?" more often.

## EXP-004 — Testimonial request timing: ask immediately vs after delivery
- **Stage:** Product-led activation (help users get first testimonial faster)
- **Status:** proposed · **Owner:** `growth-analyst` + `cro-copywriter`
- **Hypothesis:** An onboarding checklist prompting "Share your form link right after the happy moment" produces more first submissions than no prompt.
- **Change:** onboarding copy/nudge (not product code until approved by human).
- **Primary metric:** % of new workspaces with a form link shared (self-reported or submitted within 7 days).
- **Guardrails:** no spammy language, no auto-emails without consent.
- **Sample:** 20 new workspaces per arm or 4 weeks.
- **Decision rule:** Ship if first-testimonial rate improves; park if <10 workspaces.

## EXP-005 — Free tool CTA: context-matched vs generic
- **Stage:** Tool → demo
- **Status:** proposed (depends on Questions Generator going live)
- **Owner:** `growth-analyst` + `cro-copywriter`
- **Hypothesis:** A generator result CTA that says "Steal these questions — then collect answers with a form you can share" → demo/start converts better than a generic "Try Raveproof free".
- **Change:** CTA copy + destination UTM.
- **Primary metric:** CTA clicks → demo starts / tool sessions.
- **Guardrails:** tool stays useful without clicking; no email gate.
- **Sample:** 4 weeks or 200 tool completions.
- **Decision rule:** Ship if demo starts per 100 tool sessions ≥ 2× current benchmark (set baseline first).

## EXP-006 — Carousel vs single-image post (Instagram/LinkedIn)
- **Stage:** Content format → saves/sends/profile clicks
- **Status:** proposed · **Owner:** `content-director` + `social-writer`
- **Hypothesis:** 7-slide "Proof Lab" carousel earns more saves and sends than a single quote card on the same atom.
- **Change:** format only; same atom.
- **Primary metric:** saves + sends per reach (native analytics) over 3 comparable pairs.
- **Guardrails:** no engagement bait; comments still substantive; brand fit.
- **Sample / duration:** 4–6 posts (2–3 pairs) over 3 weeks; label directional.
- **Decision rule:** Scale carousel frequency if it wins both pairs; if mixed, test a third pair.

## EXP-007 — Short video hook: pain vs build-in-public
- **Stage:** Short video reach → profile/demo clicks
- **Status:** proposed · **Owner:** `video-scripter` + `visual-designer`
- **Hypothesis:** Pain-led hook ("Your best testimonial is buried in a WhatsApp chat") gets higher 3-second hold and watch-through than a build-log hook ("I built a testimonial tool on Workers").
- **Change:** first 2 seconds (voice/text + first visual) only; same length/ending CTA.
- **Primary metric:** 3-second hold rate + average watch time (platform analytics).
- **Guardrails:** no misleading claims, demo labels intact.
- **Sample / duration:** 2 videos per hook style over 2–3 weeks.
- **Decision rule:** Scale winning hook style; kill a style that loses both pairs.

## EXP-008 — LinkedIn link in first comment vs no link (soft CTA)
- **Stage:** LinkedIn → demo visits
- **Status:** proposed · **Owner:** `social-writer`
- **Hypothesis:** Text-first posts with the link in the first comment earn more reach and at least as many UTM demo visits as posts with body links.
- **Change:** link placement only.
- **Primary metric:** UTM demo/landing clicks per post + impressions.
- **Guardrails:** comments still get a reply within 2 h; no link-bait cliffhanger.
- **Sample:** 6 posts (3 pairs) over 2–3 weeks.
- **Decision rule:** Ship comment-link default if reach is higher and clicks are ≥ same; keep testing if mixed.

## EXP-009 — Newsletter subject: utility-led vs proof-led
- **Stage:** Newsletter → demo/content clicks
- **Status:** proposed (once email tool wired) · **Owner:** `email-marketer`
- **Hypothesis:** Utility subjects ("12 copy-paste testimonial scripts") beat proof-led subjects ("Why approval comes first") on click rate, but proof-led subjects get more replies.
- **Change:** subject + preheader only; same body.
- **Primary metric:** click rate; secondary: replies, unsubscribes.
- **Guardrails:** no misleading subjects, no fake Re:, unsubscribe honored.
- **Sample:** 2 sends per style or 100 recipients/arm.
- **Decision rule:** Use winner as default; keep proof-led for special essays.

## EXP-010 — Transparency post: pricing/beta state vs product craft
- **Stage:** Trust / community
- **Status:** proposed · **Owner:** `social-writer` + `proof-steward`
- **Hypothesis:** A transparent "Why we keep Pro free during beta (and what happens when billing opens)" post drives more replies and demo clicks than a feature guide, because it answers the unspoken pricing fear.
- **Change:** topic/angle for one weekly LinkedIn post.
- **Primary metric:** UTM demo clicks + substantive comments; qualitative trust feedback.
- **Guardrails:** no dates/promises not in fact sheet.
- **Sample:** 1 paired week, compare per-post median.
- **Decision rule:** Repeat if top-quartile demo clicks and no confusion complaints.

## EXP-011 — Free tool lead magnet: no email gate vs email opt-in for bonus
- **Stage:** List growth vs utility reach
- **Status:** proposed · **Owner:** `cro-copywriter`
- **Hypothesis:** Letting people use the Questions Generator without email maximizes shares/completions; an optional "email me the ready-to-paste 47 questions + swipe file" after value is delivered adds list signups without hurting completion.
- **Change:** optional bonus opt-in after output (requires email tool; don't collect without consent/privacy note).
- **Primary metric:** tool completion rate; secondary: opt-in rate, demo clicks.
- **Guardrails:** output never withheld; unsubscribe + privacy note; no purchased lists.
- **Sample:** 4 weeks.
- **Decision rule:** Ship if completion unaffected (within 5%) and opt-ins are genuine (≤? unsubscribes, no spam complaints).

## EXP-012 — Agency outreach: teardown-first vs intro-first
- **Stage:** Partnerships (pilot) · **Owner:** `partnerships-manager`
- **Status:** parked (needs partner shortlist) · **Owner:** `partnerships-manager`
- **Hypothesis:** A 1:1 pitch offering a free labelled wall teardown gets more replies than a generic partnership intro.
- **Change:** pitch angle; 20 sends max per arm, 10 per week.
- **Primary metric:** reply rate.
- **Guardrails:** ≤20/day platform limits, only public business contacts, clear opt-out, no fake Re:.
- **Sample:** 20 targeted contacts per arm or 3 weeks.
- **Decision rule:** Scale winning template only after ≥3 positive replies; stop if <2 replies at 20 sends.

## EXP-013 — Demo workspace empty-state / first-run clarity
- **Stage:** Demo → activation
- **Status:** parked (needs quick review of demo flow) · **Owner:** `cro-copywriter` + `growth-analyst`
- **Hypothesis:** A 3-step banner in the demo ("1. approve a note → 2. open your wall → 3. copy the embed") increases the share of demo starts that approve a testimonial and view a wall.
- **Change:** copy/banner only.
- **Primary metric:** % of demo starts with approve + wall view (aggregate or manual sample).
- **Guardrails:** demo expiry 48 h unchanged; no fake data added.
- **Sample:** 20 demo starts after change vs baseline 20.
- **Decision rule:** Ship if approve+wall view rate improves by ≥10 points; no claim of causation if confounded by traffic source.

---

## Experiment prioritization (impact × confidence × ease; confidence capped for no evidence)

| ID | Experiment | Impact | Confidence | Ease | Score | Start window |
| --- | --- | --- | --- | --- | --- | --- |
| EXP-001 | Demo-first hero CTA | High | Med | High | 1 | W2–W4 |
| EXP-008 | LinkedIn comment link | Med | Med | High | 1 | W1–W4 |
| EXP-006 | Carousel vs single | Med | Med | High | 1 | W3–W6 |
| EXP-007 | Video hook pain vs build | Med | Low | Med | 2 | W2–W6 |
| EXP-005 | Tool CTA context | High | Low | High | 2 | W2–W5 |
| EXP-003 | Pricing wording | High | Med | High | 1 | W3–W6 (needs dev edit) |
| EXP-010 | Transparency post | Med | Low | High | 2 | W2–W4 |
| EXP-002 | Hero angle test | High | Med | High | 1 | W4–W7 (needs dev edit) |
| EXP-004 | Onboarding nudge | High | Low | Low | 3 | W6–W10 (needs product change) |
| EXP-009 | Newsletter subject | Med | Med | Med | 2 | Once email tool wired |
| EXP-011 | Optional email bonus | Med | Low | Med | 2 | With tool launch |
| EXP-012 | Partner outreach angle | Med | Low | Med | 2 | W6–W10 |
| EXP-013 | Demo empty state | High | Low | Low | 3 | W8–W12 |

**Ceiling:** run at most **2 experiments at once** (one email/landing-type change, one content/outreach-type change) to keep traffic readable. Landing copy changes require human developer approval; the AI team proposes exact copy decks, not edits to product code.

## Experiment card result log

| ID | Status | Start | End | n / traffic | Primary result | Guardrail | Decision | Learning |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EXP-001..013 | proposed/parked | — | — | — | — | — | — | — |

*Update only with real, observed data. "No data — traffic too low" is a valid result and a prompt to focus on distribution.*
