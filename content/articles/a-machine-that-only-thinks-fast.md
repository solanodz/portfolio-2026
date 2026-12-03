---
title: "A machine that only thinks fast"
summary: "Kahneman's two systems explain why language models sound right when they are wrong, why we believe them anyway, and where good engineering and good design slow down on purpose."
publishedAt: "2026-12-02"
keywords:
  - AI
  - Design
  - Thinking
draft: false
---

A bat and a ball cost $1.10 together. The bat costs a dollar more than the ball. How much does the ball cost?

If a number showed up before you finished reading, it was probably ten cents. It is wrong: the ball costs five cents. The puzzle is not a test of intelligence. It shows that an answer can arrive before the question has been understood, and that it feels finished when it arrives.

That gap between an answer arriving and an answer being right is the subject of Daniel Kahneman's *Thinking, Fast and Slow*. I reread it this year, and it turned out to be the clearest book I know about the systems I build every day, even though it never mentions a language model.

```figure
two-systems
```

## Two ways of thinking, in software terms

Kahneman describes two modes of thinking. They map closely onto something every engineer already builds: a fast path and a slow path.

**System 1 is the fast path.** Think of a cache or autocomplete. It answers instantly from patterns it has seen before, costs almost nothing, and is right most of the time. And like a cache, it cannot tell when it is stale: it returns a wrong answer with exactly the same confidence as a right one.

**System 2 is the slow path.** Think of a type checker, a test suite or a code review. It works step by step from explicit rules, it is expensive, and it catches what the fast path misses. Kahneman calls it lazy, which is accurate in software terms too: it only runs when something triggers it. The rest of the time it accepts the fast path's answer unchecked.

```figure
fast-and-slow-path
```

| | System 1 | System 2 |
| --- | --- | --- |
| In software | Cache, autocomplete, a model's answer | Type checker, tests, evals, review |
| Cost | Instant, nearly free | Slow, expensive |
| How it works | Matches patterns it has seen | Follows explicit rules |
| How it fails | Silently, fully confident | Loudly, with a reason |
| When it runs | Always | Only when triggered |

Good software does not take the slow path everywhere. The fast path handles the common case, and the slow path is triggered where it matters. Minds work the same way. The trouble starts when nothing triggers the check.

## What you see is all there is

The idea I return to most is what Kahneman calls *what you see is all there is*. System 1 builds the best story it can from the information available and ignores what is missing. Confidence comes from how well the story hangs together, not from how much evidence stands behind it.

Replace *System 1* with *a language model* and the sentence still works. A model is a fast path with no slow path behind it. It produces the most plausible continuation of its context, and its context window is literally all there is. Its tone is the same whether it is right or inventing, because both come from the same process: making the text cohere. A hallucination is not a lie. It is a pure System 1 filling a gap with something that fits.

Reasoning models write out steps before they answer, and that helps. But those steps come from the same fast path. It is closer to a cache consulting itself than to a type checker: useful, often much better, never a guarantee.

## Two fast systems in one loop

The uncomfortable part is about the reader. Kahneman shows that when something is easy to process, it feels more true. A model's answer is some of the most fluent text we read all day. And when a question is hard, like *is this correct?*, System 1 quietly answers an easier one: *does this sound right?* I catch myself doing it when I review a long generated diff.

So the real risk is rarely one system being wrong. It is two fast systems agreeing, with nobody in the loop doing the slow work.

## Where I slow down

Since the model has no slow path of its own, the system around it has to provide one. I decide in advance where it runs, and write it down so it does not depend on how alert I am:

- **Evals** are slow thinking that runs every time. The judgment is made carefully once, then applied the same way on a tired Friday as on a fresh Monday. More in [Evaluating LLM features](/blog/evaluating-llm-features).
- **Many runs, not the best one.** The first impressive output becomes an anchor. One great run followed by a worse one is usually noise, not the model getting worse.
- **A premortem before shipping.** Imagine it is six months later and the feature failed. Write down why. It turns vague optimism into a list of things to check.

## Design for the fast system

A good interface lets System 1 do almost all the work: familiar patterns, clear defaults, motion that shows what changed. Every moment that forces System 2 awake is a cost the user pays. But friction is also a tool, and the skill is spending it where it matters.

```figure
where-to-slow-down
```

Most actions should be quick and reversible. An undo beats a confirmation dialog, because people learn to click through dialogs without reading them. The expensive actions get a deliberate slow path: in an alerts platform I worked on, the model drafts new alerts but a person reviews them before anything goes live. Best of all is when the safe path is also the fast path, like read-only by default, so nobody has to remember to be careful.

Not all of the book has held up; some of its priming studies failed to replicate, which Kahneman acknowledged himself. The core ideas have aged far better, and I see them in my work every week.

## Knowing when to slow down

When execution is cheap, fast answers are everywhere. What does not get cheaper is noticing that an answer arrived too easily, and deciding this one deserves a second look.

You cannot think slowly about everything, and you should not try. The work is recognizing the moments that matter: when the stakes are high, when the situation is new, and above all when an answer shows up instantly and feels obviously right.

That feeling is not proof. It is the cue. The ball costs five cents.
