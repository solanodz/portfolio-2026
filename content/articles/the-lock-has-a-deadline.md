---
title: "The lock has a deadline"
summary: "This week an AI model found a new way to attack the newest kind of encryption, and the NSA asked for a faster upgrade. Nothing was broken. This is what encryption is, what quantum computers change, and why it matters to everyone."
publishedAt: "2026-12-04"
keywords:
  - Security
  - AI
  - Engineering
draft: false
---

On Sunday, November 29, a post on X claimed that an AI lab had cracked the encryption that protects most of the internet. Elon Musk replied that he had heard the same thing. On Monday, Anthropic published [research](https://github.com/anthropics/formal-math/tree/main/lattices) in which one of its AI models found a new way to attack the math behind the newest kind of encryption. On Wednesday, the NSA asked the people who run the US government's most sensitive systems to upgrade their encryption faster.

By Thursday, nothing had been broken. Your bank, your messages and your passwords are as safe as they were a week ago. And yet the companies that know the most about this moved their own deadlines closer.

To see why both things are true, you need to know what encryption is. It takes five minutes.

## What encryption is

Think of paying online with a card. Before your card number leaves your phone, it is scrambled. On the way, it crosses networks you do not control: the café's wifi, your provider, cables under the ocean. Anyone along the way can copy it, and all they get is noise. Only your bank can turn it back into your card number. The padlock in your browser means this is happening.

```figure
how-encryption-works
```

The trick is a special kind of lock: anyone can close it, and only one key opens it. Your bank hands the lock to everyone and never shares the key.

The lock is made of math. Take two huge prime numbers and multiply them: a computer does it instantly. Now take only the result and try to find the two numbers again: the best computers on Earth would need far longer than the age of the universe. It is easy in one direction and practically impossible in the other.

There is one catch. Nobody has proved that the way back is impossible. We only know that very capable people have looked for a shortcut for decades and not found one. A lock is safe until someone finds the shortcut.

## What a quantum computer changes

A quantum computer is not a faster computer. It is a different kind of machine, and in 1994 the mathematician Peter Shor showed that it would have exactly that shortcut. For a big enough quantum computer, opening today's locks is easy.

No such machine exists yet. Google's best-known chip has 105 qubits, the basic unit of these machines, and opening today's locks would take hundreds of thousands. But the estimate of how many it takes keeps falling: from [20 million](https://arxiv.org/abs/1905.09749) in 2019 to [under half a million](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/) this year.

```figure
qubits-to-break
```

The machines grow slowly. The target moves toward them faster.

## What happened this week

Because of all this, new locks already exist. They were standardized in 2024, they are built on different math that quantum computers are not known to solve, and they go by the name post-quantum cryptography.

Monday's research was about those new locks. An AI model at Anthropic found a new way to attack their math. It is a real result, but not a practical attack: by [Cloudflare's estimate](https://blog.cloudflare.com/pq-is-still-safe/), it would take more resources than exist in our galaxy. The [cryptographers who reviewed it](https://cirg.org/statements/1/) said the new locks are far from broken, and also that they expect the attack to get better.

Two things made people nervous anyway.

The first is who found it. The shortcut came from a model, not from a person. Finding attacks has always been limited by how few people can do that work, and that limit just moved.

The second came two days later. The NSA said that AI companies had disclosed discoveries that affect some of the encryption in use today, without saying which, and asked for a faster upgrade. In the same statement, it said there is no immediate threat.

So nothing broke, and the search for shortcuts got faster.

## Why hurry if nothing broke

Because what you send today can be copied today and opened later. Someone can store scrambled traffic for years and wait for the machine. A secret that has to last ten years, like a medical record or a contract, is at risk now if that machine arrives in nine.

And changing locks is slow. They are inside every phone, server, bank card and car, and replacing them takes years. That is why the deadlines look early: the US standards body will stop allowing today's locks after 2035, Google set 2029 for itself, and this week Cloudflare, which carries a large part of the web's traffic, moved its date from 2029 to 2027.

## What you can do

Most of this change arrives without you noticing. Cloudflare says 73 percent of the human traffic it sees already uses the new locks together with the old ones, so an attacker would have to break both.

- **Keep everything updated.** New locks arrive as updates to your phone, your browser and your apps. Old versions keep the old locks.
- **If you build software, know where your encryption is and how long your data has to stay secret.** Long-lived data is the urgent part.
- **Read past the headline.** "Encryption is broken" travelled faster this week than the research, which said the opposite.

## Change the lock while it holds

A lock was never a proof. It is a bet that nobody has found the shortcut yet, and this year the search got faster on two sides: the machines, and now the models. The time to change a lock is while it still holds.
