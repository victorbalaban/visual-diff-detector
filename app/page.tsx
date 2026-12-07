"use client";

import React, { useState, useRef, useEffect, ChangeEvent, DragEvent } from "react";
import NextImage from "next/image";
import Script from "next/script";

interface OpenCvMat {
  cols: number;
  rows: number;
  delete: () => void;
}

interface OpenCvMatVector {
  size: () => number;
  get: (index: number) => OpenCvMat;
  delete: () => void;
}

interface OpenCvPoint {
  x: number;
  y: number;
}

interface OpenCvSize {
  width: number;
  height: number;
}

interface OpenCvRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface OpenCvInstance {
  Mat: {
    new (): OpenCvMat;
    ones: (rows: number, cols: number, type: number) => OpenCvMat;
  };
  MatVector: new () => OpenCvMatVector;
  Size: new (width: number, height: number) => OpenCvSize;
  Point: new (x: number, y: number) => OpenCvPoint;
  Scalar: new (v0: number, v1: number, v2: number, v3: number) => unknown;
  INTER_LINEAR: number;
  COLOR_RGBA2GRAY: number;
  BORDER_DEFAULT: number;
  THRESH_BINARY: number;
  CV_8U: number;
  BORDER_CONSTANT: number;
  RETR_EXTERNAL: number;
  CHAIN_APPROX_SIMPLE: number;
  imread: (canvas: HTMLCanvasElement) => OpenCvMat;
  resize: (src: OpenCvMat, dst: OpenCvMat, dsize: OpenCvSize, fx: number, fy: number, interpolation: number) => void;
  cvtColor: (src: OpenCvMat, dst: OpenCvMat, code: number) => void;
  GaussianBlur: (src: OpenCvMat, dst: OpenCvMat, ksize: OpenCvSize, sigmaX: number, sigmaY: number, borderType: number) => void;
  absdiff: (src1: OpenCvMat, src2: OpenCvMat, dst: OpenCvMat) => void;
  threshold: (src: OpenCvMat, dst: OpenCvMat, thresh: number, maxval: number, type: number) => void;
  dilate: (
    src: OpenCvMat,
    dst: OpenCvMat,
    kernel: OpenCvMat,
    anchor: OpenCvPoint,
    iterations: number,
    borderType: number,
    borderValue: unknown
  ) => void;
  morphologyDefaultBorderValue: () => unknown;
  findContours: (
    image: OpenCvMat,
    contours: OpenCvMatVector,
    hierarchy: OpenCvMat,
    mode: number,
    method: number
  ) => void;
  boundingRect: (contour: OpenCvMat) => OpenCvRect;
  rectangle: (img: OpenCvMat, pt1: OpenCvPoint, pt2: OpenCvPoint, color: unknown, thickness: number) => void;
  imshow: (canvas: HTMLCanvasElement, mat: OpenCvMat) => void;
}

declare global {
  interface Window {
    cv?: OpenCvInstance;
    Module?: {
      onRuntimeInitialized?: () => void;
    };
  }
}

interface ImageDimensions {
  width: number;
  height: number;
}

