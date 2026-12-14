import { contexts, toolkit } from "../workflow-data";
import { DefinitionList } from "./definition-list";
import { OutboundLink } from "./outbound-link";
import { Section } from "./section";

const HARNESS_REPO = "https://github.com/solanodz/harness-engineering-skills";

export function Context({ className }: { className?: string }) {
  return (
    <Section title="It depends on the context" className={className}>
      <p className="measure mb-6 leading-[1.65] text-muted">
        This is the method I like to use, not a script I run the same way every
        time. The loop stays the same; how much of it runs depends on the work.
        The stages shrink or grow, and verify never gets skipped.
      </p>
      <DefinitionList items={contexts} />
    </Section>
  );
}

export function Toolkit({ className }: { className?: string }) {
  return (
    <Section title="What I use" className={className}>
      <DefinitionList items={toolkit} />

      <p className="measure mt-8 leading-[1.65] text-muted">
        I also built{" "}
        <OutboundLink href={HARNESS_REPO} label="Harness Engineering" className="link">
          Harness Engineering
        </OutboundLink>{" "}
        — open-source agent skills for Cursor, Claude Code, and Codex, based on{" "}
        <OutboundLink
          href="https://walkinglabs.github.io/learn-harness-engineering/es/"
          label="Learn Harness Engineering"
          className="link"
        >
          Learn Harness Engineering
        </OutboundLink>
        . Install with{" "}
        <code className="rounded-sm bg-bg-hover px-1.5 py-0.5 font-mono text-[0.8125rem] text-text">
          npx harness-skills install
        </code>
        .
      </p>
    </Section>
  );
}
