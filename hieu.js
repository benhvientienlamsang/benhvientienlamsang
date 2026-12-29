// Nhãn hiệu DrHuy gắn trên dụng cụ, tủ, xe; và biển tên bệnh viện có logo DNC cho các phòng VR.
import * as THREE from 'three';
const F = 'BVP,BVPV,"Segoe UI",sans-serif', anh = (c, ve) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ve(); document.fonts?.ready.then(() => { ve(); t.needsUpdate = true; }); return t; };
export function nhanHieu(rong = .14, { mau = '#0b4a4f', nen = null } = {}) { // rong: bề ngang tính bằng mét
  const c = document.createElement('canvas'); c.width = 512; c.height = 150; const g = c.getContext('2d');
  const t = anh(c, () => { g.clearRect(0, 0, 512, 150); if (nen) { g.fillStyle = nen; g.beginPath(); g.roundRect(4, 4, 504, 142, 30); g.fill(); } g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 108px ${F}`; g.fillText('DrHuy', 256, 80); });
  return new THREE.Mesh(new THREE.PlaneGeometry(rong, rong * 150 / 512), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
}
export function bienTen(rong = 1.7, chu = 'BỆNH VIỆN TIỀN LÂM SÀNG') {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 520; const g = c.getContext('2d'), im = new Image(); let t;
  const ve = () => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, 1400, 520, 28); g.fill(); let px = 130; do g.font = `700 ${px -= 2}px ${F}`; while (g.measureText(chu).width > 1320); g.fillStyle = '#0a7d33'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(chu, 700, 480); if (im.complete && im.width) { const h = 340, w = h * im.width / im.height; g.drawImage(im, 700 - w / 2, 18, w, h); } };
  t = anh(c, ve); im.onload = () => { ve(); t.needsUpdate = true; }; im.src = 'img/logo.png';
  return new THREE.Mesh(new THREE.PlaneGeometry(rong, rong * 520 / 1400), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}
export const gan = (cha, o, p, r = [0, 0, 0]) => { o.position.set(...p); o.rotation.set(...r); cha.add(o); return o; };
