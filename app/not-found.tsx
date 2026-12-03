import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found — Solano de Zuasnabar",
};

export default function NotFound() {
  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <h1 className="font-semibold text-text">Page not found</h1>
      <p className="measure mt-1 leading-[1.65] text-muted">
        This page doesn&apos;t exist, or it moved. The{" "}
        <Link href="/" className="link">
          home page
        </Link>{" "}
        has everything else.
      </p>
    </main>
  );
}
