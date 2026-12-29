// Bộ nạp chung: mô hình GLB nén Meshopt và ảnh KTX2
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { KTX2Loader } from './lib/KTX2Loader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder.module.js';
let gl, kt;
export function khoiNap(renderer) { if (!kt) { kt = new KTX2Loader().setTranscoderPath('lib/basis/').setWorkerLimit(2).detectSupport(renderer); gl = new GLTFLoader().setKTX2Loader(kt).setMeshoptDecoder(MeshoptDecoder); } }
export const napGlb = tep => gl.loadAsync(tep);
export const napAnh = async (tep, mau = false) => { const t = await kt.loadAsync(tep); t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; };
