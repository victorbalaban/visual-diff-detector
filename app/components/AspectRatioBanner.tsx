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
    <div className="vd-banner" role="status">
      <span>
        {aspectMismatch ? (
          <>
            <strong>Aspect ratio mismatch:</strong> Before is {beforeDimensions.width}×
            {beforeDimensions.height} ({formatAspectRatio(beforeDimensions)}) and After is{" "}
            {afterDimensions.width}×{afterDimensions.height} ({formatAspectRatio(afterDimensions)}).
          </>
        ) : (
          <>
            <strong>Different resolutions:</strong> {beforeDimensions.width}×
            {beforeDimensions.height} vs {afterDimensions.width}×{afterDimensions.height} (same
            aspect ratio).
          </>
        )}
      </span>

      {aspectMismatch && (
        <div className="vd-banner__btns">
          <button
            type="button"
            onClick={() => onAspectModeChange("contain")}
            className={`vd-banner__btn${aspectMode === "contain" ? " is-active" : ""}`}
          >
            Fit (Keep Aspect)
          </button>
          <button
            type="button"
            onClick={() => onAspectModeChange("stretch")}
            className={`vd-banner__btn${aspectMode === "stretch" ? " is-active" : ""}`}
          >
            Stretch
          </button>
        </div>
      )}
    </div>
  );
}
