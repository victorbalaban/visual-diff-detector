import React from "react";

export default function BrandMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="12.6" y="4" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="21.2" y="4" width="6.8" height="6.8" rx="1.5" fill="var(--accent, #ff4a1f)" />
      <rect x="4" y="12.6" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="12.6" y="12.6" width="6.8" height="6.8" rx="1.5" fill="var(--accent, #ff4a1f)" />
      <rect
        x="21.2"
        y="12.6"
        width="6.8"
        height="6.8"
        rx="1.5"
        fill="var(--accent, #ff4a1f)"
        fillOpacity="0.5"
      />
      <rect x="4" y="21.2" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.85" />
      <rect x="12.6" y="21.2" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.22" />
      <rect x="21.2" y="21.2" width="6.8" height="6.8" rx="1.5" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}
