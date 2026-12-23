---
name: Content Repurposing Waterfall
description: Turn one Raveproof pillar asset into 10–14 native pieces across LinkedIn, X, Instagram, video, email and communities with a sequenced distribution plan.
---

# Content Repurposing Waterfall

Use after a pillar ships (blog, research report, film, launch, product update) or when the calendar has gaps.

## Steps
1. **Read the source twice.** Mark the 5–9 atomic units: distinct claims, numbers, examples, mistakes, steps, quotes, mini-stories. One atom = one derivative asset. If the source only has 3 atoms, fix the source or accept a smaller waterfall.
2. **Choose channel jobs** (do not put everything everywhere):
   - LinkedIn: credibility + conversation. 2 text posts (different atoms, different formats: story vs list) + 1 carousel outline.
   - X/Twitter: sharp POV + threads. 1 standalone + 1 thread (5–7 posts) or 3 standalone.
   - Instagram: save-worthy visuals. 1 carousel (7–9 slides, slide-by-slide copy + visual brief) + 1 Reel/TikTok script (20–35 s).
   - Email: 1 newsletter blurb (120–180 words) or standalone email to opted-in list.
   - Reddit/community: 1 discussion starter that stands alone without the link; respect each community's rules.
   - YouTube Shorts/TikTok: cut from existing captures or new motion; include shot list.
3. **Sequence** into a 10–14 day waterfall:
   - Day 0: pillar + primary anchor post.
   - Day 1–3: one atom per channel per day; stagger platforms.
   - Day 4–7: conversation, comment-bait-free questions, carousel, email.
   - Day 7–14: newsletter, community post, second LinkedIn post, evergreen refresh.
4. **Make each piece native.** New hook, new opening, platform length, relevant CTA. No copy-paste between channels. No "as I said in my last post". Each asset must make sense to someone who saw nothing else.
5. **Tag and store.** Append social items to `marketing/data/social.json`; longer scripts/slides to `marketing/content/repurposing/<source-id>.md`. IDs: `<source-id>-li-1`, `-x-thread`, `-ig-carousel`, etc. Set `status: draft`; never overwrite existing items.

## Quality bar
- Every derivative contains one complete idea and is worth reading on its own.
- 60/40 value-to-promotion at most; only the launch/product atom gets a direct product CTA in every channel.
- No invented metrics/stories from the source's comments or DMs. Quote only what exists in the source.
- Visual briefs include what to show, the key text and the card template type (not vague "make it pretty").

## Output
A waterfall table: ID | channel | format | atom | hook | CTA | day | needs visual? | owner | status. Then the strongest 3 atoms and any channel/atom still uncovered.
