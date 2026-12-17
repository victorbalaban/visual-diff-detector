"use client";

import React, { ChangeEvent, DragEvent, useEffect, useId, useRef, useState } from "react";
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
  const inputId = useId();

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
  const headingText = diffResult ? `${slotLabel} image (${viewMode})` : `${slotLabel} image`;

  return (
    <div className="vd-slot">
      <div className="vd-slot__head">
        <span className="vd-slot__title">
          <span className={`vd-slot__dot${hasDiffDot ? " is-diff" : ""}`} aria-hidden="true" />
          {headingText}
        </span>
        <div className="vd-slot__meta">
          {dimensions && (
            <span className="vd-slot__dims">
              {dimensions.width} × {dimensions.height} px
            </span>
          )}
          {image && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn btn--secondary vd-slot__change"
              title={`Replace ${slotLabel} image`}
            >
              Replace
            </button>
          )}
        </div>
      </div>

      <div
        className={`vd-slot__body${isDragging ? " is-dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*"
          onChange={handleChange}
          hidden
        />

        {!image ? (
          <div className="vd-drop-empty">
            <button
              type="button"
              className="btn btn--secondary vd-slot__btn"
              onClick={() => inputRef.current?.click()}
            >
              Choose {slotLabel} image
            </button>
            <p>Drop PNG, JPEG, WebP, or paste from clipboard (Cmd+V / Ctrl+V).</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="vd-slot__canvas"
            aria-label={`${slotLabel} image preview`}
          />
        )}
      </div>
    </div>
  );
}
