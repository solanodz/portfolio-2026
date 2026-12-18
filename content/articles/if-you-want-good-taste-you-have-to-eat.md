---
title: "If you want good taste, you have to eat."
summary: "When execution is free, the bottleneck is knowing what good looks like. Notes on Jason Liu's talk about ambition, taste, and why you can't prompt your way to judgment."
description: "When execution is free, the bottleneck is knowing what good looks like. Notes on Jason Liu's talk on ambition, taste, and judgment."
publishedAt: "2026-12-02"
keywords:
  - AI
  - Taste
  - Agents
draft: false
---

Jason Liu works on developer experience at OpenAI. His talk is about ambition in a world where execution is nearly free. His point is that ambition is not how many tokens you burn or how many agents you leave running overnight. It is how you approach the work. Taste is where that matters most, so that is where I'll spend most of this post. Then I'll cover the two other ideas he builds around it.

```youtube
bFcob2p6u3A | Execution Is Free. How Ambitious Are You? Jason Liu, OpenAI, at AI Engineer (19 min).
```

## Execution is free, so what is left?

He frames the talk around three fears people have about AI, and pairs each one with an answer:

| The fear | The answer |
| --- | --- |
| AI will flood the world with slop | Own the work you ship |
| AI will erode critical thinking | Learn to describe what good looks like |
| AI will replace us | Use it to go after the fields you set aside |

The middle row is the one that changed how I think about my own work, so I'll start there.

## Taste is a vocabulary, not a moat

People like to say taste is the moat. Jason dislikes that line, and I agree with him, because it doesn't tell you what taste is or how to get more of it.

His definition is practical. Taste is the ability to describe what you like and to predict what other people will like. It has two parts: language for your own judgment, and a model of other people. Neither one is a mysterious gift. Both can be trained.

The language part is the one you notice when you work with models. Jason quotes Wittgenstein, "the limits of my language mean the limits of my world", and gives a small example. Someone posted a one-line prompt asking an agent to find all the implicit state machines in their app. Jason had to look up what that meant. The replies were full of people whose apps got noticeably faster. The prompt was simple; the vocabulary behind it was not.

The opposite case is the wave of identical purple apps. Their makers weren't lazy. They didn't have words for what was wrong, so the result looked fine to them.

Jason describes art school the same way: his taste ran ahead of his skill. He could look at his own work and know he didn't like it without being able to fix it. AI turns that around. Skill is cheap now, so taste is what limits you. Telling a model to "make it pop" a hundred times won't help if you can't say what popping means.

## You are the discriminator

There's an idea from machine learning that makes this concrete. In a generator–discriminator setup, one model produces outputs and another judges them. If the judge is far ahead, the generator can't learn from it. If the generator is far ahead, the judge has nothing useful to say.

When you work with an agent, you are the judge. As models improve, their output eventually reaches your level of taste. Past that point you can tell something is off but you can't say what, so the work stops getting better. The failure isn't that the model is bad. It's that you can no longer tell whether it could be better.

```figure
taste-gap
```

You can't move the curve. You can move your line.

## If you want good taste, you have to eat

So how do you raise the line? Jason's answer is plain: consume good work on purpose, and pay attention to why it's good.

His examples are specific. If you're vibe coding a video game, don't just ask the model to do better. Play games, and notice which animations feel good and which stories you care about. If you build tools, use other people's tools. He was 3D printing with AI and kept getting parts that looked like rectangles glued together, and "make it more beautiful" got him nowhere. So he started looking at sports cars, industrial design, and objects in stores until he could describe a good curve. After that his designs improved. The same thing happened with marketing: he watched more ads and more films, and found he had better stories to tell.

He did the same thing while building software. His sites looked ugly, so he learned typography. Then he learned how information is laid out so a page doesn't read as slop. Then motion design, then interaction patterns. Each time he found something he couldn't name, he went and learned the words for it.

Here's how I'd turn that into a habit:

