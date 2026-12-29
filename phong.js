// Ánh sáng và vật liệu phòng: ánh sáng môi trường từ ảnh phòng bệnh (Poly Haven, CC0), một đèn chính, bóng nung sẵn bằng Blender.
import * as THREE from 'three';
import { napGlb, napAnh } from './nap.js';
const PI = Math.PI;
// bảng đo tốc độ, chỉ hiện khi địa chỉ có &fps: số hình/giây trung bình và thấp nhất trong 10 giây gần nhất, số lệnh vẽ, số tam giác
function demHinh(renderer, scene) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(.8, .2), new THREE.MeshBasicMaterial({ map: t })); m.position.set(-1.52, 2.32, -2.3); m.rotation.y = .55; scene.add(m);
  let t0 = 0, n = 0; const ds = [], cu = scene.onAfterRender; scene.onAfterRender = (...a) => { cu?.(...a); const s = performance.now(); if (!t0) { t0 = s; return; } n++; if (s - t0 < 1000) return; const f = n * 1000 / (s - t0); t0 = s; n = 0; ds.push(f); if (ds.length > 10) ds.shift(); const i = renderer.info.render; g.fillStyle = '#062a2d'; g.fillRect(0, 0, 512, 128); g.fillStyle = f >= 71 ? '#5fe08a' : f >= 60 ? '#ffd45e' : '#ff7b68'; g.font = '700 54px sans-serif'; g.fillText(`${f.toFixed(0)} hình/giây`, 20, 58); g.fillStyle = '#fff'; g.font = '500 28px sans-serif'; g.fillText(`thấp nhất ${Math.min(...ds).toFixed(0)} | ${i.calls} lệnh | ${(i.triangles / 1000).toFixed(0)}k tam giác`, 20, 106); t.needsUpdate = true; };
}
export async function lamPhong(renderer, scene, bed, goc = 'mohinh/') {
  const bong = async (t, k = 0) => { const x = await napAnh(goc + t + '.ktx2'); x.channel = k; return x; };
  const [mt, g, bG, bS, bT, tS, tT, tL, tR, vai] = await Promise.all([fetch(goc + 'moiTruong.bin').then(r => r.arrayBuffer()), napGlb(goc + 'giuong.glb'), bong('bongGiuong', 1), bong('bongSan'), bong('bongTran'), bong('bongTuongSau'), bong('bongTuongTruoc'), bong('bongTuongTrai'), bong('bongTuongPhai'), napAnh(goc + 'vaiNen.ktx2')]);
  // ánh sáng môi trường
  const e = new THREE.DataTexture(new Uint16Array(mt), 128, 64, THREE.RGBAFormat, THREE.HalfFloatType); e.mapping = THREE.EquirectangularReflectionMapping; e.minFilter = e.magFilter = THREE.LinearFilter; e.colorSpace = THREE.LinearSRGBColorSpace; e.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(e).texture; pm.dispose(); scene.environmentIntensity = .62; e.dispose();
  scene.traverse(o => { if (o.isHemisphereLight) { o.intensity = .55; o.groundColor.set('#b9b2a6'); } if (o.isDirectionalLight) { o.intensity = 1.35; o.position.set(1.6, 3.4, .6); } });
  // sàn, tường, trần: nhân với bóng nung
  const ten = o => o.material.map?.image?.src?.split('/').pop() || o.material.map?.source?.data?.src?.split('/').pop() || '';
  const TUONG = { 'wallback.jpg': tS, 'walldoor.jpg': tT, 'wallleft.jpg': tL, 'wallright.jpg': tR };
  scene.traverse(o => {
    if (!o.isMesh || !o.geometry.parameters) return; const p = o.geometry.parameters, m = o.material;
    if (TUONG[ten(o)]) { m.lightMap = TUONG[ten(o)]; m.lightMapIntensity = PI * 1.04; m.needsUpdate = true; }
    else if (ten(o) === 'floor.jpg') { m.aoMap = bS; m.aoMapIntensity = 1; m.roughness = .38; m.envMapIntensity = 1.25; m.needsUpdate = true; }
    else if (p.width > 5 && p.height > 5 && !m.map) { o.material = m.clone(); o.material.lightMap = bT; o.material.lightMapIntensity = PI * 1.06; }
    else if (m.isMeshBasicMaterial && m.map?.isCanvasTexture && m.map.image.width === 128 && o.position.y < .01) o.visible = false; // vệt bóng tròn cũ
  });
  // nệm, chăn, gối mới thay ba khối hộp cũ
  bed.updateWorldMatrix(true, true); const B = new THREE.Box3(), c = new THREE.Vector3();
  bed.traverse(o => { if (!o.isMesh || o.userData.t || o.material.map || o.layers.mask !== 1) return; const h = '#' + o.material.color.getHexString(); if (!['#bcd3ea', '#ffffff', '#f7f8f8'].includes(h)) return; B.setFromObject(o).getCenter(c); if (Math.abs(c.x) < .1 && c.y > .55 && c.y < 1.15) o.userData.an = true; });
  vai.wrapS = vai.wrapT = THREE.RepeatWrapping; vai.needsUpdate = true;
  g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material; m.normalMap = vai; m.normalScale.set(.55, .55); m.roughness = .92; m.metalness = 0; m.aoMap = bG; m.aoMapIntensity = 1; m.side = THREE.DoubleSide; o.userData.giu = true; });
  bed.add(g.scene);
  // kính: chọn 72 hình/giây, giảm nét ở rìa mắt nhìn để nhẹ máy
  renderer.xr.setFoveation(.8); renderer.xr.addEventListener('sessionstart', () => { const s = renderer.xr.getSession(); if ([...(s?.supportedFrameRates || [])].includes(72)) s.updateTargetFrameRate(72).catch(() => { }); });
  if (new URLSearchParams(location.search).has('fps')) demHinh(renderer, scene);
  return { giuong: g.scene, bG };
}
