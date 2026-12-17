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
    <div className="vd-toasts">
      {error && (
        <div role="alert" className="vd-toast vd-toast--error">
          <div>
            <strong>Error</strong>
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="vd-toast__close"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {notice && !error && (
        <div role="status" className="vd-toast">
          <span>{notice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="vd-toast__close"
            aria-label="Dismiss notice"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
