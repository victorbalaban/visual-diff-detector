"use client";

import React from "react";
import NextImage from "next/image";
import { withBasePath } from "../lib/basePath";

interface HeaderBarProps {
  anyImageLoaded: boolean;
  onLoadExamples: () => void;
  onSwap: () => void;
  onReset: () => void;
}

export default function HeaderBar({
  anyImageLoaded,
  onLoadExamples,
  onSwap,
  onReset,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/85 border-b border-zinc-200/80 py-4 px-6 md:px-12 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <NextImage
          src={withBasePath("/logo.svg")}
          alt="Visual Diff logo"
          width={48}
          height={32}
          unoptimized
          className="h-8 w-auto"
        />
        <span className="font-extrabold text-xl tracking-tight text-black font-sans">
          VISUAL DIFF
        </span>
        <nav className="hidden md:flex items-center gap-4 ml-4 text-xs font-medium text-zinc-500">
          <a href="#overview" className="hover:text-black transition-colors">
            Overview
          </a>
          <a href="#screenshots" className="hover:text-black transition-colors">
            Screenshots
          </a>
          <a
            href="https://github.com/victorbalaban/visual-diff-detector"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-black transition-colors"
          >
            GitHub
          </a>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onLoadExamples}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
        >
          Load Example Images
        </button>
        {anyImageLoaded && (
          <button
            onClick={onSwap}
            title="Swap Before and After images"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
            Swap
          </button>
        )}
        {anyImageLoaded && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-600 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Reset
          </button>
        )}
      </div>
    </header>
  );
}
