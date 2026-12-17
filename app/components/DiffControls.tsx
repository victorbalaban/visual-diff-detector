"use client";

import React from "react";
import { DiffResult, ViewMode } from "../lib/diffTypes";
import { WorkerStatus } from "../hooks/useDiffWorker";

interface DiffControlsProps {
  sensitivity: number;
  liveUpdate: boolean;
  workerStatus: WorkerStatus;
  bothImagesLoaded: boolean;
  anyImageLoaded: boolean;
  comparing: boolean;
  diffResult: DiffResult | null;
  viewMode: ViewMode;
  onSensitivityChange: (value: number) => void;
  onLiveUpdateChange: (enabled: boolean) => void;
  onCompare: () => void;
  onRetryWorker: () => void;
  onLoadExamples: () => void;
  onSwap: () => void;
  onReset: () => void;
  onDownload: () => void;
  onViewModeChange: (mode: ViewMode) => void;
}

const VIEW_TABS: ReadonlyArray<{ id: ViewMode; label: string }> = [
  { id: "boxes", label: "Boxes" },
  { id: "heatmap", label: "Heatmap" },
  { id: "mask", label: "Mask" },
  { id: "split", label: "Split Slider" },
];

export default function DiffControls({
  sensitivity,
  liveUpdate,
  workerStatus,
  bothImagesLoaded,
  anyImageLoaded,
  comparing,
  diffResult,
  viewMode,
  onSensitivityChange,
  onLiveUpdateChange,
  onCompare,
  onRetryWorker,
  onLoadExamples,
  onSwap,
  onReset,
  onDownload,
  onViewModeChange,
}: DiffControlsProps) {
  const changedPct =
    diffResult && diffResult.totalPixels > 0
      ? ((diffResult.changedPixels / diffResult.totalPixels) * 100).toFixed(2)
      : "0.00";

  return (
    <>
      <div className="vd-toolbar">
        <div className="vd-slider-group">
          <div className="vd-slider-top">
            <label htmlFor="sensitivity" className="vd-label">
              Sensitivity threshold
            </label>
            <div className="vd-slider-meta">
              <label htmlFor="live-update" className="vd-check-label">
                <input
                  id="live-update"
                  type="checkbox"
                  checked={liveUpdate}
                  onChange={(e) => onLiveUpdateChange(e.target.checked)}
                  className="vd-check-input"
                />
                Live
              </label>
              <span className="vd-mono-chip">{sensitivity}%</span>
            </div>
          </div>
          <input
            id="sensitivity"
            type="range"
            min="1"
            max="100"
            value={sensitivity}
            onChange={(e) => onSensitivityChange(parseInt(e.target.value, 10))}
            className="vd-range"
          />
          <div className="vd-range-scale">
            <span>High detail (1)</span>
            <span>Less noise (100)</span>
          </div>
        </div>

        <div className="vd-toolbar-actions">
          <button type="button" className="btn btn--secondary" onClick={onLoadExamples}>
            Load sample
          </button>

          {anyImageLoaded && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onSwap}
              title="Swap Before and After images"
            >
              Swap
            </button>
          )}

          {anyImageLoaded && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onReset}
              title="Clear loaded images"
            >
              Reset
            </button>
          )}

          {workerStatus === "error" ? (
            <button type="button" onClick={onRetryWorker} className="btn btn--primary">
              Retry OpenCV.js
            </button>
          ) : (
            <button
              type="button"
              disabled={workerStatus !== "ready" || !bothImagesLoaded || comparing}
              onClick={onCompare}
              className="btn btn--primary"
            >
              {workerStatus === "loading"
                ? "Loading worker..."
                : comparing
                  ? "Comparing..."
                  : "Compute diff"}
            </button>
          )}

          {diffResult && (
            <button
              type="button"
              onClick={onDownload}
              className="btn btn--secondary"
              title="Download active diff output as PNG"
            >
              Export PNG
            </button>
          )}
        </div>
      </div>

      {diffResult && (
        <div className="vd-subbar">
          <div className="vd-tabs" role="tablist" aria-label="Diff view modes">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={viewMode === tab.id}
                onClick={() => onViewModeChange(tab.id)}
                className={`vd-tab${viewMode === tab.id ? " is-active" : ""}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="vd-metrics">
            <span
              className={`vd-metric ${
                diffResult.boxes.length === 0 ? "vd-metric--ok" : "vd-metric--alert"
              }`}
            >
              {diffResult.boxes.length === 0
                ? "No regions detected"
                : `${diffResult.boxes.length} ${diffResult.boxes.length === 1 ? "region" : "regions"}`}
            </span>
            <span className="vd-metric">
              {changedPct}% ({diffResult.changedPixels.toLocaleString()} px)
            </span>
            <span className="vd-metric">{diffResult.durationMs.toFixed(1)} ms</span>
          </div>
        </div>
      )}
    </>
  );
}
