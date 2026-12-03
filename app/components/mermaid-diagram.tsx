"use client";

import { useTheme } from "next-themes";
import { useEffect, useId, useState } from "react";

function token(styles: CSSStyleDeclaration, name: string) {
  return styles.getPropertyValue(name).trim();
}

/**
 * Renders a ```mermaid fence as an SVG in the site's own palette.
 *
 * Mermaid is loaded on demand, so only articles that contain a diagram pay
 * for it. The diagram is redrawn when the color theme changes. If rendering
 * fails, the source is shown instead, so the content is never lost.
 */
export function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function draw() {
      try {
        const { default: mermaid } = await import("mermaid");
        const root = getComputedStyle(document.documentElement);
        const text = token(root, "--text");
        const muted = token(root, "--text-muted");
        const line = token(root, "--line-strong");
        const surface = token(root, "--bg-subtle");
        const page = token(root, "--bg");

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: getComputedStyle(document.body).fontFamily,
          themeVariables: {
            fontSize: "15px",
            background: page,
            primaryColor: surface,
            primaryTextColor: text,
            primaryBorderColor: line,
            secondaryColor: surface,
            secondaryTextColor: text,
            secondaryBorderColor: line,
            tertiaryColor: page,
            tertiaryTextColor: text,
            tertiaryBorderColor: line,
            lineColor: muted,
            textColor: text,
            mainBkg: surface,
            nodeBorder: line,
            clusterBkg: page,
            clusterBorder: line,
            edgeLabelBackground: page,
            titleColor: text,
          },
          flowchart: {
            curve: "basis",
            padding: 14,
            nodeSpacing: 36,
            rankSpacing: 40,
            useMaxWidth: true,
          },
        });

        const result = await mermaid.render(`diagram-${id}`, chart);

        if (!cancelled) {
          setSvg(result.svg);
          setFailed(false);
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    }

    draw();

    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (failed) {
    return (
      <pre className="mt-6 max-w-none overflow-x-auto rounded-lg bg-bg-subtle p-4 font-mono text-[0.8125rem] leading-6 text-text">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <figure
      className="diagram my-10 max-w-none overflow-x-auto transition-opacity duration-200 ease-out"
      style={{ opacity: svg ? 1 : 0, minHeight: svg ? undefined : "10rem" }}
      // The SVG comes from Mermaid in strict mode, drawn from the site's own
      // Markdown source.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
