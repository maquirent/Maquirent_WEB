import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 128, height: 128 };
export const contentType = "image/png";

export default async function Icon() {
  const image = await readFile(join(process.cwd(), "public/images/maquirent-icon-source.png"));
  const src = `data:image/png;base64,${image.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        borderRadius: 28,
        overflow: "hidden",
      }}
    >
      <img src={src} width={128} height={128} alt="" />
    </div>,
    size,
  );
}
