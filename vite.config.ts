import { defineConfig } from "vite";
import { markStill } from "./src/lib/brand";

export default defineConfig({
  base: "./",
  plugins: [
    {
      // The launch overlay's first frame is in index.html, so it is painted with the page's first
      // frame; its drawing is generated from the mark (src/lib/brand.ts), not copied by hand.
      name: "belun-launch-mark",
      transformIndexHtml: (html) => html.replace("<!-- launch-mark -->", markStill(120)),
    },
  ],
  build: {
    outDir: "dist",
    target: "es2022",
    sourcemap: false,
  },
});
