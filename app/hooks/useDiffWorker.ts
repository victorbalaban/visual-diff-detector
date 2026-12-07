"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { withBasePath } from "../lib/basePath";
import { AspectMode, DiffBox, DiffResult } from "../lib/diffTypes";

export type WorkerStatus = "loading" | "ready" | "error";

interface WorkerCompareSuccess {
  type: "COMPARE_RESULT";
  requestId: number;
  width: number;
  height: number;
  boxes: DiffBox[];
  changedPixels: number;
  totalPixels: number;
  durationMs: number;
  diffBuffer: ArrayBuffer;
  maskBuffer: ArrayBuffer;
  alignedBeforeBuffer: ArrayBuffer | null;
  alignedAfterBuffer: ArrayBuffer | null;
}

type WorkerMessage =
  | { type: "READY" }
  | { type: "INIT_ERROR"; error: string }
  | { type: "COMPARE_ERROR"; requestId: number; error: string }
  | WorkerCompareSuccess;

function imageToBuffer(img: HTMLImageElement): {
  buffer: ArrayBuffer;
  width: number;
  height: number;
} {
  const offscreen = document.createElement("canvas");
  offscreen.width = img.naturalWidth;
  offscreen.height = img.naturalHeight;
  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context.");
  }
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
  return {
    buffer: imageData.data.buffer,
    width: offscreen.width,
    height: offscreen.height,
  };
}

interface UseDiffWorkerOptions {
  onError: (message: string | null) => void;
}

export function useDiffWorker({ onError }: UseDiffWorkerOptions) {
  const [workerStatus, setWorkerStatus] = useState<WorkerStatus>("loading");
  const [comparing, setComparing] = useState(false);
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const latestRequestIdRef = useRef<number>(0);
  const pendingSensitivityRef = useRef<number>(20);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const initWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }

    setWorkerStatus("loading");
    onErrorRef.current(null);

    const worker = new Worker(withBasePath("/workers/opencv-diff.worker.js"));
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const msg = event.data;
      if (!msg) return;

      if (msg.type === "READY") {
        setWorkerStatus("ready");
        onErrorRef.current(null);
        return;
      }

      if (msg.type === "INIT_ERROR") {
        setWorkerStatus("error");
        onErrorRef.current(msg.error || "Failed to load OpenCV.js WebAssembly runtime.");
        return;
      }

      if (msg.type === "COMPARE_ERROR") {
        if (msg.requestId !== latestRequestIdRef.current) return;
        setComparing(false);
        onErrorRef.current(msg.error || "Comparison failed inside Web Worker.");
        return;
      }

      if (msg.type === "COMPARE_RESULT") {
        if (msg.requestId !== latestRequestIdRef.current) return;
        setDiffResult({
          width: msg.width,
          height: msg.height,
          boxes: msg.boxes,
          changedPixels: msg.changedPixels,
          totalPixels: msg.totalPixels,
          durationMs: msg.durationMs,
          sensitivity: pendingSensitivityRef.current,
          diffData: new Uint8Array(msg.diffBuffer),
          maskData: new Uint8Array(msg.maskBuffer),
          alignedBeforeRgba: msg.alignedBeforeBuffer
            ? new Uint8ClampedArray(msg.alignedBeforeBuffer)
            : null,
          alignedAfterRgba: msg.alignedAfterBuffer
            ? new Uint8ClampedArray(msg.alignedAfterBuffer)
            : null,
        });
        setComparing(false);
      }
    };

    worker.onerror = (err) => {
      setWorkerStatus("error");
      setComparing(false);
      onErrorRef.current(err.message || "Web Worker encountered an unexpected error.");
    };

    worker.postMessage({ type: "INIT" });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      initWorker();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [initWorker]);

  const runComparison = useCallback(
    (
      beforeImage: HTMLImageElement | null,
      afterImage: HTMLImageElement | null,
      sensitivity: number,
      aspectMode: AspectMode
    ) => {
      if (!beforeImage || !afterImage || workerStatus !== "ready" || !workerRef.current) {
        return;
      }

      onErrorRef.current(null);
      setComparing(true);

      try {
        const beforeData = imageToBuffer(beforeImage);
        const afterData = imageToBuffer(afterImage);

        const requestId = latestRequestIdRef.current + 1;
        latestRequestIdRef.current = requestId;
        pendingSensitivityRef.current = sensitivity;

        workerRef.current.postMessage(
          {
            type: "COMPARE",
            requestId,
            beforeBuffer: beforeData.buffer,
            beforeWidth: beforeData.width,
            beforeHeight: beforeData.height,
            afterBuffer: afterData.buffer,
            afterWidth: afterData.width,
            afterHeight: afterData.height,
            sensitivity,
            aspectMode,
          },
          [beforeData.buffer, afterData.buffer]
        );
      } catch (err) {
        setComparing(false);
        onErrorRef.current(err instanceof Error ? err.message : String(err));
      }
    },
    [workerStatus]
  );

  const clearResult = useCallback(() => {
    latestRequestIdRef.current += 1;
    setComparing(false);
    setDiffResult(null);
  }, []);

  return {
    workerStatus,
    comparing,
    diffResult,
    initWorker,
    runComparison,
    clearResult,
  };
}
