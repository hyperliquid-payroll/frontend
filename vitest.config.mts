import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  // tsconfig.json sets "jsx": "preserve" for Next's own compiler; override
  // it here so esbuild emits React.createElement calls for Vitest.
  esbuild: {
    jsx: "automatic",
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    // Without this, a vi.fn()'s call history (counts/args) carries over
    // between tests in the same file, which silently corrupts any
    // toHaveBeenCalledTimes assertion in a later test.
    clearMocks: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
