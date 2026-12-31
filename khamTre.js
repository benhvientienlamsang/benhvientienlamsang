// Diễn hoạt thao tác khám IMCI trên người trẻ: hai bàn tay người khám, dụng cụ, đáp ứng của trẻ, góc quay cận cảnh và dấu hiệu bệnh trên da.
// Mọi toạ độ viết trong hệ của trẻ lúc nằm nghỉ, cỡ 4 tuổi: x sang trái của trẻ, y lên trên, z về phía chân. Mốc gắn vào xương nên đi theo khi trẻ cử động hoặc đổi cỡ người.
import * as THREE from 'three';
import { clone as nhanBan } from './lib/SkeletonUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), em = (s, a = 0, b = 1) => { const t = kep((s - a) / (b - a)); return t * t * (3 - 2 * t); }, song = Math.sin, PI2 = Math.PI * 2;
const N = V(0, .87, .49).normalize(), DOC = V(0, .49, -.87).normalize(), MAT = V(0, .3, .95).normalize(), DINH = V(0, .95, -.3).normalize(), X = V(1, 0, 0), Y = V(0, 1, 0), TAY_D = V(-.54, -.47, .7).normalize();
// góc gập ba đốt của ngón cái, trỏ, giữa, nhẫn, út
export const TU_THE = {
  phang: [[.15, .1, .1], [.06, .08, .06], [.06, .08, .06], [.08, .1, .06], [.1, .1, .08]],
  cham: [[.25, .15, .15], [.2, .25, .2], [.2, .25, .2], [.25, .3, .2], [.3, .3, .2]],
  do: [[.1, .15, .2], [.4, .45, .3], [.42, .5, .3], [.45, .5, .3], [.5, .5, .3]],
  om: [[.35, .3, .3], [.6, .75, .45], [.62, .8, .45], [.66, .8, .45], [.7, .8, .45]],
  an: [[.55, .5, .5], [.12, .1, .1], [1.25, 1.45, .9], [1.3, 1.5, .9], [1.3, 1.5, .9]],
  cam: [[.35, .1, .3], [1, .85, .3], [.95, .85, .5], [1.2, 1.3, .8], [1.3, 1.4, .8]],
  bat: [[.1, .3, .3], [.5, .45, .2], [.52, .5, .2], [.55, .48, .2], [1.1, 1, .5]],
};

