import { getNpmDownloads } from "@/lib/npm-downloads";

import type { NpmPackage } from "../data";
import { OutboundLink } from "./outbound-link";

/** All-time downloads of a package, linked to its npm page. */
export async function NpmDownloads({ name, since }: NpmPackage) {
  const downloads = await getNpmDownloads(name, since);
  if (!downloads) return null;

  return (
    <span className="mt-2 block text-sm tabular-nums">
      <OutboundLink
        href={`https://www.npmjs.com/package/${name}`}
        label={`${name} on npm`}
        className="text-[var(--indigo-ink)] underline-offset-4 hover:underline"
      >
        <span className="font-medium">{downloads.toLocaleString("en-US")}</span>{" "}
        downloads on npm
      </OutboundLink>
    </span>
  );
}
