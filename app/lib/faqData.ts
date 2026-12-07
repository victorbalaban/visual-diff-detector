export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Are my images uploaded to a server?",
    answer:
      "No. Your images are decoded in browser memory and processed locally inside a dedicated Web Worker using OpenCV.js WebAssembly—zero files ever leave your device. Only the OpenCV.js runtime script is fetched from docs.opencv.org on initial load and cached by your browser.",
  },
  {
    question: "What image formats and sizes work best?",
    answer:
      "Any browser-supported image format works (PNG, JPEG, WebP, GIF), including screenshots pasted directly from your clipboard (⌘V / Ctrl+V). Standard resolutions up to 4K process cleanly; if dimensions differ, you can choose Fit (Keep Aspect) or Stretch alignment.",
  },
  {
    question: "How should I tune the Sensitivity Threshold?",
    answer:
      "Lower values like 1–15 detect subtle shading changes and small objects (such as a paperclip), while higher values like 60–100 filter out JPEG compression noise and tiny artifacts. Leave Live checked to see updates as you drag.",
  },
  {
    question: "Why do layout shifts highlight large blocks?",
    answer:
      "Visual Diff performs fast per-pixel matrix comparison rather than DOM or semantic alignment. If content at the top of a screenshot is taller and pushes everything down by 20 pixels, the shifted area below will register as changed.",
  },
];
