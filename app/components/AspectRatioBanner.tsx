"use client";

import React from "react";
import {
  AspectMode,
  ImageDimensions,
  formatAspectRatio,
  hasAspectRatioMismatch,
} from "../lib/diffTypes";

interface AspectRatioBannerProps {
  beforeDimensions: ImageDimensions | null;
  afterDimensions: ImageDimensions | null;
  aspectMode: AspectMode;
  onAspectModeChange: (mode: AspectMode) => void;
}

export default function AspectRatioBanner({
  beforeDimensions,
  afterDimensions,
  aspectMode,
  onAspectModeChange,
}: AspectRatioBannerProps) {
  if (!beforeDimensions || !afterDimensions) return null;

  const dimensionsDiffer =
    beforeDimensions.width !== afterDimensions.width ||
    beforeDimensions.height !== afterDimensions.height;

  if (!dimensionsDiffer) return null;

  const aspectMismatch = hasAspectRatioMismatch(beforeDimensions, afterDimensions);

  return (
    <div className="bg-amber-50/80 border border-amber-200/80 text-amber-950 px-4 py-3 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-2.5">
        <svg
          className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5 sm:mt-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>
          {aspectMismatch ? (
            <>
              <strong>Aspect ratio mismatch:</strong> Before is{" "}
              <span className="font-mono">
                {beforeDimensions.width}×{beforeDimensions.height} ({formatAspectRatio(beforeDimensions)})
              </span>{" "}
              and After is{" "}
              <span className="font-mono">
                {afterDimensions.width}×{afterDimensions.height} ({formatAspectRatio(afterDimensions)})
              </span>
              .
            </>
          ) : (
            <>
              <strong>Different resolutions:</strong>{" "}
              <span className="font-mono">
                {beforeDimensions.width}×{beforeDimensions.height}
              </span>{" "}
              vs{" "}
              <span className="font-mono">
                {afterDimensions.width}×{afterDimensions.height}
              </span>{" "}
              (same aspect ratio — scaling cleanly).
            </>
          )}
        </span>
      </div>

      {aspectMismatch && (
        <div className="flex items-center gap-1 bg-white/80 p-0.5 rounded-lg border border-amber-200 w-fit flex-shrink-0">
          <button
            onClick={() => onAspectModeChange("contain")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              aspectMode === "contain"
                ? "bg-amber-900 text-white"
                : "text-amber-800 hover:bg-amber-100/70"
            }`}
          >
            Fit (Keep Aspect)
          </button>
          <button
            onClick={() => onAspectModeChange("stretch")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
              aspectMode === "stretch"
                ? "bg-amber-900 text-white"
                : "text-amber-800 hover:bg-amber-100/70"
            }`}
          >
            Stretch
          </button>
        </div>
      )}
    </div>
  );
}
