export class EffectComposer { constructor() { this.passes = []; } addPass(p) { this.passes.push(p); } render() { this.renders = (this.renders || 0) + 1; } setPixelRatio() {} setSize() {} }
export class RenderPass { constructor(s, c) { this.scene = s; this.camera = c; } }
export class UnrealBloomPass { constructor() { this.enabled = true; } }
export class ShaderPass { constructor(sh) { this.uniforms = sh.uniforms; } }
export class OutputPass {}
