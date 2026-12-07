/**
 * Web Worker for client-side pixel difference detection via OpenCV.js WebAssembly.
 * Keeps heavy matrix operations off the main UI thread.
 */

const OPENCV_CDN_URL = "https://docs.opencv.org/4.8.0/opencv.js";

let cvReady = false;
let cvLoading = false;

function notifyReady() {
  if (cvReady) return;
  cvReady = true;
  cvLoading = false;
  self.postMessage({ type: "READY" });
}

function initOpenCv() {
  if (cvReady) {
    self.postMessage({ type: "READY" });
    return;
  }
  if (cvLoading) return;
  cvLoading = true;

  try {
    self.Module = {
      onRuntimeInitialized: () => {
        notifyReady();
      },
    };

    importScripts(OPENCV_CDN_URL);

    if (self.cv && self.cv.Mat) {
      notifyReady();
    } else if (self.cv && typeof self.cv.then === "function") {
      // Emscripten's custom thenable may return undefined instead of a Promise (no .catch method)
      self.cv.then((resolvedCv) => {
        if (resolvedCv) {
          self.cv = resolvedCv;
        }
        notifyReady();
      });
    }
  } catch (err) {
    cvLoading = false;
    self.postMessage({
      type: "INIT_ERROR",
      error:
        err && err.message
          ? `Failed to load OpenCV.js from CDN: ${err.message}`
          : "Failed to load OpenCV.js from CDN.",
    });
  }
}

/**
 * Fits `srcMat` into `targetW x targetH` while preserving aspect ratio (centered on dark neutral background),
 * or stretches directly when aspectMode === "stretch".
 */
function alignMat(cv, srcMat, targetW, targetH, aspectMode) {
  if (srcMat.cols === targetW && srcMat.rows === targetH) {
    return { mat: srcMat, owned: false };
  }

  if (aspectMode === "stretch") {
    const stretched = new cv.Mat();
    cv.resize(srcMat, stretched, new cv.Size(targetW, targetH), 0, 0, cv.INTER_LINEAR);
    return { mat: stretched, owned: true };
  }

  // "contain" mode: preserve aspect ratio and center inside targetW x targetH
  const scale = Math.min(targetW / srcMat.cols, targetH / srcMat.rows);
  const fitW = Math.max(1, Math.round(srcMat.cols * scale));
  const fitH = Math.max(1, Math.round(srcMat.rows * scale));

  let scaled = null;
  let canvas = null;

  try {
    scaled = new cv.Mat();
    cv.resize(srcMat, scaled, new cv.Size(fitW, fitH), 0, 0, cv.INTER_LINEAR);

    canvas = new cv.Mat(targetH, targetW, srcMat.type(), new cv.Scalar(24, 24, 27, 255));
    const offsetX = Math.floor((targetW - fitW) / 2);
    const offsetY = Math.floor((targetH - fitH) / 2);

    const srcBytes = scaled.data;
    const dstBytes = canvas.data;
    const srcStride = fitW * 4;
    const dstStride = targetW * 4;
    for (let row = 0; row < fitH; row++) {
      const srcStart = row * srcStride;
      const dstStart = (offsetY + row) * dstStride + offsetX * 4;
      dstBytes.set(srcBytes.subarray(srcStart, srcStart + srcStride), dstStart);
    }

    return { mat: canvas, owned: true };
  } catch (err) {
    if (canvas) canvas.delete();
    throw err;
  } finally {
    if (scaled) scaled.delete();
  }
}

