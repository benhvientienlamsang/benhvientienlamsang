// Bàn tay có đủ 25 khớp. Hai cách điều khiển, cùng một hình:
//   1. Tay cầm: cò gập ngón trỏ, nút bên gập ngón 3, 4, 5, ngón cái tự tìm tới đầu ngón trỏ.
//   2. Tay trần: camera của kính cho vị trí từng khớp thật (WebXR hand-tracking), hình vẽ theo đúng khớp đó.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const NGON = ['index', 'middle', 'ring', 'pinky'];
export const KHOP = ['wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip', ...NGON.flatMap(n => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(k => `${n}-finger-${k}`))];
const RONG = [.017, .0125, .0115, .0098, .0078, ...[[.0098, .0082], [.0098, .0083], [.0093, .0078], [.0083, .0068]].flatMap(([a, b]) => [.0105, a + .0005, a, (a + b) / 2, b])];
const DOAN = [[0, 1], [1, 2], [2, 3], [3, 4]]; for (let i = 0; i < 4; i++) { const m = 5 + i * 5; DOAN.push([0, m], [m, m + 1], [m + 1, m + 2], [m + 2, m + 3], [m + 3, m + 4]); }
DOAN.push([6, 11], [11, 16], [16, 21], [2, 6]);

/* ---------- dựng khớp cho tay cầm: hệ tọa độ cổ tay, -z ra trước, +y lưng bàn tay, ngón cái phía -x (tay phải) ---------- */
const GOC = [[-.026, -.001, -.088], [-.005, .003, -.092], [.014, .001, -.087], [.031, -.004, -.078]], DAI = [[.042, .025, .021], [.046, .029, .022], [.042, .027, .022], [.034, .02, .02]], XOE = [-.1, -.02, .05, .13];
export const THE = { // độ gập ba khớp của ngón trỏ, giữa, áp út, út
  mo: [[.18, .22, .12], [.22, .26, .14], [.26, .3, .16], [.3, .32, .18]],
  but: [[.74, .8, .38], [.84, .86, .42], [1.1, 1.2, .62], [1.18, 1.25, .68]],   // cầm như cầm bút: kim, bút, ống nghiệm
  nam: [[1.12, 1.25, .6], [1.2, 1.4, .7], [1.25, 1.45, .72], [1.25, 1.45, .74]], // nắm trọn: túi dịch, máy đo
};
const tron = (a, b, k) => a.map((n, i) => n.map((v, j) => v + (b[i][j] - v) * (Array.isArray(k) ? k[i] : k)));
function fabrik(p, dich, lan = 5) { const L = [0, 1, 2].map(i => p[i].distanceTo(p[i + 1])), g = p[0].clone(); for (let n = 0; n < lan; n++) { p[3].copy(dich); for (let i = 2; i >= 0; i--) p[i].sub(p[i + 1]).setLength(L[i]).add(p[i + 1]); p[0].copy(g); for (let i = 0; i < 3; i++) p[i + 1].sub(p[i]).setLength(L[i]).add(p[i]); } }
function dungKhop(ra, k, gap, cai) { // k: 1 tay phải, -1 tay trái; cai: 0 ngón cái xòe, 1 ngón cái chạm đầu ngón trỏ
  ra[0].set(0, 0, 0);
  for (let i = 0; i < 4; i++) { const m = 5 + i * 5, g = GOC[i]; ra[m].set(g[0] * .55, g[1] * .4, -.03); ra[m + 1].set(...g); let a = 0; for (let j = 0; j < 3; j++) { a += gap[i][j]; const x = XOE[i] * (1 - kep(gap[i][0] / 1.1)) * Math.cos(a), L = DAI[i][j]; ra[m + 2 + j].set(Math.sin(x), -Math.sin(a) * Math.cos(x), -Math.cos(a) * Math.cos(x)).multiplyScalar(L).add(ra[m + 1 + j]); } }
  const p = [ra[1].set(-.02, -.01, -.022), ra[2].set(-.046, -.02, -.055), ra[3].set(-.057, -.026, -.086), ra[4].set(-.06, -.03, -.112)], xoe = p[3].clone(), t = ra[9].clone().add(V(-.004, -.0155, .006));
  if (cai > .01) fabrik(p, xoe.lerp(t, cai));
  if (k < 0) for (const q of ra) q.x *= -1;
}

