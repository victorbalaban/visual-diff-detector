import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL("https://victorbalaban.github.io/visual-diff-detector/"),
  title: "Visual Diff — Compare Images Instantly",
  description:
    "Upload two images to compute their pixel-level differences on the fly. All processing runs locally in your browser via OpenCV.js WebAssembly.",
  openGraph: {
    title: "Visual Diff — Compare Images Instantly",
    description:
      "Zero uploads, zero tracking. Compute pixel-level image differences in milliseconds inside your browser via WebAssembly.",
    type: "website",
    images: [
      {
        url: `${basePath}/social-preview.png`,
        width: 1280,
        height: 640,
        alt: "Visual Diff — Client-Side WebAssembly Image Comparison",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
