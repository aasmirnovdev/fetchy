import { defineConfig } from "tsup";

export default defineConfig({
  entry: ['src/index.js'],
  splitting: false,
  sourcemap: true,
  clean: true,
  dts: false,
  format: ['esm', 'cjs'],
})