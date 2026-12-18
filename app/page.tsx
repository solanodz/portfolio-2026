import Image from "next/image";
import { ExperienceTimeline } from "./components/experience-timeline";
import { ExperienceTotal } from "./components/experience-total";
import { CommandLine } from "./components/command-line";
import { NpmDownloads } from "./components/npm-downloads";
import { OutboundLink } from "./components/outbound-link";
import { ProjectFilm } from "./components/project-film";
import { Row, RowList } from "./components/row";
import { Section } from "./components/section";
import { profile, projects } from "./data";
import { getLatestPublishedArticles } from "@/lib/articles";
import { ArticleIcon } from "./components/article-icon";
import { jsonLd, pageMetadata, siteName, siteUrl } from "@/lib/site";
import { after } from "next/server";
import { flushLogs, logInfo } from "@/lib/posthog-logs";

// "Now" and the job durations come from the date the page was rendered, so
// regenerate it once a day instead of keeping the build date forever.
export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Solano de Zuasnabar — AI Engineer",
  description:
    "AI Engineer from Tucumán, Argentina, building production-grade AI systems: LLM backends, RAG pipelines, multimodal search and automation.",
  path: "/",
});

/** Who the site is about, for search engines (schema.org Person). */
const personLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      jobTitle: profile.role,
      url: siteUrl,
      image: `${siteUrl}/portrait.jpg`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Tucumán",
        addressCountry: "AR",
      },
      sameAs: profile.links
        .filter((link) => link.href.startsWith("https://"))
        .map((link) => link.href),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      url: siteUrl,
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#person` },
    },
  ],
};

const sectionGap = "mt-16 sm:mt-20";

export default async function Home() {
  const articles = await getLatestPublishedArticles(5);
  // Runs on each (daily) regeneration of the home page.
  logInfo("home_page_rendered", { article_count: articles.length });
  after(flushLogs);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(personLd)}
      />
      <h1 className="sr-only">
        {profile.name}, {profile.role}
      </h1>

      <Section
        title="Experience"
        subtitle={
          <>
            <ExperienceTotal plain /> as an AI Engineer
          </>
        }
        action={{ href: "/experience", label: "View all" }}
        enterDelay={70}
      >
        <ExperienceTimeline />
      </Section>

      {projects.length > 0 ? (
        <Section title="Projects" enterDelay={110} rows className={sectionGap}>
          <RowList>
            {projects.map((project) => (
              <li
                key={project.name}
                // A hairline, centred in the space between two projects. The
                // whole project is the link (see .project-link); the film,
                // the command and the npm count stay their own controls.
                className="row row-interactive project relative not-first:mt-7 not-first:before:absolute not-first:before:inset-x-4 not-first:before:-top-4 not-first:before:h-px not-first:before:bg-line"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="flex min-w-0 items-baseline gap-2">
                    {project.logo ? (
                      <Image
                        src={project.logo}
                        alt=""
                        width={18}
                        height={18}
                        unoptimized
                        className="shrink-0 self-center"
                      />
                    ) : null}
                    <OutboundLink
                      href={project.href}
                      label={project.name}
                      className="project-link min-w-0 text-text"
                    >
                      {project.name}
                    </OutboundLink>
                  </span>
                  <span className="shrink-0 text-sm text-muted">
                    {project.kind}
                  </span>
                </span>
                <span className="text-muted">{project.description}</span>
                {project.film ? (
                  <ProjectFilm project={project.name} film={project.film} />
                ) : null}
                {project.note ? <CommandLine command={project.note} /> : null}
                {project.npm ? <NpmDownloads {...project.npm} /> : null}
              </li>
            ))}
          </RowList>
        </Section>
      ) : null}

      <Section
        title="How I like to work with AI"
        action={{ href: "/workflow", label: "View" }}
        enterDelay={140}
        className={sectionGap}
      >
        <p className="leading-[1.65] text-muted">
          Agents do most of the typing; skills hold them to scope, tests, and
          evidence. The loop every request goes through, and what I use for it,
          has its own page.
        </p>
      </Section>

      {articles.length > 0 ? (
        <Section
          title="Writing"
          action={{ href: "/blog", label: "View all" }}
          enterDelay={170}
          rows
          className={sectionGap}
        >
          <RowList>
            {articles.map((article) => (
              <li key={article.slug}>
                <Row
                  href={`/blog/${article.slug}`}
                  title={article.metadata.title}
                  description={article.metadata.summary}
                  icon={<ArticleIcon slug={article.slug} />}
                />
              </li>
            ))}
          </RowList>
        </Section>
      ) : null}
    </main>
  );
}
