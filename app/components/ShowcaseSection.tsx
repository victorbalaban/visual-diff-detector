"use client";

import React from "react";
import NextImage from "next/image";
import { withBasePath } from "../lib/basePath";
import { FAQ_ITEMS } from "../lib/faqData";

const VIEW_MODE_CARDS = [
  {
    title: "Bounding diff boxes",
    description:
      "Morphological 5×5 dilation groups nearby pixel deltas into crisp red bounding boxes with region counts.",
    src: "/showcase/card-boxes.jpg",
    alt: "Image comparison workspace showing bounding boxes around four added desk objects",
  },
  {
    title: "Intensity diff heatmap",
    description:
      "Amber-to-red per-pixel delta ramp over a dimmed base image reveals subtle lighting and surface changes.",
    src: "/showcase/card-heatmap.jpg",
    alt: "Image comparison workspace showing an amber and red intensity heatmap overlay",
  },
  {
    title: "Binary diff mask",
    description:
      "White-on-black foreground mask after thresholding lets you check noise filtering before contour grouping.",
    src: "/showcase/card-mask.jpg",
    alt: "Image comparison workspace showing a binary white-on-black difference mask",
  },
  {
    title: "Split diff curtain",
    description:
      "Drag the divider or press Left and Right arrow keys to compare Before and After layers in place.",
    src: "/showcase/card-split.jpg",
    alt: "Image comparison workspace showing an interactive split curtain slider across Before and After images",
  },
] as const;

export default function ShowcaseSection() {
  return (
    <>
      <section className="section g2 bg-dots" id="features" aria-labelledby="features-h">
        <div className="wrap">
          <div className="group">
            <div className="section-head">
              <h2 id="features-h">
                Features for visual inspection.{" "}
                <span className="muted">Boxes, heatmaps, masks, and split curtains.</span>
              </h2>
            </div>
            <div className="grid">
              {VIEW_MODE_CARDS.slice(0, 2).map((card) => (
                <article key={card.title} className="card card--row card--open span-6">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <div className="panel panel--flush">
                    <NextImage
                      src={withBasePath(card.src)}
                      alt={card.alt}
                      width={740}
                      height={333}
                      unoptimized
                      loading="lazy"
                      className="frame__img"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="grid">
            {VIEW_MODE_CARDS.slice(2, 4).map((card) => (
              <article key={card.title} className="card card--row card--open span-6">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <div className="panel panel--flush">
                  <NextImage
                    src={withBasePath(card.src)}
                    alt={card.alt}
                    width={740}
                    height={333}
                    unoptimized
                    loading="lazy"
                    className="frame__img"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section ground-surface"
        id="pipeline"
        data-moment="iris-opens"
        data-moment-opts='{"from": "base"}'
        aria-labelledby="pipeline-h"
      >
        <div className="wrap">
          <div className="grid">
            <div className="span-5">
              <div className="section-head">
                <h2 id="pipeline-h">OpenCV.js WebAssembly pipeline</h2>
                <p>
                  Image buffers transfer to a dedicated Web Worker with zero copy, pass through
                  seven OpenCV matrix stages, and free every cv.Mat allocation in finally.
                </p>
              </div>
              <ul className="vd-pipeline-facts">
                <li>
                  <span>Noise filter</span>
                  <span>5×5 Gaussian blur</span>
                </li>
                <li>
                  <span>Region grouping</span>
                  <span>5×5 dilation + RETR_EXTERNAL</span>
                </li>
                <li>
                  <span>Minimum box area</span>
                  <span>0.5 × sensitivity^1.5 px²</span>
                </li>
                <li>
                  <span>WASM heap cleanup</span>
                  <span>Mat.delete() in finally</span>
                </li>
              </ul>
              <a
                className="link"
                href="https://github.com/victorbalaban/visual-diff-detector/blob/main/public/workers/opencv-diff.worker.js"
                target="_blank"
                rel="noopener noreferrer"
              >
                Read worker source on GitHub
              </a>
            </div>

            <div className="frame frame--split frame--lit span-6 start-7">
              <div className="stage stage--fade-br">
                <div
                  className="at-corner to-edge"
                  style={{ "--ax": "40px", "--ay": "44px" } as React.CSSProperties}
                >
                  <div className="ui ui-panel ui-code" data-ui="code">
                    <div className="ui-code__tabs">
                      <span className="ui-code__tab is-on">
                        <i className="ui-code__lang">JS</i>opencv-diff.worker.js
                      </span>
                      <span className="ui-spacer" />
                      <span className="ui-chip ui-chip--plain ui-code__chip">7 stages</span>
                    </div>
                    <pre className="ui-code__pre">
                      <code>
                        <span className="ui-code__ln" data-n="168">
                          <span className="f">cv.cvtColor</span>(beforeMat, grayBefore, cv.COLOR_RGBA2GRAY);
                        </span>
                        <span className="ui-code__ln" data-n="175">
                          <span className="f">cv.GaussianBlur</span>(grayBefore, blurredBefore, ksize, <span className="n">0</span>, <span className="n">0</span>);
                        </span>
                        <span className="ui-code__ln is-mark" data-n="180">
                          <span className="f">cv.absdiff</span>(blurredBefore, blurredAfter, diffMat);
                        </span>
                        <span className="ui-code__ln" data-n="184">
                          <span className="f">cv.threshold</span>(diffMat, thresholdedMat, sensitivity, <span className="n">255</span>, cv.THRESH_BINARY);
                        </span>
                        <span className="ui-code__ln" data-n="197">
                          <span className="f">cv.dilate</span>(thresholdedMat, dilatedMat, dilationKernel);
                        </span>
                        <span className="ui-code__ln" data-n="210">
                          <span className="f">cv.findContours</span>(dilatedMat, contours, hierarchy, cv.RETR_EXTERNAL);
                        </span>
                        <span className="ui-code__ln" data-n="212">
                          <span className="k">const</span> minArea = Math.<span className="f">pow</span>(sensitivity, <span className="n">1.5</span>) * <span className="n">0.5</span>;
                        </span>
                        <span className="ui-code__ln" data-n="280">
                          <span className="c">{"// finally: delete every cv.Mat & MatVector"}</span>
                        </span>
                      </code>
                    </pre>
                    <div className="ui-code__hint">
                      <span className="ui-dot" />
                      <span>Zero-copy ArrayBuffer transfer; WASM mats freed every run.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-dusk" id="faq" aria-labelledby="faq-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5">
              <div className="section-head">
                <h2 id="faq-h">Questions on local diffing</h2>
                <p>
                  Details on browser-only execution, image formats, sensitivity scaling, and layout
                  shifts.
                </p>
              </div>
              <a
                className="link"
                href="https://github.com/victorbalaban/visual-diff-detector/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                Report an issue on GitHub
              </a>
            </div>

            <div className="faq span-6 start-7">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="faq__item">
                  <h3>{item.question}</h3>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
