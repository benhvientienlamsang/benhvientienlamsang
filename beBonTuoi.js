// Bé trai 4 tuổi, nhân vật ảo dùng chung cho các ca hô hấp cùng nhóm tuổi.
// Mỗi dấu hiệu là một mức 0 đến 1, độc lập nhau. Ca bệnh chỉ đổi số trong `muc`, không sửa mô hình.
import * as THREE from 'three';
import { napGlb, napAnh } from './nap.js';

export const DAU_HIEU = {
  'Hô hấp': { nguPhai: 'Ngực phải nở', nguTrai: 'Ngực trái nở', bungPhong: 'Bụng phồng', nghichChieu: 'Ngực bụng ngược chiều', ngungTho: 'Ngưng thở' },
  'Gắng sức': { rutDuoiSuon: 'Rút lõm dưới sườn', rutLienSuon: 'Rút lõm liên sườn', rutHomUc: 'Rút lõm hõm trên ức', canhMui: 'Phập phồng cánh mũi', gatGu: 'Gật gù theo nhịp thở' },
  'Màu da': { hong: 'Hồng', tai: 'Tái', tim: 'Tím quanh môi và lưỡi', noiBong: 'Nổi bông' },
  'Tri giác': { quayKhoc: 'Quấy khóc', liBi: 'Li bì', khongDapUng: 'Không đáp ứng', nhamMat: 'Nhắm mắt' },
};
export const DUNG_CU = { gongMui: 'Gọng mũi', matNaOxy: 'Mặt nạ oxy', tuiDuTru: 'Túi dự trữ', nacVenturi: 'Nấc Venturi', matNaKhiDung: 'Mặt nạ khí dung', bongMask: 'Bóng mask', ongHut: 'Ống hút', dauDoSpO2: 'Đầu dò SpO2', kimLuon: 'Kim luồn', dienCuc: 'Điện cực' };
export const mucNen = () => ({ nguPhai: 1, nguTrai: 1, bungPhong: .6, nghichChieu: 0, ngungTho: 0, rutDuoiSuon: 0, rutLienSuon: 0, rutHomUc: 0, canhMui: 0, gatGu: 0, hong: 0, tai: 0, tim: 0, noiBong: 0, quayKhoc: 0, liBi: 0, khongDapUng: 0, nhamMat: 0, bopBong: 0 });

const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _m = new THREE.Quaternion();

// Thế nằm theo tri giác: [xương, trục, độ]. Trục tính trong hệ của giường: x ngang, y lên, z về chân giường.
const N = new THREE.Vector3(0, Math.cos(.62), Math.sin(.62)), D = new THREE.Vector3(0, Math.sin(.62), -Math.cos(.62)); // vuông góc và dọc theo lưng giường
const hai = f => [...f('L', 1), ...f('R', -1)];
const THE = {
  liBi: [['neck02', D, 9], ['head', D, 15], ['head', N, 7], ['neck02', X, 3], ...hai((s, k) => [['upperleg01' + s, N, k * 3], ['lowerleg01' + s, Z, -k * 3], ['foot' + s, X, 9]])],
  khongDapUng: [['neck02', D, 14], ['head', D, 27], ['head', N, 9], ['neck02', X, -4], ['head', X, -5], ...hai((s, k) => [['upperarm01' + s, N, k * 13], ['lowerarm01' + s, N, k * 9], ['upperleg01' + s, Y, k * 9], ['foot' + s, X, 22]])],
  quayKhoc: [['neck02', X, -5], ['head', X, -6], ...hai((s, k) => [['upperarm01' + s, X, -30], ['upperarm01' + s, N, k * 12], ['lowerarm01' + s, X, -52], ['lowerarm01' + s, N, -k * 16], ['upperleg01' + s, X, -13], ['lowerleg01' + s, X, 24], ...[2, 3, 4, 5].flatMap(i => [[`finger${i}-1${s}`, 'nam', 32], [`finger${i}-2${s}`, 'nam', 38]])])],
};

