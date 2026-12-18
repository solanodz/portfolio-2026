import { profile } from "../data";
import { CopyText } from "./copy-text";
import { SocialFan } from "./social-fan";

/**
 * Where to find me, again at the end of every page: the email (click to
 * copy) on the left with the same fan of logos as the intro under it, and
 * the place on the right. Wraps onto two lines on narrow screens.
 */
export function SiteFooter() {
  return (
    <footer
      className="enter mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted sm:mt-20"
      style={
        { "--enter-delay": "260ms", "--enter-y": "0px" } as React.CSSProperties
      }
    >
      <div className="flex flex-col items-start gap-2">
        <CopyText
          value={profile.email}
          copiedLabel="Copied to clipboard"
          className="copy-email"
          labelClassName="text-text"
          event="copy_email"
          eventProperties={{ source: "footer" }}
        >
          {profile.email}
        </CopyText>
        {/* No left margin here: the fan starts under the email. */}
        <SocialFan className="stack-fan-start" />
      </div>
      <p>{profile.location.replace(" — ", ", ")}</p>
    </footer>
  );
}
