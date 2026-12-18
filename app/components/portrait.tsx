import Image from "next/image";

import { profile } from "../data";

/**
 * The portrait: a small square in color, sized from the font of the line it
 * sits on, so it reads as part of the name.
 */
export function Portrait({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/portrait.jpg"
      alt={`Portrait of ${profile.name}`}
      width={64}
      height={64}
      priority
      className={`inline-block size-[1.6em] shrink-0 rounded-[0.3em] object-cover align-middle ${className}`}
    />
  );
}
