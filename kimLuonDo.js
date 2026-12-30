// Dụng cụ của bài lấy máu, đặt kim luồn, truyền dịch. Mọi dụng cụ tự dựng bằng khối cơ bản.
// Quy ước: gốc tọa độ là đầu làm việc (mũi kim, đầu ống), thân chạy về +z, mặt vát kim hướng +y.
import * as THREE from 'three';
const PI = Math.PI;
export const son = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
export const khoi = (cha, g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, typeof m === 'string' ? son(m) : m); o.position.set(...p); o.rotation.set(...r); cha.add(o); return o; };
const tru = (r, L, n = 12, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, L, n); g.rotateX(PI / 2); g.translate(0, 0, L / 2); return g; }; // trụ nằm dọc +z, bắt đầu từ gốc
const thep = son('#c9ced2', { metalness: .8, roughness: .3 }), trong = (c = '#eaf4f6', o = .35) => son(c, { transparent: true, opacity: o, roughness: .15 }), mau = () => son('#8e1220', { roughness: .35 });
const F = 'BVP,BVPV,"Segoe UI",sans-serif';
export function nhanChu(w, h, dong, { nen = '#fbfaf6', chu = '#0b2d32', vien = '#0b4a4f', px = 512 } = {}) { // tấm nhãn có chữ; dong: mảng [chữ, cỡ, đậm]
  const c = document.createElement('canvas'); c.width = px; c.height = Math.max(16, Math.round(px * h / w)); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }));
  o.userData.ve = d => { const W = c.width, H = c.height; g.fillStyle = nen; g.fillRect(0, 0, W, H); if (vien) { g.strokeStyle = vien; g.lineWidth = Math.max(3, W / 120); g.strokeRect(2, 2, W - 4, H - 4); } g.fillStyle = chu; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = d.length; d.forEach(([s, co = 1, dam], i) => { let p = H / (n + .4) * .78 * co; do g.font = `${dam ? 700 : 500} ${p}px ${F}`; while (g.measureText(s).width > W * .92 && (p -= 2) > 8); g.fillText(s, W / 2, H * (i + .5 + .2) / (n + .4)); }); t.needsUpdate = true; };
  o.userData.ve(dong); document.fonts?.ready.then(() => o.userData.ve(dong)); return o;
}
// kim thép: thân từ gốc về +z, đầu vát
const kim = (cha, r, L, z = 0) => khoi(cha, tru(r, L, 8, r * .25), thep, [0, 0, z]);

