# Contributing to Visual Diff Detector

Thank you for your interest in contributing to **Visual Diff Detector**! Contributions of all kinds—bug fixes, performance improvements, UI enhancements, accessibility fixes, and documentation updates—are welcome.

## Development Setup

1. Fork the repository and clone your fork locally:

   ```bash
   git clone https://github.com/<your-username>/visual-diff-detector.git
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

## Before Submitting a Pull Request

- Run ESLint and verify there are no errors:

  ```bash
  npm run lint
  ```

- Run a production build to ensure TypeScript and Next.js compilation succeed:

  ```bash
  npm run build
  ```

- **OpenCV.js memory safety**: Every `cv.Mat`, `cv.MatVector`, or contour object allocated in WebAssembly must be explicitly freed with `.delete()` inside a `try / finally` block to prevent WASM heap leaks.
- Keep pull requests focused and include screenshots or before/after notes for UI changes.

## Reporting Issues

Use the GitHub issue templates to report bugs or propose new features. For bug reports, please include your browser, OS, approximate image dimensions, and sensitivity threshold.
