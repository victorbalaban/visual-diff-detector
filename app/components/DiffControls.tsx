"use client";

import React from "react";
import { DiffResult, ViewMode } from "../lib/diffTypes";
import { WorkerStatus } from "../hooks/useDiffWorker";

interface DiffControlsProps {
  sensitivity: number;
  liveUpdate: boolean;
  workerStatus: WorkerStatus;
  bothImagesLoaded: boolean;
  comparing: boolean;
  diffResult: DiffResult | null;
  viewMode: ViewMode;
  onSensitivityChange: (value: number) => void;
  onLiveUpdateChange: (enabled: boolean) => void;
  onCompare: () => void;
  onRetryWorker: () => void;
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
  comparing,
  diffResult,
  viewMode,
  onSensitivityChange,
  onLiveUpdateChange,
  onCompare,
  onRetryWorker,
  onDownload,
  onViewModeChange,
}: DiffControlsProps) {
  const changedPct =
    diffResult && diffResult.totalPixels > 0
      ? ((diffResult.changedPixels / diffResult.totalPixels) * 100).toFixed(2)
      : "0.00";

  return (
    <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-grow max-w-lg">
          <div className="flex justify-between items-center mb-2">
            <label
              htmlFor="sensitivity"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2"
            >
              Sensitivity Threshold
            </label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={liveUpdate}
                  onChange={(e) => onLiveUpdateChange(e.target.checked)}
                  className="accent-black rounded cursor-pointer"
                />
                Live
              </label>
              <span className="px-2 py-0.5 rounded bg-zinc-100 text-black border border-zinc-200 text-xs font-mono font-bold">
                {sensitivity}%
              </span>
            </div>
          </div>
          <input
            id="sensitivity"
            type="range"
            min="1"
            max="100"
            value={sensitivity}
            onChange={(e) => onSensitivityChange(parseInt(e.target.value, 10))}
            className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black"
          />
          <div className="flex justify-between text-[10px] text-zinc-400 font-medium tracking-wide uppercase mt-1.5">
            <span>High Detail (1)</span>
            <span>Less Noise (100)</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {workerStatus === "error" ? (
            <button
              onClick={onRetryWorker}
              className="px-5 py-2.5 rounded-lg font-medium text-sm bg-rose-600 text-white hover:bg-rose-700 active:scale-98 transition-all cursor-pointer"
            >
              Retry OpenCV.js Load
            </button>
          ) : (
            <button
              disabled={workerStatus !== "ready" || !bothImagesLoaded || comparing}
              onClick={onCompare}
              className={`px-6 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                workerStatus === "ready" && bothImagesLoaded && !comparing
                  ? "bg-black text-white hover:bg-zinc-800 shadow-sm hover:shadow active:scale-98 cursor-pointer"
                  : "bg-zinc-50 border border-zinc-200 text-zinc-400 cursor-not-allowed"
              }`}
            >
              {workerStatus === "loading" ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-zinc-400" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Loading OpenCV Worker...</span>
                </>
              ) : comparing ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-zinc-400" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Comparing...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                  <span>Run Comparison</span>
                </>
              )}
            </button>
          )}

          {diffResult && (
            <button
              onClick={onDownload}
              title="Download current diff output as PNG"
              className="px-4 py-2.5 rounded-lg font-medium text-sm bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-98 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span>Export PNG</span>
            </button>
          )}
        </div>
      </div>

      {diffResult && (
        <div className="pt-4 border-t border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-zinc-100 p-1 rounded-lg w-fit">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onViewModeChange(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === tab.id
                    ? "bg-white text-black shadow-sm"
                    : "text-zinc-500 hover:text-black"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-md font-semibold border ${
                diffResult.boxes.length === 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {diffResult.boxes.length === 0
                ? "No regions detected"
                : `${diffResult.boxes.length} ${diffResult.boxes.length === 1 ? "region" : "regions"} detected`}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200/80 font-mono">
              {changedPct}% changed ({diffResult.changedPixels.toLocaleString()} px)
            </span>
            <span className="px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200/80 font-mono">
              {diffResult.durationMs.toFixed(1)} ms (Worker)
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
