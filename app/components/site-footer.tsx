import { profile } from "../data";

export function SiteFooter() {
  return (
    <footer
      className="enter mt-14 text-sm text-muted sm:mt-20"
      style={
        { "--enter-delay": "260ms", "--enter-y": "0px" } as React.CSSProperties
      }
    >
      <p>{profile.location.replace(" — ", ", ")}</p>
    </footer>
  );
}
