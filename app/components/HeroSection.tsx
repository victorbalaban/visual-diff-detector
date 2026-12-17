"use client";

import React from "react";
import NextImage from "next/image";
import { withBasePath } from "../lib/basePath";

interface HeroSectionProps {
  onTrySample: () => void;
}

export default function HeroSection({ onTrySample }: HeroSectionProps) {
  return (
    <section className="hero hero--collage" data-enter="" aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <h1 id="hero-h">Compare images pixel by pixel</h1>
            <p className="hero__lead">
              Drop two images or paste from clipboard. OpenCV.js 4.8.0 WebAssembly highlights changed
              regions locally in milliseconds with zero uploads.
            </p>
            <div className="btn-row">
              <a className="btn btn--primary" href="#workspace">
                Compare images
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                  <path className="m-arrow__stem" d="M1 6h8" />
                  <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                </svg>
              </a>
              <button type="button" className="btn btn--secondary" onClick={onTrySample}>
                Load sample pair
              </button>
            </div>
            <p className="hero__proof">Runs inside a Web Worker. Exports PNG.</p>
          </div>

          <div
            className="hero__art span-6 start-7"
            data-fx="gradient-mesh"
            data-fx-seed="42"
            role="img"
            aria-label="Visual Diff workspace comparing oak-desk Before and After images with bounding boxes"
          >
            <div className="ly-piece ly-piece--main vd-hero-shot" aria-hidden="true">
              <NextImage
                src={withBasePath("/showcase/hero-workspace.jpg")}
                alt=""
                width={960}
                height={432}
                unoptimized
                priority
                className="vd-hero-shot__img"
              />
            </div>

            <div
              className="ly-piece ly-piece--note ui ui-panel"
              aria-hidden="true"
              data-ly-steps="700"
            >
              <div className="vd-hero-note__head">
                <span>oak-desk sample</span>
                <span className="vd-hero-note__badge" data-step="" data-step-at="4">
                  Boxes
                </span>
              </div>
              <div className="vd-hero-note__line" data-step="">
                <span>Regions detected</span>
                <strong>6 regions</strong>
              </div>
              <div className="vd-hero-note__line" data-step="">
                <span>Changed pixels</span>
                <strong>8.08% (86,888 px)</strong>
              </div>
              <div className="vd-hero-note__line" data-step="">
                <span>Sensitivity</span>
                <strong>20% (Live)</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
