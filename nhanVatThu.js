// Nhân vật mới, phòng và bộ điều khiển. Mọi dấu hiệu lấy từ thông số có sẵn của ca, không thêm số mới.
import * as THREE from 'three';
import { khoiNap, napGlb } from './nap.js';
import { napBe } from './beBonTuoi.js';
import { napSanPhu } from './sanPhu.js';
import { taoGiuongSan } from './giuongSan.js';
import { napCa } from './boDieuKhien.js';
import { AmThanhBe } from './amThanhBe.js';
import { taoGiangVien } from './giangVien.js';
import { gomVe } from './gomVe.js';
import { lamPhong } from './phong.js';
import { ganNhan } from './nhanMoPhong.js';

const kep01 = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const khoiCu = g => { const a = []; g.traverse(o => { if (o.isMesh && !o.userData.t) a.push(o); }); return a; }; // hình khối cũ, trừ vùng bấm
async function napNguoiNha(cha, tep, daChung) { // daChung: dùng lại ảnh da đã nạp để tải nhẹ hơn
  const [{ scene: g }, da] = await Promise.all([napGlb(tep), daChung]);
  g.traverse(o => {
    if (!o.isMesh) return; o.frustumCulled = false; const m = o.material, t = m.name, toc = /long01|ponytail01/.test(t), mo = /eyebrow|eyelashes/.test(t);
    m.transparent = mo; m.depthWrite = !mo; m.side = mo || toc ? THREE.DoubleSide : THREE.FrontSide; if (toc) m.alphaTest = .35; if (/high-poly/.test(t)) m.alphaTest = .5;
    if (da && /body/.test(t)) { m.map = da.map; m.normalMap = da.normalMap; m.color.copy(da.color); } m.metalness = 0; if (/high-poly|long01|ponytail01/.test(t)) m.userData.mt = .4; m.roughness = /high-poly/.test(t) ? .4 : /casualsuit/.test(t) ? .95 : .62;
  });
  cha.add(g); return g;
}

