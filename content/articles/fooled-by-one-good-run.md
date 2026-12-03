---
title: "Fooled by one good run"
summary: "Nassim Taleb's Fooled by Randomness is about traders who mistake luck for skill. Language models give every builder the same trap: one good output looks like a good prompt."
publishedAt: "2026-12-03"
keywords:
  - AI
  - Evaluation
  - Thinking
draft: false
---

Imagine ten thousand fund managers, and give none of them any skill. Each year, every one of them flips a fair coin: heads they make money, tails they lose it and are out of the business. After one year, five thousand are left. After five years, 313 of them have made money every single year.

Those 313 get interviewed. They have a method, a philosophy and a book deal. Nobody interviews the other 9,687.

That thought experiment is from Nassim Taleb's *Fooled by Randomness*, published in 2001, when he was still an options trader. The book is about markets, but its subject is broader: we are bad at telling luck from skill, and we are worst at it when the result is the only thing we can see. I reread it this year because language models put every builder in the trader's position.

```figure
ten-thousand-managers
```

## One output is one draw

A language model does not have an answer to your prompt. It has a distribution of answers, and every run draws one of them. Run the same prompt twice and you get two draws.

That changes what a single result means. When a prompt works on the first try, you have learned that it *can* work, not that it usually does. When you tweak one word, run it once and the output gets better, you have no idea whether the word helped. You compared one draw against another draw.

Taleb would call the working prompt a survivor. It is the output you kept, from a process you did not measure.

## Too close to see the signal

The book has an example I keep coming back to. A retired dentist invests with a strategy that returns 15 percent a year with 10 percent volatility, which is excellent. Over any given year, the chance of seeing a gain is 93 percent. But he checks his account every minute. At that scale, the chance of seeing a gain is barely above half, so most of what he watches is noise, and every loss hurts more than a gain pleases him. A good strategy, checked too often, feels like a bad one.

Reading one output after every change is checking every minute. The model may be getting better or worse, and a single reading cannot tell you which. What you see is variance, and variance invents stories: the new instruction "broke" something, the old example "fixed" it. Usually neither happened.

## The demos you see survived

The 313 managers have a modern equivalent: the demo. The agent that built a whole app from one sentence, the screenshot of a perfect answer, the thread about a weekend project. Some are real. But they reach you because they worked, and the same prompt failing nine times out of ten never reaches anyone. Taleb calls the people missing from the record a cemetery: invisible, so they never count against the story.

This cuts both ways. I have dropped models and tools after one bad run, which is just as superstitious as adopting one after a good run. One draw is one draw.

## Judge the bet, not the outcome

The idea from the book that changed how I work is about alternative histories. Taleb asks you to imagine being paid ten million dollars to play Russian roulette once. Most people who play walk away rich, and the result is real money. The decision was still terrible, because the result tells you nothing about the five other ways it could have gone.

Agents make this concrete. An agent with permission to run any shell command can run it fifty times without trouble. The fifty clean runs are not evidence that the permission was safe. They are the chambers that happened to be empty. The question is not "did it go well?" but "what is the worst thing it could have done, and how often?" I wrote about limiting that worst case in [Shipping AI systems](/blog/shipping-ai-systems).

## What I do instead

I mentioned in [A machine that only thinks fast](/blog/a-machine-that-only-thinks-fast) that I look at many runs, not the best one. Taleb is the reason why, and it turned into a few habits:

- **Measure rates, not results.** A prompt passes 17 of 20 runs, not "it works". When I compare two prompts, I compare their rates over the same cases. A difference of one run is noise.
- **Decide the sample before looking.** I choose the cases and the number of runs before the change, so I cannot stop the moment I see what I hoped for. My regression set from [Evaluating LLM features](/blog/evaluating-llm-features) does this by default.
- **Check at the right frequency.** I do not judge a prompt after every edit. I make a batch of changes, then run the set. Fewer readings, each one meaningful.
- **Keep the cemetery.** I log failed outputs next to good ones, and I keep the prompts that did not work. A record of only successes is a story, not data.
- **Judge risky actions by their worst case.** For anything an agent can do that is expensive to undo, a clean track record does not count. The permission has to be safe in the runs that have not happened yet.

## Respect for randomness

Taleb is not against success. His point is that respect for randomness is a skill, and that it looks like caution to people who confuse luck with talent.

Models made output cheap and plentiful. What they did not make cheap is knowing which of those outputs you can count on. One good run is a story. Twenty runs are a measurement.
