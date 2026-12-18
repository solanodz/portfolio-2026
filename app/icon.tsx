import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** The favicon: the portrait from /public, cropped to a circle. */
export default async function Icon() {
  const photo = await readFile(join(process.cwd(), "public/portrait.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={size.width}
          height={size.height}
          style={{ borderRadius: "50%", objectFit: "cover" }}
        />
      </div>
    ),
    size,
  );
}
