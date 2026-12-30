import Image from "next/image";

import photo from "@/public/portrait.jpg";

import { profile } from "../data";

/**
 * The portrait: a small square, sized from the font of the line it
 * sits on, so it reads as part of the name.
 */
export function Portrait({ className = "" }: { className?: string }) {
  return (
    <Image
      // Imported, so a new picture gets a new URL and no cache keeps the old one.
      src={photo}
      alt={`Portrait of ${profile.name}`}
      width={64}
      height={64}
      preload
      className={`inline-block size-[1.6em] shrink-0 rounded-[0.3em] object-cover align-middle ${className}`}
    />
  );
}
