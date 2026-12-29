// Sản phụ 26 tuổi, thai 35 tuần, nhân vật ảo dùng cho các ca sản khoa. Mỗi dấu hiệu là một mức 0 đến 1, ca bệnh chỉ đổi số trong `muc`.
import * as THREE from 'three';
import { napGlb, napAnh } from './nap.js';
import { vatLieuDa, matUot } from './beBonTuoi.js';

export const DAU_HIEU_SP = {
  'Cơn giật': { coCung: 'Co cứng', coGiat: 'Co giật', giatMat: 'Giật cơ mặt', botMep: 'Sùi bọt mép' },
  'Tri giác': { honMe: 'Hôn mê sau cơn', luDu: 'Lừ đừ, yếu cơ' },
  'Màu da': { tim: 'Tím quanh môi và lưỡi', tai: 'Tái' },
  'Khác': { phu: 'Phù mặt, tay, chân', ngungTho: 'Ngưng thở', phanXa: 'Phản xạ gối (0 mất, 0,5 bình thường, 1 tăng)' },
};
export const DUNG_CU_SP = { matNaOxy: 'Mặt nạ oxy', tuiDuTru: 'Túi dự trữ', gongMui: 'Gọng mũi', bongMask: 'Bóng mask', ongHut: 'Ống hút', dauDoSpO2: 'Đầu dò SpO2', kimLuon: 'Kim luồn', bangHuyetAp: 'Băng huyết áp', daiTimThai: 'Đai đo tim thai', botMep: 'Bọt mép' };

