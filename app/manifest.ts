import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Visual Diff — Compare Images Instantly",
    short_name: "Visual Diff",
    description:
      "Compare two images directly in your browser using OpenCV.js WebAssembly inside a Web Worker. Zero uploads, zero tracking.",
    start_url: `${basePath}/`,
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#111111",
    icons: [
      {
        src: `${basePath}/logo.svg`,
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
