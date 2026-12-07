<div align="center">
  <img src="./public/logo-wordmark.svg" alt="Visual Diff Logo" width="440" />

  <h3>Compare Images Instantly — 100% Client-Side via WebAssembly</h3>

  <p>
    Upload two images to compute their pixel-level differences on the fly and automatically highlight changed regions with bounding boxes. All processing runs directly in your browser using OpenCV.js WebAssembly for maximum speed and complete privacy.
  </p>

  <p>
    <a href="#getting-started">Getting Started</a> •
    <a href="#example">Example</a> •
    <a href="#how-it-works">How It Works</a> •
    <a href="#contributing">Contributing</a> •
    <a href="./LICENSE">License</a>
  </p>

  ![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
  ![OpenCV.js](https://img.shields.io/badge/OpenCV.js-4.8.0_WASM-5C3EE8?style=flat-square&logo=opencv&logoColor=white)
  ![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)
</div>

---

## Features

- **100% Client-Side & Private** — Images never leave your device. No backend, uploads, or external API calls for processing.
- **WebAssembly Speed** — Uses OpenCV.js (`4.8.0`) compiled to WebAssembly for native-speed matrix operations in the browser.
- **Automatic Dimension Normalization** — Automatically resizes mismatched image dimensions so comparisons still work cleanly.
- **Tunable Sensitivity Threshold** — Filter out subtle compression/anti-aliasing noise or isolate tiny pixel changes in real time.
- **Built-in Sample Pair** — Test the pipeline immediately with the included photorealistic desk comparison images.
- **Explicit WASM Memory Cleanup** — Every `cv.Mat`, `cv.MatVector`, and contour reference is deterministically freed in a `try / finally` block.

## Example

The repository includes a photorealistic pair of test images (`public/examples/before.jpg` and `public/examples/after.jpg`) with added objects of varying sizes (coffee mug, succulent pot, pen, and paperclip) so you can immediately verify how sensitivity affects detection across large, medium, and small objects:

| Before (`public/examples/before.jpg`) | After (`public/examples/after.jpg`) |
| :---: | :---: |
| <img src="./public/examples/before.jpg" alt="Before example workspace" width="420" /> | <img src="./public/examples/after.jpg" alt="After example workspace with added objects" width="420" /> |

Click **"Load Example Images"** in the app header/intro or drag and drop your own PNG, JPG, or WebP files.

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** (or compatible package manager)

### Installation & Local Development

1. Clone the repository:

   ```bash
   git clone https://github.com/victorbalaban/visual-diff-detector.git
   cd visual-diff-detector
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint across the codebase |

## How It Works

Instead of iterating over raw `ImageData` pixel arrays in JavaScript, Visual Diff Detector delegates matrix operations to OpenCV.js WebAssembly:

1. **Dimension Normalization** — If the two images differ in size, the smaller image is resized (`cv.INTER_LINEAR`) to match the larger image's dimensions.
2. **Grayscale Conversion** — Both matrices are converted to single-channel grayscale (`cv.COLOR_RGBA2GRAY`).
3. **Gaussian Blur** — A `5×5` Gaussian blur filters out minor anti-aliasing and JPEG compression noise.
4. **Absolute Difference** — `cv.absdiff` computes per-pixel intensity deltas between the blurred matrices.
5. **Binary Thresholding** — `cv.threshold` converts deltas exceeding the sensitivity value into a binary mask.
6. **Morphological Dilation** — A `5×5` dilation kernel groups nearby changed pixels into cohesive regions instead of fragmented boxes.
7. **Contour Detection & Bounding Boxes** — `cv.findContours` (`RETR_EXTERNAL`) extracts outer regions, filters out areas below `minArea`, and draws bounding boxes onto the output canvas.

### Sensitivity Threshold

The **Sensitivity Threshold** slider (`1`–`100`, default `20`) controls both the pixel intensity threshold and the minimum contour bounding-box area (`0.5 × sensitivity^1.5`):

- **High Detail (`1`)** — Very low threshold and area floor; detects tiny pixel changes, subtle lighting shifts, and fine objects (e.g., paperclip).
- **Less Noise (`100`)** — Higher threshold and area floor; ignores minor compression artifacts and small objects, highlighting only large, prominent changes.

## Known Limitations

- **Layout Shifts** — Direct matrix comparison does not perform structural alignment; if an element shifts vertically, downstream pixels will be flagged as changed.
- **Initial WASM Download** — OpenCV.js (`4.8.0`) is loaded from `docs.opencv.org` on first page load, which takes a moment depending on network speed before comparisons become near-instantaneous.
- **Very Large Images** — Extremely high-resolution images allocate larger buffers on the WASM heap; while all `cv.Mat` objects are explicitly deleted after each run, rapid repeated runs on massive images can still trigger browser memory pressure.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before opening a pull request.

## Security

For vulnerability disclosures, please see [SECURITY.md](./SECURITY.md).

## License

This project is licensed under the [MIT License](./LICENSE).
