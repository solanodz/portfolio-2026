export type ArticleHeading = {
  id: string;
  title: string;
  depth: 2 | 3;
};

export function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function getArticleHeadings(content: string): ArticleHeading[] {
  const headings: ArticleHeading[] = [];
  const seen = new Map<string, number>();

  for (const line of content.split("\n")) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());

    if (!match) {
      continue;
    }

    const depth = match[1].length as 2 | 3;
    const title = match[2].replace(/#+$/, "").trim();

    if (!title) {
      continue;
    }

    const baseId = slugifyHeading(title) || "section";
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);

    headings.push({
      id: count === 0 ? baseId : `${baseId}-${count + 1}`,
      title,
      depth,
    });
  }

  return headings;
}
