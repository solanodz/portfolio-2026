import { experience, profile, projects } from "@/app/data";
import { getPublishedArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** An index of the site for AI agents (https://llmstxt.org). */
export async function GET() {
  const articles = await getPublishedArticles();
  const location = profile.location.replace(" — ", ", ");
  const currentJob = experience.find((job) => job.current);
  const links = profile.links.filter(({ href }) => href.startsWith("https"));

  const body = [
    `# ${profile.name}`,
    "",
    `> ${profile.role} from ${location}. Builds LLM agents, RAG pipelines, multimodal search and automations, from prototype to production.${
      currentJob ? ` Works at ${currentJob.company}.` : ""
    }`,
    "",
    "## Pages",
    "",
    `- [Experience](${siteUrl}/experience): full work history, with the projects and stack of each role`,
    `- [Workflow](${siteUrl}/workflow): how I like to work with AI agents, with one request from start to finish`,
    `- [Writing](${siteUrl}/blog): all articles`,
    "",
    "## Projects",
    "",
    ...projects.map(
      ({ name, href, description }) => `- [${name}](${href}): ${description}`,
    ),
    "",
    "## Articles",
    "",
    ...articles.map(
      ({ slug, metadata }) =>
        `- [${metadata.title}](${siteUrl}/blog/${slug}.md): ${metadata.summary}`,
    ),
    "",
    "## Profiles",
    "",
    ...links.map(({ label, href }) => `- [${label}](${href})`),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
