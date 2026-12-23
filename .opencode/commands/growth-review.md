---
description: Weekly growth review — metrics, experiments and next bets
agent: growth-analyst
---

Run a growth review for Raveproof. Optional data/period: $ARGUMENTS

Read `marketing/context/fact-sheet.md`, `marketing/strategy/master-plan.md`, `marketing/strategy/growth-experiments.md`, `marketing/strategy/measurement.md`. If the user supplied numbers/files, use only those; do not invent metrics. If data is missing, list the exact data needed and evaluate the experiment backlog qualitatively in the meantime.

Return:
1. **Headline** — what moved or what is blocking, in 2 sentences.
2. **Metric table** — actual (if provided), baseline, target, trend, source. Mark missing as `TBD`.
3. **Funnel diagnosis** — biggest leak and the evidence for it (or labelled hypothesis).
4. **Experiment decisions** — ship / iterate / kill for active experiments, with reasons and guardrails.
5. **Next 3 bets** — ranked by impact × confidence ÷ effort, each with owner, metric and review date.
6. **Data gaps** — what instrumentation, UTM or manual count is needed before the next review.

Never overclaim significance with tiny samples; state n. Update `marketing/strategy/growth-experiments.md` only when asked.
