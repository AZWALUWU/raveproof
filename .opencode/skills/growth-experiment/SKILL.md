---
name: Growth Experiment Builder
description: Design, prioritize and read growth experiments for Raveproof — one hypothesis, one primary metric, guardrails, sample-size sanity and honest small-data interpretation.
---

# Growth Experiment Builder

Use when proposing, prioritizing or evaluating an experiment in `marketing/strategy/growth-experiments.md`.

## Experiment card
```
ID: EXP-###
Name:
Funnel stage: acquisition / activation / content / embed adoption / conversion-intent / retention
Hypothesis: If <change> for <audience>, then <behavior> will <direction + metric> because <reason>.
Change: <exact change; one variable>
Primary metric: <metric + precise definition + data source>
Guardrail metrics: <what must not get worse>
Audience / page / channel:
Sample or duration: <n needed OR time-boxed duration; state assumptions>
Decision rule: Ship if <threshold>; iterate if <range>; kill if <threshold>.
Owner:
Start / review date:
Result (n, effect, CI if available):
Decision:
Learning / next step:
```

## Rules
- **One variable per test.** If you change headline + CTA + layout, you learn nothing about which one worked.
- **Metric definitions first.** E.g., "activation = workspace creates at least 1 wall AND approves at least 1 testimonial within 48 h of signup" or "embed copy rate = % of activated workspaces that copy embed snippet". Pick what the product can actually measure; note missing instrumentation as a prerequisite.
- **No fake precision.** Small n: report raw counts (e.g., "3/14 vs 4/13") and call it directional, not "a 30% lift". Don't run significance tests on tiny samples; use gut-check + qualitative interviews + bigger swings.
- **Guardrails:** traffic quality, bounce, negative replies, list health, support complaints, brand risk. Never test fake urgency, fake social proof or misleading claims — those are off-limits even if they "work".
- **Prioritize:** impact × confidence × ease, with confidence capped for hypotheses lacking evidence. Kill experiments after the decision date; archive learning.
- **Raveproof current reality:** beta, no billing; focus on activation, wall creation, first approved testimonial, embed copy/install, demo-to-signup, and content-led discovery. Conversion to paid is a future metric — waitlist signups and demo starts are available intent proxies.

## Output
3–7 experiment cards prioritized, plus for a review: results table (n, primary metric, guardrail, decision), what we learned even from flat results, and the next smallest test. Update `marketing/strategy/growth-experiments.md` only when asked.