/* Thế cầm tính theo kích thước thật của từng dụng cụ: đầu ngón nào chạm vào đâu là do bài toán ngược giải ra (tay phải; tay trái lấy đối xứng).
   p, q: cổ tay so với dụng cụ; gap: ba khớp của ngón trỏ, giữa, áp út, út; xoe: độ xòe; cai: chỗ tâm đầu ngón cái, tính trong hệ dụng cụ.
   Căn cứ: ngón cái ở trên, các ngón ở dưới khi đâm kim (giáo trình lấy máu Indian Hills MLT112); dụng cụ giữ giữa ngón trỏ, giữa và cái (Greiner Blood Collection Manual). */
export const CAM_DC = {
  dam: {p: [0.0684, 0.0535, 0.1413], q: [0.3009, 0.245, 0.6882, -0.613], gap: [[0.382, 0.973, 0.572], [0.457, 1.272, 0.749], [0.536, 1.277, 0.698], [0.5, 0.5, 0.3]], xoe: [0.295, 0.146, -0.311, 0.0], cai: [0.0013, 0.0153, 0.064]}, // bơm tiêm khi đâm kim: ngón cái trên thân bơm, ngón trỏ, giữa, áp út đỡ bên dưới, ngón út tì xuống tay người bệnh
  damOng: {p: [0.0688, 0.0513, 0.1433], q: [0.2869, 0.2254, 0.6836, -0.6321], gap: [[0.393, 0.909, 0.528], [0.449, 1.233, 0.73], [0.516, 1.226, 0.667], [0.5, 0.5, 0.3]], xoe: [0.294, 0.142, -0.35, 0.0], cai: [0.0015, 0.017, 0.06]}, // giá đỡ ống chân không: như trên, thân to hơn
  bom: {p: [0.0016, 0.0553, 0.1936], q: [0.0403, -0.0458, 0.0155, 0.998], gap: [[0.585, 0.737, 0.419], [0.518, 1.003, 0.274], [1.0, 1.2, 0.6], [1.1, 1.25, 0.65]], xoe: [-0.132, 0.134, 0.0, 0.0], cai: [0.0, -0.002, 0.1311]}, // bơm thuốc: ngón trỏ và ngón giữa móc trước hai tai bơm, ngón cái ấn đuôi pít tông
  rut: {p: [0.0282, 0.0473, 0.0715], q: [0.0161, -0.2599, -0.2618, 0.9293], gap: [[1.195, 1.26, 0.586], [1.386, 0.977, 0.397], [1.1, 1.3, 0.7], [1.15, 1.3, 0.7]], xoe: [-0.226, 0.28, 0.0, 0.0], cai: [-0.0166, -0.001, -0.002]}, // rút pít tông bằng tay kia: ngón cái và ngón trỏ, giữa kẹp ngay trước vành đuôi pít tông. Gốc là đuôi pít tông
  ong: {p: [0.0121, 0.0618, 0.1196], q: [0.014, -0.2843, -0.1551, 0.946], gap: [[1.067, 1.115, 0.53], [1.361, 1.055, 0.439], [1.1, 1.3, 0.7], [1.15, 1.3, 0.7]], xoe: [-0.104, 0.284, 0.0, 0.0], cai: [-0.0138, -0.001, 0.045]}, // cầm ống nghiệm: ngón cái một bên, ngón trỏ và giữa bên kia, chừa mặt nhãn
  anOng: {p: [0.0042, 0.058, 0.1699], q: [0.013, -0.036, 0.0159, 0.9991], gap: [[0.463, 0.74, 0.471], [0.399, 1.012, 0.325], [1.0, 1.2, 0.6], [1.1, 1.25, 0.65]], xoe: [-0.233, 0.222, 0.0, 0.0], cai: [0.0, -0.001, 0.0958]}, // ấn ống vào giá đỡ: ngón trỏ và giữa móc trước vành giá đỡ, ngón cái đẩy đáy ống
};
function dungTheoDo(ra, c, dz, caiZ) { // dựng 25 khớp trong hệ dụng cụ. dz: dời cả bàn tay dọc thân; caiZ: chỗ ngón cái dọc thân (đi theo pít tông)
  ra[0].set(0, 0, 0); for (let i = 0; i < 4; i++) { const m = 5 + i * 5, g = GOC[i]; ra[m].set(g[0] * .55, g[1] * .4, -.03); ra[m + 1].set(...g); let a = 0; for (let j = 0; j < 3; j++) { a += c.gap[i][j]; const x = c.xoe[i] * Math.cos(a), L = DAI[i][j]; ra[m + 2 + j].set(Math.sin(x), -Math.sin(a) * Math.cos(x), -Math.cos(a) * Math.cos(x)).multiplyScalar(L).add(ra[m + 1 + j]); } }
  _q.set(...c.q).normalize(); const nguoc = _q.clone().invert(), t = V(c.cai[0] - c.p[0], c.cai[1] - c.p[1], (caiZ ?? c.cai[2] + dz) - c.p[2] - dz).applyQuaternion(nguoc), p = [ra[1].set(-.02, -.01, -.022), ra[2].set(-.046, -.02, -.055), ra[3].set(-.057, -.026, -.086), ra[4].set(-.06, -.03, -.112)];
  // gốc ngón cái xoay ở khớp cổ tay - bàn: đưa đốt bàn về phía đích trước, rồi hai đốt ngoài gập tới
  ra[3].copy(ra[2]).lerp(t, .5).add(V(-.012, .004, 0)); ra[4].copy(t); fabrik(p, t, 8); for (const q of ra) { q.applyQuaternion(_q); q.x += c.p[0]; q.y += c.p[1]; q.z += c.p[2] + dz; } }

