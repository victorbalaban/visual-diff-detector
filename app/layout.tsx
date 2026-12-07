import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { FAQ_ITEMS } from "./lib/faqData";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://victorbalaban.github.io/visual-diff-detector/";
const REPO_URL = "https://github.com/victorbalaban/visual-diff-detector";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Visual Diff — Compare Images Instantly in Your Browser",
    template: "%s | Visual Diff",
  },
  description:
    "Upload, drop, or paste two images to compute pixel-level differences on the fly. 100% client-side OpenCV.js WebAssembly inside a Web Worker—zero uploads, zero tracking.",
  applicationName: "Visual Diff Detector",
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
  authors: [{ name: "Victor Balaban", url: "https://github.com/victorbalaban" }],
  creator: "Victor Balaban",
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
    title: "Visual Diff — Compare Images Instantly",
    description:
      "Zero uploads, zero tracking. Compute pixel-level image differences in milliseconds inside your browser via WebAssembly.",
    url: SITE_URL,
    siteName: "Visual Diff Detector",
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
    title: "Visual Diff — Compare Images Instantly",
    description:
      "Compare two images directly in your browser using OpenCV.js WebAssembly inside a Web Worker. Zero uploads, zero tracking.",
    images: [`${SITE_URL}social-preview.png`],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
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
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