export function taoKham({ phong, BE, khungTre, banTay, rung = () => { }, LOP = 1 }) {
  const be = BE.be, xuong = BE.xuong, goc = {}, nghich = {};
  /* ---------- mốc trên cơ thể ---------- */
  khungTre.updateWorldMatrix(true, true); be.updateMatrixWorld(true); const kNg = khungTre.matrixWorld.clone().invert();
  for (const [n, b] of Object.entries(xuong)) nghich[n] = new THREE.Matrix4().multiplyMatrices(kNg, b.matrixWorld).invert();
  const daTinh = (() => { // lưới da đứng yên, dò điểm chạm da nhanh hơn nhiều so với dò trên lưới có xương
    let t = null; be.traverse(o => { if (o.isSkinnedMesh && /body/.test(o.material.name)) t = o; }); t.skeleton.update(); const p = t.geometry.attributes.position, a = new Float32Array(p.count * 3), v = V(), m = new THREE.Matrix4().multiplyMatrices(kNg, t.matrixWorld);
    for (let i = 0; i < p.count; i++) { t.getVertexPosition(i, v).applyMatrix4(m); v.toArray(a, i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setIndex(t.geometry.index); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); })();
  const tia = new THREE.Raycaster();
  const da = (x, y, z, n, xa = .15) => { const p = V(x, y, z); tia.set(p.clone().addScaledVector(n, xa), n.clone().negate()); tia.far = xa * 2; const h = tia.intersectObject(daTinh, false)[0]; return h ? h.point.clone() : p; };
  const _v = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
  const moc = (x, p) => { const l = p.clone().applyMatrix4(nghich[x]), b = xuong[x]; return { p, x, w: (o = V()) => o.copy(l).applyMatrix4(b.matrixWorld), h: (d, o = V()) => o.copy(d).transformDirection(nghich[x]).transformDirection(b.matrixWorld) }; };
  const cung = d => d.clone().transformDirection(khungTre.matrixWorld); // hướng cố định theo giường

  const TR = s => s === 'L' ? 1 : -1, F = {}; // mốc bàn chân hai bên
  const GIUA = xuong.wristR ? 1 : 0; if (!GIUA) console.warn('thiếu xương cổ tay');
  const lung = V(0, .75, -.65).normalize(), ganLong = V(.19, -.82, -.53).normalize();
  F.R = { lung: moc('footR', da(-.178, .79, .322, lung, .08)), long: V(-.18, .775, .36) }; F.L = { lung: moc('footL', da(.169, .785, .336, lung, .08)), long: V(.17, .77, .37) };
  const M = {
    vai: moc('shoulder01R', da(-.088, .945, -.375, N)), mieng: moc('head', da(0, 1.047, -.40, MAT)), mui: moc('head', da(0, 1.066, -.40, MAT)), thop: moc('head', da(0, 1.12, -.46, V(0, .88, .3).normalize())), cam: moc('head', da(0, 1.022, -.41, MAT)), gay: moc('head', da(0, 1.07, -.50, V(0, -.35, -.93).normalize())),
    nguc: moc('spine01', da(-.02, .92, -.32, N)), ucDuoi: moc('spine01', da(-.03, .885, -.27, N)), nach: moc('spine01', V(-.092, .9, -.335)), khuyu: moc('lowerarm01R', da(-.18, .835, -.295, V(-.75, .6, .1).normalize(), .08)), giuaTay: moc('upperarm02R', V(-.15, .866, -.32)), momVai: moc('shoulder01R', da(-.115, .93, -.365, V(-.6, .75, 0).normalize(), .1)), momKhuyu: moc('upperarm02R', da(-.187, .826, -.29, V(-.75, .6, .1).normalize(), .08)),
    mach: moc('lowerarm02R', da(-.247, .765, -.2, ganLong, .06)), long: moc('wristR', da(-.283, .728, -.150, ganLong, .06)), lungTay: moc('wristR', da(-.283, .735, -.150, ganLong.clone().negate(), .06)),
  };
  /* ---------- hai bàn tay ---------- */
  const DAN = new THREE.MeshStandardMaterial({ color: '#e2a98a', roughness: .62 });
  const gang = [], taoTay = guong => { const g = nhanBan(banTay); g.scale.set(guong ? -.95 : .95, .95, .95); g.visible = false; phong.add(g); const ng = [], luoi = [], dau = {};
    g.traverse(o => { if (o.isMesh) { const m = o.material.clone(); o.material = m; o.frustumCulled = false; o.layers.enable(LOP); luoi.push({ o, m }); gang.push(m); } });
    for (let f = 1; f <= 5; f++) { dau[f] = g.getObjectByName('dau' + f); for (let j = 1; j <= 3; j++) { const o = g.getObjectByName(`ngon${f}${j}`); if (o) ng.push({ o, q0: o.quaternion.clone(), f, j, a: 0 }); } }
    return { g, ng, luoi, dau, long: g.getObjectByName('long'), P: V(), Q: new THREE.Quaternion(), hien: 0, can: null, tran: false }; };
  const TAY = [taoTay(false), taoTay(true)];
  // p: điểm chạm, n: hướng mu tay, g: hướng ngón tay (đều là hướng thế giới), chỗ: phần bàn tay đặt vào điểm đó
  const tay = (i, p, n, g, tuThe, cho = 'long', tran = false) => { TAY[i].can = { p: p.clone(), n: n.clone(), g: g.clone(), tuThe, cho, tran }; };
  const _t = V();
  function layCho(T, cho, o) { if (cho === 'long') return T.long.getWorldPosition(o); if (cho === 'kep') { T.dau[1].getWorldPosition(o); return o.add(T.dau[2].getWorldPosition(_t)).multiplyScalar(.5); } if (cho === 'bangon') { o.set(0, 0, 0); for (const f of [2, 3, 4]) o.add(T.dau[f].getWorldPosition(_t)); return o.multiplyScalar(1 / 3); } return T.dau[cho].getWorldPosition(o); }
  function chayTay(dt, mo) { const a = 1 - Math.exp(-dt * 11), a2 = 1 - Math.exp(-dt * 9);
    for (const T of TAY) { const c = T.can; if (!c) { T.hien = Math.max(0, T.hien - dt * 3.2); if (T.hien > 0) { T.g.position.addScaledVector(_v.set(-.5, .35, 0).transformDirection(khungTre.matrixWorld), dt * .55); } T.g.visible = T.hien > .02; for (const { m } of T.luoi) { m.transparent = true; m.opacity = T.hien * mo; } continue; }
      const moi = T.hien < .02; T.hien = Math.min(1, T.hien + dt * 4); T.g.visible = true;
      for (const x of T.ng) { const d = TU_THE[c.tuThe][x.f - 1][x.j - 1]; x.a = moi ? d : x.a + (d - x.a) * a2; x.o.quaternion.copy(x.q0).multiply(_q.setFromAxisAngle(X, -x.a)); }
      _y.copy(c.n).normalize(); _z.copy(c.g).addScaledVector(_y, -c.g.dot(_y)).normalize().negate(); _x.crossVectors(_y, _z); _q2.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
      if (moi) { T.Q.copy(_q2); T.lech = _v.set(-.16, .1, .02).transformDirection(khungTre.matrixWorld).multiplyScalar(.2).clone(); } else T.Q.slerp(_q2, a); T.lech.multiplyScalar(Math.exp(-dt * 7));
      T.g.quaternion.copy(T.Q); T.g.position.set(0, 0, 0); T.g.updateMatrixWorld(true); layCho(T, c.cho, _v); if (moi) T.P.copy(c.p); else T.P.lerp(c.p, 1 - Math.exp(-dt * 16)); T.g.position.copy(T.P).sub(_v).add(T.lech); T.g.updateMatrixWorld(true);
      const od = T.hien * mo; for (const { o, m } of T.luoi) { m.transparent = od < .99; m.opacity = od; if (T.tran !== c.tran) m.color.copy(c.tran && /gang/.test(m.name) ? DAN.color : m.userData.g0); } T.tran = c.tran; }
    for (const T of TAY) T.can = null; }
  for (const m of gang) m.userData.g0 = m.color.clone();

  /* ---------- dụng cụ ---------- */
  const vl = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .45, ...o }), DC = {};
  const them = (ten, g) => { g.visible = false; g.traverse(o => { o.layers.enable(LOP); o.frustumCulled = false; }); phong.add(g); DC[ten] = g; return g; };
  const khoi = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  { const g = new THREE.Group(); // nhiệt kế điện tử: đầu dò ở gốc, thân dọc +z
    g.add(khoi(new THREE.CylinderGeometry(.0022, .0022, .02, 12).rotateX(Math.PI / 2), vl('#c9ced2', { metalness: .3, roughness: .3 }), 0, 0, .01), khoi(new THREE.CylinderGeometry(.0052, .003, .04, 14).rotateX(Math.PI / 2), vl('#ffffff'), 0, 0, .038), khoi(new THREE.CapsuleGeometry(.0085, .055, 6, 14).rotateX(Math.PI / 2), vl('#ffffff'), 0, 0, .09), khoi(new THREE.CapsuleGeometry(.0087, .008, 6, 14).rotateX(Math.PI / 2), vl('#1f7fc1'), 0, 0, .118));
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = khoi(new THREE.PlaneGeometry(.034, .0125).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, .0095, .086); g.add(s);
    let cu = null; g.userData.so = x => { if (x === cu) return; cu = x; const k = c.getContext('2d'); k.fillStyle = '#cfe0cf'; k.fillRect(0, 0, 256, 96); k.fillStyle = '#12241a'; k.font = '700 74px "Segoe UI",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(x, 128, 52); t.needsUpdate = true; }; g.userData.so('--,-'); them('nhietKe', g); }
  { const g = new THREE.Group(), nhua = vl('#7cc3ee', { transparent: true, opacity: .55, side: THREE.DoubleSide }); // cốc
    g.add(khoi(new THREE.CylinderGeometry(.03, .024, .065, 28, 1, true), nhua), khoi(new THREE.CircleGeometry(.024, 28).rotateX(-Math.PI / 2), nhua, 0, -.032, 0), khoi(new THREE.CylinderGeometry(.0278, .0236, .042, 28), vl('#bfe6fb', { transparent: true, opacity: .8 }), 0, -.0105, 0), khoi(new THREE.TorusGeometry(.03, .0014, 8, 32).rotateX(Math.PI / 2), vl('#4fa3d8'), 0, .0325, 0)); them('coc', g); }
  { const g = new THREE.Group(), thep = vl('#dfe4e8', { metalness: .35, roughness: .25, side: THREE.DoubleSide }); // thìa: lòng thìa ở gốc, cán dọc +z
    const long = khoi(new THREE.SphereGeometry(1, 20, 10, 0, PI2, Math.PI / 2, Math.PI / 2), thep, 0, .003, 0); long.scale.set(.010, .006, .015); const nuoc = khoi(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), vl('#9fd8f7', { transparent: true, opacity: .85, roughness: .1 }), 0, .0022, 0); nuoc.scale.set(.0088, 1, .0135); const can = khoi(new THREE.BoxGeometry(.005, .0016, .095), thep, 0, .009, .058); can.rotation.x = -.12; g.add(long, nuoc, can); g.userData.nuoc = nuoc; them('thia', g); }
  // thước MUAC: băng quấn tròn quanh cánh tay, ba khoảng màu theo ngưỡng 115 và 125 mm
  const RT = .0285, thuoc = (() => { const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 1024; c.height = 64; const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, 1024, 64); const q = mm => mm / 200 * 1024; for (const [a, b, m] of [[0, 115, '#e2344f'], [115, 125, '#ffcf33'], [125, 200, '#3fae57']]) { k.fillStyle = m; k.fillRect(q(a), 14, q(b) - q(a), 50); } k.fillStyle = '#222'; for (let i = 0; i <= 200; i += 5) k.fillRect(q(i), 0, 2, i % 10 ? 9 : 14);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .7 }), n = 64, vong = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT, .017, n, 1, true), m); vong.geometry.clearGroups(); const duoi = khoi(new THREE.PlaneGeometry(.05, .016), m); const o = khoi(new THREE.BoxGeometry(.012, .021, .0022), vl('#ffffff'), 0, 0, RT + .0014); const s = khoi(new THREE.BoxGeometry(.0018, .017, .0026), vl('#111'), 0, 0, RT + .0018); g.add(vong, duoi, o, s); g.userData = { vong, duoi, o, s, n }; return them('muac', g); })();
  const SANG = new THREE.MeshBasicMaterial({ color: '#ffc21a', transparent: true, opacity: .85, depthTest: false }), DO = new THREE.MeshBasicMaterial({ color: '#ff3b4e', transparent: true, opacity: .8, depthTest: false, side: THREE.DoubleSide });
  const suon = (() => { const g = new THREE.Group(); for (const k of [-1, 1]) { const ds = [[.014, .895, -.315], [.034, .878, -.292], [.056, .862, -.272], [.074, .85, -.258]].map(([x, y, z]) => da(x * k, y, z, N).addScaledVector(N, .003).applyMatrix4(nghich.spine02)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds), 24, .0016, 6), SANG); m.renderOrder = 5; g.add(m); } xuong.spine02.add(g); g.visible = false; g.traverse(o => o.layers.enable(LOP)); DC.suon = g; return g; })();
  const vong = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 40), new THREE.MeshBasicMaterial({ color: '#2f9fe0', transparent: true, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = 5; return them('song' + Math.random(), m); });
  const nhip = them('nhip', new THREE.Mesh(new THREE.RingGeometry(.8, 1, 32), DO)); nhip.renderOrder = 5;
  const cham3 = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(i === 1 ? .0042 : .0032, 12, 8), i === 1 ? DO : SANG); m.renderOrder = 5; return them('cham' + i, m); });
  const moiGoi = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffc21a', transparent: true, depthTest: false, side: THREE.DoubleSide })); moiGoi.renderOrder = 6; moiGoi.visible = false; phong.add(moiGoi);
  const datDC = (ten, p, zz, yy = Y) => { const g = DC[ten]; g.visible = true; _z.copy(zz).normalize(); _x.crossVectors(yy, _z).normalize(); _y.crossVectors(_z, _x); g.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); g.position.copy(p); return g; };

  /* ---------- dấu hiệu bệnh nhìn thấy được ---------- */
  const DAU = new THREE.Group(), U = { value: new THREE.Vector3(0, 0, 0) }; let dauRieng = [];
  be.traverse(o => { if (!o.isSkinnedMesh || !/body/.test(o.material.name)) return; const m = o.material, cu = m.onBeforeCompile, tam = ['eyeL', 'eyeR'].map(n => { const i = o.skeleton.bones.indexOf(xuong[n]); return V().setFromMatrixPosition(o.skeleton.boneInverses[i].clone().invert()); }), ban = tam[0].distanceTo(tam[1]);
    m.onBeforeCompile = (s, r) => { cu(s, r); Object.assign(s.uniforms, { uTrung: U, uML: { value: tam[0] }, uMR: { value: tam[1] }, uBan: { value: ban } }); // mắt trũng: vùng quanh hốc mắt thụt vào và sẫm hơn
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uTrung, uML, uMR; uniform float uBan; varying float vTrung;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat dM = min(distance(position, uML), distance(position, uMR)) / uBan; vTrung = uTrung.x * smoothstep(.30, .36, dM) * (1. - smoothstep(.40, .66, dM)); transformed -= normalize(objectNormal) * vTrung * uBan * .055;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTrung;').replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb *= mix(vec3(1.), vec3(.66, .58, .62), vTrung * .85);\n#include <roughnessmap_fragment>'); };
    m.customProgramCacheKey = () => 'daImci'; m.needsUpdate = true; });
  const gan = (x, p, n, mesh) => { mesh.position.copy(p).applyMatrix4(nghich[x]); mesh.quaternion.setFromUnitVectors(V(0, 0, 1), n.clone().transformDirection(nghich[x])); mesh.layers.enable(LOP); mesh.frustumCulled = false; xuong[x].add(mesh); dauRieng.push(mesh); return mesh; };
  const dia = (r, mau, op = 1) => new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshStandardMaterial({ color: mau, roughness: .6, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  const bong = r => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshStandardMaterial({ color: '#e9dccb', roughness: .18 })); m.scale.set(1, 1.3, .5); return m; };
  let so = 7; const ngau = () => (so = (so * 16807) % 2147483647) / 2147483647;
  const D = { trung: false, mui: false, cham: false, mau: false, phong: false, nhietDo: '37,0', muac: null, ha: false, li: false };
  function datCa(c, kq) { // kq: hàm lấy kết quả của từng việc khám trong ca
    for (const m of dauRieng) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } dauRieng = []; so = 7; if (!c) { U.value.x = 0; return dung(); }
    const s5 = kq('s5'), s6 = kq('s6'); Object.assign(D, { trung: /^Mắt trũng/.test(kq('tc4')), mui: /^Có chảy/.test(kq('s7')), cham: /Có chấm xuất huyết/.test(s5), mau: /(?<!Không )chảy máu mũi/.test(s5), phong: /^Có phỏng nước/.test(s6), nhietDo: (kq('s0').match(/([\d,]+) °C/) || [, '37,0'])[1], muac: +(kq('dd2').match(/MUAC (\d+)/) || [])[1] || null, ha: /háo hức/.test(kq('tc5')) && !/không háo hức/.test(kq('tc5')), li: /li bì/.test(kq('nh4')), kem: /uống kém/.test(kq('tc5')), cung: /^Cổ cứng/.test(kq('s3')) });
    U.value.x = D.trung ? 1 : 0;
    if (D.mui || D.mau) for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const p = da(k * (.0062 + .0004 * i), 1.0585 - .0028 * i, -.40, MAT), m = new THREE.Mesh(new THREE.SphereGeometry(.0017 - .0002 * i, 10, 8), D.mau ? new THREE.MeshStandardMaterial({ color: '#7c1018', roughness: .5 }) : new THREE.MeshStandardMaterial({ color: '#eef3ee', roughness: .05, transparent: true, opacity: .62 })); m.scale.set(1, 1.9, .5); if (D.mau && k > 0) continue; gan('head', p, MAT, m); }
    if (D.cham) for (const [s, a, b] of [['R', [-.19, .815, -.28], [-.255, .765, -.195]], ['L', [.18, .812, -.275], [.236, .76, -.183]]]) for (let i = 0; i < 26; i++) { const t = .08 + .85 * ngau(), n = V((ngau() - .5) * 1.5 + TR(s) * .25, .9, .25).normalize(), p = da(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, n, .05); gan(t < .5 ? 'lowerarm01' + s : 'lowerarm02' + s, p.addScaledVector(n, .0006), n, dia(.0007 + .0007 * ngau(), '#a3122a', .9)); }
    if (D.phong) { const dat = (x, p, n, r) => { gan(x, p.clone().addScaledVector(n, .0005), n, dia(r * 2, '#d8455a', .55)); gan(x, p, n, bong(r)); }; for (const [dx, dz] of [[0, 0], [.008, -.008], [-.012, .004], [.004, .014], [-.006, -.013]]) { dat('wristR', da(-.283 + dx, .728, -.150 + dz, ganLong, .06), ganLong, .0018 + .0006 * ngau()); dat('wristL', da(.264 - dx, .72, -.138 + dz, V(-.19, -.82, -.53).normalize(), .06), V(-.19, -.82, -.53).normalize(), .0018); }
      const g = V(0, -.45, .9).normalize(); for (const s of ['R', 'L']) for (const [dx, dy] of [[0, 0], [.012, .014], [-.011, .010], [.005, -.02], [-.008, -.03]]) dat('foot' + s, da(F[s].long.x + dx, F[s].long.y + dy, F[s].long.z, g, .1), g, .0022 + .0008 * ngau());
      loet.visible = true; } else loet.visible = false; dung(); }
  const loet = new THREE.Group(); { const luoi = be.getObjectByName('tongue01') || null; for (const [x, y] of [[-.007, 0], [.006, .002], [0, -.004]]) { const v = dia(.0026, '#c02234', .9), t = dia(.0016, '#f3ead0', 1); v.position.set(x, y, 0); t.position.set(x, y, .0003); loet.add(v, t); } loet.traverse(o => o.layers.enable(LOP)); }
  const datLoet = p => { loet.position.copy(p.clone().applyMatrix4(nghich.head)); loet.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, .55, .83).normalize().transformDirection(nghich.head)); xuong.head.add(loet); }; datLoet(V(0, 1.0245, -.384)); loet.visible = false;

  /* ---------- kịch bản từng thao tác ---------- */
  // cam: danh sách góc quay nối tiếp [điểm nhìn, hướng từ điểm nhìn tới máy quay, khoảng cách]; T: số giây; chay(s, t, C): s chạy từ 0 đến 1
  const gocQ = (x, y, z, dx, dy, dz, r) => [V(x, y, z), V(dx, dy, dz).normalize(), r], MATQ = r => gocQ(0, 1.066, -.4, -.12, .42, .9, r);
  const xoayNgua = (s, C) => { const a = em(s) * 2.75; C.xoay('lowerarm01R', X, -.34 * em(s)); C.xoay('lowerarm01R', TAY_D, a * .3); C.xoay('lowerarm02R', TAY_D, a * .4); C.xoay('wristR', TAY_D, a * .3); };
  const longTay = () => M.long.h(ganLong), moMieng = (s, C) => { C.muc('haMieng', em(s)); };
  const KB = {
    nh4: [{ T: 3, moc: M.vai, cam: [gocQ(-.01, 1.0, -.38, -.5, .72, .7, .62)], chay(s, t, C) { const l = em(s, .18, .26) * (1 - em(s, .72, .8)) * song(t * 14); C.xoay('spine01', DOC, l * .035); C.xoay('neck02', DOC, l * .04); if (!D.li) C.xoay('head', DOC, -.32 * em(s, .35, .6)); tay(0, M.vai.w().addScaledVector(cung(X), l * .009), M.vai.h(V(-.25, .85, .45)), M.vai.h(V(.75, .1, -.45)), 'do'); C.chu(D.li ? 'Lay gọi trẻ' : 'Lay gọi trẻ, xem trẻ có nhìn theo không'); } }],
    ho3: [{ T: 4, moc: moc('spine02', da(0, .88, -.29, N)), cam: [gocQ(0, .895, -.27, -.8, .55, .5, .5), gocQ(0, .895, -.27, -.5, .75, .6, .46)], chay(s, t, C) { suon.visible = C.hd; C.chu(C.hit ? 'Hít vào' : 'Thở ra'); } }],
    ho4: [{ T: 4, moc: M.mieng, cam: [gocQ(0, 1.03, -.41, -.62, .35, .72, .34)], chay(s, t, C) { C.nghe = 1; vong.forEach((v, i) => { const u = (t * .9 + i / 3) % 1; v.visible = true; v.position.copy(M.mieng.w()).addScaledVector(M.mieng.h(MAT), .012 + u * .07); v.quaternion.setFromUnitVectors(_v.set(0, 0, 1), M.mieng.h(MAT)); v.scale.setScalar(.006 + u * .022); v.material.opacity = (C.hit ? .85 : .25) * (1 - u); }); C.chu(C.hit ? 'Nghe lúc hít vào' : 'Thở ra'); } }],
    tc3: [{ T: 3.4, moc: M.nguc, cam: [gocQ(0, .93, -.2, -.6, .75, .6, 1.12), gocQ(0, .97, -.28, -.35, .8, .7, .8)], chay(s, t, C) { C.chu('Quan sát toàn trạng'); } }],
    tc4: [{ T: 3.6, moc: moc('head', da(0, 1.081, -.4, MAT)), cam: [gocQ(0, 1.08, -.4, -.5, .32, .9, .24), gocQ(0, 1.08, -.4, 0, .36, .93, .22), gocQ(0, 1.08, -.4, .5, .32, .9, .24)], chay(s, t, C) { C.muc('matNham', 0, .5); C.chu('Quan sát hai hốc mắt'); } }],
    tc5: [{ T: 5, moc: M.mieng, cam: [gocQ(-.06, 1.0, -.33, .42, .42, .85, .56), gocQ(-.05, 1.01, -.35, .48, .36, .85, .5)], chay(s, t, C) { // múc nước, đưa đến môi, trẻ nuốt, đưa lại lần nữa
      const v = (s * 2) % 1.0001, den = em(v, .22, .5) * (1 - em(v, .74, .95)), mi = M.mieng, ngang = mi.h(V(-.62, .12, .6)), pc = khungTre.localToWorld(V(-.12, .955, -.2)), pm = mi.w().addScaledVector(mi.h(MAT), .001).addScaledVector(mi.h(Y), -.009);
      const pt = pc.clone().addScaledVector(Y, .03).lerp(pm, den); pt.y += Math.sin(Math.PI * den) * .03; if (D.ha) { C.xoay('neck02', X, .16 * em(v, .15, .45)); C.xoay('head', X, .1 * em(v, .15, .45)); C.xoay('upperarm01R', X, -.35 * em(v, .1, .4)); C.xoay('lowerarm01R', X, -.75 * em(v, .1, .4)); }
      C.muc('haMieng', (D.kem ? .3 : .55) * em(v, .36, .5) * (1 - em(v, .6, .72))); DC.thia.userData.nuoc.visible = v > .2 && v < .62; datDC('thia', pt, ngang); datDC('coc', pc, cung(V(0, 0, 1))); const can = pt.clone().addScaledVector(ngang, .085); can.y += .016; tay(0, can, _v.copy(Y).addScaledVector(ngang, .3).clone(), ngang.clone().negate().addScaledVector(Y, -.35), 'cam', 'kep'); tay(1, pc.clone().add(cung(V(-.55, 0, .8)).multiplyScalar(.032)), cung(V(-.55, 0, .8)), cung(V(.8, .1, .55)), 'om'); C.chu(den > .9 ? 'Quan sát trẻ uống và nuốt' : 'Đưa thìa nước đến môi trẻ'); } }],
    s0: [{ T: 5, moc: M.nach, cam: [gocQ(-.12, .915, -.32, -.5, .7, .62, .42), gocQ(-.13, .9, -.3, -.62, .72, .5, .46)], chay(s, t, C) { // mở nách, đặt đầu dò vào hõm nách, khép tay lại
      const mo = em(s, 0, .16) * (1 - em(s, .38, .56)), kh = em(s, .38, .56), v = em(s, .14, .34); C.xoay('upperarm01R', N, -.3 * mo + .30 * kh); const huong = M.nach.h(V(-.16, .42, .9)), p = M.nach.w().addScaledVector(huong, .10 * (1 - v)); const g = datDC('nhietKe', p, huong, cung(V(-.35, .9, 0))); g.userData.so(s > .86 ? D.nhietDo : '--,-');
      if (s < .42) { tay(0, p.clone().addScaledVector(huong, .1), M.nach.h(V(-.45, .8, -.1)), huong.clone().negate(), 'cam', 'kep'); tay(1, M.khuyu.w(), M.khuyu.h(V(-.85, .45, .1)), M.khuyu.h(V(.3, .5, -.6)), 'om'); } else tay(0, M.khuyu.w(), M.khuyu.h(V(-.85, .5, .1)), M.khuyu.h(V(.35, .45, -.6)), 'do');
      C.chu(s < .16 ? 'Mở hõm nách' : s < .4 ? 'Đặt đầu nhiệt kế vào hõm nách' : s < .86 ? 'Khép cánh tay sát thân, giữ yên' : `Đọc nhiệt độ: ${D.nhietDo} °C`); } }],
    s3: [{ T: 3.2, moc: M.thop, cam: [gocQ(0, 1.105, -.43, -.55, .7, .62, .42)], chay(s, t, C) { const a = em(s, .15, .3) * t * 3; tay(0, M.thop.w().addScaledVector(M.thop.h(V(1, 0, 0)), Math.cos(a) * .006).addScaledVector(M.thop.h(V(0, .3, -.95)), song(a) * .006).addScaledVector(M.thop.h(DINH), .006), M.thop.h(V(-.25, .95, .1)), M.thop.h(V(.9, .12, -.25)), 'cham', 'bangon'); C.chu('Sờ nhẹ vùng thóp trước'); } },
    { T: 4.2, moc: M.gay, cam: [gocQ(0, 1.03, -.40, -1, .3, .4, .6)], chay(s, t, C) { const g = (em(s, .15, .42) * (1 - em(s, .5, .64)) + em(s, .66, .9)) * (D.cung ? .2 : 1); for (const [n, k] of [['neck01', .16], ['neck02', .2], ['neck03', .18], ['head', .16]]) C.xoay(n, X, k * g); if (D.cung) C.xoay('spine03', X, .1 * em(s, .2, .5)); tay(1, M.gay.w(), M.gay.h(V(-.1, -.45, -.9)), M.gay.h(V(.95, .15, -.1)), 'do'); tay(0, M.ucDuoi.w(), M.ucDuoi.h(N), M.ucDuoi.h(V(.9, .05, .1)), 'phang'); C.chu(g > .55 ? 'Cằm gập về phía ngực' : 'Đỡ đầu, gập nhẹ cổ ra trước'); } }],
    s7: [{ T: 3, moc: M.mui, cam: [gocQ(0, 1.062, -.39, -.35, .12, .95, .19), gocQ(0, 1.062, -.39, .15, .1, .98, .17)], chay(s, t, C) { C.chu('Nhìn hai lỗ mũi'); } }],
    s4: [{ T: 4.6, moc: M.nguc, cam: [gocQ(0, .96, -.36, -.35, .8, .55, .42), gocQ(0, .87, -.25, -.4, .8, .55, .4), gocQ(-.2, .81, -.25, -.45, .85, .3, .36), gocQ(-.1, .82, .08, -.5, .8, .4, .44)], chay(s, t, C) { C.chu('Nhìn da từ ngực, bụng đến tay chân'); } }, { T: 3.2, moc: M.mui, cam: [gocQ(0, 1.075, -.4, -.2, .32, .93, .26), gocQ(0, 1.066, -.4, .12, .25, .95, .23)], chay(s, t, C) { C.chu('Nhìn mắt đỏ, chảy nước mũi'); } }],
    s5: [{ T: 4.5, moc: M.lungTay, cam: [gocQ(-.25, .785, -.19, .55, .6, .6, .34), gocQ(-.25, .785, -.19, .6, .5, .55, .3)], chay(s, t, C) { xoayNgua(em(s, 0, .16) * .85, C); const p = M.mach.w(), n = M.mach.h(ganLong), d = M.mach.h(TAY_D); tay(0, p.clone().addScaledVector(n, .002), n.clone().addScaledVector(d, .35).addScaledVector(cung(X), -.5), cung(V(.75, -.45, -.35)), 'bat', 'bangon'); tay(1, M.lungTay.w(), M.lungTay.h(ganLong.clone().negate()), cung(V(.6, 0, -.75)), 'do'); if (s > .24) { const f = (t * 1.85) % 1; nhip.visible = true; nhip.position.copy(p).addScaledVector(n, .014); nhip.quaternion.copy(C.camQ); nhip.scale.setScalar(.007 + .012 * f); nhip.material.opacity = .9 * (1 - f); if (f < C.fTruoc) rung(); C.fTruoc = f; } C.chu(s < .24 ? 'Đặt ba ngón tay lên động mạch quay' : 'Đếm và đánh giá mạch quay'); } },
    { T: 3, moc: F.R.lung, chan: true, cam: [gocQ(-.17, .8, .3, -.55, .7, .1, .4)], chay(s, t, C) { const L = F[C.ben || 'R'].lung, k = (em(s, .2, .5) - em(s, .55, .9)) * .02 - .008; tay(0, L.w().addScaledVector(L.h(V(0, .65, .75)), k), L.h(lung), L.h(V(.85, .15, .15)), 'om'); C.chu('Áp lòng bàn tay, xem bàn chân ấm hay lạnh'); } },
    { T: 4.6, moc: M.nguc, cam: [gocQ(0, .95, -.35, -.35, .8, .55, .4), gocQ(-.16, .87, -.3, -.4, .85, .35, .36), gocQ(-.225, .795, -.235, -.3, .9, .25, .2), gocQ(-.225, .795, -.235, -.5, .8, .25, .19)], chay(s, t, C) { C.chu('Nhìn da ngực, cánh tay, cẳng tay'); } },
    { T: 3.6, moc: M.mieng, cam: [gocQ(0, 1.055, -.4, -.25, .22, .95, .2), gocQ(0, 1.045, -.4, -.1, .25, .97, .17)], chay(s, t, C) { C.muc('haMieng', .8 * em(s, .25, .5)); tay(0, M.cam.w().addScaledVector(M.cam.h(Y), -.022 * em(s, .25, .5)), M.cam.h(V(-.5, -.35, .8)), M.cam.h(V(.75, .35, -.2)), 'an', 2); C.chu(s < .3 ? 'Nhìn hai lỗ mũi' : 'Kéo nhẹ môi dưới, nhìn lợi'); } }],
    s6: [{ T: 3.6, moc: M.lungTay, cam: [gocQ(-.275, .765, -.16, -.25, .9, .35, .3), gocQ(-.285, .765, -.15, -.15, .95, .25, .21)], chay(s, t, C) { xoayNgua(em(s, .05, .35), C); tay(0, M.lungTay.w(), M.lungTay.h(ganLong.clone().negate()), cung(V(.75, 0, -.6)), 'do'); C.chu('Ngửa bàn tay, nhìn lòng bàn tay'); } },
    { T: 4, moc: F.R.lung, chan: true, cam: [gocQ(0, .775, .36, 0, .15, 1, .62), gocQ(-.175, .775, .36, -.1, .05, 1, .28), gocQ(-.175, .775, .36, -.1, .0, 1, .24)], chay(s, t, C) { tay(0, F.R.lung.w().addScaledVector(F.R.lung.h(V(0, .65, .75)), -.012), F.R.lung.h(lung), F.R.lung.h(V(.85, .15, .15)), 'om'); C.chu('Nhìn lòng bàn chân và gối'); } },
    { T: 3.6, moc: M.mieng, cam: [gocQ(0, 1.045, -.4, -.12, .3, .95, .22), gocQ(0, 1.042, -.4, 0, .3, .95, .15)], chay(s, t, C) { moMieng((s - .1) * 3, C); tay(0, M.cam.w().addScaledVector(M.cam.h(Y), -.026 * em(s, .1, .43)), M.cam.h(V(-.5, -.35, .8)), M.cam.h(V(.75, .35, -.2)), 'an', 2); C.chu('Há miệng, nhìn lưỡi và niêm mạc'); } }],
    dd1: [0, 1].map(i => ({ T: 3.6, moc: (i ? F.L : F.R).lung, chan: true, cam: [null], chay(s, t, C) { const b = C.ben || (i ? 'L' : 'R'), L = F[b].lung, an = em(s, .2, .36) * (1 - em(s, .84, .97)), n = L.h(lung); tay(0, L.w().addScaledVector(n, .02 * (1 - em(s, .05, .3)) - .0045 * an), L.h(V(-.45, .75, .5)), L.h(V(.42, -.62, .5)), 'an', 2); if (an > .5) { nhip.visible = true; nhip.position.copy(L.w()).addScaledVector(n, .002); nhip.quaternion.setFromUnitVectors(_v.set(0, 0, 1), n); nhip.scale.setScalar(.013); nhip.material.opacity = .55; } C.chu(s < .3 ? 'Đặt ngón trỏ lên mu bàn chân' : s < .84 ? 'Ấn và giữ' : 'Nhấc tay, nhìn vết lõm'); } })),
    dd2: [{ T: 5, moc: M.giuaTay, cam: [gocQ(-.15, .875, -.325, -.55, .75, .4, .36), gocQ(-.15, .875, -.325, -.7, .7, .3, .28)], chay(s, t, C) { // xác định điểm giữa, quấn thước, kéo khít, đọc số
      C.xoay('upperarm01R', N, -.22 * em(s, 0, .15)); C.xoay('upperarm01R', X, -.12 * em(s, 0, .15)); const a = M.momVai.w(), b = M.momKhuyu.w(), truc = M.giuaTay.h(V(-.078, -.095, .073)), c = M.giuaTay.w(); if (s < .3) [a, a.clone().lerp(b, .5), b].forEach((p, i) => { cham3[i].visible = s > (i === 1 ? .15 : .04); cham3[i].position.copy(p); });
      if (s > .22) { const q = em(s, .24, .55), sit = em(s, .55, .72), ra = M.giuaTay.h(V(-.3, .85, .4)), g = datDC('muac', c, _v.copy(ra).addScaledVector(truc, -ra.dot(truc)).clone(), truc), W = g.userData, k = khungTre.scale.x * (1.3 - .13 * sit); g.scale.set(k, khungTre.scale.x, k); W.vong.geometry.setDrawRange(0, Math.max(6, Math.round(W.n * q) * 6)); const gq = q * PI2; W.duoi.position.set(Math.sin(gq) * RT + Math.cos(gq) * .025, 0, Math.cos(gq) * RT - Math.sin(gq) * .025); W.duoi.rotation.y = gq; W.o.visible = W.s.visible = q > .98; W.o.material.color.set(s < .74 || !D.muac ? '#ffffff' : D.muac < 115 ? '#ff5a70' : D.muac < 125 ? '#ffd84a' : '#62d37a');
        const pt = W.duoi.localToWorld(V(.024, 0, 0)); if (s < .76) tay(0, pt, g.localToWorld(V(-.2, .1, 1)).sub(c), _v.copy(ra).multiplyScalar(-.6).addScaledVector(cung(X), .7).clone(), 'cam', 'kep'); tay(1, M.giuaTay.w().addScaledVector(truc, .085), cung(V(-.35, -.9, .1)), cung(V(.9, -.2, .1)), 'do'); }
      C.chu(s < .22 ? 'Tìm điểm giữa mỏm vai và mỏm khuỷu' : s < .55 ? 'Quấn thước quanh điểm giữa' : s < .75 ? 'Kéo vừa khít, không siết' : D.muac ? `Đọc số: ${D.muac} mm` : 'Trẻ dưới 6 tháng không đo MUAC'); } }],
    tm1: [{ T: 4, moc: M.lungTay, cam: [gocQ(-.31, .765, -.15, -.15, .92, .35, .38), gocQ(-.33, .765, -.14, -.12, .95, .3, .33)], chay(s, t, C) { xoayNgua(em(s, .02, .3), C); const l = longTay(); tay(0, M.long.w().add(cung(V(-1, .1, -.05)).multiplyScalar(.1)), cung(V(.05, -.97, -.15)), cung(V(-.3, .12, .9)), 'phang', 'long', true); tay(1, M.lungTay.w(), l.clone().negate(), cung(V(.55, 0, -.8)), 'do'); C.chu('So lòng bàn tay trẻ với lòng bàn tay mình'); } }],
  };
  for (const [i, b] of [[0, 'R'], [1, 'L']]) KB.dd1[i].cam = [gocQ(F[b].lung.p.x, .80, .31, -.6, .72, .12, .34), gocQ(F[b].lung.p.x, .80, .315, -.7, .6, .05, .26)];
  const PHU = { dem: { cam: [gocQ(0, .9, -.27, -.75, .6, .55, .62)] }, tc6: { cam: [gocQ(-.02, .885, -.22, -.3, .5, .85, .36)] } };

  /* ---------- chạy ---------- */
  let H = null, giuLai = 0, camQ = new THREE.Quaternion(); const gx = new Map(), mu = {}, daXoay = {}, C = { hd: true, hit: false, nghe: 0, ben: null, fTruoc: 1, camQ, xoay(n, truc, r) { if (!xuong[n]) return; const k = n + truc.x.toFixed(1) + truc.y.toFixed(1) + truc.z.toFixed(1), o = gx.get(k) || gx.set(k, { n, truc, a: 0, d: 0 }).get(k); o.d += r; }, muc(k, v, tran = null) { mu[k] ??= { a: 0, d: 0 }; mu[k].d = v; mu[k].tran = tran; }, chu(s) { C.loi = s; }, loi: '' };
  const an = () => { for (const k in DC) DC[k].visible = false; };
  function dung() { H = null; giuLai = 0; an(); moiGoi.visible = false; }
  function batDau(id, b, { mau = false, hd = true, ben = null } = {}) { H = { id, b, k: KB[id][b], t: 0, mau }; C.hd = hd; C.ben = ben; C.fTruoc = 1; giuLai = 0; C.loi = ''; if (H.k.cam[0] == null) console.warn('thiếu góc quay', id); }
  const API = {
    KB, D, batDau, dung, datCa, cung, daTinh, TAY, DC, datLoet, moc, da, C, U,
    co: (id, b) => !!KB[id]?.[b], thoiGian: (id, b) => KB[id][b].T, get H() { return H; }, get dangGiu() { return giuLai > 0; }, get loi() { return C.loi; }, get nghe() { return H ? C.nghe : 0; },
    xong() { if (H) { H.xong = true; giuLai = 1.4; } }, // giữ tư thế cuối một lúc rồi rút tay
    traXuong() { for (const n in daXoay) { xuong[n].quaternion.copy(daXoay[n]); delete daXoay[n]; } },
    // gọi sau BE.chay ở mỗi khung hình
    capNhat(dt, pha, mat) {
      for (const o of gx.values()) o.d = 0; for (const k in mu) { mu[k].d = 0; mu[k].tran = null; } an(); C.nghe = 0; C.hit = pha < .5; let s = 0;
      if (H) { if (H.xong) { giuLai -= dt; if (giuLai <= 0) H = null; } else { H.t += dt; if (H.mau && H.t > H.k.T + .9) H.t = 0; } }
      if (H) { s = kep(H.t / H.k.T); khungTre.updateWorldMatrix(true, false); H.k.chay(s, H.t, C); H.s = s; }
      const a = 1 - Math.exp(-dt * 12); let doi = false; for (const [k, o] of gx) { o.a += (o.d - o.a) * a; if (Math.abs(o.a) < 1e-4 && !o.d) { gx.delete(k); continue; } const x = xuong[o.n]; daXoay[o.n] ??= x.quaternion.clone(); be.getWorldQuaternion(_q); x.parent.getWorldQuaternion(_q2).invert().multiply(_q); x.quaternion.premultiply(_q.setFromAxisAngle(_v.copy(o.truc).applyQuaternion(_q2), o.a)); doi = true; } if (doi) be.updateMatrixWorld(true);
      for (const k in mu) { const o = mu[k]; o.a += (o.d - o.a) * a; for (const [m, i] of BE.dich[k] || []) { const v = m.morphTargetInfluences[i]; m.morphTargetInfluences[i] = o.tran != null && H ? Math.min(v, o.tran) : k === 'haMieng' ? Math.max(o.a, BE.muc.liBi * .16) : Math.max(v, o.a); } } if (mu.haMieng) loet.visible = D.phong && mu.haMieng.a > .3; else loet.visible = false;
      chayTay(dt, H?.mau ? .62 : 1);
    },
    moiGoi(m, t, q) { moiGoi.visible = !!m; if (!m) return; m.w(moiGoi.position); moiGoi.quaternion.copy(q); moiGoi.scale.setScalar(.034 + .008 * song(t * 5)); moiGoi.material.opacity = .65 + .3 * song(t * 5); }, vongMoi: moiGoi,
    // góc quay hiện tại (hệ của trẻ): nội suy êm giữa các góc của bước
    goc(id = H?.id, b = H?.b, s = H?.s || 0) { const ds = (PHU[id] || KB[id][b]).cam, u = kep(s) * (ds.length - 1), i = Math.min(ds.length - 1, Math.floor(u)), j = Math.min(ds.length - 1, i + 1), f = em(u - i); return { tam: ds[i][0].clone().lerp(ds[j][0], f), huong: ds[i][1].clone().lerp(ds[j][1], f).normalize(), xa: ds[i][2] + (ds[j][2] - ds[i][2]) * f }; },
  };
  return API;
}
