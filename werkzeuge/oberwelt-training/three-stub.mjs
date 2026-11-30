export * from 'three';
import { Texture } from 'three';
export class WebGLRenderer { constructor() { this.domElement = document.createElement('canvas'); this.shadowMap = {}; this.capabilities = {}; } setPixelRatio() {} setSize() {} render() {} getPixelRatio() { return 1; } compile() {} getRenderTarget() { return null; } setRenderTarget() {} }
export class PMREMGenerator { constructor() {} fromScene() { return { texture: new Texture() }; } dispose() {} compileEquirectangularShader() {} }
