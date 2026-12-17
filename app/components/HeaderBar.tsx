"use client";

import React from "react";
import BrandMark from "./BrandMark";

export default function HeaderBar() {
  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <a className="nav__logo" href="#top">
          <BrandMark />
          Visual Diff
        </a>
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <a className="nav__link" href="#workspace">
              Workspace{" "}
              <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M3 4.5l3 3 3-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">Inspect</p>
                  <a href="#workspace">
                    Bounding boxes<span>Grouped via 5×5 dilation</span>
                  </a>
                  <a href="#workspace">
                    Intensity heatmap<span>Amber-to-red delta ramp</span>
                  </a>
                  <a href="#workspace">
                    Binary mask<span>Thresholded foreground</span>
                  </a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Controls</p>
                  <a href="#workspace">
                    Split curtain<span>Drag or arrow-key scrub</span>
                  </a>
                  <a href="#workspace">
                    Aspect alignment<span>Fit letterbox or Stretch</span>
                  </a>
                  <a href="#workspace">
                    Export PNG<span>Download active diff layer</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#features">
              Features
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#pipeline">
              Pipeline
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#faq">
              Questions
            </a>
          </div>
        </nav>
        <div className="nav__actions">
          <a
            className="nav__link"
            href="https://github.com/victorbalaban/visual-diff-detector"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a className="btn btn--primary" href="#workspace">
            Compare images
          </a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M2 5h14M2 13h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
