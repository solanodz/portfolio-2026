---
title: "Shipping AI that survives production: assume the model is wrong"
summary: "I treat the model as the least reliable part of the system. Here is how that changes what it can see, what it can do, and what reaches the user."
publishedAt: "2026-10-28"
updatedAt: "2026-11-18"
keywords:
  - AI
  - Production
  - LLMs
draft: false
---

Most advice about production AI is about making the model more right. I get more out of the opposite question: what happens in this system when the model is wrong?

It will be. Not often, if the work is good, but at a rate no prompt brings to zero. So I design as if the model were the least reliable component I have, and decide in advance what each mistake can touch.

## The shape of it

Everything below fits in one picture. The model sits in the middle and is never trusted with the edges.

```mermaid
flowchart TD
  accTitle: Where the model sits in a production request
  accDescr: A user question goes to the model. The model can only call read-only tools over curated data. Its answer passes a validation step. If it passes, the user gets the answer and the turn is logged. If it fails, the answer is held back.
  Q[User question] --> M[Model]
  M <-- tool calls --> T[Read-only tools<br/>over curated data]
  M --> V{Validation}
  V -- passes --> A[Answer to user<br/>+ audit log]
  V -- fails --> H[Held back,<br/>not shown]
```

## Narrow what the model can see

For an analytics chatbot over an agricultural business's data, the model never browses the raw warehouse. It works from curated views and looks things up in a catalog. A smaller, cleaner world means fewer ways to be confidently wrong, and it means I can describe what the feature knows.

## Read-only until proven otherwise

Every query that chatbot runs against the warehouse is read-only. That single decision turns the worst case from "the model changed production data" into "the model gave a bad answer", which is a problem I can detect and fix.

Where writes are needed, they go through bounded endpoints with a fixed shape. The model does not get a general-purpose way to change things.

## Put a check between the model and the user

When that system profiles a new view, the model helps interpret samples and aggregate statistics. That interpretation is validated before anything reaches users. Model output is an input to my code, never a result I pass along untouched.

## Let it propose, not commit

In an alerts platform for the same product, the model can draft suggestions for new alerts. They are review-only proposals and are never inserted automatically. A person decides. The feature still saves time, and a bad suggestion costs a few seconds instead of a false alarm in an operations dashboard.

## Keep working when the model is not

The alerts backend serves the latest evaluated state from a validated snapshot cache, with freshness metadata so the interface can say how old the data is. The AI-assisted part is optional. If the model is slow or unavailable, the product people depend on is still there.

## Leave a trail

Every turn of the chatbot is logged for audit. When someone asks why it said what it said, I have an answer that does not involve guessing. That log is also where the next round of improvements comes from.

```figure
blast-radius
```


None of this makes the model smarter. It makes its mistakes small, visible, and reversible, and that is what lets a system stay in production.