export function vatLieuDa(m, matNa, daMin, U) {
  m.transparent = false; m.depthWrite = true; m.side = THREE.FrontSide; m.metalness = 0; m.roughness = .56;
  daMin.wrapS = daMin.wrapT = THREE.RepeatWrapping; daMin.repeat.set(22, 22); m.normalMap = daMin; m.normalScale.set(.32, .32);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uMatNa: { value: matNa } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _lom; varying vec3 vLom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLom = _lom;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLom; uniform sampler2D uMatNa; uniform vec4 uMau; uniform vec3 uRut; vec3 mna;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        mna = texture2D(uMatNa, vMapUv).rgb; vec3 c = diffuseColor.rgb; float L = dot(c, vec3(.3, .59, .11)); // uMau: hồng, tái, tím, nổi bông
        c *= mix(vec3(1.), vec3(1.05, .925, .915), uMau.x);
        c = mix(c, mix(vec3(L), c, .42) * vec3(1.06, 1.05, 1.) + .035, uMau.y * .85);
        c = mix(c, c * vec3(.60, .36, .50), uMau.w * mna.r * .66); c = mix(c, mix(vec3(L), c, .62) * vec3(1., .98, 1.), uMau.w * (1. - mna.r) * .6);
        c = mix(c, c * vec3(.80, .85, .98), uMau.z * .42);
        c = mix(c, c * vec3(.60, .62, .86), uMau.z * mna.g * mna.g * .72);
        c = mix(c, vec3(L) * vec3(.47, .36, .56), uMau.z * mna.b * .84);
        c *= 1. - clamp(dot(vLom * vec3(.32, .36, .52), uRut), 0., .6) * vec3(.85, 1., 1.05);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .40, mna.b);');
  };
}

