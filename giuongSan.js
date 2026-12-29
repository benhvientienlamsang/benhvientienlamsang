// Nệm và gối giường Sản: uốn theo góc nâng đầu giường, lún nhẹ và sẫm dưới người nằm
import * as THREE from 'three';
const VONG = 32, DOC = 72, DAU = -1.13, CUOI = .955, RONG = .432, DAY = .06, GAP = -.20, CUNG = .30; // mét, gốc ở tâm giường
const mu = x => Math.sign(x) * Math.abs(x) ** .32, bac = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
export function taoGiuongSan(bedS, vai, goiMau) {
  const nhom = new THREE.Group(); nhom.position.set(bedS.position.x, .635, bedS.position.z);
  bedS.traverse(o => { if (o.isMesh && !o.userData.t && !o.material.map && ['bcd3ea', 'ffffff', 'f7f8f8'].includes(o.material.color.getHexString())) { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()); if (Math.abs(c.x) < .1 && c.y > .5 && c.y < 1.3) o.userData.an = true; } });
  const n = (VONG + 1) * (DOC + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), mau = new Float32Array(n * 3), ix = [], goc = [];
  for (let i = 0; i <= DOC; i++) { const v = i / DOC, s = DAU + (CUOI - DAU) * v, mep = Math.min(1, Math.min(v, 1 - v) * DOC / 2.2), thu = Math.sqrt(1 - (1 - mep) ** 2);
    for (let j = 0; j <= VONG; j++) { const a = j / VONG * Math.PI * 2, x = RONG * mu(Math.cos(a)) * (.985 + .015 * thu), y = DAY * mu(Math.sin(a)) * thu, k = i * (VONG + 1) + j, tren = y > 0 ? 1 : 0, than = Math.exp(-((x / .23) ** 4)) * bac((s + .98) / .2) * bac((.86 - s) / .3);
      goc.push([x, y - tren * (.026 * than + .004 * Math.sin(s * 23 + x * 9) * Math.sin(x * 17)), s]); uv[k * 2] = (x + (tren ? 0 : 1)) * 1.6; uv[k * 2 + 1] = s * 1.6; const c = 1 - tren * .34 * than; mau.set([c, c, c * 1.005], k * 3); } }
  for (let i = 0; i < DOC; i++) for (let j = 0; j < VONG; j++) { const a = i * (VONG + 1) + j, b = a + VONG + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(mau, 3)); g.setIndex(ix);
  const m = new THREE.MeshStandardMaterial({ color: '#dfe9f1', vertexColors: true, roughness: .92, normalMap: vai }); m.normalScale.set(.55, .55); const nem = new THREE.Mesh(g, m); nem.frustumCulled = false; nhom.add(nem);
  // gối lấy từ giường ca Nhi, đặt lại theo lưng giường
  const goi = new THREE.Mesh(goiMau.geometry.clone(), goiMau.material.clone()); goi.material.aoMap = null; goi.geometry.computeBoundingBox(); const giua = goi.geometry.boundingBox.getCenter(new THREE.Vector3()); goi.geometry.translate(-giua.x, -giua.y, -giua.z);
  const nghieng = new THREE.Group(); goi.rotation.x = -.5; nghieng.add(goi); nhom.add(nghieng); bedS.parent.add(nhom);
  // điểm trên trục nệm cách tâm giường s mét, khi đầu giường nâng góc r
  const tai = (s, r) => { const d0 = GAP + CUNG / 2; if (s >= d0) return [0, s, 0]; const d = d0 - s, t = Math.min(d, CUNG), a = r * t / CUNG; let y, z; if (r < 1e-4) { y = 0; z = d0 - t; } else { const R = CUNG / r; y = R * (1 - Math.cos(a)); z = d0 - R * Math.sin(a); } if (d > CUNG) { y += (d - CUNG) * Math.sin(r); z -= (d - CUNG) * Math.cos(r); } return [y, z, a]; };
  let cu = -9; const dat = r => { if (Math.abs(r - cu) < 1e-4) return; cu = r;
    goc.forEach(([x, y, s], k) => { const [cy, cz, a] = tai(s, r); pos[k * 3] = x; pos[k * 3 + 1] = cy + y * Math.cos(a); pos[k * 3 + 2] = cz + y * Math.sin(a); });
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const [y, z, a] = tai(API.goiS, r), h = DAY + API.goiCao; nghieng.position.set(0, y + h * Math.cos(a), z + h * Math.sin(a)); nghieng.rotation.x = a; };
  const API = { nhom, goi, nem, tai, dat, goiS: -.775, goiCao: .045, datLai: () => { const r = cu; cu = -9; dat(r); }, matNem: .635 + DAY - .040 }; return API;
}
