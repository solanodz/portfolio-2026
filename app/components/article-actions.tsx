"use client";

import { CopyText } from "@/app/components/copy-text";
import { cn } from "@/lib/utils";

type ArticleActionsProps = {
  markdown: string;
  slug: string;
  className?: string;
};

export function ArticleActions({
  markdown,
  slug,
  className,
}: ArticleActionsProps) {
  return (
    <div
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", className)}
    >
      <CopyText
        value={markdown}
        className="control"
        event="copy_article"
        eventProperties={{ slug }}
      >
        Copy article
      </CopyText>
      <CopyText
        value={() => `${window.location.origin}/blog/${slug}`}
        className="control"
        event="copy_link"
        eventProperties={{ slug }}
      >
        Copy link
      </CopyText>
    </div>
  );
}
