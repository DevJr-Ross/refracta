import type { Capabilities } from "./level";

async function hasWebGPU(): Promise<boolean> {
  try {
    const adapter = await navigator.gpu?.requestAdapter();
    return Boolean(adapter) && !adapter!.info?.isFallbackAdapter;
  } catch {
    return false;
  }
}

/** Software rendering: it announces WebGL2 but blocks the page. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function hasWebGL2(allowSoftware: boolean): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return allowSoftware || !SOFTWARE.test(renderer);
  } catch {
    return false;
  }
}

export async function detect(allowSoftware = false): Promise<Capabilities> {
  const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  return { webgpu: await hasWebGPU(), webgl2: hasWebGL2(allowSoftware), cores: navigator.hardwareConcurrency || 1, memory: deviceMemory };
}
