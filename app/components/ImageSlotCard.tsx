"use client";

import React, { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { DiffResult, ImageDimensions, ViewMode, renderDiffView } from "../lib/diffTypes";

interface ImageSlotCardProps {
  slotLabel: "Before" | "After";
  image: HTMLImageElement | null;
  dimensions: ImageDimensions | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  diffResult?: DiffResult | null;
  viewMode?: Exclude<ViewMode, "split">;
  onFileSelected: (file: File) => void;
}

export default function ImageSlotCard({
  slotLabel,
  image,
  dimensions,
  inputRef,
  diffResult = null,
  viewMode = "boxes",
  onFileSelected,
}: ImageSlotCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!image) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (diffResult) {
      renderDiffView(canvas, image, diffResult, viewMode);
    } else {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);
    }
  }, [diffResult, image, viewMode]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const hasDiffDot = Boolean(diffResult && diffResult.boxes.length > 0);
  const headingText = diffResult ? `${slotLabel} Image (${viewMode})` : `${slotLabel} Image`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full ${hasDiffDot ? "bg-red-500" : "bg-zinc-400"}`}
          />
          {headingText}
        </h3>
        {dimensions && (
          <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200/50">
            {dimensions.width} × {dimensions.height} px
          </span>
        )}
      </div>

      <div
        className={`relative min-h-[340px] md:min-h-[420px] rounded-xl border transition-all flex items-center justify-center bg-white overflow-hidden group ${
          !image
            ? isDragging
              ? "border-black bg-zinc-50/50"
              : "border-zinc-200 hover:border-zinc-300"
            : "border-zinc-200 shadow-sm"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {!image ? (
          <div className="flex flex-col items-center justify-center p-8 text-center w-full h-full relative cursor-pointer hover:bg-zinc-50/30 transition-colors">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="absolute inset-0 opacity-0 cursor-pointer z-20"
            />
            <div className="p-3.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-400 group-hover:text-black group-hover:border-zinc-300 group-hover:bg-zinc-100/50 transition-all mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-800">Upload &quot;{slotLabel}&quot; Image</p>
            <p className="text-xs text-zinc-400 mt-1 font-normal">
              Drag &amp; drop, click to browse, or paste (⌘V / Ctrl+V)
            </p>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[380px] md:max-h-[420px] object-contain rounded border border-zinc-100 shadow-sm"
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm hover:bg-white text-zinc-700 hover:text-black border border-zinc-200 hover:border-zinc-300 px-3 py-1.5 rounded-md shadow-sm active:scale-95 transition-all z-30 flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title={`Change ${slotLabel} Image`}
            >
              <span>Change</span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
}
