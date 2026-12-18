---
title: "What's left when code is cheap"
summary: "Fred Brooks split software's difficulty into essence and accident in 1986. AI is the biggest attack on the accident so far, which is exactly why the essence is now most of the job."
description: "Fred Brooks split software's difficulty into essence and accident in 1986. AI attacks the accident, so the essence is now most of the job."
publishedAt: "2026-12-02"
keywords:
  - AI
  - Engineering
  - Thinking
draft: false
---

In 1986 Fred Brooks published an essay called *No Silver Bullet*. Its claim was blunt: no single development, in technology or in management, would make software ten times better within a decade. Not in productivity, not in reliability, not in simplicity.

Every few years someone announces the silver bullet anyway. This year it is coding agents. What makes Brooks worth rereading now is that AI is exactly the kind of tool his essay was about, and the essay explains both what it changes and what it can't.

```figure
essence-and-accident
```

## Two kinds of difficulty

The author splits the difficulty of building software in two.

**Accidental difficulty** comes from the tools, not the problem. Syntax, boilerplate, wiring an API, configuring a build, translating an idea you already have into something a machine will run. It is real work, but nothing about it is inherent to what you are building.

**Essential difficulty** is the idea itself. Brooks calls it the conceptual construct: the data, how its parts relate, how it behaves in every case. It would still be there with perfect tools, because it is what the software is.

His point was that the great advances of the past, like high-level languages, time-sharing and unified programming environments, had all attacked the accident. They worked, and they had removed so much of it that most of what remained was essence.

## The arithmetic

The core of the essay is a small calculation. If accidental work is half of the effort, removing all of it makes you at most twice as fast. To get ten times faster, the accident would have to be more than nine tenths of the work, and Brooks did not believe it was.

AI is the strongest attack on the accident that has ever existed. A model writes the boilerplate, remembers the API, wires the form and fixes the build. That is a real gain, and I would not go back. But the calculation still applies: the faster the accident disappears, the more of what remains is essence. Removing the easy part does not make the hard part smaller. It makes it all that is left.

## What the essence is made of

Brooks names four properties that make the essence hard. Each one looks different next to a model.

- **Complexity.** No two parts of a program are alike, and the number of states grows faster than the number of parts. An agent can write each part well. It does not hold how they interact. More code, written faster, means more complexity, not less.
- **Conformity.** Software has to fit rules it did not choose: other systems, regulations, the odd way a business actually works. A model fills gaps with the most plausible convention, and the rules you must conform to are often the implausible ones.
- **Changeability.** Software is always under pressure to change, because it looks easy to change. Cheaper code increases that pressure.
- **Invisibility.** Software has no shape you can look at. You understand a system by building a model of it in your head, and generated code arrives faster than anyone can build that model.

None of these is about typing. That is why a tool that types for you, however good, leaves them standing.

## Deciding what to build

The sentence from the essay I return to most is this one: "The hardest single part of building a software system is deciding precisely what to build."

With agents, that sentence becomes literal. A prompt is a specification. When it is vague, a person on your team would come back with questions. A model rarely does: it builds the most plausible version of what you might have meant, and it looks finished. I wrote about why that is so convincing in [A machine that only thinks fast](/blog/a-machine-that-only-thinks-fast).

There is good news hidden in the essay, though. Brooks did not stop at the bad news. He listed what he thought could attack the essence: buy instead of build, refine requirements with rapid prototypes, grow software incrementally instead of building it all at once, and develop great designers. Several of those just got much cheaper. A prototype that took a week now takes an afternoon. Growing a system in small steps is easier when each step costs less.

So AI does reach the essence, but indirectly. It does not decide what to build. It makes it cheap to try the wrong thing, see that it is wrong, and try again. The real speedup is not writing faster. It is learning faster what you should have written.

## Where the time goes now

In practice, that moves my effort to a few places:

- **Write the spec before the prompt.** If I cannot say in a paragraph what the feature does and what it must never do, the model cannot either.
- **Prototype to throw away.** The first version is a question, not a deliverable. Its job is to show me what I got wrong about the problem.
- **Keep the system small enough to hold.** Invisibility is the property that hurts most with generated code, so I spend effort keeping each piece understandable, not just working.
- **Judge the result, not the output.** Whether it runs is accidental. Whether it is the right thing is essential, and that check stays with a person. [Evaluating LLM features](/blog/evaluating-llm-features) is how I make that check repeatable.

## Still no silver bullet

Brooks opened his essay with werewolves: a familiar project that turns, without warning, into a monster of missed schedules and flawed products, and the wish for a silver bullet to put it down. Forty years later the tools are unrecognizable, and the werewolf is the same one. It was never the typing. It was always deciding what the thing should be.

Code is cheap now. Knowing what to build is not, and it is most of the job.
