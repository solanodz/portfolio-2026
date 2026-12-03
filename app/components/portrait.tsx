import Image from "next/image";

import { profile } from "../data";

/** The portrait: grayscale at rest, full color on hover. */
export function Portrait() {
  return (
    <Image
      src="/solano.jpg"
      alt={`Portrait of ${profile.name}`}
      width={88}
      height={88}
      priority
      className="mb-4 block size-22 rounded-full object-cover grayscale transition-[filter] duration-300 ease-[ease] hover:grayscale-0"
    />
  );
}
