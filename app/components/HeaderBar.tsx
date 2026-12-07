"use client";

import React, { useState } from "react";
import NextImage from "next/image";
import { withBasePath } from "../lib/basePath";

interface HeaderBarProps {
  anyImageLoaded: boolean;
  onLoadExamples: () => void;
  onSwap: () => void;
  onReset: () => void;
}

const NAV_LINKS = [
  { href: "#compare", label: "Compare", highlight: true, external: false },
  { href: "#overview", label: "Overview", highlight: false, external: false },
  { href: "#screenshots", label: "Screenshots", highlight: false, external: false },
  { href: "#faq", label: "FAQ", highlight: false, external: false },
  {
    href: "https://github.com/victorbalaban/visual-diff-detector",
    label: "GitHub",
    highlight: false,
    external: true,
  },
] as const;

export default function HeaderBar({
  anyImageLoaded,
  onLoadExamples,
  onSwap,
  onReset,
}: HeaderBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/85 border-b border-zinc-200/80 py-3.5 px-4 sm:px-6 md:px-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Visual Diff — scroll to top"
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
          >
            <NextImage
              src={withBasePath("/logo.svg")}
              alt="Visual Diff logo"
              width={48}
              height={32}
              unoptimized
              className="h-7 sm:h-8 w-auto transition-transform group-hover:scale-105"
            />
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-black font-sans">
              VISUAL DIFF
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 ml-4 text-xs font-medium text-zinc-500"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className={
                  item.highlight
                    ? "px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-900 font-semibold hover:bg-zinc-200/80 transition-colors"
                    : "hover:text-black transition-colors"
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onLoadExamples}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <span className="hidden sm:inline">Load Example Images</span>
            <span className="sm:hidden">Example</span>
          </button>
          {anyImageLoaded && (
            <button
              onClick={onSwap}
              title="Swap Before and After images"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
              <span className="hidden sm:inline">Swap</span>
            </button>
          )}
          {anyImageLoaded && (
            <button
              onClick={onReset}
              title="Reset images"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-600 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden mt-3 pt-3 border-t border-zinc-200/80 flex flex-wrap items-center gap-2 text-xs font-medium"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={
                item.highlight
                  ? "px-3 py-1.5 rounded-lg bg-black text-white font-semibold"
                  : "px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 hover:text-black"
              }
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
