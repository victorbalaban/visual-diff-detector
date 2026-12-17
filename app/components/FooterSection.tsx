"use client";

import React from "react";
import BrandMark from "./BrandMark";
import { withBasePath } from "../lib/basePath";

export default function FooterSection() {
  return (
    <footer className="footer closing footer--dark" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Compare images locally</h2>
              <p className="t-lead">
                Zero uploads, zero tracking, MIT-licensed OpenCV.js WebAssembly.
              </p>
            </div>
            <a className="btn btn--primary" href="#workspace">
              Compare images
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </a>
          </div>
          <p className="close__word" aria-hidden="true">
            Visual Diff
          </p>
        </div>

        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top">
                <BrandMark />
                Visual Diff
              </a>
              <p className="footer__lede">Pixel-level image comparison in WebAssembly.</p>
            </div>
            <div className="span-2 footer__col">
              <h3>Workspace</h3>
              <ul>
                <li>
                  <a href="#workspace">Compare images</a>
                </li>
                <li>
                  <a href="#workspace">Sensitivity slider</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Features</h3>
              <ul>
                <li>
                  <a href="#features">Four diff modes</a>
                </li>
                <li>
                  <a href="#features">Aspect alignment</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Pipeline</h3>
              <ul>
                <li>
                  <a href="#pipeline">WASM worker</a>
                </li>
                <li>
                  <a href="#pipeline">Supported formats</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Project</h3>
              <ul>
                <li>
                  <a href="#faq">Questions</a>
                </li>
                <li>
                  <a
                    href="https://github.com/victorbalaban/visual-diff-detector"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__legal">
            <span>
              &copy; 2026 Visual Diff &nbsp;{" "}
              <a
                href="https://github.com/victorbalaban/visual-diff-detector/blob/main/LICENSE"
                target="_blank"
                rel="noopener noreferrer"
              >
                MIT License
              </a>{" "}
              &nbsp; <a href={withBasePath("/llms.txt")}>llms.txt</a>
            </span>
            <span>OpenCV.js 4.8.0 WebAssembly</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
