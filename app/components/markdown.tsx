import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { ArticleFigure } from "@/app/components/article-figures";
import { MermaidDiagram } from "@/app/components/mermaid-diagram";
import { YouTubeEmbed } from "@/app/components/youtube-embed";
import { slugifyHeading } from "@/lib/article-headings";
import { cn } from "@/lib/utils";

function getNodeText(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }

  if (Array.isArray(children)) {
    return children.map(getNodeText).join("");
  }

  if (children && typeof children === "object" && "props" in children) {
    return getNodeText(
      (children as { props?: { children?: React.ReactNode } }).props?.children,
    );
  }

  return "";
}

const MERMAID_CLASS = "language-mermaid";
const FIGURE_CLASS = "language-figure";
const YOUTUBE_CLASS = "language-youtube";

/**
 * True when a `pre` wraps a ```mermaid, ```figure or ```youtube fence, which
 * renders as a diagram, figure or video rather than as code.
 */
function isDiagramFence(children: React.ReactNode) {
  if (!children || typeof children !== "object" || !("props" in children)) {
    return false;
  }

  const className = (children as { props?: { className?: string } }).props
    ?.className;
  return (
    className === MERMAID_CLASS ||
    className === FIGURE_CLASS ||
    className === YOUTUBE_CLASS
  );
}

function createHeadingIdFactory() {
  const seen = new Map<string, number>();

  return (children: React.ReactNode) => {
    const baseId = slugifyHeading(getNodeText(children)) || "section";
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);
    return count === 0 ? baseId : `${baseId}-${count + 1}`;
  };
}

function createComponents(): Components {
  const nextHeadingId = createHeadingIdFactory();

  return {
    h2: ({ children }) => (
      <h2
        id={nextHeadingId(children)}
        className="mt-12 scroll-mt-8 font-heading font-semibold tracking-[-0.03em] text-text"
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        id={nextHeadingId(children)}
        className="mt-8 scroll-mt-8 font-heading font-medium tracking-[-0.03em] text-text"
      >
        {children}
      </h3>
    ),
    p: ({ children }) => <p className="mt-5">{children}</p>,
    a: ({ href, children }) => {
      const isExternal = Boolean(href && /^https?:\/\//.test(href));

      return (
        <a
          href={href}
          className="link-inline"
          {...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
    ul: ({ children }) => (
      <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-muted">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mt-5 list-decimal space-y-2 pl-5 marker:text-muted">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="mt-6 pl-5 text-muted [&>p:first-child]:mt-0">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-12 border-0" />,
    strong: ({ children }) => (
      <strong className="font-semibold text-text">{children}</strong>
    ),
    code: ({ className, children }) => {
      const isBlock = Boolean(className);

      if (className === MERMAID_CLASS) {
        return <MermaidDiagram chart={getNodeText(children).trim()} />;
      }

      if (className === FIGURE_CLASS) {
        return <ArticleFigure name={getNodeText(children)} />;
      }

      if (className === YOUTUBE_CLASS) {
        return <YouTubeEmbed source={getNodeText(children)} />;
      }

      if (isBlock) {
        return <code className={className}>{children}</code>;
      }

      return (
        <code className="rounded-sm bg-bg-hover px-1.5 py-0.5 font-mono text-[0.8125rem] text-text">
          {children}
        </code>
      );
    },
    pre: ({ children }) => {
      if (isDiagramFence(children)) {
        return <>{children}</>;
      }

      return (
        <pre className="mt-6 max-w-none overflow-x-auto rounded-lg bg-bg-subtle p-4 font-mono text-[0.8125rem] leading-6 text-text">
          {children}
        </pre>
      );
    },
    img: ({ src, alt }) => {
      if (!src || typeof src !== "string") {
        return null;
      }

      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? ""} className="mt-6 rounded-lg" />
      );
    },
    table: ({ children }) => (
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="py-2 pr-4 text-left font-medium text-text">{children}</th>
    ),
    td: ({ children }) => (
      <td className="py-2 pr-4 align-top text-muted">{children}</td>
    ),
  };
}

export function Markdown({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("leading-[1.7] text-text", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={createComponents()}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
