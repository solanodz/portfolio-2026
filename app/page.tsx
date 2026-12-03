import { ExperienceTimeline } from "./components/experience-timeline";
import { CommandLine } from "./components/command-line";
import { CopyText } from "./components/copy-text";
import { MarkedText } from "./components/marked-text";
import { Row, RowList } from "./components/row";
import { Section } from "./components/section";
import { profile, projects } from "./data";
import { getLatestPublishedArticles } from "@/lib/articles";
import { ArticleIcon } from "./components/article-icon";

// "Now" and the job durations come from the date the page was rendered, so
// regenerate it once a day instead of keeping the build date forever.
export const revalidate = 86400;

const sectionGap = "mt-12 sm:mt-14";

/** The phrases of the summary that carry the pitch; they get the dotted underline. */
const summaryKeyPhrases = [
  "production-grade AI systems",
  "prototype to production",
];

function linkFor(label: string) {
  return profile.links.find((link) => link.label === label);
}

export default async function Home() {
  const articles = await getLatestPublishedArticles(5);
  const github = linkFor("GitHub");
  const linkedin = linkFor("LinkedIn");

  return (
    <main>
      <h1 className="sr-only">
        {profile.name}, {profile.role}
      </h1>

      <Section title="About" enterDelay={70}>
        <p className="measure leading-[1.65] text-muted">
          <MarkedText text={profile.summary} phrases={summaryKeyPhrases} />
        </p>
      </Section>

      <Section
        title="Experience"
        action={{ href: "/experience", label: "View all" }}
        enterDelay={130}
        className={sectionGap}
      >
        <ExperienceTimeline />
      </Section>

      {projects.length > 0 ? (
        <Section title="Projects" enterDelay={150} rows className={sectionGap}>
          <RowList>
            {projects.map((project) => (
              <li key={project.name} className="row">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link min-w-0"
                  >
                    {project.name}
                  </a>
                  <span className="shrink-0 text-sm text-muted">
                    {project.kind}
                  </span>
                </span>
                <span className="text-muted">{project.description}</span>
                {project.note ? <CommandLine command={project.note} /> : null}
              </li>
            ))}
          </RowList>
        </Section>
      ) : null}

      <Section
        title="How I like to work with AI"
        action={{ href: "/workflow", label: "View" }}
        enterDelay={170}
        className={sectionGap}
      >
        <p className="measure leading-[1.65] text-muted">
          Agents do most of the typing; skills hold them to scope, tests, and
          evidence. The loop every request goes through, and what I use for it,
          has its own page.
        </p>
      </Section>

      {articles.length > 0 ? (
        <Section
          title="Writing"
          action={{ href: "/blog", label: "View all" }}
          enterDelay={190}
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

      <Section title="Contact" enterDelay={230} className={sectionGap}>
        <p className="measure leading-[1.65] text-muted">
          Reach me at{" "}
          <CopyText
            value={profile.email}
            copiedLabel="Copied to clipboard"
            labelClassName="link"
          >
            {profile.email}
          </CopyText>
          {github || linkedin ? ", or find me on " : "."}
          {github ? (
            <a
              href={github.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              GitHub
            </a>
          ) : null}
          {github && linkedin ? " and " : null}
          {linkedin ? (
            <a
              href={linkedin.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              LinkedIn
            </a>
          ) : null}
          {github || linkedin ? "." : null}
        </p>
      </Section>
    </main>
  );
}
