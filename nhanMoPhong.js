// Nhãn mô phỏng cố định trong cảnh: bảng đầu giường và bảng chân giường. Chữ nằm trong texture, không có công tắc tắt.
import * as THREE from 'three';
export const CAU = ['Hình ảnh mô phỏng phục vụ đào tạo, không phải người bệnh thật.', 'Simulated image for training purposes, not a real patient.'];
function bang(rong, cao, dong) {
  const W = 1536, H = Math.round(W * cao / rong), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const ve = () => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#0b4a4f'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14); g.fillStyle = '#0b2d32'; g.textAlign = 'center'; g.textBaseline = 'middle';
    dong.forEach((d, i) => { let px = H * (i ? .3 : .34); const f = () => g.font = `700 ${px}px BVP,BVPV,"Segoe UI",sans-serif`; f(); while (g.measureText(d).width > W - 90) { px *= .96; f(); } g.fillText(d, W / 2, H * (i ? .72 : .32)); });
  };
  ve(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; document.fonts?.ready.then(() => { ve(); t.needsUpdate = true; });
  const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.BoxGeometry(rong + .02, cao + .02, .012), new THREE.MeshStandardMaterial({ color: '#0b4a4f', roughness: .6 }))); const n = new THREE.Mesh(new THREE.PlaneGeometry(rong, cao), new THREE.MeshBasicMaterial({ map: t })); n.position.z = .0066; m.add(n); return m;
}
export function ganNhan(giuong, nang = 0, lech = 0) {
  const dau = bang(.54, .16, ['BỆNH NHÂN ẢO', 'VIRTUAL PATIENT']); dau.position.set(lech, 1.33 + nang, -.87); giuong.add(dau);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .3, 8), new THREE.MeshStandardMaterial({ color: '#e8e7e0', roughness: .4 })); c.position.set(lech + s * .2, 1.12 + nang / 2, -.878); c.scale.y = 1 + nang / .3; giuong.add(c); }
  const chan = bang(.80, .115, CAU); chan.position.set(0, .475, .885); giuong.add(chan); return { dau, chan };
}
