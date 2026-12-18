import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Solano de Zuasnabar — AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The link preview, in the site's own language: the off-white page, the
 * round black-and-white photo, the name, and one gray line under it.
 */
export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public/portrait.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 120px",
        background: "#ffffff",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        width={168}
        height={168}
        alt=""
        style={{
          borderRadius: 999,
          objectFit: "cover",
          filter: "grayscale(1)",
        }}
      />
      <div
        style={{
          marginTop: 44,
          fontSize: 60,
          color: "#171717",
          letterSpacing: -1,
        }}
      >
        Solano de Zuasnabar
      </div>
      <div style={{ marginTop: 8, fontSize: 36, color: "#5c5c5c" }}>
        AI Engineer from Tucumán, Argentina
      </div>
    </div>,
    size,
  );
}
