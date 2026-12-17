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
    <div className="vd-split">
      <div className="vd-split__head">
        <span>Before / After (Diff overlay)</span>
        <span>Drag curtain or press Left / Right arrow keys ({Math.round(splitPercent)}%)</span>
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
        className="vd-split__stage"
        style={{ aspectRatio: `${result.width} / ${result.height}` }}
      >
        <canvas ref={afterCanvasRef} />

        <div
          className="vd-split__clip"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <canvas ref={beforeCanvasRef} />
        </div>

        <span className="vd-split__tag vd-split__tag--before">Before</span>
        <span className="vd-split__tag vd-split__tag--after">After</span>

        <div className="vd-split__divider" style={{ left: `${splitPercent}%` }}>
          <div className="vd-split__handle" aria-hidden="true">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
