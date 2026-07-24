# Fast Visual Difference Detector

A blazing-fast, 100% client-side web application that compares two images and automatically highlights the visual differences using bounding boxes.

Built with Next.js (React), Tailwind CSS, and OpenCV.js (WebAssembly), this solution prioritizes execution speed, zero network latency, and ease of local setup.

## How to Run the Application

This application requires no backend, Python environment, or Docker containers. It runs entirely in the browser.

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Visual Diff Algorithm & Approach

Instead of manually iterating over raw pixel arrays (which is slow in JavaScript), this application leverages OpenCV.js compiled to WebAssembly to perform highly optimized matrix math.

The image processing pipeline follows these steps:
1. Dimension Normalization: If the images have different dimensions, the smaller image is temporarily resized to match the larger image's width and height.

2. Grayscale Conversion: Both images are converted to grayscale to simplify the data.

3. Gaussian Blur: A slight blur is applied to both images. This is a crucial step to filter out minor anti-aliasing noise and tiny artifact discrepancies.

4. Absolute Difference: The algorithm computes the per-pixel absolute difference between the two matrices.

5. Binary Thresholding: The difference matrix is converted into a stark black-and-white mask, where white pixels represent a difference.

6. Morphological Dilation: Dilation expands the white pixels. This groups scattered, adjacent changed pixels into unified, cohesive regions.

7. Contour Finding: OpenCV's `findContours` algorithm traces the outer boundaries of these white regions, creating a list of shapes.

 ### Tradeoffs Explained

  - Speed vs. Pixel-Perfect Boxes: I utilized Dilation to group pixels at the cost of slightly larger, padded bounding boxes. A tighter bounding box would require analyzing fragmented pixels, which leads to noisy, overlapping boxes. Dilation provides a much cleaner, human-readable UI.

  - Client-Side vs. Backend: I chose a 100% client-side architecture. While a Python backend offers a slightly richer OpenCV ecosystem, processing in the browser eliminates network upload/download latency, resulting in a much faster end-to-end user experience once the WebAssembly module is loaded.

  - First-Run Warm-up vs. Subsequent Speed: The initial comparison runs slightly slower (~ 16-20ms) as the browser JIT-compiles the WebAssembly code paths and expands memory; subsequent runs are nearly twice as fast (~10ms) because hot code blocks are optimized and memory buffers are recycled on the WASM heap.

## Sensitivity Control

  The sensitivity slider controls the minimum contour area threshold.

  - Low Sensitivity - High detail (e.g., 1): Detects only large, significant differences.

  - High Sensitivity - Low detail (e.g., 100): Detects very small differences, including minor anti-aliasing artifacts and compression noise.

## Performance Measurement
  
  For evaluation purposes, the required timing instrumentation comments have been placed exactly where the comparison starts and ends.

  You will find these comments in `app/page.tsx` inside the `handleCompare` function:

   - `// PERFORMANCE_TIMER_START`: Located immediately after the user clicks "Compare", before any matrix operations begin.

   - `// PERFORMANCE_TIMER_END`: Located immediately after `cv.imshow` has painted the final bounding boxes onto the canvas and they are visible to the user.

   (Note: The UI also displays a basic performance.now() readout for user convenience).


## Known Limitations

While this approach is robust for many scenarios, it has a few limitations due to the nature of direct matrix comparison:

1. Large Layout Shifts: If an element at the top of a page is removed, causing the rest of a long scrolling screenshot to shift upward by 20 pixels, the algorithm compares the shifted pixels directly against the unshifted pixels. This will likely highlight the entire bottom of the image as a "difference."

2. Initial Load Time: Because OpenCV.js is a large WebAssembly file, the very first time the page loads, it takes a moment to initialize. However, once loaded, subsequent diff computations are near-instantaneous.

3. Memory Management: WebAssembly requires manual memory management. I have strictly ensured all cv.Mat objects are deleted, but aggressive, rapid-fire clicking of the compare button on massive images could theoretically cause GC strain in lower-end browsers.

## AI Tools Used

In alignment with the "rapid development" candidate profile, I leveraged AI tools to accelerate delivery:

- **Gemini**: Used to scaffold the Next.js boilerplate, generate the Tailwind CSS layout, complete Memory Audit (No Leaks) and structure this README.   