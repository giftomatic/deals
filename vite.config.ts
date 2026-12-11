import basicSsl from "@vitejs/plugin-basic-ssl";
import { defineConfig } from "vitest/config";

const ENTRY = "src/main.ts";

export default defineConfig({
  // Serves the dev page over HTTPS with a self-signed certificate. The embed
  // page only allows HTTPS pages to frame it (`frame-ancestors 'self' https:`).
  plugins: [basicSsl()],

  // Exposes GIFTOMATIC_DEALS_ENDPOINT on import.meta.env, next to Vite's default VITE_ vars.
  envPrefix: ["VITE_", "GIFTOMATIC_DEALS_ENDPOINT"],

  environments: {
    // ES module build, for consumers that import the package with their own
    // bundler. It is not minified, as the consumer's bundler does that.
    esm: {
      consumer: "client",
      build: {
        minify: false,
        rolldownOptions: {
          input: ENTRY,
          // Keeps the exports, so consumers can extend GiftomaticDeals.
          preserveEntrySignatures: "strict",
          output: {
            format: "es",
            entryFileNames: "giftomatic-deals.esm.js",
          },
        },
      },
    },

    // Single file build for a classic `<script>` tag, e.g. loaded from a CDN.
    // The IIFE keeps all variables out of the host page's global scope.
    browser: {
      consumer: "client",
      build: {
        emptyOutDir: false, // Built after esm, which clears dist
        // it's directly loaded as-is, so make sure it supports enough browsers.
        target: ["es2017", "chrome67", "edge79", "firefox63", "safari12"],
        minify: true,
        rolldownOptions: {
          input: ENTRY,
          output: {
            format: "iife",
            entryFileNames: "giftomatic-deals.browser.js",
          },
        },
      },
    },
  },
  // Makes `vite build` build these environments, in this order. Vite's
  // implicit default `client` environment is left out on purpose, so
  // index.html is never built.
  builder: {
    async buildApp(builder) {
      await builder.build(builder.environments.esm!);
      await builder.build(builder.environments.browser!);
    },
  },

  test: {
    include: ["src/**/*.test.ts"],
    environment: "happy-dom",
    environmentOptions: {
      happyDOM: {
        settings: {
          // Iframes get a contentWindow (the height listener checks the
          // message source against it), but never navigate to their URL, so
          // tests don't load the embed page over the network.
          enableIframePageLoading: true,
          navigation: { disableChildFrameNavigation: true },
        },
      },
    },
  },
});