function runCompare(payload) {
  if (!cvReady || !self.cv || !self.cv.Mat) {
    self.postMessage({
      type: "COMPARE_ERROR",
      requestId: payload.requestId,
      error: "OpenCV.js WebAssembly runtime is not ready yet.",
    });
    return;
  }

  const cv = self.cv;
  // PERFORMANCE_TIMER_START
  const startTime = performance.now();

  let srcBefore = null;
  let srcAfter = null;
  let alignedBeforeObj = null;
  let alignedAfterObj = null;
  let grayBefore = null;
  let grayAfter = null;
  let blurredBefore = null;
  let blurredAfter = null;
  let diffMat = null;
  let thresholdedMat = null;
  let dilationKernel = null;
  let dilatedMat = null;
  let contours = null;
  let hierarchy = null;

  try {
    const beforeImageData = new ImageData(
      new Uint8ClampedArray(payload.beforeBuffer),
      payload.beforeWidth,
      payload.beforeHeight
    );
    const afterImageData = new ImageData(
      new Uint8ClampedArray(payload.afterBuffer),
      payload.afterWidth,
      payload.afterHeight
    );

    srcBefore = cv.matFromImageData(beforeImageData);
    srcAfter = cv.matFromImageData(afterImageData);

    const areaBefore = payload.beforeWidth * payload.beforeHeight;
    const areaAfter = payload.afterWidth * payload.afterHeight;
    const useBeforeTarget = areaBefore >= areaAfter;

    const targetW = useBeforeTarget ? payload.beforeWidth : payload.afterWidth;
    const targetH = useBeforeTarget ? payload.beforeHeight : payload.afterHeight;

    alignedBeforeObj = alignMat(cv, srcBefore, targetW, targetH, payload.aspectMode);
    alignedAfterObj = alignMat(cv, srcAfter, targetW, targetH, payload.aspectMode);

    const beforeMat = alignedBeforeObj.mat;
    const afterMat = alignedAfterObj.mat;

    // 2. Grayscale conversion
    grayBefore = new cv.Mat();
    grayAfter = new cv.Mat();
    cv.cvtColor(beforeMat, grayBefore, cv.COLOR_RGBA2GRAY);
    cv.cvtColor(afterMat, grayAfter, cv.COLOR_RGBA2GRAY);

    // 3. Gaussian Blur to reduce anti-aliasing and compression noise
    blurredBefore = new cv.Mat();
    blurredAfter = new cv.Mat();
    const ksize = new cv.Size(5, 5);
    cv.GaussianBlur(grayBefore, blurredBefore, ksize, 0, 0, cv.BORDER_DEFAULT);
    cv.GaussianBlur(grayAfter, blurredAfter, ksize, 0, 0, cv.BORDER_DEFAULT);

    // 4. Absolute per-pixel difference
    diffMat = new cv.Mat();
    cv.absdiff(blurredBefore, blurredAfter, diffMat);

    // 5. Binary thresholding
    thresholdedMat = new cv.Mat();
    cv.threshold(diffMat, thresholdedMat, payload.sensitivity, 255, cv.THRESH_BINARY);

    const maskData = thresholdedMat.data;
    let changedPixels = 0;
    for (let i = 0; i < maskData.length; i++) {
      if (maskData[i] > 0) changedPixels++;
    }
    const totalPixels = targetW * targetH;

    // 6. Morphological dilation to group nearby changed pixels
    dilatedMat = new cv.Mat();
    dilationKernel = cv.Mat.ones(5, 5, cv.CV_8U);
    const anchor = new cv.Point(-1, -1);
    cv.dilate(
      thresholdedMat,
      dilatedMat,
      dilationKernel,
      anchor,
      1,
      cv.BORDER_CONSTANT,
      cv.morphologyDefaultBorderValue()
    );

    // 7. Contour extraction and bounding box filtering
    contours = new cv.MatVector();
    hierarchy = new cv.Mat();
    cv.findContours(dilatedMat, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    const minArea = Math.pow(payload.sensitivity, 1.5) * 0.5;
    const boxes = [];

    for (let i = 0; i < contours.size(); ++i) {
      const cnt = contours.get(i);
      const rect = cv.boundingRect(cnt);
      const boxArea = rect.width * rect.height;

      if (boxArea >= minArea) {
        boxes.push({
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          area: boxArea,
        });
      }
      cnt.delete();
    }

    // Copy compact single-channel buffers for instant client-side Heatmap & Mask rendering
    const diffCopy = new Uint8Array(diffMat.data);
    const maskCopy = new Uint8Array(thresholdedMat.data);

    const transferables = [diffCopy.buffer, maskCopy.buffer];

    // Send aligned RGBA buffers only when resizing/fitting modified the image dimensions
    let alignedBeforeBuffer = null;
    let alignedAfterBuffer = null;

    if (alignedBeforeObj.owned) {
      const bCopy = new Uint8ClampedArray(beforeMat.data);
      alignedBeforeBuffer = bCopy.buffer;
      transferables.push(alignedBeforeBuffer);
    }
    if (alignedAfterObj.owned) {
      const aCopy = new Uint8ClampedArray(afterMat.data);
      alignedAfterBuffer = aCopy.buffer;
      transferables.push(alignedAfterBuffer);
    }

    // PERFORMANCE_TIMER_END
    const durationMs = performance.now() - startTime;

    self.postMessage(
      {
        type: "COMPARE_RESULT",
        requestId: payload.requestId,
        width: targetW,
        height: targetH,
        boxes,
        changedPixels,
        totalPixels,
        durationMs,
        diffBuffer: diffCopy.buffer,
        maskBuffer: maskCopy.buffer,
        alignedBeforeBuffer,
        alignedAfterBuffer,
      },
      transferables
    );
  } catch (err) {
    self.postMessage({
      type: "COMPARE_ERROR",
      requestId: payload.requestId,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    if (srcBefore) srcBefore.delete();
    if (srcAfter) srcAfter.delete();
    if (alignedBeforeObj && alignedBeforeObj.owned && alignedBeforeObj.mat) alignedBeforeObj.mat.delete();
    if (alignedAfterObj && alignedAfterObj.owned && alignedAfterObj.mat) alignedAfterObj.mat.delete();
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
  }
}

self.onmessage = (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === "INIT") {
    initOpenCv();
  } else if (data.type === "COMPARE") {
    runCompare(data);
  }
};
