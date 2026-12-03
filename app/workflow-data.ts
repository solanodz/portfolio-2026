/**
 * Content for "How I like to work with AI" (/workflow): the stages a request
 * moves through, and the tools I use along the way.
 *
 * Stages are listed in reading order; Diagnose is the branch a failed check
 * takes before the work returns to Build. The skills on each stage are
 * the ones I use most, not a fixed set; `pack` is where each one comes from.
 */

export type WorkflowStageId =
  "request" | "plan" | "build" | "verify" | "diagnose" | "review" | "ship";

export type WorkflowSkill = {
  name: string;
  pack: string;
};

export type WorkflowStage = {
  id: WorkflowStageId;
  /** Stage name. Keep it to one word. */
  label: string;
  description: string;
  skills: WorkflowSkill[];
};

export const workflowStages: WorkflowStage[] = [
  {
    id: "request",
    label: "Request",
    description:
      "A request arrives as a sentence. Before any code, I question it until there is a checkable definition of done and a clear list of what is out of scope.",
    skills: [
      { name: "Grill me", pack: "Matt Pocock" },
      { name: "Brainstorming", pack: "Superpowers" },
    ],
  },
  {
    id: "plan",
    label: "Plan",
    description:
      "The work becomes small steps, each with its own verification. Only one is in progress at a time, so nothing is left half-finished.",
    skills: [
      { name: "Writing plans", pack: "Superpowers" },
      { name: "To issues", pack: "Matt Pocock" },
      { name: "Scope", pack: "Harness Engineering" },
    ],
  },
  {
    id: "build",
    label: "Build",
    description:
      "The agent writes the failing test, then the code that passes it. Stack skills keep it on each framework's current patterns, not on what it half remembers.",
    skills: [
      { name: "TDD", pack: "Matt Pocock" },
      { name: "Executing plans", pack: "Superpowers" },
      { name: "Next.js", pack: "Vercel" },
      { name: "AI SDK", pack: "Vercel" },
      { name: "Postgres best practices", pack: "Supabase" },
    ],
  },
  {
    id: "verify",
    label: "Verify",
    description:
      "The agent has to run the checks and show the output. A claim of success without evidence does not count, and a failure goes to diagnosis, not to a retry.",
    skills: [
      { name: "Verification", pack: "Harness Engineering" },
      { name: "Verification before completion", pack: "Superpowers" },
    ],
  },
  {
    id: "diagnose",
    label: "Diagnose",
    description:
      "When a check fails, the loop is reproduce, isolate, fix the root cause, and add a test that would have caught it. Then the work goes back to build.",
    skills: [
      { name: "Diagnose", pack: "Matt Pocock" },
      { name: "Systematic debugging", pack: "Superpowers" },
    ],
  },
  {
    id: "review",
    label: "Review",
    description:
      "An independent review reads the diff for bugs and scope creep before anything merges. Large changes are split so each one can be read properly.",
    skills: [
      { name: "Review", pack: "Cursor" },
      { name: "Bugbot review", pack: "Cursor" },
      { name: "Split to PRs", pack: "Cursor" },
    ],
  },
  {
    id: "ship",
    label: "Ship",
    description:
      "I see the pull request through, then record what changed and what comes next. A new session resumes from files, not from anyone's memory.",
    skills: [
      { name: "Babysit", pack: "Cursor" },
      { name: "State", pack: "Harness Engineering" },
      { name: "Lifecycle", pack: "Harness Engineering" },
    ],
  },
];

/** What I work with day to day. One line per kind of tool. */
export const toolkit: { term: string; detail: string }[] = [
  {
    term: "Agents",
    detail:
      "Cursor, Codex, and Claude Code. Lately I work mostly with Claude Code.",
  },
  {
    term: "Skills",
    detail:
      "Chosen per task, not from a fixed set. The ones named in the flow are the ones I use most.",
  },
  {
    term: "Integrations",
    detail:
      "MCP servers, tool calling, REST APIs and webhooks, and automation with n8n and Zapier. Whatever connects a model to the tools and data the task needs.",
  },
];
