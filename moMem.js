// Mô mềm: ruột thừa là một chuỗi nút, mạc treo là tấm lưới nối ruột thừa với chân mạc treo. Kéo, căng, đốt và tách được.
import * as THREE from 'three';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), kep = (x, a, b) => Math.min(b, Math.max(a, x));

export class MoMem {
  // goc -> dinh: đường ruột thừa lúc nghỉ; chan: đường chân mạc treo; N nút dọc, M hàng ngang
  constructor({ duong, chan, N = 16, M = 7, vaCham }) {
    this.N = N; this.M = M; this.vaCham = vaCham; const n = N * M; this.n = n;
    this.p = Array.from({ length: n }, () => new THREE.Vector3()); this.cu = this.p.map(() => new THREE.Vector3()); this.w = new Float32Array(n).fill(1); this.roi = new Uint8Array(n); this.dot = new Float32Array(n); this.kepBoi = new Map(); this.noi = []; this.o = new Uint8Array((N - 1) * (M - 1)).fill(1);
    for (let i = 0; i < N; i++) { const u = i / (N - 1); duong.getPoint(u, _a); chan.getPoint(u, _b); for (let j = 0; j < M; j++) { const v = j / (M - 1), q = this.p[this.id(i, j)]; q.lerpVectors(_a, _b, v); q.y += Math.sin(v * Math.PI) * .004 * u; this.cu[this.id(i, j)].copy(q); if (j === M - 1) this.w[this.id(i, j)] = 0; } }
    for (const i of [0, 1]) this.w[this.id(i, 0)] = 0; for (let j = 1; j < M; j++) this.w[this.id(0, j)] = this.w[this.id(1, j)] = 0; // gốc ruột thừa dính manh tràng
    for (let i = 1; i < N; i++) for (let j = 0; j < M - 1; j++) this.w[this.id(i, j)] &&= j ? 1.6 : .8;
    for (let i = 0; i < 2; i++) for (let j = 0; j < M - 1; j++) this.o[i * (M - 1) + j] = 0; // khoảng trống sát gốc, chưa có mạc treo
    const them = (a, b, k, loai) => (loai === 'mac' && Math.min(a, b) < 2 * M) || this.noi.push({ a, b, d: this.p[a].distanceTo(this.p[b]) * (loai === 'mac' ? 1.14 : 1), k, loai, con: true });
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      if (i + 1 < N) them(this.id(i, j), this.id(i + 1, j), j ? .75 : 1, j ? 'mac' : 'ruot'); if (j + 1 < M) them(this.id(i, j), this.id(i, j + 1), .8, 'mac');
      if (i + 1 < N && j + 1 < M) { them(this.id(i, j), this.id(i + 1, j + 1), .35, 'mac'); them(this.id(i + 1, j), this.id(i, j + 1), .35, 'mac'); }
      if (!j && i + 2 < N) them(this.id(i, 0), this.id(i + 2, 0), .32, 'ruot');
    }
    this.dai = 0; for (let i = 1; i < N; i++) this.dai += this.p[this.id(i, 0)].distanceTo(this.p[this.id(i - 1, 0)]);
    this.p0 = this.p.map(q => q.clone()); this.w0 = this.w.slice(); this.o0 = this.o.slice(); this._luoi();
  }
  datLai() { this.p.forEach((q, k) => { q.copy(this.p0[k]); this.cu[k].copy(q); }); this.dot.fill(0); this.roi.fill(0); this.w.set(this.w0); this.o.set(this.o0); for (const c of this.noi) c.con = true; this.kepBoi.clear(); this._doiO = true; this._veLuoi(); }
  id(i, j) { return i * this.M + j; }
  // nút gần nhất với một điểm; chi: 'ruot' chỉ xét ruột thừa, 'mac' chỉ xét mạc treo
  gan(p, chi) { let t = -1, d = 9; for (let k = 0; k < this.n; k++) { const j = k % this.M; if (chi === 'ruot' && j || chi === 'mac' && (!j || j === this.M - 1) || j && k < 2 * this.M || this.roi[k]) continue; const x = this.p[k].distanceTo(p); if (x < d) { d = x; t = k; } } return [t, d]; }
  kep(tay, p, tam = .008) { let [k, d] = this.gan(p, 'ruot'); if (d > tam * 1.2) [k, d] = this.gan(p); else d = 0; if (d > tam || !this.w[k]) return false; this.kepBoi.set(tay, { k, lech: this.p[k].clone().sub(p).multiplyScalar(.35), cu: this.w[k] }); return true; }
  tha(tay) { this.kepBoi.delete(tay); }
  // đốt quanh đầu dụng cụ; trả về số nút vừa được cầm máu và vừa tách
  nung(p, dt, tam = .0072) {
    let trang = 0, tach = 0; for (let i = 2; i < this.N; i++) for (let j = 1; j < this.M; j++) { const k = this.id(i, j), d = this.p[k].distanceTo(p); if (d > tam || this.roi[k]) continue; const c = this.dot[k], m = this.dot[k] = Math.min(2, c + dt * (1.5 - d / tam)); if (c < 1 && m >= 1) trang++; if (c < 1.8 && m >= 1.8) { tach++; this._tach(k); } }
    return { trang, tach };
  }
  _tach(k) { for (const c of this.noi) if (c.con && c.loai === 'mac' && (c.a === k || c.b === k)) c.con = false; const i = Math.floor(k / this.M), j = k % this.M; for (const a of [i - 1, i]) for (const b of [j - 1, j]) if (a >= 0 && b >= 0 && a < this.N - 1 && b < this.M - 1) this.o[a * (this.M - 1) + b] = 0; this._doiO = true;
    const con = new Uint8Array(this.n); for (const c of this.noi) if (c.con) con[c.a] = con[c.b] = 1; for (let q = 2 * this.M; q < this.n; q++) if (!con[q] && !this.roi[q]) { this.roi[q] = 1; this.w[q] = 0; } }
  // nút mạc treo sát ruột thừa, chưa đứt, gần đầu đốt nhất: chỗ cần đốt kế tiếp
  diemDot(p) { let t = -1, d = 9; for (let i = 2; i < this.N; i++) { const k = this.id(i, 1); if (this.roi[k] || this.dot[k] >= 1.8) continue; const x = this.p[k].distanceTo(p); if (x < d) { d = x; t = k; } } return t; }
  // phần mạc treo còn nối ruột thừa với thành sau: 1 còn nguyên, 0 đã rời hẳn
  conNoi() {
    const ke = Array.from({ length: this.n }, () => []); for (const c of this.noi) if (c.con && c.loai === 'mac') { ke[c.a].push(c.b); ke[c.b].push(c.a); } const tham = new Uint8Array(this.n), hang = [];
    for (let i = 0; i < this.N; i++) { const k = this.id(i, this.M - 1); tham[k] = 1; hang.push(k); } while (hang.length) for (const b of ke[hang.pop()]) if (!tham[b]) { tham[b] = 1; hang.push(b); }
    let s = 0; for (let i = 2; i < this.N; i++) s += tham[this.id(i, 0)]; return s / (this.N - 2);
  }
  chay(dt, day = []) { // day: các đầu dụng cụ đang đẩy mô [{p, r}]
    const buoc = Math.min(3, Math.max(1, Math.round(dt * 90))), h = Math.min(dt, .034) / buoc; let tuot = null, cang = 0;
    for (let s = 0; s < buoc; s++) {
      for (let k = 0; k < this.n; k++) { if (!this.w[k]) continue; const q = this.p[k], c = this.cu[k]; _a.copy(q).sub(c).multiplyScalar(.93); if (_a.length() > .006) _a.setLength(.006); c.copy(q); q.add(_a); q.y -= 2.4 * h * h * (k % this.M ? 1 : 1.6); }
      const giu = new Map(); for (const [, g] of this.kepBoi) if (g.dich) giu.set(g.k, g);
      for (let l = 0; l < 9; l++) {
        for (const [k, g] of giu) this.p[k].copy(g.dich).add(g.lech);
        for (const c of this.noi) { if (!c.con) continue; const A = this.p[c.a], B = this.p[c.b], wa = giu.has(c.a) ? 0 : this.w[c.a], wb = giu.has(c.b) ? 0 : this.w[c.b], t = wa + wb; if (!t) continue; _a.copy(B).sub(A); const d = _a.length() || 1e-6; if (d < c.d && c.loai === 'mac') continue; _a.multiplyScalar((d - c.d) / d / t * c.k); A.addScaledVector(_a, wa); B.addScaledVector(_a, -wb); }
      }
      for (let k = 0; k < this.n; k++) { if (!this.w[k] || giu.has(k)) continue; const q = this.p[k], r = k % this.M ? .0012 : .0048; this.vaCham(q, r); for (const t of day) { const R = t.r + r; _a.copy(q).sub(t.p); const d = _a.length(); if (d < R && d > 1e-5) q.addScaledVector(_a, (R - d) / d); } }
      // căng quá thì tuột khỏi hàm kẹp
      for (const [tay, g] of this.kepBoi) { let m = 0; for (const c of this.noi) if (c.con && (c.a === g.k || c.b === g.k)) m = Math.max(m, this.p[c.a].distanceTo(this.p[c.b]) / c.d); g.cang = kep((m - 1.04) / .5, 0, 1); cang = Math.max(cang, g.cang); if (m > 1.75) tuot = tay; }
      if (tuot !== null) { this.tha(tuot); break; }
    }
    this._veLuoi(); return { tuot, cang };
  }
  _luoi() {
    const S = this.S = (this.N - 1) * 3 + 1, V = this.V = 12, g = this.hinhRuot = new THREE.BufferGeometry(), n = (S + 1) * (V + 1), uv = new Float32Array(n * 2), ix = []; for (let i = 0; i <= S; i++) for (let j = 0; j <= V; j++) { const k = i * (V + 1) + j; uv[k * 2] = i / S * 2.4; uv[k * 2 + 1] = j / V; }
    for (let i = 0; i < S; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const h = this.hinhMac = new THREE.BufferGeometry(), u2 = new Float32Array(this.n * 2); for (let i = 0; i < this.N; i++) for (let j = 0; j < this.M; j++) { u2[this.id(i, j) * 2] = i / (this.N - 1); u2[this.id(i, j) * 2 + 1] = j / (this.M - 1); }
    h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.n * 3), 3)); h.setAttribute('uv', new THREE.BufferAttribute(u2, 2)); h.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.n * 3).fill(1), 3)); this._doiO = true; this.duongCong = new THREE.CatmullRomCurve3(Array.from({ length: this.N }, (_, i) => this.p[this.id(i, 0)])); this._veLuoi();
  }
  _veLuoi() {
    const { S, V } = this, P = this.hinhRuot.attributes.position.array, Nn = this.hinhRuot.attributes.normal.array, t0 = new THREE.Vector3(), nn = new THREE.Vector3(0, 1, 0), bb = new THREE.Vector3();
    for (let i = 0; i <= S; i++) { const u = 1 - (1 - Math.min(1, i / (S - 1))) ** 1.7; this.duongCong.getPoint(u, _a); this.duongCong.getPoint(Math.min(1, u + .012), _b); this.duongCong.getPoint(Math.max(0, u - .012), _c); t0.subVectors(_b, _c).normalize(); nn.addScaledVector(t0, -nn.dot(t0)).normalize(); bb.crossVectors(t0, nn); const cuoi = Math.max(0, (u - .94) / .06), r = i === S ? 0 : (.0048 + .0007 * Math.sin(u * 19) * Math.sin(u * 7) + .0008 * Math.exp(-(((u - .72) / .16) ** 2)) + .0012 * Math.exp(-u * 26)) * Math.sqrt(Math.max(.0004, 1 - cuoi * cuoi));
      for (let j = 0; j <= V; j++) { const a = j / V * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * (V + 1) + j) * 3; for (const [q, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const m = nn[e] * c + bb[e] * s; Nn[k + q] = i === S ? t0[e] : m; P[k + q] = _a[e] + m * r; } } }
    this.hinhRuot.attributes.position.needsUpdate = this.hinhRuot.attributes.normal.needsUpdate = true;
    const Q = this.hinhMac.attributes.position.array, C = this.hinhMac.attributes.color.array; for (let k = 0; k < this.n; k++) { this.p[k].toArray(Q, k * 3); const d = this.dot[k], a = kep(d, 0, 1), b = kep(d - 1, 0, 1); C[k * 3] = (1 + a * .1) * (1 - b * .8); C[k * 3 + 1] = (1 + a * .7) * (1 - b * .88); C[k * 3 + 2] = (1 + a * 4) * (1 - b * .93); } // đốt: vàng sang trắng (a), rồi sém nâu đen (b)
    if (this._doiO) { const ix = []; for (let i = 0; i < this.N - 1; i++) for (let j = 0; j < this.M - 1; j++) if (this.o[i * (this.M - 1) + j]) { const a = this.id(i, j), b = this.id(i + 1, j); ix.push(a, b, a + 1, b, b + 1, a + 1); } this.hinhMac.setIndex(ix); this._doiO = false; }
    this.hinhMac.attributes.position.needsUpdate = this.hinhMac.attributes.color.needsUpdate = true; this.hinhMac.computeVertexNormals();
  }
}