```mermaid
flowchart TD
  accTitle: The taste loop
  accDescr: You consume good work in your field and outside it. You notice what you like and what you don't. You name it in precise words. You use those words to direct the model. You judge the output, and wherever you can't explain what is wrong, you go back to consuming work in that area.
  E[Eat: use, play,<br/>look at good work] --> N[Notice what you<br/>like and dislike]
  N --> W[Name it in<br/>precise words]
  W --> D[Direct the model<br/>with those words]
  D --> J{Can you say<br/>what is wrong?}
  J -- yes --> D
  J -- no --> E
```

In practice, that comes down to a few things:

- **Use other people's products every week.** Not only competitors. Anything well made in an area close to yours.
- **Write one sentence about why.** A screenshot folder is a collection. A screenshot with a sentence that names what works is vocabulary.
- **Learn one neighboring craft at a time.** Typography, motion, information design, interaction patterns. Each one gives you dozens of words you can use in a prompt.
- **Treat "make it better" as a warning sign.** When you write it, stop. Either name what's wrong or admit you don't know yet, which tells you what to go learn.
- **Look outside software.** The curves Jason needed came from cars, not from other 3D models. The stories came from films, not from other ads.

The part I like most is the conclusion he draws from all this. AI isn't making him think less. He spends his time working out why things are good, and it has made him notice more of the world around him.

His advice to people who run teams follows from that. If you believe AI makes your team more productive, give back some of that time so people can explore, try new apps, and come back with an opinion.

## Own the work: slop is self-erasure

The first fear is that AI will flood the world with slop. Jason's honest answer is that it probably will. His comparison is the camera.

When photography arrived, painters whose skill was copying reality had reason to worry. Nobody yet imagined that photography would become an art form, or that film would follow. Walter Benjamin wrote about this at the time: the camera freed the hand from the work of reproduction and gave it to the eye. Jason points out that this is how working with AI feels now. You describe the shot, like a director, and something else holds the camera.

Everyone has a camera now, and most of the photos on any phone are never looked at again. That doesn't matter, because what counts is the handful of moments that were worth keeping. Jason grew up without childhood photos because his family couldn't afford a camera. He would have taken the extra slop to have them.

So the question is whether you see yourself as the painter or as the artist. If your identity is the technique, a cheaper technique threatens you. If your identity is what you make, the paintbrush, the camera, code, and clay are all just ways to make it. A film with a thousand people on set is still the director's film. An open source project with thousands of contributors, now including agents, still depends on maintainers who answer for its quality.

The real risk, he says, is not slop. It's self-erasure: becoming a passive observer of work that's being produced in your name. For an engineer the fix is plain: use your own product, notice when things break, and decide when something needs another pass. The great work you see online is rarely one-shot. People went back to it repeatedly because they cared about it.

## Go back to the fields you put aside

The third fear is replacement. Jason's answer is a question: what did you give up to pursue software?

Before technical fields got deep, creative work was naturally multidisciplinary. Michelangelo was a sculptor, painter, architect, and poet. Specialization grew because nobody can earn four PhDs, but the big jumps still tend to come from people who cross fields. A physicist founded molecular biology. A mathematician led the Human Genome Project. The math of magnets helps explain neural networks.

AI makes that crossing cheaper. Jason mentions a machine learning consultant who used AI and molecular biology to help treat their dog's cancer, and a public servant in Hokkaido who built robots to automate a farm. His own list is drums, Ableton, MIDI, 3D-printed parts, and chips, all things he was curious about but never had time for.

The advantage a newcomer brings is a kind of naivety. With judgment from software and fresh eyes on another field, you ask for things the experts assume can't be done, and AI gives you the nerve to try. This loops back to taste: every new field is something new to eat.

## Thinking more, not less

Jason's summary fits in one breath: own what you make, go out and get inspired, learn the words for what beautiful looks like, and stay curious enough to make time for new interests. Being ambitious means doing those things, not building another app with more tokens.

He ends with a point about the next generation. Nobody learned to code from a textbook. They learned by building a weather app or a note-taking app for a real problem. The problems people can take on now are much bigger, and part of our job is to build things that show them that.

When writing code is cheap, what holds you back is what you can recognize and describe. The only way I know to improve that is the one in the title.
