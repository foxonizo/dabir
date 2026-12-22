import { defineConfig as defineVitestConfig } from "vitest/config";

export default defineVitestConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