// giác mạc: chỉ cộng thêm ánh phản chiếu, tạo cảm giác mắt ướt
export function matUot(matCau) {
  const gm = matCau.geometry.clone(), uv = gm.attributes.uv, ix = gm.index.array, a = []; for (let i = 0; i < ix.length; i += 3) { const u = uv.getX(ix[i]), v = uv.getY(ix[i]); if (Math.hypot(u - .935, v - .933) < .08) a.push(ix[i], ix[i + 1], ix[i + 2]); }
  if (a.length) { gm.setIndex(a); const s = new THREE.SkinnedMesh(gm, new THREE.MeshStandardMaterial({ color: '#000', roughness: .12, userData: { mt: .06 }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.bind(matCau.skeleton, matCau.bindMatrix); s.frustumCulled = false; matCau.parent.add(s); }
}

export async function napBe(cha, goc = 'mohinh/') {
  const [g, matNa, daMin] = await Promise.all([napGlb(goc + 'beBonTuoi.glb'), napAnh(goc + 'matNaDa.ktx2'), napAnh(goc + 'daMin.ktx2')]);
  const be = g.scene, luoi = {}, dich = {}, xuong = {}, U = { uMau: { value: new THREE.Vector4() }, uRut: { value: new THREE.Vector3() } };
  let moc = null, matCau = null, luoiMieng = null, luoiO = null, rang = null;
  be.traverse(o => { if (o.isBone) xuong[o.name] = o; if (o.userData.moc) moc = JSON.parse(o.userData.moc); });
  be.traverse(o => {
    if (!o.isMesh) return; o.frustumCulled = false; const m = o.material, t = m.name; m.depthWrite = true; // bộ nạp tắt ghi chiều sâu với chất liệu trong suốt
    for (const [k, i] of Object.entries(o.morphTargetDictionary || {})) (dich[k] ??= []).push([o, i]);
    const cha2 = o.parent.isGroup && DUNG_CU[o.parent.name] ? o.parent.name : DUNG_CU[o.name] ? o.name : null; if (cha2) (luoi[cha2] ??= []).push(o);
    if (/body/.test(t)) vatLieuDa(m, matNa, daMin, U);
    else if (/high-poly/.test(t)) { m.transparent = false; m.depthWrite = true; m.alphaTest = .5; m.roughness = .5; m.userData.mt = .35; matCau = o; }
    else if (/tongue/.test(t)) { m.transparent = false; m.depthWrite = true; m.roughness = .3; luoiMieng = m; luoiO = o; m.userData.goc = m.color.clone(); }
    else if (/teeth/.test(t)) { m.transparent = false; m.depthWrite = true; m.roughness = .35; m.color.set('#cfc6b8'); rang = o; }
    else if (/short02/.test(t)) { m.transparent = false; m.alphaTest = .45; m.side = THREE.DoubleSide; m.roughness = .7; m.userData.mt = .6; }
    else if (/TocLon/.test(t)) { m.transparent = false; m.alphaTest = .32; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.roughness = .72; m.color.set('#b9b2ad'); m.userData.mt = .5; }
    else if (/eyebrow|eyelashes/.test(t)) { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; }
    else if (/NhuaTrong/.test(t)) { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; o.renderOrder = 3; }
    else if (/HamMieng/.test(t)) m.side = THREE.DoubleSide;
    else if (/Vai/.test(t)) { m.roughness = .95; m.side = THREE.FrontSide; }
  });
  if (matCau) matUot(matCau);
  cha.add(be); be.updateWorldMatrix(true, true);
  // mỗi thế nằm được đổi sẵn thành góc xoay riêng của từng xương
  const nen = {}, the = {}, chaQ = new THREE.Quaternion(), beQ = be.getWorldQuaternion(new THREE.Quaternion()).invert(), khung = {};
  for (const [n, b] of Object.entries(xuong)) { nen[n] = b.quaternion.clone(); khung[n] = beQ.clone().multiply(b.parent.getWorldQuaternion(chaQ)); }
  const ten = n => n.replace(/[.\-]/g, x => x === '.' ? '' : x), tim = n => xuong[n] ? n : ten(n), vt = n => be.worldToLocal(xuong[tim(n)].getWorldPosition(new THREE.Vector3()));
  const trucNam = (s, i) => { const w = vt('wrist' + s), a = vt('finger2-1' + s).sub(w), c = vt('finger5-1' + s).sub(w), lt = a.cross(c).multiplyScalar(s === 'L' ? -1 : 1).normalize(), d = vt(`finger${i}-2${s}`).sub(vt(`finger${i}-1${s}`)).normalize(); return d.cross(lt).normalize(); };
  const xoay = (n, truc, rad) => { const k = khung[n]; return _p.copy(k).invert().multiply(_q.setFromAxisAngle(truc, rad)).multiply(k); }; // góc xoay quanh trục giường, viết trong hệ xương cha
  for (const [k, ds] of Object.entries(THE)) { const o = the[k] = {}; for (const [n0, tr, do_] of ds) { const n = tim(n0); if (!xuong[n]) { console.warn('thiếu xương', n0); continue; } const truc = tr === 'nam' ? trucNam(n0.at(-1), n0[6]) : tr; o[n] ??= new THREE.Quaternion(); o[n].premultiply(xoay(n, truc, do_ * Math.PI / 180)); } }
  const I = new THREE.Quaternion(), dung = [...new Set(Object.values(the).flatMap(o => Object.keys(o)).concat(['neck02', 'head', 'eyeL', 'eyeR'].map(tim)))];
  const dat = (k, v) => { for (const [o, i] of dich[k] || []) o.morphTargetInfluences[i] = v; };
  const muc = mucNen(), S = { t: 0, chop: 2, nhin: [0, 0], nhinDich: [0, 0], doiNhin: 1 }, cong = {};
  const them = (n, truc, rad) => { n = tim(n); (cong[n] ??= new THREE.Quaternion()).premultiply(xoay(n, truc, rad)); };
  const B = {
    be, muc, xuong, moc, dich, dungHinh: false, // dungHinh: giữ mắt yên để chụp ảnh
    dungCu(k, hien) { for (const o of luoi[k] || []) o.visible = hien; },
    // pha: 0 đến 1 trong một chu kỳ thở, bienDo: độ sâu nhịp thở
    chay(dt, pha, bienDo = 1) {
      const m = muc, t = S.t += dt, tho = (.5 - .5 * Math.cos(pha * Math.PI * 2)) * (1 - m.ngungTho), b = tho * bienDo, nguoc = 1 - 1.7 * m.nghichChieu;
      dat('nguPhai', b * m.nguPhai * nguoc); dat('nguTrai', b * m.nguTrai * nguoc); dat('bungPhong', b * Math.max(m.bungPhong, m.nghichChieu));
      const r = U.uRut.value.set(m.rutDuoiSuon, m.rutLienSuon, m.rutHomUc).multiplyScalar(tho); dat('rutDuoiSuon', r.x); dat('rutLienSuon', r.y); dat('rutHomUc', r.z); dat('canhMui', tho * m.canhMui);
      U.uMau.value.set(m.hong, m.tai, m.tim, m.noiBong); luoiMieng?.color.copy(luoiMieng.userData.goc).lerp(_c.set('#4d4470'), m.tim * .85); luoiMieng?.emissive.setRGB(.05, .045, .13).multiplyScalar(m.tim);
      const mat = 1 - Math.max(m.liBi * .9, m.khongDapUng), khoc = m.quayKhoc * mat, nac = .62 + .38 * Math.sin(pha * Math.PI * 2 + .6);
      // mắt: chớp, nhìn quanh; li bì sụp mi, không đáp ứng nhắm và không chớp
      S.chop -= dt * (1 - .55 * m.liBi) * (m.khongDapUng > .5 ? 0 : 1); if (S.chop < -.16 || B.dungHinh) S.chop = 2 + Math.random() * 3; const chop = S.chop < 0 ? Math.sin(-S.chop / .16 * Math.PI) : 0;
      const nham = kep(Math.max(m.nhamMat, m.liBi * .62, m.khongDapUng * .97, chop, khoc * (.3 + .2 * nac)), 0, 1); dat('matNham', nham);
      dat('khoc', khoc * (.55 + .45 * nac)); if (rang) rang.visible = khoc > .12; if (luoiO) luoiO.visible = khoc < .02 || khoc > .5; // miệng hé vừa thì lưỡi nằm khuất dat('loLang', (1 - khoc) * mat * .22); dat('haMieng', Math.max(m.liBi * .16, m.khongDapUng * .42));
      if (B.dungHinh) S.nhinDich = [0, 0]; else if ((S.doiNhin -= dt) < 0) { S.doiNhin = 1.2 + Math.random() * 2.6; S.nhinDich = [(Math.random() - .5) * .42, (Math.random() - .5) * .16]; } const kn = 1 - Math.exp(-dt * 14); S.nhin[0] += (S.nhinDich[0] * mat - S.nhin[0]) * kn; S.nhin[1] += (S.nhinDich[1] * mat - S.nhin[1]) * kn;
      // tư thế và cử động
      for (const k in cong) cong[k].identity();
      const g2 = m.gatGu * (1 - m.ngungTho) * Math.cos(pha * Math.PI * 2); them('neck02', X, g2 * .085); them('head', X, g2 * .075); // hít vào ngửa, thở ra gục
      for (const e of ['eyeL', 'eyeR']) { them(e, D, S.nhin[0]); them(e, X, S.nhin[1] - .22 * m.khongDapUng); }
      if (khoc > .01) { const s = f => Math.sin(t * f); them('head', D, s(2.1) * .16 * khoc); them('neck02', D, s(1.3) * .1 * khoc); for (const [e, k, f] of [['L', 1, 0], ['R', -1, 1.7]]) { them('upperarm01' + e, X, Math.sin(t * 4.3 + f) * .17 * khoc); them('lowerarm01' + e, X, Math.sin(t * 5.1 + f * 2) * .24 * khoc); them('upperleg01' + e, X, (Math.sin(t * 3.7 + f * 1.8) - .4) * .13 * khoc); them('lowerleg01' + e, X, (1 - Math.sin(t * 3.7 + f * 1.8)) * .13 * khoc); } }
      else if (mat > .3) { them('head', D, Math.sin(t * .37) * .035 * mat); for (const [e, f] of [['L', 0], ['R', 2]]) them('lowerarm01' + e, X, Math.max(0, Math.sin(t * .5 + f)) * -.02 * mat); }
      for (const n of dung) { const q = _m.identity(); if (the.quayKhoc[n]) q.premultiply(_q.copy(I).slerp(the.quayKhoc[n], khoc)); if (the.liBi[n]) q.premultiply(_q.copy(I).slerp(the.liBi[n], m.liBi * (1 - m.khongDapUng))); if (the.khongDapUng[n]) q.premultiply(_q.copy(I).slerp(the.khongDapUng[n], m.khongDapUng)); if (cong[n]) q.premultiply(cong[n]); xuong[n].quaternion.copy(nen[n]).premultiply(q); }
      dat('bopBong', m.bopBong);
    },
  };
  for (const k in DUNG_CU) B.dungCu(k, false);
  return B;
}
const _c = new THREE.Color();
