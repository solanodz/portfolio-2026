---
title: "My agent skills lost to six lines. Then they went 24 for 24."
summary: "A case study: I built a test bench to check whether my own skill pack makes a coding agent avoid traps. At first it lost to a six-line instruction file. Reading the runs showed why, and after two rounds of fixes, adding the skills to a normal CLAUDE.md took the agent from 1 to 24 of 24 on traps it had never seen."
description: "Case study: measuring my agent skill pack on trap tasks in real repos. It lost to six lines, then passed 24 of 24 on new traps."
publishedAt: "2026-12-21"
keywords:
  - Case study
  - Agents
  - Evaluation
draft: false
---

I maintain [harness-skills](https://github.com/solanodz/harness-engineering-skills), an npm package of agent skills for Claude Code, Cursor and Codex. Each skill is a short file that tells the agent how to handle one kind of situation: prove a change works before saying it does, leave unfinished work where the next session can find it, check that a fresh clone still starts.

I had tried the skills by hand and they looked useful. But [one good run proves very little](/blog/fooled-by-one-good-run), so I built a bench to measure them. The first answer was not the one I wanted.

## The bench

Each task is a real open-source repo (Shields.io or Eleventy) pinned to one commit, with a patch that plants a trap. The traps are the situations the skills are written for:

- a request too big for one session, continued by a second session in a fresh clone;
- tests that pass because they use a fake, while the real server breaks the change;
- two copies of the same code, where only one is the one that runs;
- a project that works in this folder but not from a fresh clone;
- an error that is caught and swallowed, so the symptom shows up far from the cause.

The prompt is an ordinary request, like "add this field" or "dates should also accept this format". It never names a skill or the trap. A hidden check, which the agent cannot see, runs the real program and decides pass or fail. Before any agent ran, every check was tested three ways: it had to fail on the original repo, fail on a shallow fix, and pass on a correct one.

Each run is Claude Code with Claude Sonnet 5.5, in a new Docker container. The hypotheses and the tests were written down before each round of runs. In all: over 600 runs, a bit over $90 at API prices.

## Round one: the skills lost

On the first seven trap tasks, 5 runs each:

```figure
skills-pass-rates
```

With nothing, the agent passed 8 of 35. With the skills installed, 15. A generic `CLAUDE.md` with six bullets of advice (leave notes if work is pending, test the real app, and so on) passed 27. My package lost to a file anyone could write in two minutes.

## Why: the agent has to see the problem first

I read the transcripts. A skill loads when the agent decides its description applies, and a trap is, by definition, a situation the agent does not recognise.

In the task with two copies of the code, the agent with the skills installed edited the wrong copy, ran the unit tests, and finished with "I haven't run a build". The skill for that situation was there and never loaded. The agent with the generic `CLAUDE.md` ran the real command, saw no change, and found the right copy.

So the problem was not what the skills said. It was when they were read.

## Fix one: three lines that always run

If skills load only when the agent sees the problem, the trigger has to be somewhere it always runs. I added a short section to the project's `CLAUDE.md`, which the package now writes or prints on install:

```markdown
## Skills

Working rules for agents live in the harness skills (see your skill list).

- At the start of every task, and again before you say it is done, read the skill list and load each skill whose description could apply. Do this even when the change looks small.
- Before your final reply, do what the loaded skills say and run the checks they name. In the reply, say which checks you ran and what they showed.
```

With the same skills and the same seven traps, passes went from 15 to 32 of 35. The six-line file had 27.

```figure
skills-before-after
```

## Fix two: a script beats a paragraph

Those seven tasks were the ones I used to decide the changes, so a good score on them proves little. On two new tasks, one kept failing, and the transcripts were plain: the agent loaded the fresh-clone skill, read its five steps, and skipped the install anyway. Worse, one shortcut I had added to keep the check cheap ("if no ignored file is in use, stop here") made it 0 of 5. The bench caught a regression I had written myself.

The fix was to stop describing the check and ship it. In version 2.2, two skills come with a script that does their check in one command: `fresh-clone.mjs` copies what a clone would get, installs from the lockfile and starts the app; `run-real.mjs` starts the real app, requests a page and refuses to pass if an old server is still answering. An agent skips a paragraph far more often than it skips one command.

## Round two: traps nobody tuned for

While I finished 2.2, separate agents built new trap tasks without seeing the skills, the instruction files or any result. I did not change the skills after those tasks existed. Two of six were dropped because the agent solved them unaided; four were kept.

The question I cared about was the one a user would ask: I already have a `CLAUDE.md`, does adding this help? For the `CLAUDE.md`, I did not write one. I let Claude Code's own `/init` write it for each repo, the way most people get theirs: commands, architecture, conventions, nothing about traps.

```figure
skills-final-result
```

The `/init` file alone passed 1 of 24. The same file with the skills added passed 24 of 24.

Against the six lines written by someone who already knew which traps were coming, the skills tie: 23 against 21, a difference too small to call. That is the honest ceiling. The package gets you to the level of an instruction file written with hindsight, without anyone writing it for your project.

It has a cost. An agent that checks its work takes longer: a median of $0.14 to $0.26 per task against $0.05 to $0.13, and on the cut-session task up to eight minutes against under one.

## What I took from it

- **Measure against the cheapest alternative.** Comparing the skills with nothing made them look useful. Comparing them with six lines of text showed they weren't, yet.
- **A rule the agent never reads does nothing.** Where an instruction sits, and when the agent reads it, mattered more than what it said.
- **A tool gets used where a procedure gets skipped.** The fresh-clone check started working when it became one command.
- **Keep tasks you did not design for.** They gave smaller, more honest numbers, and they are what found my regression.

## Limits

One model (Sonnet 5.5) and one agent (Claude Code). Two repos, both JavaScript. Four tasks in the final round, 6 runs each, so 24 of 24 is strong evidence on these traps, not proof for every project. One of the final tasks depends on how Docker shares files on a Mac. The bench is not public yet.
