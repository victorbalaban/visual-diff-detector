"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import AspectRatioBanner from "./components/AspectRatioBanner";
import DiffControls from "./components/DiffControls";
import FooterSection from "./components/FooterSection";
import HeaderBar from "./components/HeaderBar";
import HeroSection from "./components/HeroSection";
import ImageSlotCard from "./components/ImageSlotCard";
import ShowcaseSection from "./components/ShowcaseSection";
import SplitComparison from "./components/SplitComparison";
import ToastStack from "./components/ToastStack";
import { useDiffWorker } from "./hooks/useDiffWorker";
import { withBasePath } from "./lib/basePath";
import { AspectMode, ImageDimensions, ViewMode, renderDiffView } from "./lib/diffTypes";

export default function Home() {
  const [beforeImage, setBeforeImage] = useState<HTMLImageElement | null>(null);
  const [afterImage, setAfterImage] = useState<HTMLImageElement | null>(null);
  const [beforeDimensions, setBeforeDimensions] = useState<ImageDimensions | null>(null);
  const [afterDimensions, setAfterDimensions] = useState<ImageDimensions | null>(null);

  const [sensitivity, setSensitivity] = useState<number>(20);
  const [liveUpdate, setLiveUpdate] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>("boxes");
  const [aspectMode, setAspectMode] = useState<AspectMode>("contain");

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const pendingSampleRunRef = useRef<boolean>(false);
  const initialSampleLoadedRef = useRef<boolean>(false);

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

  const loadImageFile = useCallback(
    (file: File, isBefore: boolean) => {
      if (!file.type.startsWith("image/")) {
        setError(
          `Unsupported file type "${file.name}". Please upload a PNG, JPEG, WebP, or GIF image.`
        );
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

  const handleLoadExamples = useCallback(
    (scrollToWorkspace = false, silent = false) => {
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
          pendingSampleRunRef.current = false;
          setError(`Failed to load sample image from ${url}.`);
        };
        img.src = url;
      };

      clearResult();
      setError(null);
      pendingSampleRunRef.current = true;
      if (!silent) {
        showNotice("Loaded sample oak-desk pair.", 2800);
      }
      loadFromUrl(
        withBasePath(silent ? "/examples/before-preview.jpg" : "/examples/before.jpg"),
        true
      );
      loadFromUrl(
        withBasePath(silent ? "/examples/after-preview.jpg" : "/examples/after.jpg"),
        false
      );

      if (scrollToWorkspace) {
        document.getElementById("workspace")?.scrollIntoView({ behavior: "auto" });
      }
    },
    [clearResult, showNotice]
  );

  useEffect(() => {
    if (initialSampleLoadedRef.current) return;
    initialSampleLoadedRef.current = true;
    const timer = window.setTimeout(() => {
      handleLoadExamples(false, true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [handleLoadExamples]);

  useEffect(() => {
    if (
      pendingSampleRunRef.current &&
      beforeImage &&
      afterImage &&
      workerStatus === "ready"
    ) {
      pendingSampleRunRef.current = false;
      runComparison(beforeImage, afterImage, sensitivity, aspectMode);
    }
  }, [afterImage, aspectMode, beforeImage, runComparison, sensitivity, workerStatus]);

  const handleSwap = () => {
    if (!beforeImage && !afterImage) return;
    pendingSampleRunRef.current = false;
    setBeforeImage(afterImage);
    setAfterImage(beforeImage);
    setBeforeDimensions(afterDimensions);
    setAfterDimensions(beforeDimensions);
    clearResult();
    setError(null);
    if (beforeInputRef.current) beforeInputRef.current.value = "";
    if (afterInputRef.current) afterInputRef.current.value = "";
  };

  const handleReset = () => {
    pendingSampleRunRef.current = false;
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
  }, [
    afterImage,
    aspectMode,
    beforeImage,
    diffResult,
    liveUpdate,
    runComparison,
    sensitivity,
    workerStatus,
  ]);

  const handleAspectModeChange = (nextMode: AspectMode) => {
    setAspectMode(nextMode);
    if (diffResult && beforeImage && afterImage && workerStatus === "ready") {
      runComparison(beforeImage, afterImage, sensitivity, nextMode);
    }
  };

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
    <>
      <HeaderBar />

      <main id="top">
        <HeroSection onTrySample={() => handleLoadExamples(true)} />

        <section className="section" id="workspace" aria-labelledby="workspace-h">
          <div className="wrap">
            <div className="grid">
              <div className="span-5">
                <div className="section-head" style={{ marginBottom: 0 }}>
                  <h2 id="workspace-h">Image comparison workspace</h2>
                </div>
              </div>
              <div className="span-6 start-7">
                <p className="t-lead">
                  Upload, drop, or paste Before and After images. Adjust sensitivity live and
                  switch across four diff modes.
                </p>
              </div>
            </div>

            <div className="ui app vd-app">
              <DiffControls
                sensitivity={sensitivity}
                liveUpdate={liveUpdate}
                workerStatus={workerStatus}
                bothImagesLoaded={bothImagesLoaded}
                anyImageLoaded={anyImageLoaded}
                comparing={comparing}
                diffResult={diffResult}
                viewMode={viewMode}
                onSensitivityChange={setSensitivity}
                onLiveUpdateChange={setLiveUpdate}
                onCompare={() => runComparison(beforeImage, afterImage, sensitivity, aspectMode)}
                onRetryWorker={initWorker}
                onLoadExamples={() => handleLoadExamples(false)}
                onSwap={handleSwap}
                onReset={handleReset}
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
                <div className="vd-slots">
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
                </div>
              )}
            </div>
          </div>
        </section>

        <ShowcaseSection />
      </main>

      <FooterSection />

      <ToastStack
        error={error}
        notice={notice}
        onDismissError={() => setError(null)}
        onDismissNotice={() => setNotice(null)}
      />
    </>
  );
}