const _u = V(), _w = V(), _d = V(), _s = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), LEN = V(0, 1, 0), MOT = V(1, 1, 1), DON_VI = new THREE.Quaternion();
export class BanTay {
  constructor(cha, k, mau = '#d9a583') { this.k = k; this.mat = new THREE.MeshStandardMaterial({ color: mau, roughness: .62 }); this.g = new THREE.Group(); cha.add(this.g);
    this.ong = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), this.mat, DOAN.length); this.cau = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), this.mat, 25); this.long = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), this.mat); this.co = new THREE.Mesh(new THREE.CylinderGeometry(.025, .029, .075, 18), new THREE.MeshStandardMaterial({ color: '#f3f7f6', roughness: .85 }));
    for (const o of [this.ong, this.cau, this.long, this.co]) { o.frustumCulled = false; this.g.add(o); } this.co.matrixAutoUpdate = this.long.matrixAutoUpdate = false;
    this.p = KHOP.map(() => V()); this.r = [...RONG]; this.gap = THE.mo.map(n => [...n]); this.cai = 0; this.nam = 0; this.dauNgon = V(); this.w = 0; this.t = KHOP.map(() => V()); this.l = KHOP.map(() => V()); this.the = null; }
  // o: tay trong bài (p đầu làm việc, q hướng, co, nam, khop nếu là tay trần); d: dụng cụ đang cầm (zc: chỗ kẹp tính từ đầu làm việc, kieu: 'but' hoặc 'nam', the: tên trong CAM_DC nếu có)
  capNhat(o, d, dt) { const a = 1 - Math.exp(-dt / .055);
    if (o.khop) { o.khop.forEach((j, i) => { this.p[i].copy(j.position); this.r[i] = kep(j.jointRadius || RONG[i], .006, .02) * .96; }); this.ve(); return; }
    this.r = RONG; const co = kep(o.co), ben = kep(o.nam || 0), dich = d ? THE[d.kieu || 'but'] : tron(THE.mo, THE.nam, [co * .72, ben, ben, ben]); this.gap = tron(this.gap, dich, a); this.cai += ((d ? 1 : co * .9) - this.cai) * a; this.nam += ((d ? 1 : 0) - this.nam) * a;
    dungKhop(this.p, this.k, this.gap, this.cai);
    // khi cầm: chỗ chụm ngón cái và ngón trỏ nằm đúng thân dụng cụ; khi trống: đầu ngón tay ở gần điểm chỉ
    _q.setFromAxisAngle(_u.set(1, 0, 0), -.2 * this.nam); for (const q of this.p) q.applyQuaternion(_q); _w.copy(this.p[4]).lerp(this.p[9], .5); _d.set(0, 0, d?.zc ?? .03).sub(_w); _s.set(this.k * .012, -.02, .15).lerp(_d, this.nam); for (const q of this.p) q.add(_s);
    if (d?.the) { dungTheoDo(this.t, CAM_DC[d.the], d.dz || 0, d.caiZ); if (this.k < 0) for (const q of this.t) q.x *= -1; const e = this.w < .02 ? 1 : 1 - Math.exp(-dt / .05); this.l.forEach((q, i) => q.lerp(this.t[i], e)); } this.w += ((d?.the ? 1 : 0) - this.w) * (1 - Math.exp(-dt / .07)); if (this.w > .01) this.p.forEach((q, i) => q.lerp(this.l[i], this.w));
    for (const q of this.p) q.applyQuaternion(o.q).add(o.p); this.ve(); }
  ve() { const p = this.p, r = this.r; DOAN.forEach(([i, j], n) => { _d.copy(p[j]).sub(p[i]); const L = _d.length() || 1e-5, R = Math.min(r[i], r[j]) * .985; _m.compose(_w.copy(p[i]).lerp(p[j], .5), _q.setFromUnitVectors(LEN, _d.divideScalar(L)), _s.set(R, L, R)); this.ong.setMatrixAt(n, _m); }); p.forEach((q, i) => { _m.compose(q, DON_VI, _s.setScalar(r[i])); this.cau.setMatrixAt(i, _m); }); this.ong.instanceMatrix.needsUpdate = this.cau.instanceMatrix.needsUpdate = true;
    const truoc = _d.copy(p[11]).sub(p[0]), L = truoc.length() || .09; truoc.divideScalar(L); const ngang = _u.copy(p[21]).sub(p[6]).normalize(), len = _w.copy(ngang).cross(truoc).normalize(); ngang.copy(truoc).cross(len).normalize(); _m.makeBasis(ngang, len, truoc.clone().negate()); _q.setFromRotationMatrix(_m); this.long.matrix.compose(_s.copy(p[0]).lerp(p[11], .56), _q, V(.037, .0145, L * .5)); this.long.matrixWorldNeedsUpdate = true;
    _q.setFromUnitVectors(LEN, truoc); this.co.matrix.compose(_s.copy(p[0]).addScaledVector(truoc, -.034), _q, V(1, 1, 1)); this.co.matrixWorldNeedsUpdate = true; this.dauNgon.copy(p[4]).lerp(p[9], .5); }
}

