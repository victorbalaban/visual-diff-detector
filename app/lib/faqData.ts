export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Are my images uploaded to a server?",
    answer:
      "No. Images decode in browser memory and run locally inside a Web Worker using OpenCV.js WebAssembly; zero files leave your device.",
  },
  {
    question: "What image formats and sizes work best?",
    answer:
      "PNG, JPEG, WebP, and GIF files work, plus clipboard screenshots (Cmd+V / Ctrl+V). Images up to 4K process cleanly with Fit or Stretch alignment.",
  },
  {
    question: "How should I tune the diff threshold?",
    answer:
      "Low values (1 to 15) catch fine shifts and tiny items like a paperclip. Values from 60 to 100 filter JPEG noise while Live updates.",
  },
  {
    question: "Why do layout shifts highlight diff blocks?",
    answer:
      "Visual Diff performs per-pixel matrix comparison rather than DOM alignment. A 20-pixel vertical shift marks downstream pixels as changed.",
  },
];
