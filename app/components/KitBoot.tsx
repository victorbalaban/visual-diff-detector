"use client";

import { useEffect } from "react";
import { withBasePath } from "../lib/basePath";

export default function KitBoot() {
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const urls = [
        withBasePath("/assets/system.js"),
        withBasePath("/assets/motion/motion.js"),
        withBasePath("/assets/layout/layout.js"),
      ];

      for (const url of urls) {
        if (cancelled) return;
        try {
          await import(/* webpackIgnore: true */ url);
        } catch (err) {
          console.warn("kit-boot:", url, err);
        }
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
