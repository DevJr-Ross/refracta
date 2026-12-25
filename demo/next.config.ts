import { wgslTurbopackRule } from "@vgpu/wgsl/next";
import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: import.meta.dirname, rules: { "*.wgsl": wgslTurbopackRule({ minify: true }) } },
};
export default config;
