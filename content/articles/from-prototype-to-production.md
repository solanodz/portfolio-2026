---
title: "From prototype to production: ship the boring path first"
summary: "The order I follow to take an AI feature out of a notebook: scope it, ship the thinnest path that finishes the job, and let real usage decide what gets polished."
description: "How I take an AI feature out of a notebook: scope it, ship the thinnest path that works, and let real usage decide what gets polished."
publishedAt: "2026-10-29"
updatedAt: "2026-11-18"
keywords:
  - AI
  - Production
  - Playbook
draft: false
---

A prototype answers "can this work at all?". Production asks a different one: "does it keep working when real files, real latency, and real people show up at the same time?" Most of the distance between the two is everything the demo let me skip.

The fastest way across is to put a narrow, boring version in front of users early, and let what breaks decide what I build next. Tuning prompts locally feels like progress. Most of the time it is guessing.

## Write the job in one sentence

Before prompts or tools, I write what the feature does in a sentence a user would recognize. For example: "Translate a product spreadsheet into English and Portuguese, ready to import." That tells me what goes in, what comes out, and when the work is done. With "help with catalog content" I would not know what to build or how to test it.

The same sentence tells me what is out of scope. In a spreadsheet translator I built for a retail team, identifier columns such as SKU are skipped on purpose. Deciding that on day one is cheaper than adding a guardrail after someone imports a translated SKU.

## Build the thinnest path that finishes the job

The first version gets one prompt, the fewest tools that complete the task, and a safe way to fail. I add retrieval only when the model needs private or fresh context, and an agent loop only when a single call cannot do the work.

Thin is not the same as careless. That translator shipped with a row limit, so someone could run a sample of a large workbook, read the output, and only then run the full batch.

```figure
translator-scope
```


## Instrument before you polish

Once people are using it, I log: empty answers, tool errors, timeouts, and every time a human had to step in. I also track latency and cost per successful task, because an answer that arrives too late is a failed answer.

Those logs are the real backlog. They also seed the evaluation set, which I cover in [Evaluating LLM features: twenty cases you actually run](/blog/evaluating-llm-features).

## Polish what the logs point at

Only now do I tune, and the fixes are rarely where a demo would suggest. For the translator, the work that mattered was detecting which columns were translatable and cleaning duplicate headers in messy workbooks. No amount of prompt wording replaces handling the input people actually upload.

## Hand it off as if you will not be there

A feature is in production when someone else can run it. I write down how to restart a job, what "good enough" means for the people supporting it, and where the current baseline lives. 