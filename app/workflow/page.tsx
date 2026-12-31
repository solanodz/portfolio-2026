import type { Metadata } from "next";

import { WorkflowFlow } from "@/app/components/workflow-flow";
import { Context, Toolkit } from "@/app/components/workflow-sections";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "How I like to work with AI — Solano de Zuasnabar",
  description:
    "The loop every request goes through when I work with AI agents, and the tools and skills I use for it.",
  path: "/workflow",
});

const sectionGap = "mt-16 sm:mt-28";

export default function WorkflowPage() {
  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <header>
        <h1 className="mb-1.5 font-heading text-[1.375rem] leading-tight font-semibold tracking-[-0.04em] text-text">How I like to work with AI</h1>
        <p className="mt-1 leading-[1.65] text-muted">
          Every request goes through the same loop, scaled to its context.
          Agents do most of the typing; skills hold them to scope, tests, and
          evidence, and a failed check sends the work to diagnosis before it
          goes anywhere else.
        </p>
      </header>

      <section aria-label="The loop" className="mt-12">
        <WorkflowFlow />
      </section>

      <Context className={sectionGap} />

      <Toolkit className={sectionGap} />
    </main>
  );
}