export default function Home() {
  // OpenCV states
  const [isCvLoaded, setIsCvLoaded] = useState(false);
  const [comparing, setComparing] = useState(false);

  // Image states
  const [beforeImage, setBeforeImage] = useState<HTMLImageElement | null>(null);
  const [afterImage, setAfterImage] = useState<HTMLImageElement | null>(null);

  // Dimensions states
  const [beforeDimensions, setBeforeDimensions] = useState<ImageDimensions | null>(null);
  const [afterDimensions, setAfterDimensions] = useState<ImageDimensions | null>(null);

  // Drag states
  const [isBeforeDragging, setIsBeforeDragging] = useState(false);
  const [isAfterDragging, setIsAfterDragging] = useState(false);

  // Sensitivity state (1 - 100)
  const [sensitivity, setSensitivity] = useState<number>(20);

  // Comparison performance timing duration
  const [diffDuration, setDiffDuration] = useState<number | null>(null);

  // Comparison error state
  const [error, setError] = useState<string | null>(null);

  // Canvas Refs
  const beforeCanvasRef = useRef<HTMLCanvasElement>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);

  // Input Refs for manual click trigger
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  // Helper to load file and render to canvas
  const loadImageFile = (file: File, isBefore: boolean) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPG, WebP, etc.)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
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
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Load built-in photorealistic example pair
  const loadExampleImages = () => {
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

    setDiffDuration(null);
    setError(null);
    loadFromUrl("/examples/before.jpg", true);
    loadFromUrl("/examples/after.jpg", false);
  };

  // Change Event Handlers
  const handleBeforeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadImageFile(file, true);
    }
  };

  const handleAfterChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadImageFile(file, false);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>, isBefore: boolean) => {
    e.preventDefault();
    if (isBefore) {
      setIsBeforeDragging(true);
    } else {
      setIsAfterDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>, isBefore: boolean) => {
    e.preventDefault();
    if (isBefore) {
      setIsBeforeDragging(false);
    } else {
      setIsAfterDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, isBefore: boolean) => {
    e.preventDefault();
    if (isBefore) {
      setIsBeforeDragging(false);
    } else {
      setIsAfterDragging(false);
    }

    const file = e.dataTransfer.files?.[0];
    if (file) {
      loadImageFile(file, isBefore);
    }
  };

  // Reset function
  const handleReset = () => {
    setBeforeImage(null);
    setBeforeDimensions(null);
    setAfterImage(null);
    setAfterDimensions(null);
    setDiffDuration(null);
    setError(null);

    // Clear canvases
    const beforeCtx = beforeCanvasRef.current?.getContext("2d");
    if (beforeCtx && beforeCanvasRef.current) {
      beforeCtx.clearRect(0, 0, beforeCanvasRef.current.width, beforeCanvasRef.current.height);
    }
    const afterCtx = afterCanvasRef.current?.getContext("2d");
    if (afterCtx && afterCanvasRef.current) {
      afterCtx.clearRect(0, 0, afterCanvasRef.current.width, afterCanvasRef.current.height);
    }

    // Reset inputs
    if (beforeInputRef.current) beforeInputRef.current.value = "";
    if (afterInputRef.current) afterInputRef.current.value = "";
  };

  // Effect to draw before image when it is loaded/changed
  useEffect(() => {
    if (beforeImage && beforeCanvasRef.current) {
      const canvas = beforeCanvasRef.current;
      canvas.width = beforeImage.naturalWidth;
      canvas.height = beforeImage.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(beforeImage, 0, 0);
      }
    }
  }, [beforeImage]);

  // Effect to draw after image when it is loaded/changed
  useEffect(() => {
    if (afterImage && afterCanvasRef.current) {
      const canvas = afterCanvasRef.current;
      canvas.width = afterImage.naturalWidth;
      canvas.height = afterImage.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(afterImage, 0, 0);
      }
    }
  }, [afterImage]);

  // Initialize window.Module and check if cv is already loaded (e.g. fast refresh)
  useEffect(() => {
    if (window.cv && window.cv.Mat) {
      Promise.resolve().then(() => setIsCvLoaded(true));
      return;
    }

    window.Module = {
      onRuntimeInitialized: () => {
        setIsCvLoaded(true);
      },
    };
  }, []);

  // Compare function utilizing OpenCV.js
  const handleCompare = () => {
    if (!bothImagesLoaded || !isCvLoaded || comparing) return;

    setComparing(true);
    setError(null);

    // Run in a setTimeout with 0ms delay to yield to the main thread
    // and let React paint the "Comparing..." button loading state
    setTimeout(() => {
      // PERFORMANCE_TIMER_START
      const startTime = performance.now();

      let srcBefore: OpenCvMat | null = null;
      let srcAfter: OpenCvMat | null = null;
      let resizedBefore: OpenCvMat | null = null;
      let resizedAfter: OpenCvMat | null = null;
      let grayBefore: OpenCvMat | null = null;
      let grayAfter: OpenCvMat | null = null;
      let blurredBefore: OpenCvMat | null = null;
      let blurredAfter: OpenCvMat | null = null;
      let diffMat: OpenCvMat | null = null;
      let thresholdedMat: OpenCvMat | null = null;
      let dilationKernel: OpenCvMat | null = null;
      let dilatedMat: OpenCvMat | null = null;
      let contours: OpenCvMatVector | null = null;
      let hierarchy: OpenCvMat | null = null;

      try {
        const beforeCanvas = beforeCanvasRef.current;
        const afterCanvas = afterCanvasRef.current;

        if (!beforeCanvas || !afterCanvas) {
          alert("Canvas references are missing. Please re-upload your images.");
          setComparing(false);
          return;
        }

        // Restore pristine After image to Canvas before starting diff pipeline
        const afterCtx = afterCanvas.getContext("2d");
        if (afterCtx && afterImage) {
          afterCtx.clearRect(0, 0, afterCanvas.width, afterCanvas.height);
          afterCtx.drawImage(afterImage, 0, 0);
        }

        const cv = window.cv;
        if (!cv) {
          throw new Error("OpenCV is not loaded in the window context.");
        }

        // Read canvases into cv.Mat objects
        srcBefore = cv.imread(beforeCanvas);
        srcAfter = cv.imread(afterCanvas);

        const widthBefore = srcBefore.cols;
        const heightBefore = srcBefore.rows;
        const widthAfter = srcAfter.cols;
        const heightAfter = srcAfter.rows;

        let beforeMat = srcBefore;
        let afterMat = srcAfter;

        // 1. Check dimensions and resize the smaller image to match the larger image
        if (widthBefore !== widthAfter || heightBefore !== heightAfter) {
          const areaBefore = widthBefore * heightBefore;
          const areaAfter = widthAfter * heightAfter;

          if (areaBefore >= areaAfter) {
            // Before is larger, resize After to match Before
            resizedAfter = new cv.Mat();
            const dsize = new cv.Size(widthBefore, heightBefore);
            cv.resize(srcAfter, resizedAfter, dsize, 0, 0, cv.INTER_LINEAR);
            afterMat = resizedAfter;
            console.log(`OpenCV: Resized After image from ${widthAfter}x${heightAfter} to match Before ${widthBefore}x${heightBefore}`);
          } else {
            // After is larger, resize Before to match After
            resizedBefore = new cv.Mat();
            const dsize = new cv.Size(widthAfter, heightAfter);
            cv.resize(srcBefore, resizedBefore, dsize, 0, 0, cv.INTER_LINEAR);
            beforeMat = resizedBefore;
            console.log(`OpenCV: Resized Before image from ${widthBefore}x${heightBefore} to match After ${widthAfter}x${heightAfter}`);
          }
        }

        // 2. Convert both images to grayscale
        grayBefore = new cv.Mat();
        grayAfter = new cv.Mat();
        cv.cvtColor(beforeMat, grayBefore, cv.COLOR_RGBA2GRAY);
        cv.cvtColor(afterMat, grayAfter, cv.COLOR_RGBA2GRAY);

        // 3. Apply a Gaussian Blur to reduce noise
        blurredBefore = new cv.Mat();
        blurredAfter = new cv.Mat();
        const ksize = new cv.Size(5, 5);
        cv.GaussianBlur(grayBefore, blurredBefore, ksize, 0, 0, cv.BORDER_DEFAULT);
        cv.GaussianBlur(grayAfter, blurredAfter, ksize, 0, 0, cv.BORDER_DEFAULT);

        // 4. Compute absolute difference
        diffMat = new cv.Mat();
        cv.absdiff(blurredBefore, blurredAfter, diffMat);

        // 5. Apply binary threshold (sensitivity slider value directly maps to threshold value)
        thresholdedMat = new cv.Mat();
        cv.threshold(diffMat, thresholdedMat, sensitivity, 255, cv.THRESH_BINARY);

        // 6. Apply morphological Dilation to group adjacent changed pixels
        dilatedMat = new cv.Mat();
        dilationKernel = cv.Mat.ones(5, 5, cv.CV_8U);
        const anchor = new cv.Point(-1, -1);
        cv.dilate(thresholdedMat, dilatedMat, dilationKernel, anchor, 1, cv.BORDER_CONSTANT, cv.morphologyDefaultBorderValue());

        // 7. Find contours
        contours = new cv.MatVector();
        hierarchy = new cv.Mat();
        cv.findContours(dilatedMat, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

        const color = new cv.Scalar(255, 0, 0, 255); // Red color for rectangles (RGBA)
        const minArea = Math.pow(sensitivity, 1.5) * 0.5;

        // 8. Iterate through contours, calculate bounding rectangles and draw them
        for (let i = 0; i < contours.size(); ++i) {
          const cnt = contours.get(i);
          const rect = cv.boundingRect(cnt);
          const boxArea = rect.width * rect.height;

          if (boxArea >= minArea) {
            const p1 = new cv.Point(rect.x, rect.y);
            const p2 = new cv.Point(rect.x + rect.width, rect.y + rect.height);
            cv.rectangle(afterMat, p1, p2, color, 2);
          }
          cnt.delete(); // Free contour Mat reference
        }

        // Draw the final comparison results directly onto the After canvas
        cv.imshow(afterCanvas, afterMat);

        // PERFORMANCE_TIMER_END
        const endTime = performance.now();
        const duration = endTime - startTime;
        setDiffDuration(duration);

      } catch (error) {
        console.error("OpenCV.js pipeline execution failed:", error);
        setError(error instanceof Error ? error.message : String(error));
      } finally {
        // Prevent memory leaks: delete all allocated cv.Mat and structure objects
        if (srcBefore) srcBefore.delete();
        if (srcAfter) srcAfter.delete();
        if (resizedBefore) resizedBefore.delete();
        if (resizedAfter) resizedAfter.delete();
        if (grayBefore) grayBefore.delete();
        if (grayAfter) grayAfter.delete();
        if (blurredBefore) blurredBefore.delete();
        if (blurredAfter) blurredAfter.delete();
        if (diffMat) diffMat.delete();
        if (thresholdedMat) thresholdedMat.delete();
        if (dilationKernel) dilationKernel.delete();
        if (dilatedMat) dilatedMat.delete();
        if (contours) contours.delete();
        if (hierarchy) hierarchy.delete();

        setComparing(false);
      }
    }, 100);
  };

  const bothImagesLoaded = beforeImage !== null && afterImage !== null;

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#111111] flex flex-col font-sans antialiased">
      {/* Next.js inspired Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-zinc-200/80 py-4 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            {/* Geometric visual identity mark */}
            <NextImage
              src="/logo.svg"
              alt="Visual Diff logo"
              width={48}
              height={32}
              unoptimized
              className="h-8 w-auto"
            />
            <span className="font-extrabold text-xl tracking-tight text-black font-sans">
              VISUAL DIFF
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={loadExampleImages}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            Load Example Images
          </button>
          {bothImagesLoaded && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-zinc-200 text-zinc-600 hover:text-black hover:border-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Reset Images
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-10">

        {/* Intro */}
        <section className="text-center max-w-xl mx-auto flex flex-col gap-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-black">
            Compare Images Instantly
          </h2>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Upload two images to compute their pixel-level differences on the fly.
            All processing is performed directly in your browser via WebAssembly for maximum speed and privacy.
          </p>
        </section>

        {/* Controls Section */}
        <section className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-grow max-w-lg">
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="sensitivity" className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                Sensitivity Threshold
              </label>
              <span className="px-2 py-0.5 rounded bg-zinc-100 text-black border border-zinc-200 text-xs font-mono font-bold">
                {sensitivity}%
              </span>
            </div>
            <input
              id="sensitivity"
              type="range"
              min="1"
              max="100"
              value={sensitivity}
              onChange={(e) => setSensitivity(parseInt(e.target.value))}
              className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 font-medium tracking-wide uppercase mt-1">
              <span>High Detail (1)</span>
              <span>Less Noise (100)</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {diffDuration !== null && (
              <span className="text-xs text-zinc-500 font-medium">
                Processed in <span className="font-mono font-bold text-black">{diffDuration.toFixed(2)} ms</span>
              </span>
            )}
            <button
              disabled={!isCvLoaded || !bothImagesLoaded || comparing}
              onClick={handleCompare}
              className={`w-full md:w-auto px-6 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${isCvLoaded && bothImagesLoaded && !comparing
                ? "bg-black text-white hover:bg-zinc-800 shadow-sm hover:shadow active:scale-98 cursor-pointer"
                : "bg-zinc-50 border border-zinc-200 text-zinc-400 cursor-not-allowed"
                }`}
            >
              {!isCvLoaded ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-zinc-400" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Loading OpenCV.js...</span>
                </>
              ) : comparing ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-zinc-400" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Comparing...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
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
          </div>
        </section>

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-900 px-5 py-4 rounded-xl text-sm flex items-start gap-3.5 shadow-sm max-w-3xl mx-auto w-full transition-all duration-200 animate-in fade-in slide-in-from-top-2">
            <svg className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-grow">
              <h4 className="font-semibold text-rose-950 mb-0.5">Comparison Execution Failed</h4>
              <p className="text-rose-800 leading-relaxed font-normal">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-rose-400 hover:text-rose-700 hover:bg-rose-100/50 p-1.5 rounded-lg transition-all active:scale-95 flex-shrink-0"
              title="Dismiss error"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Side-by-Side Canvas Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Before Canvas Card */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                Before Image
              </h3>
              {beforeDimensions && (
                <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200/50">
                  {beforeDimensions.width} × {beforeDimensions.height} px
                </span>
              )}
            </div>

            <div
              className={`relative min-h-[350px] md:min-h-[420px] rounded-xl border border-zinc-200 transition-all flex items-center justify-center bg-white overflow-hidden group ${!beforeImage
                ? isBeforeDragging
                  ? "border-black bg-zinc-50/50"
                  : "border-zinc-200 hover:border-zinc-300"
                : "shadow-sm"
                }`}
              onDragOver={(e) => handleDragOver(e, true)}
              onDragLeave={(e) => handleDragLeave(e, true)}
              onDrop={(e) => handleDrop(e, true)}
            >
              {!beforeImage ? (
                <div className="flex flex-col items-center justify-center p-8 text-center w-full h-full relative cursor-pointer hover:bg-zinc-50/30 transition-colors">
                  <input
                    ref={beforeInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBeforeChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-20"
                  />
                  <div className="p-3.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-400 group-hover:text-black group-hover:border-zinc-300 group-hover:bg-zinc-100/50 transition-all mb-4">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-zinc-800">Upload &quot;Before&quot; Image</p>
                  <p className="text-xs text-zinc-400 mt-1 font-normal">Drag and drop or click to browse</p>
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  {/* Canvas for Before Image */}
                  <canvas
                    ref={beforeCanvasRef}
                    className="max-w-full max-h-[380px] md:max-h-[420px] object-contain rounded border border-zinc-100 shadow-sm"
                  />
                  {/* Swap/Change Overlay Button */}
                  <button
                    onClick={() => beforeInputRef.current?.click()}
                    className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm hover:bg-white text-zinc-700 hover:text-black border border-zinc-200 hover:border-zinc-300 px-3 py-1.5 rounded-md shadow-sm active:scale-95 transition-all z-30 flex items-center gap-1.5 text-xs font-semibold"
                    title="Change Before Image"
                  >
                    <span>Change</span>
                  </button>
                  {/* Hidden Input for Swap */}
                  <input
                    ref={beforeInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBeforeChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* After Canvas Card */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                After Image
              </h3>
              {afterDimensions && (
                <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200/50">
                  {afterDimensions.width} × {afterDimensions.height} px
                </span>
              )}
            </div>

            <div
              className={`relative min-h-[350px] md:min-h-[420px] rounded-xl border border-zinc-200 transition-all flex items-center justify-center bg-white overflow-hidden group ${!afterImage
                ? isAfterDragging
                  ? "border-black bg-zinc-50/50"
                  : "border-zinc-200 hover:border-zinc-300"
                : "shadow-sm"
                }`}
              onDragOver={(e) => handleDragOver(e, false)}
              onDragLeave={(e) => handleDragLeave(e, false)}
              onDrop={(e) => handleDrop(e, false)}
            >
              {!afterImage ? (
                <div className="flex flex-col items-center justify-center p-8 text-center w-full h-full relative cursor-pointer hover:bg-zinc-50/30 transition-colors">
                  <input
                    ref={afterInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAfterChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-20"
                  />
                  <div className="p-3.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-400 group-hover:text-black group-hover:border-zinc-300 group-hover:bg-zinc-100/50 transition-all mb-4">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-zinc-800">Upload &quot;After&quot; Image</p>
                  <p className="text-xs text-zinc-400 mt-1 font-normal">Drag and drop or click to browse</p>
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  {/* Canvas for After Image */}
                  <canvas
                    ref={afterCanvasRef}
                    className="max-w-full max-h-[380px] md:max-h-[420px] object-contain rounded border border-zinc-100 shadow-sm"
                  />
                  {/* Swap/Change Overlay Button */}
                  <button
                    onClick={() => afterInputRef.current?.click()}
                    className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm hover:bg-white text-zinc-700 hover:text-black border border-zinc-200 hover:border-zinc-300 px-3 py-1.5 rounded-md shadow-sm active:scale-95 transition-all z-30 flex items-center gap-1.5 text-xs font-semibold"
                    title="Change After Image"
                  >
                    <span>Change</span>
                  </button>
                  {/* Hidden Input for Swap */}
                  <input
                    ref={afterInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAfterChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-zinc-200 text-center text-xs text-zinc-400 font-medium tracking-wide bg-white">
        Powered by OpenCV.js WebAssembly • Client-Side Processing Only
      </footer>

      {/* Script injection for OpenCV.js */}
      <Script
        src="https://docs.opencv.org/4.8.0/opencv.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (window.cv && window.cv.Mat) {
            setIsCvLoaded(true);
          }
        }}
      />
    </div>
  );
}