/* ---------- đọc bàn tay trần ---------- */
export function docKhop(tayXR) { const j = tayXR?.joints; if (!j) return null; const ds = KHOP.map(n => j[n]); return ds.every(x => x && x.visible !== false) ? ds : null; }
// trả về: chum (chỗ chụm ngón cái, trỏ), huong, q, co (0 đến 1: chụm), nam (0 đến 1: nắm ba ngón cuối)
export function thTayTran(ds, trai) { const P = i => ds[i].position, chum = P(4).clone().lerp(P(9), .5), huong = chum.clone().sub(P(0)).normalize(), ngang = P(21).clone().sub(P(6)).multiplyScalar(trai ? -1 : 1); ngang.addScaledVector(huong, -ngang.dot(huong)).normalize(); const len = ngang.clone().cross(huong), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ngang, len, huong.clone().negate()));
  let g = 0; for (const m of [10, 15, 20]) g += P(m + 4).distanceTo(P(m + 1)) / (P(m + 1).distanceTo(P(m + 2)) + P(m + 2).distanceTo(P(m + 3)) + P(m + 3).distanceTo(P(m + 4))) / 3;
  return { chum, huong, q, co: kep((.042 - P(4).distanceTo(P(9))) / .024), nam: kep((.88 - g) / .38) }; }
