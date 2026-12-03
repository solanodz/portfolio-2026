import { profile } from "../data";
import { ThemeToggle } from "./theme-toggle";

export function SiteFooter() {
  return (
    <footer
      className="enter mt-14 flex items-center justify-between gap-4 text-sm text-muted sm:mt-20"
      style={
        { "--enter-delay": "260ms", "--enter-y": "0px" } as React.CSSProperties
      }
    >
      <p>{profile.location.replace(" — ", ", ")}</p>
      <ThemeToggle />
    </footer>
  );
}
