# Articles

Drop a Markdown file here to publish a post.

## Filename → URL

`my-first-post.md` becomes `/blog/my-first-post`.

## Frontmatter

```md
---
title: "My first post"
summary: "One or two sentences for listings and SEO."
publishedAt: "2026-10-30"
updatedAt: "2026-10-31"
keywords:
  - AI
  - Production
draft: false
---

Your markdown body goes here.
```

### Fields

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Page title |
| `summary` | yes | Shown on `/blog` and home previews |
| `description` | no | Search-result snippet, at most ~155 characters. Falls back to `summary`; add it when the summary is longer |
| `publishedAt` | yes | `YYYY-MM-DD` |
| `updatedAt` | no | `YYYY-MM-DD` |
| `keywords` | no | Badge tags |
| `draft` | no | Set `true` to hide from the public site |

## Diagrams

A fenced `mermaid` block renders as a diagram in the site's palette, in light and dark.

````md
```mermaid
flowchart TD
  accTitle: Short title for screen readers
  accDescr: One or two sentences that say what the diagram shows.
  A[Start] --> B[End]
```
````

Use one only when the idea is a loop, a branch, or a boundary that prose makes harder to follow. Most posts need none. Always include `accTitle` and `accDescr`.

Prefer top-down (`flowchart TD`) and short labels: a wide left-to-right chart shrinks until it is unreadable on a phone.

## Figures

A fenced `figure` block embeds a component from `app/components/article-figures.tsx` by name:

````md
```figure
regression-sheet
```
````

Available: `taste-gap`, `translator-scope`, `blast-radius`, `skill-contract`, `regression-sheet`, `two-systems`, `fast-and-slow-path`, `where-to-slow-down`, `essence-and-accident`, `ten-thousand-managers`, `qubits-to-break`, `how-encryption-works`, `wrong-answer-held-back`. Add one only when it shows something the prose can't: real data, a comparison, a before and after.

A figure that loops uses `AnimatedFigure` (`app/components/animated-figure.tsx`) instead of `Figure`, so readers can pause it.

## Videos

A fenced `youtube` block embeds a YouTube video (privacy-enhanced, lazy-loaded), with an optional caption after a `|`:

````md
```youtube
bFcob2p6u3A | Talk title (Speaker, 19 min)
```
````

## Workflow

1. Create `content/articles/your-slug.md`
2. Fill the frontmatter + body
3. Commit and deploy — the post appears on `/blog` automatically
