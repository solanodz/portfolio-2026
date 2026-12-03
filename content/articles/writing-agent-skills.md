---
title: "Writing agent skills that agents actually follow"
summary: "A skill is a contract, not a prompt. What I learned building an open-source skill pack for Cursor, Claude Code, and Codex."
publishedAt: "2026-10-20"
updatedAt: "2026-11-18"
keywords:
  - Agents
  - Skills
  - Cursor
draft: false
---

Agents read long instructions the way people read terms of service. They skim, agree, and do what they were going to do anyway.

I maintain an open-source pack of agent skills, and the main thing it taught me is that a skill works when it reads like a contract: what done means, what you may touch, how to prove it, and what you leave behind. Explanation and motivation are what gets skipped.

```figure
skill-contract
```


## Done has to be checkable

"Implement the feature" has no finish line, so the agent picks one, usually an optimistic one. A good skill names the check: this command passes, this file exists, this endpoint returns that. If a person cannot audit the outcome in a minute, the agent cannot either, and it will tell you it is finished regardless.

## Boundaries beat explanations

The instructions that get followed are short and concrete:

1. The scope of the task
2. The files or systems the agent may touch
3. The commands that verify the work
4. What to do when blocked

Three paragraphs on why testing matters lose to one line that says the task is not complete until the test command exits clean.

## One thing at a time

Left alone, an agent starts five things and finishes none. The most useful rule in my pack is the dullest: one feature in progress, with its own done criteria, before the next one starts. Half-finished work is worse than no work, because the next session has to figure out what state it is in.

## State lives on disk, not in the conversation

Sessions end. Context gets summarized or lost. A skill should assume the agent that continues the work knows nothing, and leave what it needs in files: the feature list, a progress log, and the evidence that the last check passed. A new session then starts by reading those files, not by asking you what happened.

## Write the description for the moment of choice

A skill that never loads does nothing. The one-line description is what an agent sees when deciding whether to use it, so it has to say when to reach for it, in the words a user would type. "Verification utilities" loses to "use when the agent says it is done but nothing was run".

The test I use for any skill: hand it to an agent with no other context and see whether the result matches what I wanted. When it does not, the fix is almost never more words. It is a sharper boundary.
