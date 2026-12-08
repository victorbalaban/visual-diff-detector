"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import AspectRatioBanner from "./components/AspectRatioBanner";
import DiffControls from "./components/DiffControls";
import HeaderBar from "./components/HeaderBar";
import ImageSlotCard from "./components/ImageSlotCard";
import ShowcaseSection from "./components/ShowcaseSection";
import SplitComparison from "./components/SplitComparison";
import ToastStack from "./components/ToastStack";
import { useDiffWorker } from "./hooks/useDiffWorker";
import { withBasePath } from "./lib/basePath";
import { AspectMode, ImageDimensions, ViewMode, renderDiffView } from "./lib/diffTypes";

export default function Home() {
  // Image & dimension states
  const [beforeImage, setBeforeImage] = useState<HTMLImageElement | null>(null);
  const [afterImage, setAfterImage] = useState<HTMLImageElement | null>(null);
  const [beforeDimensions, setBeforeDimensions] = useState<ImageDimensions | null>(null);
  const [afterDimensions, setAfterDimensions] = useState<ImageDimensions | null>(null);

  // Comparison settings
  const [sensitivity, setSensitivity] = useState<number>(20);
  const [liveUpdate, setLiveUpdate] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>("boxes");
  const [aspectMode, setAspectMode] = useState<AspectMode>("contain");

  // Toast feedback
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const { workerStatus, comparing, diffResult, initWorker, runComparison, clearResult } =
    useDiffWorker({ onError: setError });

  const showNotice = useCallback((message: string, durationMs = 2800) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice(message);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Load a File into either Before or After slot
  const loadImageFile = useCallback(
    (file: File, isBefore: boolean) => {
      if (!file.type.startsWith("image/")) {
        setError(`Unsupported file type "${file.name}". Please upload a PNG, JPG, WebP, or GIF image.`);
        return;
      }

      setError(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const dimensions = { width: img.naturalWidth, height: img.naturalHeight };
          clearResult();
          if (isBefore) {
            setBeforeImage(img);
            setBeforeDimensions(dimensions);
          } else {
            setAfterImage(img);
            setAfterDimensions(dimensions);
          }
        };
        img.onerror = () => {
          setError(`Could not decode "${file.name}". Please try another image file.`);
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = () => {
        setError(`Failed to read "${file.name}".`);
      };
      reader.readAsDataURL(file);
    },
    [clearResult]
  );

  // Global clipboard paste support (Cmd+V / Ctrl+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (!file) continue;
          const targetBefore = beforeImage === null;
          loadImageFile(file, targetBefore);
          showNotice(`Pasted image into ${targetBefore ? "Before" : "After"} slot.`);
          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [beforeImage, loadImageFile, showNotice]);

  // Load built-in photorealistic example pair
  const handleLoadExamples = () => {
    const loadFromUrl = (url: string, isBefore: boolean) => {
      const img = new Image();
      img.onload = () => {
        const dimensions = { width: img.naturalWidth, height: img.naturalHeight };
        if (isBefore) {
          setBeforeImage(img);
          setBeforeDimensions(dimensions);
        } else {
          setAfterImage(img);
          setAfterDimensions(dimensions);
        }
      };
      img.onerror = () => {
        setError(`Failed to load example image from ${url}.`);
      };
      img.src = url;
    };

    clearResult();
    setError(null);
    showNotice("Loaded sample oak-desk comparison pair. Click Run Comparison to inspect.", 3200);
    loadFromUrl(withBasePath("/examples/before.jpg"), true);
    loadFromUrl(withBasePath("/examples/after.jpg"), false);
  };

  const handleTrySampleFromShowcase = () => {
    handleLoadExamples();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Swap Before <-> After images
  const handleSwap = () => {
    if (!beforeImage && !afterImage) return;
    setBeforeImage(afterImage);
    setAfterImage(beforeImage);
    setBeforeDimensions(afterDimensions);
    setAfterDimensions(beforeDimensions);
    clearResult();
    setError(null);
    if (beforeInputRef.current) beforeInputRef.current.value = "";
    if (afterInputRef.current) afterInputRef.current.value = "";
  };

  // Reset all images and results
  const handleReset = () => {
    clearResult();
    setBeforeImage(null);
    setBeforeDimensions(null);
    setAfterImage(null);
    setAfterDimensions(null);
    setError(null);
    setNotice(null);
    if (beforeInputRef.current) beforeInputRef.current.value = "";
    if (afterInputRef.current) afterInputRef.current.value = "";
  };

  // Debounced live re-comparison when Sensitivity slider changes after an initial diff
  useEffect(() => {
    if (!liveUpdate || !diffResult || !beforeImage || !afterImage || workerStatus !== "ready") {
      return;
    }
    if (diffResult.sensitivity === sensitivity) {
      return;
    }

    const handle = window.setTimeout(() => {
      runComparison(beforeImage, afterImage, sensitivity, aspectMode);
    }, 70);

    return () => window.clearTimeout(handle);
  }, [afterImage, aspectMode, beforeImage, diffResult, liveUpdate, runComparison, sensitivity, workerStatus]);

  const handleAspectModeChange = (nextMode: AspectMode) => {
    setAspectMode(nextMode);
    if (diffResult && beforeImage && afterImage && workerStatus === "ready") {
      runComparison(beforeImage, afterImage, sensitivity, nextMode);
    }
  };

  // Download active diff canvas as PNG
  const handleDownloadResult = () => {
    if (!afterImage || !diffResult) return;

    const exportMode: Exclude<ViewMode, "split"> = viewMode === "split" ? "boxes" : viewMode;
    const exportCanvas = document.createElement("canvas");
    renderDiffView(exportCanvas, afterImage, diffResult, exportMode);

    exportCanvas.toBlob((blob) => {
      if (!blob) {
        setError("Failed to export PNG image.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `visual-diff-${exportMode}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  const bothImagesLoaded = beforeImage !== null && afterImage !== null;
  const anyImageLoaded = beforeImage !== null || afterImage !== null;

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#111111] flex flex-col font-sans antialiased">
      <HeaderBar
        anyImageLoaded={anyImageLoaded}
        onLoadExamples={handleLoadExamples}
        onSwap={handleSwap}
        onReset={handleReset}
      />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-6">
        <section className="text-center max-w-xl mx-auto flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Compare Images Instantly
          </h1>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Upload, drop, or paste two images to compute their pixel-level differences on the fly.
            All processing runs locally inside a Web Worker via WebAssembly for maximum speed and privacy.
          </p>
        </section>

        <div id="compare" className="scroll-mt-24 flex flex-col gap-6">
          <DiffControls
            sensitivity={sensitivity}
            liveUpdate={liveUpdate}
            workerStatus={workerStatus}
            bothImagesLoaded={bothImagesLoaded}
            comparing={comparing}
            diffResult={diffResult}
            viewMode={viewMode}
            onSensitivityChange={setSensitivity}
            onLiveUpdateChange={setLiveUpdate}
            onCompare={() => runComparison(beforeImage, afterImage, sensitivity, aspectMode)}
            onRetryWorker={initWorker}
            onDownload={handleDownloadResult}
            onViewModeChange={setViewMode}
          />

          <AspectRatioBanner
            beforeDimensions={beforeDimensions}
            afterDimensions={afterDimensions}
            aspectMode={aspectMode}
            onAspectModeChange={handleAspectModeChange}
          />

          {viewMode === "split" && diffResult && beforeImage && afterImage ? (
            <SplitComparison
              beforeImage={beforeImage}
              afterImage={afterImage}
              result={diffResult}
            />
          ) : (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ImageSlotCard
                slotLabel="Before"
                image={beforeImage}
                dimensions={beforeDimensions}
                inputRef={beforeInputRef}
                onFileSelected={(file) => loadImageFile(file, true)}
              />
              <ImageSlotCard
                slotLabel="After"
                image={afterImage}
                dimensions={afterDimensions}
                inputRef={afterInputRef}
                diffResult={diffResult}
                viewMode={viewMode === "split" ? "boxes" : viewMode}
                onFileSelected={(file) => loadImageFile(file, false)}
              />
            </section>
          )}
        </div>

        <ShowcaseSection onTrySample={handleTrySampleFromShowcase} />
      </main>

      <ToastStack
        error={error}
        notice={notice}
        onDismissError={() => setError(null)}
        onDismissNotice={() => setNotice(null)}
      />

      <footer className="py-6 px-6 md:px-12 border-t border-zinc-200 bg-white text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-center md:text-left">
            <svg
              className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span>
              Your images never leave your device — zero uploads, zero tracking, 100% local in WebAssembly.
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
            <span>
              Built by{" "}
              <a
                href="https://github.com/victorbalaban"
                target="_blank"
                rel="author me noopener noreferrer"
                className="font-medium text-zinc-700 hover:text-black underline underline-offset-2 transition-colors"
              >
                Victor Balaban
              </a>
            </span>
            <span className="hidden sm:inline text-zinc-300" aria-hidden="true">·</span>
            <nav className="flex flex-wrap items-center justify-center gap-4 font-medium" aria-label="Footer links">
              <a
                href="https://github.com/victorbalaban/visual-diff-detector"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
              >
                GitHub
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <a
                href="https://github.com/victorbalaban/visual-diff-detector/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
              >
                MIT License
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <a
                href="https://github.com/victorbalaban/visual-diff-detector/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
              >
                Report Issue
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <a
                href={withBasePath("/llms.txt")}
                className="hover:text-black transition-colors font-mono"
              >
                llms.txt
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
