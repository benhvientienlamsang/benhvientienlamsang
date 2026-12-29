// Bản chạy thử nhân vật mới: chỉ nạp khi địa chỉ có ?thu. Mọi dấu hiệu lấy từ thông số có sẵn của ca, không thêm số mới.
import * as THREE from 'three';
import { khoiNap, napGlb } from './nap.js';
import { napBe } from './beBonTuoi.js';
import { napCa } from './boDieuKhien.js';
import { AmThanhBe } from './amThanhBe.js';
import { taoGiangVien } from './giangVien.js';
import { gomVe } from './gomVe.js';
import { lamPhong } from './phong.js';
import { ganNhan } from './nhanMoPhong.js';

const khoiCu = g => { const a = []; g.traverse(o => { if (o.isMesh && !o.userData.t) a.push(o); }); return a; }; // hình khối cũ, trừ vùng bấm
async function napMe(cha) {
  const g = (await napGlb('mohinh/meThu.glb')).scene;
  g.traverse(o => {
    if (!o.isMesh) return; o.frustumCulled = false; const m = o.material, t = m.name, toc = /ponytail/.test(t), mo = /eyebrow|eyelashes/.test(t);
    m.transparent = mo; m.depthWrite = !mo; m.side = mo || toc ? THREE.DoubleSide : THREE.FrontSide; if (toc) m.alphaTest = .35; if (/high-poly/.test(t)) m.alphaTest = .5;
    m.metalness = 0; if (/high-poly|ponytail/.test(t)) m.userData.mt = .4; m.roughness = /high-poly/.test(t) ? .4 : /casualsuit/.test(t) ? .95 : .62;
  });
  cha.add(g); return g;
}

export async function napNhanVat(bed, bedS, kid, mom, K, tieng, app) {
  khoiNap(app.renderer); const beCu = khoiCu(kid), meCu = khoiCu(mom), [B, me, dk] = await Promise.all([napBe(bed), napMe(mom), napCa('ca/suyHoHap.json')]);
  for (const o of beCu) o.layers.set(5); kid.position.set(0, .60, -.08); // vùng bấm ở đầu khớp với đầu mới
  ganNhan(bed); ganNhan(bedS, .17, .22); // sản phụ nằm cao hơn nên bảng đầu giường nâng lên
  // sương khí dung: chuyển sang mặt nạ mới, gắn theo xương đầu
  const dau = B.xuong.head, sk = (() => { let s; B.be.traverse(o => { if (o.isSkinnedMesh) s ??= o.skeleton; }); return s; })(), nghich = sk.boneInverses[sk.bones.indexOf(dau)], [x, y, z] = B.moc.mieng, suong = new THREE.Group();
  suong.position.set(x, z, -y - .05).applyMatrix4(nghich); suong.quaternion.setFromRotationMatrix(nghich); dau.add(suong); for (const m of K.mist) { m.layers.set(0); suong.add(m); }
  let canh = bed; while (canh.parent) canh = canh.parent; await lamPhong(app.renderer, canh, bed);
  canh.traverse(o => { const m = o.material; if (o.isMesh && m.userData?.mt !== undefined) { m.envMap = canh.environment; m.envMapIntensity = m.userData.mt * canh.environmentIntensity; m.needsUpdate = true; } }); // mắt, tóc nhận ít ánh phản chiếu hơn để thấy rõ tròng đen
  const gom = gomVe(canh, [suong, B.be, me]);
  const meDau = me.getObjectByName('head'), goc = meDau?.quaternion.clone(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), hit = dk.ca.bienDoTho.tiLeHitVao;
  const pha = p => { p -= Math.floor(p); return p < hit ? .5 * p / hit : .5 + .5 * (p - hit) / (1 - hit); }; // hít vào ngắn, thở ra dài, cùng tỉ lệ với tiếng thở trong ống nghe
  let am = null, cu = null, giu = 0; const gv = taoGiangVien(dk, app);
  return { B, me, dk, gv, gom, get am() { return am; }, song: p => (.5 - .5 * Math.cos(pha(p) * Math.PI * 2)) * (1 - (dk.muc?.ngungTho || 0)), chay(dt, br, ca, S, ms, dangNghe) {
    const nhi = ca === 'nhi'; me.visible = nhi; for (const o of meCu) o.userData.an = nhi; if (!nhi) { if (am) am.ra.gain.value = 0; return; } // ca Sản vẫn dùng người chị cũ
    if (S !== cu) { cu = S; dk.datLai(); }
    if (S.on) dk.chayKietSuc(S, dt, app.fio2()); dk.dauHieu(S, dt); Object.assign(B.muc, dk.muc);
    giu += ((S.hoTro ? 1 : 0) - giu) * (1 - Math.exp(-dt * 2)); B.muc.liBi *= 1 - .75 * giu; B.muc.nhamMat = .75 * giu; // người bóp bóng giữ đầu ngay, mắt vẫn nhắm
    for (const [k, v] of [['gongMui', K.can], ['matNaOxy', K.o2], ['matNaKhiDung', K.neb], ['dauDoSpO2', K.probe], ['dienCuc', K.leads], ['kimLuon', K.iv]]) B.dungCu(k, v.visible);
    B.dungCu('tuiDuTru', K.o2.visible && K.bag.visible); B.dungCu('nacVenturi', K.o2.visible && K.adp.visible); suong.visible = K.neb.visible;
    B.dungCu('bongMask', !!S.hoTro); if (S.hoTro) for (const k of ['matNaOxy', 'gongMui', 'tuiDuTru', 'nacVenturi']) B.dungCu(k, false);
    const p = pha(br); B.muc.bopBong = S.hoTro ? .5 - .5 * Math.cos(p * Math.PI * 2) : 0; B.chay(dt, p, dk.bienDo(S)); if (meDau) meDau.quaternion.copy(goc).multiply(q.setFromAxisAngle(Y, Math.sin(ms / 1900) * .08));
    // tiếng thở nghe trong phòng: tắt khi đang dùng ống nghe hoặc ca chưa chạy
    const [ac, ra] = tieng(); if (ac && !am) { const g = ac.createGain(); g.gain.value = 0; g.connect(ra); am = new AmThanhBe(ac, g); am.tiLe = hit; }
    if (am) { am.ra.gain.setTargetAtTime(S.on && !dangNghe ? .3 : 0, ac.currentTime, .1); Object.assign(am.muc, dk.am); am.chay(br - Math.floor(br), S.v.rr, dk.muc); }
  } };
}
