---
title: "Evaluating LLM features: twenty cases you actually run"
summary: "A small regression set you run on every change beats an evaluation suite you admire and ignore. This is the loop I use."
publishedAt: "2026-10-15"
updatedAt: "2026-11-18"
keywords:
  - LLMs
  - Production
  - Evaluation
draft: false
---

Teams skip evaluation for the same reason people skip the gym: the version in their head is too big to start. A benchmark, a labeling pipeline, a dashboard. So they ship on vibes and find out from users.

My view is that twenty cases you run on every change are worth more than two thousand you do not. Evaluation is a habit before it is infrastructure.

## Start with twenty cases in the user's words

I write ten to twenty cases that mirror real asks, in the phrasing a user would actually type. For each one I write down what a good answer looks like. Not what the model said last week, which only teaches the test to agree with the model.

That step is useful on its own. If I cannot describe a good answer for a case, the feature is not specified yet, and no evaluation will fix that.

## Every bug becomes a case

The set grows from failures, not from imagination. When something slips through in production, it gets added before it gets fixed. Over time the set becomes a record of every way the feature has actually been wrong, which is exactly the list I do not want to repeat.

```mermaid
flowchart TD
  accTitle: The evaluation loop
  accDescr: A production failure is added as a case to the regression set. The old and new versions both run on that set. If the new version is better on the same cases it ships, and new failures in production restart the loop. If it is not better, the prompt, tools, or retrieval change and the set runs again.
  F[Production failure] --> C[Add it as a case]
  C --> S[(Regression set)]
  S --> R[Run old and<br/>new version]
  R --> D{Better on the<br/>same cases?}
  D -- no --> X[Change prompt,<br/>tools, or retrieval]
  X --> R
  D -- yes --> Ship[Ship]
  Ship --> F
```

## Compare against the last version, not against perfect

A change that looks better in a demo has to prove it on the same cases as the version it replaces. I look at four things:

- whether the answer is useful, not only whether it is technically correct
- how it behaves when it should refuse or defer
- latency
- cost per successful answer

The last two matter more than they get credit for. A change that fixes three cases and doubles the latency is a trade, and I want to make it on purpose.

```figure
regression-sheet
```


## Know what the set cannot tell you

A regression set only knows about failures I have already seen. It reduces surprise; it does not remove it. Production logs still matter for the cases nobody wrote down, and those logs are where the next cases come from.

That is the whole loop, and it fits in a spreadsheet. The reason to keep it small is so there is never an excuse not to run it.
