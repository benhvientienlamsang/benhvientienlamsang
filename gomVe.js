// Gom mọi khối một màu trong cảnh vào vài lệnh vẽ chung. Vật gốc vẫn còn nguyên để ẩn, hiện, di chuyển và bấm; ở đây chỉ vẽ thay chúng.
import * as THREE from 'three';
const LOP_AN = 6, nac = v => Math.round(v * 5) / 5;
function sachHinh(g) { // cùng một kiểu dữ liệu: vị trí, pháp tuyến, chỉ số
  const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position.isInterleavedBufferAttribute ? g.attributes.position.clone() : g.attributes.position); if (!g.attributes.normal) { g = g.clone(); g.computeVertexNormals(); } o.setAttribute('normal', g.attributes.normal);
  if (g.index) o.setIndex(g.index); else { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; o.setIndex(new THREE.BufferAttribute(a, 1)); } return o;
}
export function gomVe(scene, bo = [], suaVatLieu) {
  const nhom = new Map(), boQua = new Set(bo);
  (function di(o) {
    if (boQua.has(o) || o.isCamera) return; const m = o.material;
    if (o.isMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.userData.t && !Array.isArray(m) && (m.isMeshStandardMaterial || m.isMeshBasicMaterial) && !m.map && !m.normalMap && !m.lightMap && !m.aoMap && m.opacity > .02 && m.depthTest && o.layers.mask === 1 && o.geometry.attributes.position?.count > 3) {
      const k = [m.type, m.transparent, m.transparent ? m.opacity : 1, m.isMeshStandardMaterial ? nac(m.roughness) : 0, m.metalness || 0, m.side, m.depthWrite].join('|'); if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(o);
    }
    for (const c of o.children) di(c);
  })(scene);
  const vat = [], lo = []; scene.updateMatrixWorld(true);
  for (const ds of nhom.values()) {
    const hinh = new Map(); let dinh = 0, chiSo = 0; for (const o of ds) if (!hinh.has(o.geometry)) { const g = sachHinh(o.geometry); hinh.set(o.geometry, { g }); dinh += g.attributes.position.count; chiSo += g.index.count; }
    const m = ds[0].material.clone(); m.color.set('#ffffff'); if (m.isMeshStandardMaterial) m.roughness = nac(m.roughness); suaVatLieu?.(m);
    const b = new THREE.BatchedMesh(ds.length, dinh, chiSo, m); b.sortObjects = m.transparent; b.frustumCulled = false; b.name = 'gom'; for (const h of hinh.values()) h.id = b.addGeometry(h.g);
    for (const o of ds) { const id = b.addInstance(hinh.get(o.geometry).id); b.setMatrixAt(id, o.matrixWorld); b.setColorAt(id, o.material.color); b.setVisibleAt(id, false); o.layers.set(LOP_AN); o.userData.gom = true; vat.push({ o, b, id, hien: false, mau: o.material.color.getHex(), m: o.matrixWorld.clone() }); }
    scene.add(b); lo.push(b);
  }
  const hienThat = o => { if (o.userData.an) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const dongBo = () => { for (const v of vat) {
    const h = v.o.parent ? hienThat(v.o) : false; if (h !== v.hien) v.b.setVisibleAt(v.id, v.hien = h); if (!h) continue;
    if (!v.m.equals(v.o.matrixWorld)) { v.m.copy(v.o.matrixWorld); v.b.setMatrixAt(v.id, v.m); } const c = v.o.material.color.getHex(); if (c !== v.mau) { v.mau = c; v.b.setColorAt(v.id, v.o.material.color); }
  } };
  const cu = scene.onBeforeRender; scene.onBeforeRender = (...a) => { cu?.(...a); dongBo(); }; dongBo(); return { lo, soVat: vat.length };
}
