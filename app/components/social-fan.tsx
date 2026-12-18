import { profile } from "../data";
import { GitHubLogo, LinkedInLogo, XLogo } from "./brand-logos";
import { OutboundLink } from "./outbound-link";

const linkFor = (label: string) =>
  profile.links.find((link) => link.label === label)?.href ?? "#";

const socials = [
  { label: "GitHub", href: linkFor("GitHub"), Logo: GitHubLogo },
  { label: "LinkedIn", href: linkFor("LinkedIn"), Logo: LinkedInLogo },
  { label: "X", href: linkFor("X"), Logo: XLogo },
];

/**
 * GitHub, LinkedIn and X stacked like a fan; they spread apart on hover
 * (.stack-fan in globals.css). Used after "find me here" and in the footer.
 */
export function SocialFan({ className = "" }: { className?: string }) {
  return (
    <span className={`stack-fan ${className}`}>
      {socials.map(({ label, href, Logo }) => (
        <OutboundLink
          key={label}
          href={href}
          label={label}
          className="stack-fan-item"
        >
          <Logo />
          <span className="sr-only">{label}</span>
        </OutboundLink>
      ))}
    </span>
  );
}
