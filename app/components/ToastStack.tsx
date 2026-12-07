"use client";

import React from "react";

interface ToastStackProps {
  error: string | null;
  notice: string | null;
  onDismissError: () => void;
  onDismissNotice: () => void;
}

export default function ToastStack({
  error,
  notice,
  onDismissError,
  onDismissNotice,
}: ToastStackProps) {
  if (!error && !notice) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {error && (
        <div
          role="alert"
          className="pointer-events-auto bg-white border border-rose-200 text-rose-950 px-4 py-3.5 rounded-xl text-xs flex items-start gap-3 shadow-lg"
        >
          <svg
            className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div className="flex-grow min-w-0">
            <p className="font-semibold text-rose-950">Something went wrong</p>
            <p className="text-rose-700 mt-0.5 leading-relaxed break-words">{error}</p>
          </div>
          <button
            onClick={onDismissError}
            className="text-rose-400 hover:text-rose-700 p-1 rounded-md transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Dismiss error"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {notice && !error && (
        <div
          role="status"
          className="pointer-events-auto bg-zinc-900 text-white px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-between gap-3 shadow-lg"
        >
          <span>{notice}</span>
          <button
            onClick={onDismissNotice}
            className="text-zinc-400 hover:text-white flex-shrink-0 cursor-pointer"
            aria-label="Dismiss notice"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
