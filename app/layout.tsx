import type { Metadata } from "next";
import "./globals.css";
import KitBoot from "./components/KitBoot";
import { withBasePath } from "./lib/basePath";
import { FAQ_ITEMS } from "./lib/faqData";

const SITE_URL = "https://victorbalaban.com/visual-diff-detector/";
const REPO_URL = "https://github.com/victorbalaban/visual-diff-detector";
const AUTHOR_NAME = "Victor Balaban";
const AUTHOR_GITHUB_URL = "https://github.com/victorbalaban";
const AUTHOR_LINKEDIN_URL = "https://www.linkedin.com/in/victor-balaban/";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Visual Diff: Pixel-level image comparison in your browser",
    template: "%s | Visual Diff",
  },
  description:
    "Upload, drop, or paste two images to detect pixel differences locally via OpenCV.js 4.8.0 WebAssembly in a Web Worker with zero uploads.",
  applicationName: "Visual Diff",
  keywords: [
    "visual diff",
    "image comparison",
    "pixel diff",
    "compare images online",
    "client-side image diff",
    "opencv.js webassembly",
    "visual regression testing",
    "heatmap diff",
    "before after slider",
  ],
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_GITHUB_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  category: "DeveloperApplication",
  alternates: {
    canonical: SITE_URL,
    types: {
      "text/plain": `${SITE_URL}llms.txt`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Visual Diff: Pixel-level image comparison in your browser",
    description:
      "Compute bounding boxes, intensity heatmaps, binary masks, and split sliders locally inside a Web Worker via OpenCV.js WebAssembly.",
    url: SITE_URL,
    siteName: "Visual Diff",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: `${SITE_URL}social-preview.png`,
        width: 1280,
        height: 640,
        alt: "Visual Diff — Client-Side WebAssembly Image Comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Visual Diff: Pixel-level image comparison in your browser",
    description:
      "Compare two images locally using OpenCV.js 4.8.0 WebAssembly inside a Web Worker. Zero uploads, zero tracking.",
    images: [`${SITE_URL}social-preview.png`],
  },
  verification: {
    google: "A0jJSRaWKjZbhIbjDhKd7z1AK6Q7kw6GrCW-xPAB90s",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${AUTHOR_GITHUB_URL}#person`,
      name: AUTHOR_NAME,
      url: AUTHOR_GITHUB_URL,
      sameAs: [AUTHOR_GITHUB_URL, AUTHOR_LINKEDIN_URL],
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}#app`,
      name: "Visual Diff Detector",
      url: SITE_URL,
      description:
        "Client-side image comparison web application powered by OpenCV.js WebAssembly inside a dedicated Web Worker with Bounding Box, Heatmap, Binary Mask, and Split Slider views.",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript and WebAssembly",
      isAccessibleForFree: true,
      license: "https://opensource.org/licenses/MIT",
      codeRepository: REPO_URL,
      author: { "@id": `${AUTHOR_GITHUB_URL}#person` },
      creator: { "@id": `${AUTHOR_GITHUB_URL}#person` },
      publisher: { "@id": `${AUTHOR_GITHUB_URL}#person` },
      screenshot: `${SITE_URL}showcase/workspace-boxes.png`,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "100% client-side browser processing with zero image uploads",
        "Dedicated Web Worker running OpenCV.js 4.8.0 WebAssembly",
        "Bounding Boxes, Heatmap, Binary Mask, and Split Slider views",
        "Aspect-ratio-aware Fit and Stretch alignment",
        "Live sensitivity threshold tuning and 1-click PNG export",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

const ROOT_THEME_CSS = `
:root {
  --p-bg: #18191b; --p-surface: #222427; --p-ink: #eff0f1; --p-muted: #9c9ea3;
  --p-accent: #ff4a1f; --p-accent-ink: #18191b; --p-action: #ff4a1f; --p-action-ink: #18191b;
  --p-inv-bg: #eff0f1; --p-inv-surface: #dedfe0; --p-inv-ink: #18191b; --p-inv-muted: #5b5c5e;
  --p-inv-accent: #18191b; --p-inv-accent-ink: #eff0f1; --p-inv-action: #18191b; --p-inv-action-ink: #eff0f1;
  --font-display: "Chivo", system-ui, sans-serif;
  --font-text: "Chivo", system-ui, sans-serif;
  --font-mono: "Chivo Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.04em;
  --ly-scale: 0.96;
}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="sharp"
      data-ground="sky"
      data-buttons="pill"
      data-motion=""
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#18191b" />
        <meta name="site-kind" content="software" />
        <meta name="page-type" content="software" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Chivo:wght@400..700&family=Chivo+Mono:wght@400..500&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href={withBasePath("/assets/system.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/ui/cards.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/motion/motion.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/backgrounds/backgrounds.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/layout/layout.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/ui/base.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/ui/code/fragment.css")} />
        <link rel="stylesheet" href={withBasePath("/assets/moments/iris-opens/moment.css")} />
        <style dangerouslySetInnerHTML={{ __html: ROOT_THEME_CSS }} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter','mo-js');setTimeout(()=>{document.documentElement.classList.add('m-enter-done')},700);setTimeout(()=>{document.documentElement.classList.add('mo-safe')},2500);",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={withBasePath("/assets/backgrounds/backgrounds.js")} />
        <link rel="modulepreload" href={withBasePath("/assets/moments/moments.js")} />
        <link rel="modulepreload" href={withBasePath("/assets/moments/lib.js")} />
        <link rel="modulepreload" href={withBasePath("/assets/moments/iris-opens/moment.js")} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        <KitBoot />
      </body>
    </html>
  );
}