const matDa = g => { let m; g.traverse(o => { if (o.isMesh && /body/.test(o.material.name)) m ??= o.material; }); return m; };
export async function napNhanVat(bed, bedS, kid, mom, K, tieng, app, wo, W) {
  khoiNap(app.renderer); const beCu = khoiCu(kid), meCu = khoiCu(mom), spCu = khoiCu(wo), goc3 = wo.parent, choMe = napNguoiNha(mom, 'mohinh/meThu.glb'), nenSp = new THREE.Group(); goc3.add(nenSp);
  const [B, me, chi, sp, { dk, ds: dsCa }] = await Promise.all([napBe(bed), choMe, napNguoiNha(mom, 'mohinh/chiGai.glb', choMe.then(matDa)), napSanPhu(nenSp), napCa()]);
  for (const o of spCu) o.layers.set(5); for (const o of meCu) o.layers.set(5);
  for (const o of beCu) o.layers.set(5); kid.position.set(0, .60, -.08); // vùng bấm ở đầu khớp với đầu mới
  ganNhan(bed); ganNhan(bedS, .17, .22); // sản phụ nằm cao hơn nên bảng đầu giường nâng lên
  // sương khí dung: chuyển sang mặt nạ mới, gắn theo xương đầu
  const dau = B.xuong.head, sk = (() => { let s; B.be.traverse(o => { if (o.isSkinnedMesh) s ??= o.skeleton; }); return s; })(), nghich = sk.boneInverses[sk.bones.indexOf(dau)], [x, y, z] = B.moc.mieng, suong = new THREE.Group();
  suong.position.set(x, z, -y - .05).applyMatrix4(nghich); suong.quaternion.setFromRotationMatrix(nghich); dau.add(suong); for (const m of K.mist) { m.layers.set(0); suong.add(m); }
  let canh = bed; while (canh.parent) canh = canh.parent; const phong = await lamPhong(app.renderer, canh, bed); let goiMau, vai; phong.giuong.traverse(o => { if (o.isMesh) { vai = o.material.normalMap; if (/Goi/.test(o.name + o.parent.name)) goiMau = o; } });
  const gs = taoGiuongSan(bedS, vai, goiMau); sp.nem = gs.matNem; wo.position.z -= .18; nenSp.position.set(0, 0, wo.position.z); // thắt lưng khớp chỗ gập của giường, vùng bấm đi theo
  canh.traverse(o => { const m = o.material; if (o.isMesh && m.userData?.mt !== undefined) { m.envMap = canh.environment; m.envMapIntensity = m.userData.mt * canh.environmentIntensity; m.needsUpdate = true; } }); // mắt, tóc nhận ít ánh phản chiếu hơn để thấy rõ tròng đen
  const gom = gomVe(canh, [suong, B.be, me, chi, sp.khungNguoi, gs.nhom]);
  const dauNha = [me, chi].map(g => { const b = g.getObjectByName('head'); return b && [b, b.quaternion.clone()]; }), q = new THREE.Quaternion(), muot = {}, Y = new THREE.Vector3(0, 1, 0), hit = dk.ca.bienDoTho.tiLeHitVao;
  const pha = p => { p -= Math.floor(p); return p < hit ? .5 * p / hit : .5 + .5 * (p - hit) / (1 - hit); }; // hít vào ngắn, thở ra dài, cùng tỉ lệ với tiếng thở trong ống nghe
  let am = null, cu = null, giu = 0; const gv = taoGiangVien(dk, dsCa, app);
  // sản phụ: mọi dấu hiệu lấy từ trạng thái có sẵn của ca Sản, cùng mốc và công thức với hình cũ
  let khamCu = null, sucCu = true, hut = 0; const chaySan = (dt, br, S) => {
    const m = sp.muc, sz = S.sz > 0, cung = sz && S.sz > 62, k = 1 - Math.exp(-dt * 6), v = {
      coCung: cung ? 1 : 0, coGiat: sz && !cung ? kep01(S.sz / 12, .25) : 0, giatMat: sz ? 1 : 0, honMe: !sz && S.stage === 0 ? 1 : 0, luDu: !sz && S.tox ? 1 : 0, tim: kep01((93 - S.v.spo2) / 11, 0, .95), phu: 1, ngungTho: 0, phanXa: S.tox ? 0 : S.stage > 2 ? .25 : S.stage ? .5 : 1 };
    for (const n in v) { muot[n] = (muot[n] ?? v[n]) + (v[n] - (muot[n] ?? v[n])) * k; m[n] = muot[n]; }
    m.botMep = sz && !cung && !W.o2.visible ? 1 : 0; m.nghieng = wo.rotation.z; m.nangDau = Math.max(0, W.rise ?? .52); gs.dat(Math.max(0, m.nangDau - .02));
    if (S.find !== khamCu) { if (khamCu && !sz && S.find?.[0] === 'Phản xạ gân xương') sp.khamGoi(); khamCu = S.find; }
    for (const [n, o] of [['matNaOxy', W.o2], ['gongMui', W.can], ['dauDoSpO2', W.probe], ['kimLuon', W.iv], ['bangHuyetAp', W.cuff], ['daiTimThai', W.belt]]) sp.dungCu(n, o.visible); sp.dungCu('tuiDuTru', W.o2.visible && W.bag.visible); sp.dungCu('bongMask', false); if (S.done.suc && !sucCu) hut = 5; sucCu = S.done.suc; hut -= dt; sp.dungCu('ongHut', hut > 0 && !W.o2.visible);
    sp.chay(dt, pha(br), 1.15);
  };
  return { B, me, chi, sp, gs, dk, gv, gom, get am() { return am; }, song: p => (.5 - .5 * Math.cos(pha(p) * Math.PI * 2)) * (1 - (dk.muc?.ngungTho || 0)), chay(dt, br, ca, S, ms, dangNghe) {
    const nhi = ca === 'nhi'; me.visible = nhi; chi.visible = nenSp.visible = gs.nhom.visible = !nhi; for (const d of dauNha) if (d) d[0].quaternion.copy(d[1]).multiply(q.setFromAxisAngle(Y, Math.sin(ms / 1900) * .08)); if (!nhi) { if (am) am.ra.gain.value = 0; chaySan(dt, br, S); return; }
    if (S !== cu) { cu = S; dk.datLai(); }
    if (S.on) dk.chayKietSuc(S, dt, app.fio2()); dk.dauHieu(S, dt); Object.assign(B.muc, dk.muc);
    giu += ((S.hoTro ? 1 : 0) - giu) * (1 - Math.exp(-dt * 2)); B.muc.liBi *= 1 - .75 * giu; B.muc.nhamMat = .75 * giu; // người bóp bóng giữ đầu ngay, mắt vẫn nhắm
    for (const [k, v] of [['gongMui', K.can], ['matNaOxy', K.o2], ['matNaKhiDung', K.neb], ['dauDoSpO2', K.probe], ['dienCuc', K.leads], ['kimLuon', K.iv]]) B.dungCu(k, v.visible);
    B.dungCu('tuiDuTru', K.o2.visible && K.bag.visible); B.dungCu('nacVenturi', K.o2.visible && K.adp.visible); suong.visible = K.neb.visible;
    B.dungCu('bongMask', !!S.hoTro); if (S.hoTro) for (const k of ['matNaOxy', 'gongMui', 'tuiDuTru', 'nacVenturi']) B.dungCu(k, false);
    const p = pha(br); B.muc.bopBong = S.hoTro ? .5 - .5 * Math.cos(p * Math.PI * 2) : 0; B.chay(dt, p, dk.bienDo(S));
    // tiếng thở nghe trong phòng: tắt khi đang dùng ống nghe hoặc ca chưa chạy
    const [ac, ra] = tieng(); if (ac && !am) { const g = ac.createGain(); g.gain.value = 0; g.connect(ra); am = new AmThanhBe(ac, g); am.tiLe = hit; }
    if (am) { am.ra.gain.setTargetAtTime(S.on && !dangNghe ? .3 : 0, ac.currentTime, .1); Object.assign(am.muc, dk.am); am.chay(br - Math.floor(br), S.v.rr, dk.muc); }
  } };
}
