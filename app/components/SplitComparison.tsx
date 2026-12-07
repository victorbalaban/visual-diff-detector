"use client";

import React, { useEffect, useRef, useState } from "react";
import { DiffResult, renderDiffView } from "../lib/diffTypes";

interface SplitComparisonProps {
  beforeImage: HTMLImageElement;
  afterImage: HTMLImageElement;
  result: DiffResult;
}

export default function SplitComparison({
  beforeImage,
  afterImage,
  result,
}: SplitComparisonProps) {
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);

  // Render aligned Before and After+Boxes canvases at exact result dimensions
  useEffect(() => {
    const bCanvas = beforeCanvasRef.current;
    if (bCanvas) {
      bCanvas.width = result.width;
      bCanvas.height = result.height;
      const bCtx = bCanvas.getContext("2d");
      if (bCtx) {
        if (result.alignedBeforeRgba) {
          const imgData = new ImageData(
            new Uint8ClampedArray(result.alignedBeforeRgba),
            result.width,
            result.height
          );
          bCtx.putImageData(imgData, 0, 0);
        } else {
          bCtx.clearRect(0, 0, result.width, result.height);
          bCtx.drawImage(beforeImage, 0, 0, result.width, result.height);
        }
      }
    }

    const aCanvas = afterCanvasRef.current;
    if (aCanvas) {
      renderDiffView(aCanvas, afterImage, result, "boxes");
    }
  }, [beforeImage, afterImage, result]);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(0, Math.min(100, pct)));
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
            Before
          </span>
          <span className="text-zinc-300">/</span>
          <span className="flex items-center gap-1.5 text-red-600">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            After (Diff Overlay)
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200/60">
          Drag slider or use ← / → keys ({Math.round(splitPercent)}%)
        </span>
      </div>

      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Before and after split comparison slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(splitPercent)}
        onPointerDown={(e) => {
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (isDragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setSplitPercent((p) => Math.max(0, p - 2));
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setSplitPercent((p) => Math.min(100, p + 2));
          }
        }}
        className="relative w-full max-w-4xl mx-auto rounded-lg overflow-hidden border border-zinc-200 select-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-black/20"
        style={{ aspectRatio: `${result.width} / ${result.height}` }}
      >
        {/* Base Layer: After Image with Diff Boxes */}
        <canvas
          ref={afterCanvasRef}
          className="absolute inset-0 w-full h-full object-contain block pointer-events-none"
        />

        {/* Clipped Top Layer: Before Image */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <canvas
            ref={beforeCanvasRef}
            className="w-full h-full object-contain block"
          />
        </div>

        {/* Corner Labels */}
        <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono font-semibold uppercase tracking-wider pointer-events-none">
          Before
        </span>
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-red-600/90 text-white text-[10px] font-mono font-semibold uppercase tracking-wider pointer-events-none">
          After
        </span>

        {/* Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)] pointer-events-none"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-zinc-300 shadow-md flex items-center justify-center text-zinc-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 9l-3 3 3 3m8-6l3 3-3 3"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
