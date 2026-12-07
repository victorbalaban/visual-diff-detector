"use client";

import React from "react";
import NextImage from "next/image";
import { withBasePath } from "../lib/basePath";
import { FAQ_ITEMS } from "../lib/faqData";

interface ShowcaseSectionProps {
  onTrySample: () => void;
}

const VALUE_PILLARS = [
  {
    title: "Zero Uploads. 100% Private.",
    description:
      "Every pixel stays inside your browser tab. Safe for NDA design mocks, internal dashboards, medical proofs, and proprietary assets.",
    badge: "Client-Side WASM",
  },
  {
    title: "Non-Blocking Web Worker",
    description:
      "OpenCV.js WebAssembly runs in a dedicated background thread with zero-copy ArrayBuffer transfers so dragging sliders stays silky smooth.",
    badge: "~25 ms Diffs",
  },
  {
    title: "Smart Aspect & Export",
    description:
      "Detects resolution and aspect-ratio mismatches automatically, lets you choose Fit or Stretch alignment, and exports PNGs in one click.",
    badge: "4 View Modes",
  },
] as const;

const SCREENSHOTS = [
  {
    src: "/showcase/workspace-boxes.png",
    title: "Bounding Boxes & Summary Stats",
    caption:
      "Automatically groups changed pixels via morphological dilation and draws crisp bounding boxes with region count and pixel delta metrics.",
    tag: "Boxes Mode",
  },
  {
    src: "/showcase/mode-heatmap.png",
    title: "Per-Pixel Intensity Heatmap",
    caption:
      "Visualizes subtle lighting shifts and structural additions with a warm amber-to-vermilion intensity ramp over a dimmed base layer.",
    tag: "Heatmap Mode",
  },
  {
    src: "/showcase/mode-mask.png",
    title: "Stark Binary Difference Mask",
    caption:
      "Inspect the exact thresholded white-on-black foreground mask before contour grouping to fine-tune anti-aliasing noise filtering.",
    tag: "Mask Mode",
  },
  {
    src: "/showcase/mode-split.png",
    title: "Interactive Split Curtain Slider",
    caption:
      "Scrub across Before and After layers with mouse, touch, or arrow keys to verify subtle differences directly in context.",
    tag: "Split Slider",
  },
] as const;

const USE_CASES = [
  {
    title: "Visual QA & UI Regression",
    detail: "Compare staging vs production screenshots to catch 1px spacing shifts, missing badges, or font rendering regressions.",
  },
  {
    title: "Design & Creative Review",
    detail: "Verify photo retouches, Figma exports, or packaging revisions without hunting manually for small added or removed elements.",
  },
  {
    title: "Document & Print Proofing",
    detail: "Spot altered stamps, signatures, or layout discrepancies across sensitive scans without uploading confidential files.",
  },
] as const;

const PIPELINE_STEPS = [
  "Normalize Dimensions",
  "Grayscale Conversion",
  "5×5 Gaussian Blur",
  "Absolute Pixel Diff",
  "Binary Threshold",
  "5×5 Dilation",
  "Contour Bounding Boxes",
] as const;

export default function ShowcaseSection({ onTrySample }: ShowcaseSectionProps) {
  return (
    <section
      id="overview"
      className="scroll-mt-24 mt-8 pt-12 border-t border-zinc-200 flex flex-col gap-16"
    >
      {/* Value Pillars */}
      <div className="flex flex-col gap-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
            Why Visual Diff
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-black mt-3">
            Built for Speed, Privacy, and Precision
          </h2>
          <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
            No sign-ups, no file size paywalls, and no server round-trips—just open the page and inspect pixel differences in milliseconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VALUE_PILLARS.map((item) => (
            <div
              key={item.title}
              className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm flex flex-col gap-3"
            >
              <span className="w-fit text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                {item.badge}
              </span>
              <h3 className="text-base font-bold text-black">{item.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Real App Screenshots */}
      <div id="screenshots" className="scroll-mt-24 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-500">
              Visual Modes
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-black mt-1">
              Four Ways to Inspect Every Change
            </h2>
          </div>
          <button
            onClick={onTrySample}
            className="w-fit px-4 py-2 rounded-lg text-xs font-semibold bg-black text-white hover:bg-zinc-800 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            Try Sample Pair Live ↑
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SCREENSHOTS.map((shot) => (
            <figure
              key={shot.src}
              className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="border-b border-zinc-100 bg-zinc-50">
                <NextImage
                  src={withBasePath(shot.src)}
                  alt={shot.title}
                  width={1280}
                  height={880}
                  unoptimized
                  className="w-full h-auto block"
                />
              </div>
              <figcaption className="p-5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-black">{shot.title}</h3>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">
                    {shot.tag}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">{shot.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Use Cases + WASM Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-lg font-extrabold tracking-tight text-black">
            Where Visual Diff Shines
          </h3>
          <div className="flex flex-col gap-4">
            {USE_CASES.map((uc) => (
              <div key={uc.title} className="border-l-2 border-red-500 pl-3.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                  {uc.title}
                </h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{uc.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-black">
              OpenCV.js WebAssembly Pipeline
            </h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Every comparison runs deterministically through seven OpenCV matrix stages inside a background Web Worker, freeing all WASM buffers immediately after each run.
            </p>
            <ol className="mt-4 flex flex-wrap gap-2">
              {PIPELINE_STEPS.map((step, idx) => (
                <li
                  key={step}
                  className="text-[11px] font-mono bg-zinc-50 border border-zinc-200 text-zinc-800 px-2.5 py-1 rounded-md flex items-center gap-1.5"
                >
                  <span className="text-red-600 font-bold">{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-zinc-500">
              Open source under the <strong className="text-zinc-800">MIT License</strong>.
            </span>
            <a
              href="https://github.com/victorbalaban/visual-diff-detector"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-white hover:bg-black transition-colors"
            >
              View on GitHub →
            </a>
          </div>
        </div>
      </div>

      {/* Lightweight FAQ */}
      <div id="faq" className="scroll-mt-24 flex flex-col gap-6">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-500">
            FAQ
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-black mt-1">
            Quick Answers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.question}
              className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm"
            >
              <h3 className="text-sm font-bold text-black">{item.question}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed mt-2">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
