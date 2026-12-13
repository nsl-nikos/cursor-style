import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    // requestAnimationFrame only exists when jsdom pretends to be a browser
    environmentOptions: { jsdom: { pretendToBeVisual: true } },
    setupFiles: ["./test/setup.ts"],
    testTimeout: 20000,
  },
});
