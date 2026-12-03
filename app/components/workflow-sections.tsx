import { toolkit } from "../workflow-data";
import { DefinitionList } from "./definition-list";
import { Section } from "./section";

const HARNESS_REPO = "https://github.com/solanodz/harness-engineering-skills";

export function Toolkit({ className }: { className?: string }) {
  return (
    <Section title="What I use" className={className}>
      <DefinitionList items={toolkit} />

      <p className="measure mt-8 leading-[1.65] text-muted">
        I also built{" "}
        <a
          href={HARNESS_REPO}
          target="_blank"
          rel="noopener noreferrer"
          className="link"
        >
          Harness Engineering
        </a>{" "}
        — open-source agent skills for Cursor, Claude Code, and Codex, based on{" "}
        <a
          href="https://walkinglabs.github.io/learn-harness-engineering/es/"
          target="_blank"
          rel="noopener noreferrer"
          className="link"
        >
          Learn Harness Engineering
        </a>
        . Install with{" "}
        <code className="rounded-sm bg-bg-hover px-1.5 py-0.5 font-mono text-[0.8125rem] text-text">
          npx harness-skills install
        </code>
        .
      </p>
    </Section>
  );
}