export function bomTiem(ml = 10, coKim = true, dich = null) { // bơm tiêm; pit: 0 đến 1
  const g = new THREE.Group(), R = ml > 6 ? .0078 : .0062, L = .062, z0 = coKim ? .034 : .008;
  if (coKim) { kim(g, .00042, .032); khoi(g, tru(.0028, .012, 10, .0018), '#3d8f5a', [0, 0, .024]); } else khoi(g, tru(.0022, .008, 10), '#dfe7ea', [0, 0, 0]);
  khoi(g, tru(R, L, 16), trong(), [0, 0, z0]); khoi(g, new THREE.BoxGeometry(R * 3.6, .0016, R * 1.6), '#dfe7ea', [0, 0, z0 + L]).rotation.x = PI / 2;
  const ruot = khoi(g, tru(R * .86, 1, 12), dich ? son(dich, { transparent: true, opacity: .55 }) : mau(), [0, 0, z0 + .001]); ruot.scale.z = .0001;
  const pit = new THREE.Group(); g.add(pit); khoi(pit, tru(R * .9, .004, 12), '#2c3236', [0, 0, 0]); khoi(pit, tru(.0018, L + .012, 8), '#dfe7ea', [0, 0, .004]); khoi(pit, tru(R * 1.3, .002, 14), '#dfe7ea', [0, 0, L + .016]);
  const dat = v => { pit.position.z = z0 + .002 + v * (L - .008); ruot.scale.z = Math.max(.0001, v * (L - .008)); ruot.visible = v > .005; }; dat(dich ? .62 : 0);
  return Object.assign(g, { dat, pit: v => z0 + L + .018 + v * (L - .008), dauSau: z0 + L, lamMau: () => { ruot.material = mau(); } });
}
export function holder() { // kim hai đầu vặn sẵn vào giá đỡ ống chân không
  const g = new THREE.Group(); kim(g, .00042, .03); khoi(g, tru(.003, .01, 10, .002), '#d9b13a', [0, 0, .024]); khoi(g, tru(.0095, .05, 18), trong('#f2f6f1', .4), [0, 0, .034]); khoi(g, new THREE.TorusGeometry(.0105, .0014, 6, 18), '#e8ece9', [0, 0, .084]);
  return Object.assign(g, { ong: .04 }); // ống nghiệm cắm vào từ phía sau, nắp ở z = .04
}
export const ONG = { // chất phụ gia in trên nhãn; màu nắp chỉ để dễ nhìn, không dùng để nhận diện
  cayMau: ['BLOOD CULTURE', 'Aerobic bottle', '#c9ced2'], citrat: ['SODIUM CITRATE 3.2%', 'Coagulation', '#7fb7e6'], huyetThanh: ['SERUM', 'Clot activator', '#d94b3f'], heparin: ['LITHIUM HEPARIN', 'Plasma', '#4fa05a'], edta: ['K2 EDTA', 'Hematology', '#9a63c4'], naf: ['SODIUM FLUORIDE', 'Glucose', '#9aa3a8'],
};
export const THU_TU_ONG = ['cayMau', 'citrat', 'huyetThanh', 'heparin', 'edta', 'naf'];
export function ongNghiem(loai, han) { // gốc ở nắp, thân về +z
  const g = new THREE.Group(), [ten, phu, mauNap] = ONG[loai]; khoi(g, tru(.0085, .014, 14), mauNap); khoi(g, tru(.0064, .07, 14), trong('#f6fbfb', .32), [0, 0, .012]); khoi(g, new THREE.SphereGeometry(.0064, 12, 8), trong('#f6fbfb', .32), [0, 0, .082]);
  const m = khoi(g, tru(.0056, 1, 12), mau(), [0, 0, .083]); m.rotation.y = PI; m.scale.z = .0001; m.visible = false;
  const n = nhanChu(.05, .017, [[ten, 1.15, 1], [`${phu} · EXP ${han}`, .9]], { px: 256 }); n.position.set(0, .0069, .046); n.rotation.set(-PI / 2, 0, PI / 2); g.add(n);
  const nb = nhanChu(.034, .017, [['']], { px: 256 }); nb.position.set(0, -.0069, .05); nb.rotation.set(PI / 2, 0, PI / 2); nb.visible = false; g.add(nb);
  return Object.assign(g, { day: v => { m.visible = v > .01; m.scale.z = Math.max(.0001, v * .05); }, danNhan: d => { nb.userData.ve(d); nb.visible = true; } });
}
export function kimLuon(co) { // kim luồn: nòng thép và ống nhựa (catheter) tách được
  const mauCo = { 18: '#3f9a52', 20: '#e77fa8', 22: '#3a6fc4' }[co], r = { 18: .00065, 20: .00055, 22: .00045 }[co], g = new THREE.Group(), nong = new THREE.Group(), ong = new THREE.Group(); g.add(nong, ong);
  kim(nong, r * .7, .04); const buong = khoi(nong, tru(.003, .022, 10), trong('#f4f7f7', .45), [0, 0, .046]); const mb = khoi(nong, tru(.0024, .02, 8), mau(), [0, 0, .047]); mb.visible = false; khoi(nong, tru(.0036, .004, 10), '#f1f1ee', [0, 0, .068]);
  khoi(ong, tru(r, .03, 8, r * .8), trong('#ffe9c9', .75), [0, 0, .0016]); khoi(ong, tru(.0032, .014, 12, .0022), mauCo, [0, 0, .0316]); khoi(ong, new THREE.BoxGeometry(.016, .0012, .008), mauCo, [0, -.002, .037]);
  return Object.assign(g, { nong, ong, co, mauBao: v => { mb.visible = v; }, coong: .0316, buong });
}
export function nutChan() { const g = new THREE.Group(); khoi(g, tru(.0034, .012, 14), '#f3d04a'); khoi(g, tru(.0042, .004, 14), '#e9eef0', [0, 0, .012]); const gan = son('#d9b32e'); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; khoi(g, new THREE.BoxGeometry(.0011, .0009, .008), gan, [Math.cos(a) * .0035, Math.sin(a) * .0035, .006], [0, 0, a + PI / 2]); } khoi(g, new THREE.BoxGeometry(.0013, .0012, .004), '#0b4a4f', [0, .0043, .014]); return g; } // gân dọc và vạch xanh để thấy nút đang xoay
export function garo() { const g = new THREE.Group(); khoi(g, new THREE.TorusGeometry(.02, .004, 6, 20), '#c9743a', [0, 0, .02], [0, PI / 2, 0]).scale.set(1, .5, 1); khoi(g, new THREE.BoxGeometry(.012, .004, .06), '#c9743a', [0, 0, .06]); return g; }
export function vongGaro(R) { const g = new THREE.Group(), t = khoi(g, new THREE.TorusGeometry(1, .0045, 8, 28), '#c9743a'); t.scale.set(R, R, 1); khoi(g, new THREE.BoxGeometry(.03, .004, .012), '#c9743a', [R + .012, .006, 0], [0, 0, .5]); return g; }
export function bongCon() { const g = new THREE.Group(); khoi(g, new THREE.SphereGeometry(.009, 12, 8), '#fdfdfb'); khoi(g, tru(.0012, .1, 6), thep, [0, .002, .006]); return g; }
export function gac() { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(.035, .005, .035), '#fbfbf7', [0, 0, .01]); return g; }
export function bangTrong() { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(.05, .0008, .06), trong('#ffffff', .4), [0, 0, .02]); for (const [w, d, x, z] of [[.05, .004, 0, -.008], [.004, .06, -.023, .02], [.004, .06, .023, .02]]) khoi(g, new THREE.BoxGeometry(w, .0011, d), '#ffffff', [x, .0002, z]); khoi(g, new THREE.BoxGeometry(.05, .0009, .012), '#f7f4ea', [0, 0, .055]); const n = nhanChu(.046, .011, [['']], { px: 256, vien: null }); n.position.set(0, .0012, .055); n.rotation.x = -PI / 2; n.visible = false; g.add(n); return Object.assign(g, { ghi: s => { n.userData.ve([[s, 1.4, 1]]); n.visible = true; } }); }
export function but() { const g = new THREE.Group(); khoi(g, tru(.004, .12, 10, .0012), '#22495e'); return g; }
export function cuonNhan(ten, ns) { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(.07, .003, .04), '#f4f1e4', [0, 0, .02]); const n = nhanChu(.066, .036, [[ten, 1.1, 1], [ns, 1]], { px: 384 }); n.position.set(0, .002, .02); n.rotation.x = -PI / 2; g.add(n); return g; }
export function chaiDich(dong) { // túi dịch treo: gốc ở lỗ treo, thân xuống -y
  const g = new THREE.Group(); const tui = khoi(g, new THREE.BoxGeometry(.11, .19, .035), son('#ffffff', { transparent: true, opacity: .98, roughness: .45, emissive: '#ffffff', emissiveIntensity: .3 }), [0, -.115, 0]); khoi(g, new THREE.BoxGeometry(.03, .02, .006), '#e9eef0', [0, -.01, 0]); khoi(g, new THREE.CylinderGeometry(.007, .007, .03, 10), '#cfd8dc', [0, -.225, 0]);
  const n = nhanChu(.1, .09, dong, { px: 512 }); n.position.set(0, -.11, .0185); g.add(n); const nuoc = khoi(g, new THREE.BoxGeometry(.104, .18, .03), son('#cfe6f2', { transparent: true, opacity: .35 }), [0, -.118, 0]);
  return Object.assign(g, { cong: new THREE.Vector3(0, -.24, 0), nuoc, tui });
}
export function hop(w, h, d, mauHop, chu, mauChu = '#fff') { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(w, h, d), mauHop, [0, h / 2, 0]); const n = nhanChu(w * .92, h * .5, chu, { nen: mauHop, chu: mauChu, vien: null, px: 384 }); n.position.set(0, h * .5, d / 2 + .001); g.add(n); return g; }
export function hopHo(w, h, d, mauHop, chu, mauChu = '#fff', { tui = null, khe = 0 } = {}) { // hộp có miệng mở: bốn vách, đáy, vành miệng, lòng tối; tui: màu túi lót; khe: nắp chừa miệng tròn (hộp sắc nhọn)
  const g = new THREE.Group(), v = .004, m = son(mauHop, { side: THREE.DoubleSide }), toi = new THREE.MeshBasicMaterial({ color: '#11191b' });
  khoi(g, new THREE.BoxGeometry(w, h, v), m, [0, h / 2, d / 2]); khoi(g, new THREE.BoxGeometry(w, h, v), m, [0, h / 2, -d / 2]); khoi(g, new THREE.BoxGeometry(v, h, d), m, [w / 2, h / 2, 0]); khoi(g, new THREE.BoxGeometry(v, h, d), m, [-w / 2, h / 2, 0]); khoi(g, new THREE.PlaneGeometry(w, d), toi, [0, .006, 0], [-PI / 2, 0, 0]);
  if (khe) { const s = new THREE.Shape(); s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); const lo = new THREE.Path(); lo.absarc(0, 0, khe, 0, PI * 2, true); s.holes.push(lo); khoi(g, new THREE.ShapeGeometry(s, 24), son('#c0392b', { side: THREE.DoubleSide }), [0, h, 0], [-PI / 2, 0, 0]); khoi(g, new THREE.TorusGeometry(khe, .004, 8, 28), '#ffffff', [0, h + .002, 0], [PI / 2, 0, 0]); }
  else { const vien = son(tui || '#ffffff', { roughness: .5, side: THREE.DoubleSide }), R = .006; for (const z of [-d / 2, d / 2]) khoi(g, new THREE.CylinderGeometry(R, R, w + R, 8), vien, [0, h, z], [0, 0, PI / 2]); for (const x of [-w / 2, w / 2]) khoi(g, new THREE.CylinderGeometry(R, R, d + R, 8), vien, [x, h, 0], [PI / 2, 0, 0]); }
  const n = nhanChu(w * .92, h * .5, chu, { nen: mauHop, chu: mauChu, vien: null, px: 384 }); n.position.set(0, h * .48, d / 2 + v / 2 + .001); g.add(n); return Object.assign(g, { mieng: [w, h, d], khe });
}
export function khayHatDau() { // khay hạt đậu: lòng trũng, thành loe, vành tròn; dài theo trục z, hai đầu cong về -x
  const g = new THREE.Group(), N = 48, vanh = (k, y) => Array.from({ length: N }, (_, i) => { const a = i / N * PI * 2, z = Math.cos(a); return [(.029 * Math.sin(a) * k - .022 * z * z * k + .006), y, .07 * z * k]; }), tang = [vanh(.74, .002), vanh(.8, .005), vanh(.93, .02), vanh(1, .028)], p = [], ix = []; for (const t of tang) for (const q of t) p.push(...q);
  for (let t = 0; t < 3; t++) for (let i = 0; i < N; i++) { const a = t * N + i, b = t * N + (i + 1) % N; ix.push(a, b, a + N, b, b + N, a + N); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setIndex(ix); h.computeVertexNormals(); const m = son('#9fb0b8', { metalness: .25, roughness: .55, side: THREE.DoubleSide }); khoi(g, h, m);
  const s = new THREE.Shape(tang[0].map(q => new THREE.Vector2(q[0], -q[2]))); khoi(g, new THREE.ShapeGeometry(s), m, [0, .002, 0], [-PI / 2, 0, 0]); khoi(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tang[3].map(q => new THREE.Vector3(...q)), true), 96, .0018, 8, true), son('#eef2f4', { metalness: .5, roughness: .3 })); return g;
}
export function chuong() { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(.03, .016, .07), '#f4f4f0', [0, 0, .03]); khoi(g, new THREE.CylinderGeometry(.009, .009, .004, 14), '#d8442f', [0, .01, .02]); return g; }
export function mayDo() { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(.09, .06, .11), '#2c3a44', [0, 0, .055]); const n = nhanChu(.08, .05, [['SINH HIỆU', 1, 1], ['Vital signs', .9]], { nen: '#0d1b22', chu: '#7dffb0', vien: null, px: 256 }); n.position.set(0, .0305, .055); n.rotation.x = -PI / 2; g.add(n); return Object.assign(g, { man: n }); }
export function bao(w, d, chu) { const g = new THREE.Group(); khoi(g, new THREE.BoxGeometry(w, .003, d), '#f1f3ee', [0, 0, d / 2]); const n = nhanChu(w * .96, d * .9, chu, { px: 384 }); n.position.set(0, .002, d / 2); n.rotation.x = -PI / 2; g.add(n); return g; }
// đoạn ống mềm đi qua các điểm; cập nhật lại mỗi khi điểm đổi
export class Day { constructor(cha, r, m, n = 40) { this.n = n; this.r = r; this.m = new THREE.Mesh(new THREE.BufferGeometry(), m); this.m.frustumCulled = false; cha.add(this.m); }
  ve(pts) { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); this.m.geometry.dispose(); this.m.geometry = new THREE.TubeGeometry(c, this.n, this.r, 6, false); this.c = c; } }
