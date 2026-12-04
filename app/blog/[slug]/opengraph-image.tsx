import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { getPublishedArticle, getPublishedArticles } from "@/lib/articles";

export const alt = "Article by Solano de Zuasnabar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

/**
 * The link preview for one article: the title large on the white page, and
 * the author underneath, small, with the round grayscale photo. next/og
 * draws in Geist by default, the site's only typeface.
 */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  const title = article?.metadata.title ?? "Writing";

  const photo = await readFile(join(process.cwd(), "public/solano.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "110px 120px",
        background: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: title.length > 40 ? 72 : 84,
          lineHeight: 1.08,
          letterSpacing: -2.5,
          color: "#08090a",
          maxWidth: 940,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src={src}
          width={64}
          height={64}
          alt=""
          style={{
            borderRadius: 999,
            objectFit: "cover",
            filter: "grayscale(1)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: 24,
            fontSize: 30,
          }}
        >
          <span style={{ color: "#08090a" }}>Solano de Zuasnabar</span>
          <span style={{ color: "#5e626a" }}>AI Engineer</span>
        </div>
      </div>
    </div>,
    size,
  );
}