const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), I = new THREE.Quaternion(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _c = new THREE.Color();
const hai = f => [...f('L', 1), ...f('R', -1)], nam = (s, a, b) => [2, 3, 4, 5].flatMap(i => [[`finger${i}-1${s}`, 'nam', a], [`finger${i}-2${s}`, 'nam', b], [`finger${i}-3${s}`, 'nam', b * .6]]);
// Tư thế: [xương, trục, độ]. Trục theo người nằm ngửa: x sang trái người bệnh, y lên trần, z về chân giường.
const THE = {
  goi: [['neck02', X, 7], ['head', X, 5]], // đầu kê gối
  chan: hai(s => [['upperleg01' + s, X, 3.5]]), // chân duỗi chạm nệm
  coCung: [['neck02', X, -13], ['head', X, -13], ['spine02', X, -4], ...hai((s, k) => [['upperarm01' + s, Z, k * 10], ['upperarm01' + s, X, -16], ['lowerarm01' + s, X, -92], ['lowerarm01' + s, Y, -k * 26], ['wrist' + s, X, 34], ['upperleg01' + s, Y, -k * 2], ['foot' + s, X, 27], ...nam(s, 58, 72)])],
  honMe: [['neck02', Z, 10], ['head', Z, 22], ['head', X, -4], ...hai((s, k) => [['upperarm01' + s, Y, k * 6], ['lowerarm01' + s, X, 4], ['upperleg01' + s, Y, k * 4], ['upperleg01' + s, Z, -k * 14], ['foot' + s, X, 14]])],
  luDu: [['neck02', Z, 5], ['head', Z, 10], ['head', X, 3], ...hai((s, k) => [['upperleg01' + s, Z, -k * 7], ['foot' + s, X, 8]])],
  gapGoi: [['upperleg01R', X, -38], ['lowerleg01R', X, 90], ['footR', X, 18]], // gấp gối phải để gõ gân bánh chè
trai: [['neck02', Y, -7], ['head', Y, -8], ['upperarm01L', X, -58], ['lowerarm01L', X, -112], ['upperarm01R', X, -64], ['upperarm01R', Z, -56], ['lowerarm01R', X, -34], ['upperleg01L', X, -24], ['lowerleg01L', X, 42], ['upperleg01R', X, -50], ['upperleg01R', Y, 21], ['lowerleg01R', X, 66]],
};
THE.phai = THE.trai.map(([n, tr, d]) => [n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n, tr, tr === X ? d : -d]);

export const mucNenSp = () => ({ coCung: 0, coGiat: 0, giatMat: 0, botMep: 0, honMe: 0, luDu: 0, tim: 0, tai: 0, phu: 0, ngungTho: 0, phanXa: .5, bopBong: 0, nghieng: 0, nangDau: 0 });

export async function napSanPhu(cha, goc = 'mohinh/') {
  const [g, matNa, daMin] = await Promise.all([napGlb(goc + 'sanPhu.glb'), napAnh(goc + 'matNaSp.ktx2'), napAnh(goc + 'daMin.ktx2')]);
  const sp = g.scene, luoi = {}, dich = {}, xuong = {}, U = { uMau: { value: new THREE.Vector4() }, uRut: { value: new THREE.Vector3() } }; let moc = null, matCau = null, luoiMieng = null, rang = null, luoiO = null;
  sp.traverse(o => { if (o.isBone) xuong[o.name] = o; if (o.userData.moc) moc = JSON.parse(o.userData.moc); });
  sp.traverse(o => {
    if (!o.isMesh) return; o.frustumCulled = false; const m = o.material, t = m.name; m.depthWrite = true; m.metalness = 0;
    for (const [k, i] of Object.entries(o.morphTargetDictionary || {})) (dich[k] ??= []).push([o, i]);
    const c = DUNG_CU_SP[o.name] ? o.name : DUNG_CU_SP[o.parent.name] ? o.parent.name : null; if (c) (luoi[c] ??= []).push(o);
    if (/body/.test(t)) vatLieuDa(m, matNa, daMin, U);
    else if (/high-poly/.test(t)) { m.transparent = false; m.alphaTest = .5; m.roughness = .5; m.userData.mt = .35; matCau = o; }
    else if (/tongue/.test(t)) { m.transparent = false; m.roughness = .3; luoiMieng = m; luoiO = o; m.userData.goc = m.color.clone(); }
    else if (/teeth/.test(t)) { m.transparent = false; m.roughness = .35; m.color.set('#cfc6b8'); rang = o; }
    else if (/long01/.test(t)) { m.transparent = false; m.alphaTest = .35; m.side = THREE.DoubleSide; m.roughness = .66; m.userData.mt = .45; }
    else if (/eyebrow|eyelashes/.test(t)) { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; }
    else if (/NhuaTrong/.test(t)) { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; o.renderOrder = 3; }
    else if (/HamMieng|VaiAo/.test(t)) { m.side = THREE.DoubleSide; if (/Vai/.test(t)) m.roughness = .95; }
    else if (/BotMep/.test(t)) { m.transparent = true; m.opacity = .85; m.roughness = .12; }
  });
  if (matCau) matUot(matCau);
  // khung: quanh trục dọc để nằm nghiêng; nâng đầu bằng cách gập ở thắt lưng
  const khungNguoi = new THREE.Group(); khungNguoi.add(sp); cha.add(khungNguoi); khungNguoi.updateWorldMatrix(true, true);
  const nen = {}, the = {}, khung = {}, tamQ = new THREE.Quaternion(), spQ = sp.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const [n, b] of Object.entries(xuong)) { nen[n] = b.quaternion.clone(); khung[n] = spQ.clone().multiply(b.parent.getWorldQuaternion(tamQ)); }
  const vt = n => sp.worldToLocal(xuong[n].getWorldPosition(new THREE.Vector3()));
  const trucNam = (s, i) => { const w = vt('wrist' + s), a = vt('finger2-1' + s).sub(w), c = vt('finger5-1' + s).sub(w), lt = a.cross(c).multiplyScalar(s === 'L' ? -1 : 1).normalize(), d = vt(`finger${i}-2${s}`).sub(vt(`finger${i}-1${s}`)).normalize(); return d.cross(lt).normalize(); };
  const xoay = (n, truc, rad) => { const k = khung[n]; return _p.copy(k).invert().multiply(_q.setFromAxisAngle(truc, rad)).multiply(k); };
  for (const [k, ds] of Object.entries(THE)) { const o = the[k] = {}; for (const [n, tr, d] of ds) { if (!xuong[n]) { console.warn('thiếu xương', n); continue; } o[n] ??= new THREE.Quaternion(); o[n].premultiply(xoay(n, tr === 'nam' ? trucNam(n.at(-1), n[6]) : tr, d * Math.PI / 180)); } }
  const THEM = ['spine05', 'spine04', 'spine03', 'neck02', 'head', 'eyeL', 'eyeR', 'jaw', ...['L', 'R'].flatMap(s => ['upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot'].map(n => n + s))].filter(n => xuong[n]);
  const dung = [...new Set(Object.values(the).flatMap(o => Object.keys(o)).concat(THEM))], cong = {}; for (const n of THEM) cong[n] = new THREE.Quaternion();
  const them = (n, truc, rad) => cong[n]?.premultiply(xoay(n, truc, rad)), dat = (k, v) => { for (const [o, i] of dich[k] || []) o.morphTargetInfluences[i] = v; };
  const muc = mucNenSp(), S = { t: 0, chop: 2, nhin: [0, 0], dich: [0, 0], doi: 1, kham: -1, goi: 0 };
  // hai xương mốc giữ đầu dây dụng cụ ở yên bên giường khi người bệnh nghiêng
  const mocDay = ['mocTren', 'mocDuoi'].filter(n => xuong[n]).map(n => { const b = xuong[n], cha0 = spQ.clone().multiply(b.parent.getWorldQuaternion(new THREE.Quaternion())), m0 = sp.matrixWorld.clone().invert().multiply(b.parent.matrixWorld).invert(); return { b, m0, qn: cha0.clone().invert(), q0: cha0.clone().multiply(b.quaternion), p0: vt(n), tren: n === 'mocTren' }; });
  const moDay = (goc, nang) => { const k = khungNguoi.position; for (const d of mocDay) { _p.setFromAxisAngle(Z, -goc); d.b.position.copy(d.p0).add(_v.set(-k.x, B.nem + lung + .035 - k.y, 0)).applyQuaternion(_p).applyMatrix4(d.m0); if (d.tren) _p.multiply(_q.setFromAxisAngle(X, nang)); d.b.quaternion.copy(d.qn).multiply(_p).multiply(d.q0); } };
  const lung = -(moc?.lung ?? -.127), HONG = .19; // bề dày lưng và nửa bề ngang hông, để thân luôn nằm trên mặt nệm
  const B = {
    sp, khungNguoi, muc, xuong, moc, dich, dungHinh: false, nem: 0, // nem: độ cao mặt nệm trong hệ của cha
    dungCu(k, hien) { for (const o of luoi[k] || []) o.visible = hien; },
    gocNghieng: r => r / .85 * 1.12, // góc của ca là 0,85; người thật nằm nghiêng hẳn hơn
    khamGoi() { S.kham = 0; }, // gõ gân bánh chè, chân đáp ứng theo mức phanXa
    chay(dt, pha, bienDo = 1) {
      const m = muc, t = S.t += dt, giat = Math.max(m.coCung, m.coGiat), nh = kep(Math.abs(m.nghieng) / .85), tinh = kep(1 - Math.max(giat, m.honMe));
      const tho = (.5 - .5 * Math.cos(pha * Math.PI * 2)) * (1 - m.ngungTho) * (1 - giat) * bienDo; dat('nguNo', tho); dat('bungPhong', tho * .8);
      // nhịp giật: co nhanh, giãn chậm hơn; co cứng chỉ rung nhẹ
      const J = f => Math.max(0, Math.sin((t + f) * 19)) ** 3 * m.coGiat, run = Math.sin(t * 70) * m.coCung, j = [J(0), J(.05)];
      // mặt
      S.chop -= dt * (1 - .5 * m.luDu); if (S.chop < -.16 || B.dungHinh) S.chop = 2 + Math.random() * 3; const chop = S.chop < 0 ? Math.sin(-S.chop / .16 * Math.PI) : 0;
      const nham = kep(Math.max(m.honMe * .96, m.luDu * .52, chop * tinh, giat * .22 + j[0] * .35)); dat('matNham', nham);
      dat('canHam', giat * (.8 + .2 * j[0])); dat('giatTrai', kep(m.giatMat * (m.coCung * .35 + j[0] * 1.1))); dat('giatPhai', kep(m.giatMat * (m.coCung * .25 + j[1] * 1.1))); dat('phu', m.phu);
      const ha = Math.max(m.honMe * .3, m.luDu * .1) * (1 - giat); dat('haMieng', ha); if (rang) rang.visible = giat > .05 || ha > .12; if (luoiO) luoiO.visible = giat < .05;
      U.uMau.value.set(0, m.tai, m.tim, 0); luoiMieng?.color.copy(luoiMieng.userData.goc).lerp(_c.set('#4d4470'), m.tim * .85); B.dungCu('botMep', m.botMep > .1); dat('bopBong', m.bopBong);
      if (B.dungHinh) S.dich = [0, 0]; else if ((S.doi -= dt) < 0) { S.doi = 1.2 + Math.random() * 2.8; S.dich = [(Math.random() - .5) * .4, (Math.random() - .5) * .14]; } const kn = 1 - Math.exp(-dt * 12); for (const i of [0, 1]) S.nhin[i] += (S.dich[i] * tinh * (1 - .6 * m.luDu) - S.nhin[i]) * kn;
      for (const k in cong) cong[k].identity();
      for (const e of ['eyeL', 'eyeR']) { them(e, Z, S.nhin[0]); them(e, X, S.nhin[1] - .5 * giat - .2 * m.honMe); } // trong cơn mắt trợn ngược
      // nâng đầu giường: gập ở thắt lưng và lưng dưới, trục ngang của giường đổi theo góc nghiêng
      const goc = B.gocNghieng(m.nghieng), trucGiuong = _v.set(Math.cos(goc), -Math.sin(goc), 0); for (const [n, w] of [['spine05', .5], ['spine04', .3], ['spine03', .2]]) them(n, trucGiuong, m.nangDau * w);
      // co cứng, co giật
      if (giat > 0) {
        them('neck02', X, -j[0] * .1 + run * .012); them('head', X, -j[1] * .09); them('head', Z, j[1] * .16 - j[0] * .05); them('spine04', X, -j[0] * .05);
        for (const [e, k, i] of [['L', 1, 0], ['R', -1, 1]]) { them('upperarm01' + e, X, -j[i] * .3 + run * .02); them('lowerarm01' + e, X, j[i] * .5 + run * .03); them('wrist' + e, X, j[1 - i] * .3); them('upperleg01' + e, X, -j[i] * .2 + run * .008); them('lowerleg01' + e, X, j[i] * .34); them('foot' + e, X, -j[1 - i] * .3 + run * .02); }
      } else if (tinh > .5) { them('head', Z, Math.sin(t * .33) * .04 * tinh); them('wristL', X, Math.max(0, Math.sin(t * .45)) * .05 * tinh); }
      // khám phản xạ gối: gập gối, gõ hai lần, chân đá theo mức; tăng thì có rung giật bàn chân
      let kg = 0; if (S.kham >= 0) { const s = S.kham += dt; kg = kep(s / .7) * kep((6.2 - s) / .8); const da = u => u < 0 ? 0 : Math.min(1, u / .07) * Math.exp(-Math.max(0, u - .07) * 5.5), a = (m.phanXa <= .5 ? m.phanXa * .5 : .25 + (m.phanXa - .5) * .6) * (giat ? 0 : 1); them('lowerleg01R', X, -(da(s - 1.4) + da(s - 2.9)) * a); them('upperleg01R', X, -(da(s - 1.4) + da(s - 2.9)) * a * .08); if (m.phanXa > .8 && s > 3.6 && s < 5.2) them('footR', X, Math.sin((s - 3.6) * 38) * .16 * kep((5.2 - s) / 1.2)); if (s > 6.2) S.kham = -1; } S.goi = kg;
      const w = { goi: 1 - .6 * nh, chan: 1 - nh, coCung: m.coCung + m.coGiat * .62, honMe: m.honMe * (1 - nh * .8), luDu: m.luDu * (1 - m.honMe) * (1 - nh * .6), gapGoi: kg * (1 - nh), trai: m.nghieng < 0 ? nh * (1 - giat * .45) : 0, phai: m.nghieng > 0 ? nh * (1 - giat * .45) : 0 };
      for (const n of dung) { const q = _m.identity(); for (const k in w) if (w[k] > .001 && the[k][n]) q.premultiply(_q.copy(I).slerp(the[k][n], kep(w[k]))); if (cong[n]) q.premultiply(cong[n]); xuong[n].quaternion.copy(nen[n]).premultiply(q); }
      khungNguoi.rotation.z = goc; khungNguoi.position.y = B.nem + Math.hypot(lung * Math.cos(goc), HONG * Math.sin(goc)) + j[0] * .006; khungNguoi.position.x = Math.sin(goc) * .15; moDay(goc, m.nangDau);
    },
  };
  for (const k in DUNG_CU_SP) B.dungCu(k, false);
  return B;
}
const _v = new THREE.Vector3(), _m = new THREE.Quaternion();
