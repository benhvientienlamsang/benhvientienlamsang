// Bản thử thao tác mổ nội soi: ống soi 30 độ, hai dụng cụ xoay quanh trocar, màn hình trực tiếp, tách mạc treo ruột thừa.
import * as THREE from 'three';
import { taoOBung, TROCAR, VOM, DAY } from './oBung.js';
import { nhanHieu, bienTen, gan } from './hieu.js';
import { NUT_NOISOI, taoBangTay, veTrang } from './tayCam.js';
import { taoNutThoat, thoatKinh } from './nutThoat.js?v=2';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), kep = (x, a, b) => Math.min(b, Math.max(a, x)), $ = i => document.getElementById(i), Q = new URLSearchParams(location.search);
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const phong = new THREE.Scene(); phong.background = new THREE.Color('#dfe9e7'); const camera = new THREE.PerspectiveCamera(60, 1, .03, 20), rig = new THREE.Group(); rig.add(camera); phong.add(rig); camera.position.set(0, 1.55, .32);
const son = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o }), khoi = (cha, g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, typeof m === 'string' ? son(m) : m); o.position.set(...p); o.rotation.set(...r); cha.add(o); return o; };
const chu = (x, px, dam) => { x.font = `${dam ? 700 : 500} ${px}px BVP,BVPV,"Segoe UI",sans-serif`; };

/* ---------- phòng mổ thô ---------- */
phong.add(new THREE.HemisphereLight('#ffffff', '#9fb5b0', 1.7)); { const d = new THREE.DirectionalLight('#fff', 1.5); d.position.set(.6, 3, 1.2); phong.add(d); }
khoi(phong, new THREE.PlaneGeometry(7, 7), son('#b9cbc6', { roughness: .5 }), [0, 0, 0], [-PI / 2, 0, 0]); for (const [p, r, c] of [[[0, 1.5, -2.6], 0, '#e9efed'], [[-3.2, 1.5, .5], PI / 2, '#e3ebe8'], [[3.2, 1.5, .5], -PI / 2, '#e3ebe8']]) { khoi(phong, new THREE.PlaneGeometry(7, 3), c, p, [0, r, 0]); }
khoi(phong, new THREE.BoxGeometry(7, .9, .02), '#1f6d6b', [0, .45, -2.58]); gan(phong, bienTen(1.9), [0, 2.42, -2.585]);
const ban = new THREE.Group(); phong.add(ban); // gốc nhóm là rốn, độ cao chỉnh theo người học
ban.position.set(0, 1, -.42); const cotBan = khoi(ban, new THREE.CylinderGeometry(.12, .16, 1, 20), '#c4cfcc', [.1, -.75, 0]); khoi(ban, new THREE.BoxGeometry(2, .08, .56), '#8d9b98', [.2, -.27, 0]);
{ // săng phủ, để hở bụng
  const g = new THREE.PlaneGeometry(2.05, 1.05, 90, 54); g.rotateX(-PI / 2); g.translate(.18, 0, 0); const P = g.attributes.position, ix = [], I = g.index.array; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), e = Math.hypot(x / .235, z / .2), than = -.10 - .035 * Math.abs(x > .3 ? 0 : x < -.25 ? .4 : 0), v = Math.sqrt(Math.max(0, 1 - Math.min(1, (z / .30) ** 2))); let y = -.235 + (than + .235) * v; y = Math.max(y, -.13 + .13 * Math.sqrt(Math.max(0, 1 - (x / .215) ** 2 - (z / .185) ** 2)) - .008); if (Math.abs(z) > .3) y = -.235 - (Math.abs(z) - .3) * 1.7; P.setXYZ(i, x, y + .004 * Math.sin(x * 23) * Math.cos(z * 17), Math.sign(z) * Math.min(Math.abs(z), .3 + (Math.abs(z) - .3) * .12)); if (e < 1) P.setY(i, y - .001); }
  for (let i = 0; i < I.length; i += 3) { let m = 0; for (let k = 0; k < 3; k++) m = Math.max(m, Math.hypot(P.getX(I[i + k]) / .165, P.getZ(I[i + k]) / .135)); if (m > 1) ix.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(ix); g.computeVertexNormals(); khoi(ban, g, son('#2f8a86', { roughness: .95, side: THREE.DoubleSide }));
  const b = new THREE.SphereGeometry(1, 48, 16, 0, PI * 2, 0, PI / 2); b.scale(VOM.r.x, VOM.r.y, VOM.r.z); b.translate(VOM.tam.x, VOM.tam.y, VOM.tam.z); khoi(ban, b, son('#d9a98a', { roughness: .62 })); { const n = 72, d = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, x = Math.cos(a) * .166, z = Math.sin(a) * .137; d.push(V(x, VOM.tam.y + VOM.r.y * Math.sqrt(1 - (x / VOM.r.x) ** 2 - (z / VOM.r.z) ** 2) + .001, z)); } khoi(ban, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(d, true), 120, .0075, 8, true), son('#2a7d79', { roughness: .95 })); } // mép săng
  khoi(ban, new THREE.TorusGeometry(.009, .003, 8, 20), '#b98468', [.012, .0005, .004], [PI / 2, 0, 0]);
}
const bang = (w, h, W, ve) => { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * h / w); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); const o = { m, ve(...a) { g.clearRect(0, 0, c.width, c.height); ve(g, c.width, c.height, ...a); t.needsUpdate = true; } }; return o; };
const nhanBn = bang(.2, .062, 768, (g, W, H) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#0b4a4f'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); g.fillStyle = '#0b2d32'; g.textAlign = 'center'; chu(g, 92, 1); g.fillText('BỆNH NHÂN ẢO', W / 2, H * .46); chu(g, 74, 1); g.fillText('VIRTUAL PATIENT', W / 2, H * .84); }); nhanBn.m.position.set(.33, -.088, .1); nhanBn.m.rotation.set(-PI / 2 + .3, 0, 0); ban.add(nhanBn.m);

/* ---------- ổ bụng và ống soi ---------- */
const { canh: trong, mm, vaCham, manhGan } = taoOBung(), RT = +Q.get('net') || 832;
const khung = new THREE.WebGLRenderTarget(RT, RT, { samples: 4, colorSpace: THREE.SRGBColorSpace }); khung.texture.generateMipmaps = false;
const soi = new THREE.PerspectiveCamera(66, 1, .003, .8), den = new THREE.PointLight('#fff4e8', .034, 0, 1.7); trong.add(soi, den);
const kim = (r, L) => { const g = new THREE.CylinderGeometry(r, r, L, 14); g.translate(0, L / 2, 0); return g; }, Y = V(0, 1, 0), dat = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(Y, _h.subVectors(b, a).normalize()); }, _h = V(0, 0, 0), _t = V(0, 0, 0), _u = V(0, 0, 0), _q = new THREE.Quaternion();
const ongSoi = new THREE.Group(); ban.add(ongSoi); khoi(ongSoi, kim(.005, .33), '#aab4b6', [0, 0, 0]); khoi(ongSoi, new THREE.CylinderGeometry(.016, .016, .05, 18), '#2c3a3c', [0, .335, 0]); khoi(ongSoi, new THREE.BoxGeometry(.045, .09, .05), '#3a4b4e', [0, .4, 0]); khoi(ongSoi, new THREE.CylinderGeometry(.005, .005, .09, 10), '#c9d2d3', [.045, .325, 0], [0, 0, PI / 2]);
const TROC = {}; let bangCam = null, deDung = (() => { try { return localStorage.getItem('noiSoiDe') !== '0'; } catch { return true; } })(); // deDung: kiểu điều khiển dễ, đầu dụng cụ đi cùng chiều tay
for (const [k, r] of [['soi', .0075], ['trai', .0048], ['phai', .0075]]) { const g = new THREE.Group(), p = TROCAR[k], n = _h.copy(p).sub(VOM.tam).divide(_t.copy(VOM.r).multiply(VOM.r)).normalize().clone(); g.position.copy(p); g.quaternion.setFromUnitVectors(Y, n); ban.add(g); TROC[k] = g; khoi(g, new THREE.CylinderGeometry(r + .0012, r + .0012, .035, 18, 1, true), son('#dfe7e8', { side: THREE.DoubleSide }), [0, .01, 0]); khoi(g, new THREE.CylinderGeometry(r + .009, r + .006, .02, 22), k === 'trai' ? '#4f9fd0' : '#3b6f9a', [0, .032, 0]); }
// đầu trocar nhìn từ trong
for (const [k, r] of [['trai', .0048], ['phai', .0075]]) { const p = TROCAR[k], o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .03, 16, 1, true), son('#cfd8da', { side: THREE.DoubleSide, roughness: .3 })); const h = _h.copy(mm.p[40]).sub(p).normalize(); o.quaternion.setFromUnitVectors(Y, h); o.position.copy(p).addScaledVector(h, .022); trong.add(o); }

/* ---------- dụng cụ ---------- */
const DAI = .36, thep = son('#c3ccd0', { metalness: .55, roughness: .3 }), den2 = son('#22282b', { roughness: .45 }), DIEN = son('#d8dfe2', { metalness: .7, roughness: .22 });
class DungCu {
  constructor(ten, loai, goc, mau) {
    Object.assign(this, { ten, loai, goc, tip: goc.clone().add(V(0, .02, 0)), tay: V(0, 0, 0), sau: 0, trongBung: false, bop: 0, dang: null, xoay: 0, bat: false, thay: false, i: ten === 'trai' ? 0 : 1 });
    const n = this.ngoai = new THREE.Group(); ban.add(n); khoi(n, kim(.0026, DAI), loai === 'kep' ? thep : den2); khoi(n, new THREE.CylinderGeometry(.011, .008, .05, 16), mau, [0, DAI + .015, 0]); const tayNam = khoi(n, new THREE.BoxGeometry(.018, .07, .03), mau, [0, DAI + .035, .03], [.7, 0, 0]); if (ten === 'phai') gan(tayNam, nhanHieu(.06, { mau: '#fff' }), [-.0093, 0, 0], [0, -PI / 2, PI / 2]); // nhãn hiệu: chỉ ở tay nắm này và chân màn hình
    const t = this.trong = new THREE.Group(); trong.add(t); khoi(t, kim(.0026, .3), loai === 'kep' ? thep : den2, [0, .017, 0]); khoi(t, new THREE.CylinderGeometry(.0021, .0026, .004, 12), DIEN, [0, .0165, 0]);
    const dien = this.kimLoai = DIEN.clone(); this.ham = [1, -1].map(s => { const h = new THREE.Group(); h.position.y = .015; t.add(h); const g = new THREE.BoxGeometry(.0034, .016, .0016, 1, 8, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = .5 - P.getY(i) / .016; P.setX(i, P.getX(i) * (1 - u * .45)); P.setZ(i, P.getZ(i) + s * .0009 + (loai === 'kep' ? s * .0011 * Math.sin(u * PI) : 0)); } g.translate(0, -.008, 0); g.computeVertexNormals(); khoi(h, g, dien); if (loai === 'kep') for (let i = 0; i < 6; i++) khoi(h, new THREE.BoxGeometry(.0026, .0006, .0005), thep, [0, -.004 - i * .0019, s * .0001]); return h; });
  }
  datTay(H) { this.tay.copy(H); const d = _h.subVectors(this.goc, H), L = d.length(); d.divideScalar(L || 1); this.huong = (this.huong || V(0, -1, 0)).copy(d); this._mui(L < DAI ? DAI - L : -.02); }
  datMui(p) { const d = _h.subVectors(p, this.goc), L = Math.max(.004, d.length()); d.divideScalar(L); this.huong = (this.huong || V(0, -1, 0)).copy(d); this.tay.copy(this.goc).addScaledVector(d, -(DAI - L)); this._mui(L); }
  _mui(s) { this.sau = s; _t.copy(this.goc).addScaledVector(this.huong, s); this.tip.lerp(_t, deDung ? .4 : .55); this.trongBung = s > .012; }
  chay(dt) {
    this.cham = { sau: 0 }; if (this.trongBung) { this.cham = vaCham(this.tip, .0022); }
    // vẽ: thân đi từ mũi về phía lỗ trocar
    dat(this.trong, this.tip, this.goc); _q.setFromAxisAngle(Y, this.xoay); this.trong.quaternion.multiply(_q); const mo = (1 - this.bop) * .42; this.ham[0].rotation.x = mo; this.ham[1].rotation.x = -mo; this.trong.visible = this.trongBung;
    dat(this.ngoai, this.tip, this.goc); this.ngoai.quaternion.multiply(_q); const u = DAY.uDay.value[this.i]; if (this.trongBung) u.set(this.tip.x, this.tip.y, this.tip.z, this.cham.sau > .0002 ? .006 : .0015); else u.set(0, 9, 0, 0);
  }
}
const DC = { trai: new DungCu('trai', 'kep', TROCAR.trai, '#2f7fb8'), phai: new DungCu('phai', 'dot', TROCAR.phai, '#c8553d') };

/* ---------- người phụ giữ camera ---------- */
const nhin = V(-.095, -.155, -.05), huongSoi = V(0, -1, 0), dichNhin = nhin.clone(), LO = TROCAR.soi; let camTay = false, tamSoi = .085; const lanSoi = { goc: 0 };
// chỉnh camera: gan (độ sâu ống soi), vong (xoay ống kính 30 độ quanh trục), lech (dịch khung hình), theo (tự theo dụng cụ hay giữ yên)
const CAM0 = { gan: .085, vong: 0, theo: true, viTri: 'ron' }, CAM = { ...CAM0, lech: V(0, 0, 0) }, VI_TRI = { tren: ['Trên rốn', .03], ron: ['Tại rốn', 0], duoi: ['Dưới rốn', -.03] };
const _n1 = V(0, 0, 0), _n2 = V(0, 0, 0), _n3 = V(0, 0, 0);
function tinhSoi() { // tìm hướng thân ống soi sao cho ống kính nghiêng 30 độ nhìn đúng điểm cần xem, từ phía do người học chọn
  _n1.subVectors(nhin, LO); const xa = _n1.length(); _n1.divideScalar(xa); _n2.copy(Y).addScaledVector(_n1, -Y.dot(_n1)).normalize(); _n3.crossVectors(_n1, _n2); _n2.multiplyScalar(Math.cos(CAM.vong)).addScaledVector(_n3, Math.sin(CAM.vong)); const sau = Math.min(tamSoi, xa - .035);
  const f = h => { _u.copy(nhin).sub(LO).addScaledVector(_n2, h).normalize(); _t.copy(LO).addScaledVector(_u, sau); return _u.angleTo(_h.subVectors(nhin, _t)); }; let a = 0, b = .2; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (f(m) < PI / 6) a = m; else b = m; } f((a + b) / 2); huongSoi.copy(_u); soi.position.copy(LO).addScaledVector(_u, sau);
}
function datSoi() {
  if (!camTay || deDung) { tinhSoi(); soi.up.set(0, 1, 0); soi.lookAt(nhin); }
  else { soi.position.copy(LO).addScaledVector(huongSoi, tamSoi); const x = _t.crossVectors(huongSoi, Y).normalize(); _u.copy(huongSoi).applyAxisAngle(x, -PI / 6).applyAxisAngle(huongSoi, lanSoi.goc); const up = _h.copy(Y).applyAxisAngle(huongSoi, lanSoi.goc); soi.up.copy(up); soi.lookAt(_u.add(soi.position)); }
  den.position.copy(soi.position); dat(ongSoi, soi.position, LO);
}
function dichCam(ngang, doc, gan, xoay) { // dịch theo chiều người học nhìn thấy trên màn hình
  if (ngang || doc) { if (CAM.theo) { _u.set(1, 0, 0).applyQuaternion(soi.quaternion); CAM.lech.addScaledVector(_u, ngang); _u.set(0, 1, 0).applyQuaternion(soi.quaternion); CAM.lech.addScaledVector(_u, doc); CAM.lech.clampLength(0, .07); _u.set(1, 0, 0).applyQuaternion(soi.quaternion); }
    _u.set(1, 0, 0).applyQuaternion(soi.quaternion); nhin.addScaledVector(_u, ngang); _u.set(0, 1, 0).applyQuaternion(soi.quaternion); nhin.addScaledVector(_u, doc); nhin.set(kep(nhin.x, -.17, .1), kep(nhin.y, -.185, -.07), kep(nhin.z, -.13, .1)); }
  if (gan) tamSoi = CAM.gan = kep(CAM.gan + gan, .03, .15); if (xoay) CAM.vong = kep(CAM.vong + xoay, -1.6, 1.6);
}
function veGocCam() { const v = CAM.viTri; Object.assign(CAM, CAM0, { viTri: v }); CAM.lech.set(0, 0, 0); tamSoi = CAM.gan; bangCam?.ve(); }
function datViTri(k) { CAM.viTri = k; const x = VI_TRI[k][1]; LO.set(x, VOM.tam.y + VOM.r.y * Math.sqrt(1 - (x / VOM.r.x) ** 2), 0); const g = TROC.soi; if (g) { g.position.copy(LO); _h.copy(LO).sub(VOM.tam).divide(_t.copy(VOM.r).multiply(VOM.r)).normalize(); g.quaternion.setFromUnitVectors(Y, _h); } bangCam?.ve(); }

/* ---------- màn hình ---------- */
const mh = new THREE.Group(); mh.position.set(-.05, 1.5, -1.35); phong.add(mh); khoi(mh, new THREE.BoxGeometry(1.3, .78, .04), '#1a2224', [0, 0, -.025]); khoi(mh, new THREE.CylinderGeometry(.03, .03, .95, 12), '#8b989a', [0, -.85, -.05]); khoi(mh, new THREE.BoxGeometry(.26, .075, .02), '#1a2224', [0, -.425, -.02]); gan(mh, nhanHieu(.2, { mau: '#dfeeed' }), [0, -.425, -.009]);
const anh = khoi(mh, new THREE.PlaneGeometry(.74, .74), new THREE.ShaderMaterial({ uniforms: { t: { value: khung.texture }, khoi: { value: 0 }, gio: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float khoi, gio;
  void main(){ vec2 p=u-.5; float d=length(p)*2.; vec3 c=texture2D(t,u).rgb; float s=.5+.25*sin(p.x*9.+gio*1.3+sin(p.y*7.-gio))+.25*sin(p.y*11.-gio*1.7+p.x*5.); c=mix(c,vec3(.78,.76,.74),khoi*s*.6); c*=1.-.45*smoothstep(.55,1.,d); c*=1.-smoothstep(.985,1.,d); gl_FragColor=vec4(c,1.); 
  #include <colorspace_fragment>
  }`, toneMapped: false }), [-.24, 0, .001]);
// Hướng dẫn từng bước: [mã, tên, lời]. Lời được đọc từ audio/noisoi.*; sửa lời thì phải tạo lại giọng câu đó.
const HD = {
  trai: ['1. Đưa kẹp vào', 'Đưa tay trái tới lỗ trocar trên xương mu, chỗ mũi tên xanh, rồi đẩy đầu kẹp vào ổ bụng.'],
  phai: ['2. Đưa dụng cụ đốt vào', 'Đưa tay phải tới lỗ trocar hố chậu trái, chỗ mũi tên xanh, rồi đẩy đầu đốt vào ổ bụng.'],
  thay: ['3. Tìm đầu dụng cụ', 'Đưa cả hai đầu dụng cụ vào giữa màn hình và giữ yên. Luôn nhìn thấy đầu dụng cụ khi làm.'],
  cham: ['4. Tập phối hợp', 'Tay phải chạm lần lượt ba chấm sáng. Tay sang phải thì đầu dụng cụ sang trái, vì dụng cụ xoay quanh lỗ trocar.'],
  toiDau: ['5. Tới đầu ruột thừa', 'Tay trái mở hàm kẹp, đưa tới đầu ruột thừa, chỗ mũi tên xanh.'],
  kep: ['6. Kẹp ruột thừa', 'Bóp cò tay trái và giữ. Kẹp nhẹ, không giật.'],
  nang: ['7. Nâng cho căng', 'Giữ cò, đưa đầu kẹp lên cao trên màn hình cho mạc treo căng ra.'],
  toiMac: ['8. Tới mạc treo', 'Tay trái giữ căng. Tay phải đưa đầu đốt tới vòng xanh trên mạc treo, không chạm ruột thừa và manh tràng.'],
  dot: ['9. Đốt mạc treo', 'Giữ nút A. Mô trắng, sém rồi đứt. Xong một điểm thì sang vòng xanh kế tiếp, tới khi mạc treo còn dính 0%.'],
  xong: ['Hoàn tất', 'Mạc treo đã rời hết. Giữ nút B hơn một giây để làm lại, hoặc chọn nút đỏ THOÁT để ra.'],
  tuot: ['Nhắc', 'Ruột thừa đã tuột khỏi hàm kẹp. Kẹp lại rồi nâng nhẹ trước khi đốt tiếp.'],
  sat: ['Nhắc', 'Sát manh tràng. Ngừng đốt và đưa đầu đốt ra xa.'],
  khuat: ['Nhắc', 'Đầu dụng cụ đang khuất hình. Đưa trở lại giữa màn hình rồi mới làm tiếp.'] };
const HD_DE = { // lời thay khi dùng kiểu điều khiển dễ
  trai: ['1. Đưa kẹp vào', 'Bóp cò tay trái. Kẹp tự đi qua lỗ trocar trên xương mu vào giữa màn hình.'],
  phai: ['2. Đưa dụng cụ đốt vào', 'Bóp cò tay phải. Đầu đốt tự đi qua lỗ trocar hố chậu trái vào giữa màn hình.'],
  cham: ['4. Tập phối hợp', 'Tay đi hướng nào, đầu dụng cụ đi hướng đó trên màn hình. Tay phải chạm lần lượt ba chấm sáng.'] };
const loi = m => (deDung && HD_DE[m]) || HD[m];
const THU_TU = ['trai', 'phai', 'thay', 'cham', 'toiDau', 'kep', 'nang', 'toiMac', 'dot'], KHONG_HD = ['Tự làm', 'Đang tắt hướng dẫn. Bấm cần gạt tay trái để bật lại.'];
let huongDan = !Q.has('thi') && (() => { try { return localStorage.getItem('noiSoiHD') !== '0'; } catch { return true; } })();
const tt = { goiY: loi('trai'), ma: 'trai', giayDot: 0, bao: '', muc: 0, buoc: 0, bat: 0, tuot: 0, ngoai: 0, gan: 0, cham: 0, dem: 0, xong: 0, con: 1, fps: 0, thap: 99 };
const hud = bang(.5, .74, 700, (g, W, H, fps) => {
  g.fillStyle = '#10191b'; g.fillRect(0, 0, W, H); g.textAlign = 'left'; const b = huongDan ? tt.goiY : KHONG_HD; g.fillStyle = b[0] === 'Nhắc' ? '#ff8d7a' : '#ffd45e'; let px = 50; do chu(g, px, 1); while (g.measureText(b[0]).width > W - 60 && (px -= 2) > 30); g.fillText(b[0], 34, 76); g.fillStyle = '#eef5f4'; chu(g, 37); { let y = 136, d = ''; for (const t of b[1].split(' ')) { if (d && g.measureText(d + ' ' + t).width > W - 64) { g.fillText(d, 34, y); y += 48; d = t; } else d = d ? d + ' ' + t : t; } g.fillText(d, 34, y); }
  const o = (y, t, v, c = '#eef5f4') => { g.fillStyle = '#9fb8b5'; chu(g, 36); g.fillText(t, 34, y); g.fillStyle = c; chu(g, 40, 1); g.textAlign = 'right'; g.fillText(v, W - 34, y); g.textAlign = 'left'; }; const s = Math.floor(tt.bat);
  const p1 = x => x.toFixed(1).replace('.', ',') + ' giây'; o(436, 'Thời gian', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); o(484, 'Mạc treo còn dính', Math.round(tt.con * 100) + '%'); o(532, 'Thời gian đốt', p1(tt.giayDot), '#ffd45e'); o(580, 'Đốt gần manh tràng', p1(tt.gan), tt.gan > .5 ? '#ff8d7a' : undefined); o(628, 'Tuột khỏi hàm kẹp', tt.tuot + ' lần', tt.tuot ? '#ffb38a' : undefined); o(676, 'Dụng cụ khuất hình', Math.round(tt.ngoai) + ' giây'); o(724, 'Người giữ camera', camTay ? 'bạn' : 'người phụ ảo'); o(772, 'Hình/giây, thấp nhất', fps ? `${fps}, ${tt.thap}` : 'đang đo');
  g.fillStyle = '#fff'; g.fillRect(0, H - 214, W, 214); g.fillStyle = '#0b2d32'; chu(g, 33, 1); g.fillText('Hình ảnh mô phỏng phục vụ', 34, H - 164); g.fillText('đào tạo, không phải người bệnh thật.', 34, H - 122); chu(g, 29); g.fillText('Simulated image for training', 34, H - 74); g.fillText('purposes, not a real patient.', 34, H - 36);
}); hud.m.position.set(.385, 0, .001); mh.add(hud.m); document.fonts?.ready.then(() => { nhanBn.ve(); hud.ve(tt.fps); }); nhanBn.ve(); hud.ve(0);
// dòng báo của dao điện, nằm ở đáy hình nội soi
const baoDot = bang(.72, .062, 1160, (g, W, H, chuBao, mau, muc) => { g.fillStyle = 'rgba(11,21,23,.88)'; g.beginPath(); g.roundRect(0, 0, W, H, 18); g.fill(); if (muc > 0) { g.fillStyle = '#7a3a16'; g.beginPath(); g.roundRect(0, 0, W * Math.min(1, muc), H, 18); g.fill(); } g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'middle'; chu(g, 46, 1); g.fillText(chuBao, W / 2, H / 2 + 3); }); baoDot.m.material.transparent = true; gan(mh, baoDot.m, [-.24, -.335, .004]); baoDot.m.visible = false; let baoCu = '';
const datBao = (t, mau = '#fff', muc = 0) => { const k = t + Math.round(muc * 50); tt.bao = t; tt.muc = muc; baoDot.m.visible = !!t; if (k !== baoCu) { baoCu = k; if (t) baoDot.ve(t, mau, muc); } };

/* ---------- luyện tập ---------- */
const CHAM = [V(-.06, -.115, -.05), V(-.115, -.125, -.03), V(-.085, -.118, -.085)], bi = new THREE.Mesh(new THREE.SphereGeometry(.0032, 16, 12), new THREE.MeshBasicMaterial({ color: '#7dffb0' })); trong.add(bi); bi.visible = false;
const tia = new THREE.Mesh(new THREE.SphereGeometry(.0026, 10, 8), new THREE.MeshBasicMaterial({ color: '#dff3ff' })); trong.add(tia); tia.visible = false;
// chỗ cần đốt kế tiếp, khói và tia lửa ở đầu đốt
const dichDot = new THREE.Mesh(new THREE.TorusGeometry(.0042, .0005, 8, 28), new THREE.MeshBasicMaterial({ color: '#7dffb0', depthTest: false, transparent: true })); dichDot.renderOrder = 8; dichDot.visible = false; trong.add(dichDot);
const KHOI = [], TIALUA = []; { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); for (let i = 0; i < 16; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: '#d9d4ce', transparent: true, opacity: 0, depthWrite: false })); o.visible = false; trong.add(o); KHOI.push({ o, t: 9, v: V(0, 0, 0) }); } const m = new THREE.MeshBasicMaterial({ color: '#ffd27a' }), h = new THREE.SphereGeometry(.0005, 6, 4); for (let i = 0; i < 12; i++) { const o = new THREE.Mesh(h, m); o.visible = false; trong.add(o); TIALUA.push({ o, t: 9, v: V(0, 0, 0) }); } }
const denDot = new THREE.PointLight('#ffb060', 0, .08, 1.6); trong.add(denDot); let nhaKhoi = 0;
function hieuUngDot(dt, p, chay, manh) { // chay: đang đốt; manh: đang chạm mô
  const nn = () => Math.random() - .5; if (chay && manh && (nhaKhoi += dt) > .09) { nhaKhoi = 0; const k = KHOI.find(k => k.t > 1.6); if (k) { k.t = 0; k.o.position.copy(p); k.v.set(nn() * .012, .016 + Math.random() * .01, nn() * .012); } } if (chay && manh) for (const s of TIALUA) if (s.t > .22 && Math.random() < dt * 9) { s.t = 0; s.o.position.copy(p); s.v.set(nn(), Math.random() * .8, nn()).multiplyScalar(.12); break; }
  for (const k of KHOI) { k.t += dt; const u = k.t / 1.6; k.o.visible = u < 1; if (u < 1) { k.o.position.addScaledVector(k.v, dt); k.o.scale.setScalar(.005 + .024 * u); k.o.material.opacity = .42 * (1 - u) * Math.min(1, u * 8); } } for (const s of TIALUA) { s.t += dt; s.o.visible = s.t < .22; if (s.o.visible) { s.v.y -= dt * .5; s.o.position.addScaledVector(s.v, dt); } }
  denDot.position.copy(p); denDot.intensity = chay && manh ? .004 + Math.random() * .004 : 0; const e = DC.phai.kimLoai; e.emissive.set('#ff6a1a'); e.emissiveIntensity += ((chay ? manh ? 1.4 : .35 : 0) - e.emissiveIntensity) * Math.min(1, dt * 12);
}
/* mũi tên chỉ chỗ: ngoài phòng (lỗ trocar) và trong hình nội soi */
const muiTen = (cha, k) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#35e07f', depthTest: false, transparent: true, opacity: .95 }); khoi(g, new THREE.ConeGeometry(.016, .036, 16), m, [0, .05, 0], [PI, 0, 0]).renderOrder = 11; khoi(g, new THREE.CylinderGeometry(.006, .006, .03, 10), m, [0, .083, 0]).renderOrder = 11; g.scale.setScalar(k); g.visible = false; cha.add(g); return g; }, MT_NGOAI = muiTen(ban, 1), MT_TRONG = muiTen(trong, .2);
/* bảng các bước, bên trái màn hình: bước nào xong thì có dấu tích */
const bangBuoc = bang(.62, .74, 744, (g, W, H) => { g.fillStyle = '#062a2d'; g.fillRect(0, 0, W, H); g.textAlign = 'left'; g.fillStyle = '#ffd45e'; chu(g, 44, 1); g.fillText('Các bước', 34, 68); const nay = tt.buoc === 4 ? 9 : THU_TU.indexOf(tt.maBuoc); THU_TU.forEach((m, i) => { const y = 142 + i * 74, xong = i < nay, dang = i === nay; if (dang) { g.fillStyle = '#eef3f1'; g.beginPath(); g.roundRect(18, y - 46, W - 36, 66, 10); g.fill(); } g.fillStyle = dang ? '#10302f' : xong ? '#7dffb0' : '#9fb8b5'; chu(g, 37, dang); g.fillText(HD[m][0], 84, y); if (xong) { g.strokeStyle = '#7dffb0'; g.lineWidth = 7; g.beginPath(); g.moveTo(36, y - 13); g.lineTo(48, y - 1); g.lineTo(68, y - 27); g.stroke(); } }); g.fillStyle = '#9fd6cf'; chu(g, 28); g.fillText('Bấm cần gạt tay trái: tắt, bật hướng dẫn', 34, H - 42); });
bangBuoc.m.position.set(-.985, 0, .13); bangBuoc.m.rotation.y = .45; mh.add(bangBuoc.m); document.fonts?.ready.then(() => bangBuoc.ve());
/* giọng đọc tạo sẵn, giải mã từng câu khi cần */
let GI = null, GP = null, gSrc = null, gLuot = 0; const gBuf = new Map(), daDoc = new Set(), napGiong = () => GI ??= Promise.all([fetch('audio/noisoi.json?v=1').then(r => r.json()), fetch('audio/noisoi.mp3?v=1').then(r => r.arrayBuffer())]).then(([i, p]) => { GP = p; return i; }).catch(() => ({}));
const imLang = () => { gLuot++; try { gSrc?.stop(); } catch { } gSrc = null; };
async function doc(s) { if (!ac || Q.has('im')) return; imLang(); const me = gLuot, r = (await napGiong())?.[s]; if (!r || me !== gLuot) return; let b = gBuf.get(s); if (!b) { try { b = await ac.decodeAudioData(GP.slice(r[0], r[0] + r[1])); } catch { return; } gBuf.set(s, b); } if (me !== gLuot) return; gSrc = ac.createBufferSource(); gSrc.buffer = b; gSrc.connect(ac.destination); gSrc.start(); }
function datHD(v) { huongDan = v; try { localStorage.setItem('noiSoiHD', v ? '1' : '0'); } catch { } if (!v) imLang(); else daDoc.delete(tt.ma); tt.ma = ''; const o = $('hd'); if (o) o.checked = v; bangBuoc.m.visible = v; hud.ve(tt.fps); }
function huongDanBuoc(dt) { // chọn bước theo việc đang diễn ra; lời nhắc giữ ít nhất 2,5 giây để kịp đọc
  const { trai: L, phai: R } = DC, dau = mm.p[(mm.N - 1) * mm.M], xa = L.tip.distanceTo(dau); let m;
  if (tt.buoc === 0) m = !L.trongBung ? 'trai' : !R.trongBung ? 'phai' : 'thay'; else if (tt.buoc === 1) m = 'cham'; else if (tt.buoc === 2) m = L.dang ? 'nang' : xa < (tt.maBuoc === 'kep' ? .02 : .012) ? 'kep' : 'toiDau'; else if (tt.buoc === 3) m = tt.chamMac || tt.maBuoc === 'dot' && (tt.roiMac = tt.chamMac ? 0 : (tt.roiMac || 0) + dt) < 4 ? 'dot' : 'toiMac'; else m = 'xong'; if (tt.chamMac) tt.roiMac = 0;
  if (m !== tt.maBuoc) { tt.maBuoc = m; bangBuoc.ve(); }
  tt.khuat = tt.buoc > 0 && tt.buoc < 4 && [L, R].some(d => d.trongBung && !d.thay) ? (tt.khuat || 0) + dt : 0; let nh = tt.satDot ? 'sat' : tt.buoc === 3 && !L.dang ? 'tuot' : tt.khuat > 1.5 ? 'khuat' : null; if (nh) { tt.nhac = nh; tt.giuNhac = 2.5; } else if ((tt.giuNhac = (tt.giuNhac || 0) - dt) > 0 && tt.nhac !== 'tuot') nh = tt.nhac; const ma = nh || m;
  if (ma !== tt.ma) { tt.ma = ma; tt.goiY = loi(ma); hud.ve(tt.fps); if (huongDan && ac && (nh || !daDoc.has(ma))) { daDoc.add(ma); doc(loi(ma)[1]); } }
  const nhip = .012 * Math.sin(performance.now() / 220), tr = m === 'trai' ? TROCAR.trai : m === 'phai' ? TROCAR.phai : null; MT_NGOAI.visible = huongDan && !!tr; if (tr) MT_NGOAI.position.copy(tr).add(_t.set(0, .035 + nhip, 0));
  const vt = m === 'toiDau' || m === 'kep' || ma === 'tuot' ? dau : m === 'cham' ? bi.position : null; MT_TRONG.visible = huongDan && !!vt; if (vt) { _t.set(0, 1, 0).applyQuaternion(soi.quaternion); MT_TRONG.quaternion.setFromUnitVectors(Y, _t); MT_TRONG.position.copy(vt).addScaledVector(_t, nhip * .2); } if (!huongDan) dichDot.visible = false; }
let ac, bep, xeo; const tieng = (f, s = .08) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); };
const moTieng = () => { ac ??= new AudioContext(); ac.resume?.(); if (!bep) { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = 430; bep = ac.createGain(); bep.gain.value = 0; o.connect(bep).connect(ac.destination); o.start(); const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .3 ? 1 : .35); const n = ac.createBufferSource(), l = ac.createBiquadFilter(); n.buffer = b; n.loop = true; l.type = 'bandpass'; l.frequency.value = 4200; l.Q.value = .7; xeo = ac.createGain(); xeo.gain.value = 0; n.connect(l).connect(xeo).connect(ac.destination); n.start(); } }; // bep: tiếng máy đốt; xeo: tiếng mô xèo khi chạm
const trongHinh = p => { _t.copy(p).project(soi); return Math.hypot(_t.x, _t.y) < .97 && _t.z < 1; };
let quaMo = 0;
const lamLai = () => { mm.datLai(); DC.trai.dang = false; DC.trai.daBop = true; bi.visible = false; daDoc.clear(); tt.ma = tt.maBuoc = ''; tt.giuNhac = 0; quaMo = 0; Object.assign(tt, { giayDot: 0, buoc: 0, bat: 0, tuot: 0, ngoai: 0, gan: 0, cham: 0, dem: -1, xong: 0, con: 1 }); hud.ve(tt.fps); }; // không tải lại trang, để không bị văng khỏi kính
function luyen(dt) {
  const { trai: L, phai: R } = DC; if (tt.buoc < 4 && (tt.buoc || L.trongBung || R.trongBung)) tt.bat += dt; L.thay = L.trongBung && trongHinh(L.tip); R.thay = R.trongBung && trongHinh(R.tip); if (tt.buoc && tt.buoc < 4) for (const d of [L, R]) if (d.trongBung && !d.thay) tt.ngoai += dt;
  if (tt.buoc === 0 && L.thay && R.thay) { tt.dem += dt; if (tt.dem > .6) toi(1); } else if (tt.buoc === 0) tt.dem = 0;
  if (tt.buoc === 1) { bi.visible = true; bi.position.copy(CHAM[tt.cham]); bi.scale.setScalar(1 + .15 * Math.sin(performance.now() / 160)); if (R.tip.distanceTo(bi.position) < .0065) { tieng(880); rung('phai', .7, 60); if (++tt.cham > 2) { bi.visible = false; toi(2); } } }
  // kẹp mô: khép hàm khi chạm
  const mui = _u; mui.copy(L.tip).addScaledVector(L.huong || Y, -.004); if (L.bop > .7 && !L.daBop) { L.daBop = true; if (L.trongBung && mm.kep('trai', mui, .0088)) { L.dang = true; tt.y0 = mui.y; tieng(520); rung('trai', .6, 50); } } if (L.bop < .4) { L.daBop = false; if (L.dang) { mm.tha('trai'); L.dang = false; } } const g = mm.kepBoi.get('trai'); if (g) g.dich = (g.dich || V(0, 0, 0)).copy(mui);
  if (tt.buoc === 2 && L.dang && mui.y > tt.y0 + .014) { tt.dem += dt; if (tt.dem > .5) toi(3); }
  // đốt
  let [kMac, dMac] = mm.gan(R.tip, 'mac'), diemNung = R.tip; if (deDung && tt.buoc === 3 && dichDot.visible && R.tip.distanceTo(dichDot.position) < .0055) { const k = mm.diemDot(R.tip); if (k >= 0) { if (R.tip.distanceTo(mm.p[k]) > .005) diemNung = mm.p[k].clone().lerp(R.tip, .3); kMac = k; dMac = Math.min(dMac, .005); } } // kiểu dễ: đầu đốt nằm trong vòng xanh là coi như chạm mạc treo
  const chamMo = R.trongBung && dMac < .0072, chamRuot = R.trongBung && !chamMo && mm.gan(R.tip, 'ruot')[1] < .0078, dot = R.bat && R.trongBung, sat = R.trongBung && manhGan(R.tip) < .004, _hd = (tt.chamMac = chamMo, tt.satDot = dot && sat), NUTD = renderer.xr.isPresenting ? 'NÚT A' : 'CHUỘT TRÁI'; if (dot) tt.giayDot += dt; tia.visible = dot && chamMo; if (dot) { quaMo = Math.min(1, quaMo + dt * (chamMo ? .32 : .06)); if (chamMo) { tia.position.copy(R.tip); tia.scale.setScalar(.7 + Math.random() * .6); const k = mm.nung(diemNung, dt); if (k.tach) { tieng(240, .05); rung('phai', .8, 40); } else rung('phai', .15, 20); } if (sat) tt.gan += dt; } hieuUngDot(dt, R.tip, dot, chamMo); if (xeo) xeo.gain.setTargetAtTime(dot && chamMo ? .09 : 0, ac.currentTime, .03);
  if (dot && sat) datBao('SÁT MANH TRÀNG: NGỪNG ĐỐT', '#ff8d7a'); else if (dot && chamMo) { const m = kMac < 0 ? 0 : mm.dot[kMac] / 1.8; datBao(m < .55 ? 'ĐANG ĐỐT: mô đang trắng' : 'ĐANG ĐỐT: mô sém, sắp đứt', '#ffd45e', m); } else if (chamRuot && (dot || tt.buoc === 3)) datBao('Đang chạm ruột thừa: lùi về phía mạc treo', '#ffb38a'); else if (dot) datBao('Chưa chạm mạc treo: đưa đầu đốt tới gần hơn', '#ffb38a'); else if (tt.buoc === 3 && huongDan) datBao(chamMo ? `Đã chạm mạc treo: GIỮ ${NUTD} để đốt` : 'Đưa đầu đốt (tay phải) tới vòng xanh', chamMo ? '#7dffb0' : '#fff'); else datBao('');
  const kD = tt.buoc === 3 ? mm.diemDot(R.tip) : -1; dichDot.visible = kD >= 0; if (kD >= 0) { _u.copy(mm.p[kD]); const xa = mm.p[Math.min(kD + mm.M + 1, mm.n - 1)]; for (let i = 1; i < 7 && manhGan(_u) < .0058; i++) _u.copy(mm.p[kD]).lerp(xa, i / 6); dichDot.position.lerp(_u, .25); dichDot.quaternion.copy(soi.quaternion); dichDot.scale.setScalar(1 + .15 * Math.sin(performance.now() / 160)); }
  if (!dot) quaMo = Math.max(0, quaMo - dt * .22); if (bep) bep.gain.setTargetAtTime(dot ? .018 : 0, ac.currentTime, .02);
  const kq = mm.chay(dt, [L, R].filter(d => d.trongBung && !(d === L && L.dang)).map(d => ({ p: d.tip, r: .0024 }))); if (kq.tuot) { L.dang = false; tt.tuot++; tieng(180, .15); rung('trai', 1, 90); } else if (kq.cang > .15 && L.dang) rung('trai', kq.cang * .5, 20);
  if (tt.buoc === 3 && (tt.xong += dt) > .3) { tt.xong = 0; tt.con = mm.conNoi(); if (tt.con < .01) toi(4); }
  for (const d of [L, R]) if (d.cham?.sau > .0008) rung(d.ten, kep(d.cham.sau * 90, .1, .5), 20);
  // người phụ đưa ống soi theo việc đang làm
  const co = [L, R].filter(d => d.trongBung); dichNhin.set(-.095, -.152, -.052); if (co.length) { _t.set(0, 0, 0); for (const d of co) _t.add(d.tip); _t.divideScalar(co.length); dichNhin.lerp(_t, deDung ? .7 : .45); } if (deDung && co.length === 2) { const g = bi.visible ? bi.position : dichDot.visible ? dichDot.position : null; if (g) dichNhin.lerp(g, .45); } dichNhin.add(CAM.lech); if (CAM.theo && !camTay && nhin.distanceTo(dichNhin) > .012) nhin.lerp(dichNhin, 1 - Math.exp(-dt * 1.6)); anh.material.uniforms.khoi.value = quaMo; anh.material.uniforms.gio.value += dt; huongDanBuoc(dt);
}
function toi(b) { tt.buoc = b; tt.dem = 0; tieng(b === 4 ? 1046 : 700, .25); hud.ve(tt.fps); }

/* ---------- tay cầm Quest ---------- */
const tayCam = [0, 1].map(i => { const g = renderer.xr.getControllerGrip(i), c = renderer.xr.getController(i); rig.add(g, c); const t = { g, c: g, tro: c, src: null, lech: V(0, 0, 0), nha: false, cu: {} }; c.addEventListener('connected', e => { t.src = e.data; }); c.addEventListener('disconnected', () => { t.src = null; }); return t; });
const rung = (ten, m, ms) => tayCam.find(t => t.src?.handedness === (ten === 'trai' ? 'left' : 'right'))?.src?.gamepad?.hapticActuators?.[0]?.pulse?.(m, ms);
let choCao = 0; const _e = new THREE.Euler(), hd = taoBangTay(NUT_NOISOI, 1.3); phong.add(hd.m); veTrang($('tayCam'), NUT_NOISOI);
const nutRa = taoNutThoat(() => thoatKinh(renderer, () => { location.href = './'; }), .95, true); nutRa.m.position.set(2.05, 2.05, -2.57); phong.add(nutRa.m, ...nutRa.que);
function docTay(dt) {
  hd.m.position.set(mh.position.x, mh.position.y + .02, mh.position.z + .25); hd.capNhat(dt, tayCam, camera); nutRa.capNhat(tayCam); bangCam.kinh();
  for (const t of tayCam) {
    const s = t.src, gp = s?.gamepad; if (!gp || !['left', 'right'].includes(s.handedness)) continue; const trai = s.handedness === 'left', d = trai ? DC.trai : DC.phai, nut = i => gp.buttons[i]?.value || 0, bam = i => { const v = nut(i) > .5, k = v && !t.cu[i]; t.cu[i] = v; return k; };
    t.g.updateWorldMatrix(true, false); const H = ban.worldToLocal(t.g.getWorldPosition(V(0, 0, 0))); t.g.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ');
    const nuot = nutRa.nuot[trai ? 'L' : 'R'] || bangCam.chi === t || t.nuotCam, co = nuot ? 0 : nut(0), giu = nut(1) > .6; if (nut(0) < .3) t.nuotCam = false;
    if (deDung) { // cùng chiều tay: đo quãng tay đi so với khung hình trước, đổi sang hướng trên màn hình
      const dH = _h.copy(H).sub(t.cuH || H).clone(); (t.cuH ??= V(0, 0, 0)).copy(H);
      if (trai && camTay) { if (!giu) dichCam(dH.x * .6, dH.y * .6, -dH.z * .5, 0); }
      else { if (!d.vao) { if (co > .5) { d.vao = 1; d.mong = d.goc.clone(); d.nhaCo = true; } } else if (d.vao < 2) vaoBung(d, dt); else if (!giu) diTay(d, dH); if (d.mong) d.datMui(d.mong); else d.datMui(_t.copy(d.goc).add(V(0, .004, 0))); d.xoay = _e.z; }
    }
    else if (giu) { t.lech.copy(d.tay).sub(H); t.nha = true; } // nút bên: giữ để đổi thế tay, dụng cụ đứng yên
    else if (trai && camTay) { H.add(t.lechSoi || V(0, 0, 0)); _t.copy(LO).sub(H); const L = _t.length(); huongSoi.copy(_t).divideScalar(L); if (huongSoi.y > -.15) { huongSoi.y = -.15; huongSoi.normalize(); } tamSoi = kep(.33 - L, .02, .15); lanSoi.goc = _e.z - t.z0; }
    else { d.datTay(H.add(t.lech)); d.xoay = _e.z; }
    if (!(trai && camTay)) { if (d.nhaCo && nut(0) < .3 && !(d.vao === 1)) d.nhaCo = false; d.bop = d.nhaCo ? 0 : co; if (!trai) d.bat = nut(4) > .5; } if (trai && bam(4)) { // đổi người cầm camera: hình và dụng cụ không được giật
      camTay = !camTay; if (deDung) { CAM.theo = !camTay && CAM.theo; } else { const h = ban.worldToLocal(t.g.getWorldPosition(V(0, 0, 0))); if (camTay) { t.lechSoi = huongSoi.clone().multiplyScalar(-(.33 - tamSoi)).add(LO).sub(h); t.z0 = _e.z; lanSoi.goc = 0; } else { t.lech.copy(d.tay).sub(h); tamSoi = CAM.gan = .1; const f = V(0, 0, -1).applyQuaternion(soi.quaternion); nhin.copy(soi.position).addScaledVector(f, .1); } } bangCam.ve();
    } if (trai && bam(5)) hd.doi(); if (trai && bam(3)) { datHD(!huongDan); tieng(huongDan ? 900 : 500, .08); } if (!trai) { if (nut(5) > .5) { t.g5 = (t.g5 || 0) + dt; if (t.g5 > 1.2) { t.g5 = -1e9; lamLai(); } } else t.g5 = 0; } // giữ nút B mới làm lại, vì nút này nằm sát nút A đang giữ để đốt
    const cx = gp.axes[2] || 0, cy = gp.axes[3] || 0, m = v => Math.abs(v) > .25 ? v - Math.sign(v) * .25 : 0; // cần gạt chỉnh camera; giữ nút bên rồi gạt lên xuống thì chỉnh độ cao bàn
    if (giu) { if (Math.abs(cy) > .5) ban.position.y = kep(ban.position.y - cy * dt * .25, .7, 1.35); } else if (m(cx) || m(cy)) { if (trai) Math.abs(cx) > Math.abs(cy) ? dichCam(0, 0, 0, m(cx) * dt * 1.6) : dichCam(0, 0, -m(cy) * dt * .09, 0); else dichCam(m(cx) * dt * .11, -m(cy) * dt * .11, 0, 0); }
    if (!trai && bam(3)) { veGocCam(); tieng(700, .08); }
  }
  if (choCao && performance.now() > choCao) { choCao = 0; const h = camera.getWorldPosition(_t).y; if (h > .9) { ban.position.y = kep(h * .61, .7, 1.2); mh.position.y = kep(h - .06, 1, 1.75); } }
}
// kiểu dễ: đầu dụng cụ tự đi qua trocar tới giữa hình rồi mới theo tay
const NGHI = { trai: V(-.112, -.13, -.01), phai: V(-.07, -.13, -.055) }, _r = V(0, 0, 0), _up = V(0, 0, 0), _f = V(0, 0, 0), _m2 = V(0, 0, 0);
function vaoBung(d, dt) { d.tVao = Math.min(1, (d.tVao || 0) + dt / 1.1); const k = d.tVao * d.tVao * (3 - 2 * d.tVao); d.mong.copy(d.goc).lerp(NGHI[d.ten], k); if (d.tVao >= 1) { d.vao = 2; d.tVao = 0; rung(d.ten, .5, 50); } }
function diTay(d, dH) { const L = dH.length(); if (L < 1e-6 || L > .12) return; // nhảy vị trí do mất dấu thì bỏ qua
  _r.set(1, 0, 0).applyQuaternion(soi.quaternion); _up.set(0, 1, 0).applyQuaternion(soi.quaternion); _f.set(0, 0, -1).applyQuaternion(soi.quaternion);
  let gan = 9; if (dichDot.visible && d.ten === 'phai') gan = d.tip.distanceTo(dichDot.position); if (bi.visible && d.ten === 'phai') gan = Math.min(gan, d.tip.distanceTo(bi.position)); const k = .26 + .24 * kep((gan - .008) / .03, 0, 1); // gần đích thì đi chậm lại cho dễ chỉnh
  _m2.copy(d.mong).addScaledVector(_r, dH.x * k).addScaledVector(_up, dH.y * k).addScaledVector(_f, -dH.z * k);
  const ra = p => { _t.copy(p).project(soi); return Math.max(Math.hypot(_t.x, _t.y), _t.z > 1 ? 9 : 0); }, cu = ra(d.mong), moi = ra(_m2);
  if (moi > .72 && moi > cu && CAM.theo && !camTay) { _h.copy(_m2).sub(d.mong); nhin.addScaledVector(_r, _h.dot(_r) * .9).addScaledVector(_up, _h.dot(_up) * .9); datSoi(); soi.updateMatrixWorld(true); soi.matrixWorldInverse.copy(soi.matrixWorld).invert(); } // tới gần mép hình thì camera đi theo
  if (ra(_m2) > .93 && moi > cu) { let duoc = false; for (const [v, x] of [[_up, dH.y], [_r, dH.x], [_f, -dH.z]]) { _m2.copy(d.mong).addScaledVector(v, x * k); if (ra(_m2) <= Math.max(.93, cu)) { duoc = true; break; } } if (!duoc) return; } // không cho đầu dụng cụ ra khỏi hình, vẫn trượt được dọc mép
  const lech = _h.subVectors(_m2, d.tip); if (lech.length() > .02 && d.cham?.sau > .0002) _m2.copy(d.tip).addScaledVector(lech.normalize(), .02); d.mong.copy(_m2); }
function datKieu(v) { deDung = v; try { localStorage.setItem('noiSoiDe', v ? '1' : '0'); } catch { } for (const d of [DC.trai, DC.phai]) { d.mong = v && d.trongBung ? d.tip.clone() : null; d.vao = d.mong ? 2 : 0; d.nhaCo = false; } for (const t of tayCam) { t.cuH = null; if (!v && t.src) { const d = t.src.handedness === 'left' ? DC.trai : DC.phai; t.lech.copy(d.tay).sub(ban.worldToLocal(t.g.getWorldPosition(V(0, 0, 0)))); } } if (camTay) { camTay = false; } tt.ma = ''; daDoc.clear(); bangCam.ve(); }

/* ---------- bảng chỉnh camera và kiểu điều khiển: chĩa tay cầm rồi bóp cò, hoặc bấm chuột ---------- */
bangCam = (() => {
  const W = 744, H = 888, o = bang(.62, .74, W, g => ve(g)), O = []; let chi = -1; const nut = (x, y, w, h, ten, fn, chon, giu = false) => O.push({ x, y, w, h, ten, fn, chon, giu });
  const cs = () => { O.length = 0; nut(24, 128, 340, 74, 'Dễ: cùng chiều tay', () => datKieu(true), deDung); nut(380, 128, 340, 74, 'Như thật: đảo chiều', () => datKieu(false), !deDung);
    Object.keys(VI_TRI).forEach((k, i) => nut(24 + i * 236, 268, 224, 74, VI_TRI[k][0], () => datViTri(k), CAM.viTri === k));
    const b = .0011, L = [['▲ Lên', 260, 410, () => dichCam(0, b, 0, 0)], ['◀ Trái', 24, 494, () => dichCam(-b, 0, 0, 0)], ['Phải ▶', 496, 494, () => dichCam(b, 0, 0, 0)], ['▼ Xuống', 260, 494, () => dichCam(0, -b, 0, 0)], ['Gần', 24, 410, () => dichCam(0, 0, b, 0)], ['Xa', 496, 410, () => dichCam(0, 0, -b, 0)], ['⟲ Xoay kính', 24, 578, () => dichCam(0, 0, 0, -.016)], ['Xoay kính ⟳', 496, 578, () => dichCam(0, 0, 0, .016)], ['Đặt lại', 260, 578, () => veGocCam()]];
    for (const [t, x, y, f] of L) nut(x, y, 224, 74, t, f, false, t !== 'Đặt lại');
    nut(24, 718, 340, 74, 'Tự theo dụng cụ', () => { CAM.theo = true; camTay = false; o.ve(); }, CAM.theo && !camTay); nut(380, 718, 340, 74, 'Giữ yên khung hình', () => { CAM.theo = false; camTay = false; o.ve(); }, !CAM.theo && !camTay); };
  function ve(g) { cs(); g.fillStyle = '#062a2d'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ffd45e'; chu(g, 42, 1); g.fillText('Chỉnh trocar và camera', 24, 44); g.fillStyle = '#cfe3e0'; chu(g, 29, 1); g.fillText('Kiểu điều khiển dụng cụ', 24, 102); g.fillText('Vị trí trocar camera', 24, 242); g.fillText('Khung hình (giữ để đi tiếp)', 24, 384); g.fillText('Người phụ giữ camera', 24, 690);
    O.forEach((n, i) => { g.beginPath(); g.roundRect(n.x, n.y, n.w, n.h, 14); g.fillStyle = i === chi ? '#ffd45e' : n.chon ? '#1f9d8b' : '#eef3f1'; g.fill(); g.fillStyle = n.chon && i !== chi ? '#fff' : '#0b2d32'; g.textAlign = 'center'; let px = 31; do chu(g, px, 1); while (g.measureText(n.ten).width > n.w - 20 && --px > 20); g.fillText(n.ten, n.x + n.w / 2, n.y + n.h / 2 + 2); }); g.fillStyle = '#9fb8b5'; g.textAlign = 'left'; chu(g, 25); g.fillText(camTay ? 'Bạn đang tự cầm camera bằng tay trái.' : 'Cần gạt phải: dịch hình. Cần gạt trái: gần, xa, xoay kính.', 24, 836); g.textBaseline = 'alphabetic'; }
  o.O = O; o.chi = null; const tia = new THREE.Raycaster(), mt = new THREE.Matrix4(); let dang = null;
  o.tim = r => { const h = r.intersectObject(o.m, false)[0]; if (!h) return null; const x = h.uv.x * W, y = (1 - h.uv.y) * H; return { d: h.distance, i: O.findIndex(n => x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h), p: h.point }; };
  o.dat = i => { if (i !== chi) { chi = i; o.ve(); } }; o.tia = tia; o.bam = i => { if (O[i]) { dang = O[i].giu ? O[i].ten : null; O[i].fn(); tieng(620, .05); } }; o.nha = () => { dang = null; };
  o.chay = dt => { if (dang) { const n = O.find(n => n.ten === dang); for (let i = 0; i < Math.max(1, Math.round(dt * 60)); i++) n?.fn(); } };
  const que = [0, 1].map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#ffd45e' })); l.frustumCulled = false; l.visible = false; return l; }); tayCam.forEach((t, i) => t.tro.add(que[i]));
  o.kinh = () => { let c = -1; o.chi = null; tayCam.forEach((t, i) => { que[i].visible = false; const gp = t.src?.gamepad; if (!gp) return; t.tro.updateWorldMatrix(true, false); mt.extractRotation(t.tro.matrixWorld); tia.ray.origin.setFromMatrixPosition(t.tro.matrixWorld); tia.ray.direction.set(0, 0, -1).applyMatrix4(mt); const h = hd.m.visible ? null : o.tim(tia), v = (gp.buttons[0]?.value || 0) > .5; if (h) { que[i].visible = true; que[i].scale.z = h.d; if (!t.coCam || t.nuotCam) { o.chi = t; c = h.i; if (v && !t.coCam) { t.nuotCam = true; o.bam(h.i); } } } if (!v && t.coCam && t.nuotCam) o.nha(); t.coCam = v; }); o.dat(c); };
  o.m.position.set(1.0, 0, .13); o.m.rotation.y = -.45; mh.add(o.m); o.ve(); document.fonts?.ready.then(() => o.ve()); return o; })();
/* ---------- chuột và phím, để xem trên máy tính ---------- */
const ch = { L: V(-.112, -.13, -.01), R: V(-.07, -.13, -.055), dung: 'phai' }, phim = {}; let keo = null, quay = [-.36, 0], dungChuot = false;
const _c2 = new THREE.Vector2(), chuotBang = e => { _c2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); bangCam.tia.setFromCamera(_c2, camera); return bangCam.tim(bangCam.tia)?.i ?? null; };
canvas.addEventListener('pointerdown', e => { moTieng(); if (e.button === 2) { keo = [e.clientX, e.clientY]; return; } { const i = chuotBang(e); if (i != null) { bangCam.bam(i); return; } } DC[ch.dung].bop = 1; if (ch.dung === 'phai') DC.phai.bat = true; }); addEventListener('pointerup', e => { bangCam.nha(); if (e.button === 2) { keo = null; return; } if (ch.dung === 'phai') { DC.phai.bat = false; DC.phai.bop = 0; } else if (!phim.giu) DC.trai.bop = 0; }); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointermove', e => { if (keo) { quay[1] -= (e.clientX - keo[0]) * .003; quay[0] = kep(quay[0] - (e.clientY - keo[1]) * .003, -1.3, .6); keo = [e.clientX, e.clientY]; return; } { const i = renderer.xr.isPresenting ? null : chuotBang(e); bangCam.dat(i ?? -1); canvas.style.cursor = i != null && i >= 0 ? 'pointer' : ''; if (i != null) return; } if (!dungChuot) return; const p = ch.dung === 'phai' ? ch.R : ch.L, k = .00026; _u.set(1, 0, 0).applyQuaternion(soi.quaternion); p.addScaledVector(_u, e.movementX * k); _u.set(0, 1, 0).applyQuaternion(soi.quaternion); p.addScaledVector(_u, -e.movementY * k); });
canvas.addEventListener('wheel', e => { const p = ch.dung === 'phai' ? ch.R : ch.L; _u.set(0, 0, -1).applyQuaternion(soi.quaternion); p.addScaledVector(_u, -e.deltaY * .00004); }, { passive: true });
const PC = new Set(); addEventListener('keydown', e => { PC.add(e.code); if (/^Arrow/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => PC.delete(e.code)); addEventListener('blur', () => PC.clear());
const phimCam = dt => { const p = c => PC.has(c) ? 1 : 0, a = p('ArrowRight') - p('ArrowLeft'), b = p('ArrowUp') - p('ArrowDown'), c = p('KeyW') - p('KeyS'), d = p('KeyE') - p('KeyQ'); if (a || b || c || d) dichCam(a * dt * .08, b * dt * .08, c * dt * .06, d * dt * 1.2); };
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Digit1' || e.code === 'Digit2') ch.dung = e.code === 'Digit1' ? 'trai' : 'phai'; if (e.code === 'Space') { phim.giu = !phim.giu; DC.trai.bop = phim.giu ? 1 : 0; e.preventDefault(); } if (e.code === 'KeyR') lamLai(); if (e.code === 'KeyF') { CAM.theo = !CAM.theo; bangCam.ve(); } if (e.code === 'Digit0') veGocCam(); });
{ const o = $('hd'); o.checked = huongDan; o.onchange = () => datHD(o.checked); bangBuoc.m.visible = huongDan; }
$('may').onclick = () => { moTieng(); napGiong(); tt.ma = ''; dungChuot = true; document.body.classList.add('chay'); };
navigator.xr?.isSessionSupported('immersive-vr').then(ok => { const b = $('kinh'); b.disabled = !ok; b.textContent = ok ? 'Vào kính' : 'Không thấy kính VR'; }).catch(() => { });
$('kinh').onclick = async () => { moTieng(); napGiong(); const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); renderer.xr.setFoveation(.6); await renderer.xr.setSession(s); if ([...(s.supportedFrameRates || [])].includes(72)) s.updateTargetFrameRate(72).catch(() => { }); document.body.classList.add('chay'); choCao = performance.now() + 900; tt.thap = 99; tt.ma = ''; daDoc.clear(); hd.batDau(); };

/* ---------- vòng lặp ---------- */
let truoc = 0, nHinh = 0, moc = 0, chan = 0; const doi = () => { const w = innerWidth, h = innerHeight; if (renderer.xr.isPresenting) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 78 : 56; camera.updateProjectionMatrix(); }; addEventListener('resize', doi); doi();
function veSoi() { const x = renderer.xr.enabled, t = renderer.getRenderTarget(); renderer.xr.enabled = false; renderer.setRenderTarget(khung); renderer.render(trong, soi); renderer.xr.enabled = x; renderer.setRenderTarget(t); }
function buoc(dt) { nutRa.m.visible = renderer.xr.isPresenting; if (!renderer.xr.isPresenting) { DC.trai.datMui(ch.L); DC.phai.datMui(ch.R); camera.rotation.set(quay[0], quay[1], 0, 'YXZ'); phimCam(dt); } else docTay(dt); bangCam.chay(dt); datSoi(); DC.trai.chay(dt); DC.phai.chay(dt); soi.updateMatrixWorld(true); soi.matrixWorldInverse.copy(soi.matrixWorld).invert(); luyen(dt); cotBan.scale.y = kep(ban.position.y - .27, .3, 1.2); cotBan.position.y = -.27 - cotBan.scale.y / 2; }
renderer.setAnimationLoop(ms => { const dt = Math.min(.05, (ms - truoc) / 1000 || .016); truoc = ms; buoc(dt); veSoi(); renderer.render(phong, camera); nHinh++; if (ms - moc > 1000) { if (moc) { tt.fps = Math.round(nHinh * 1000 / (ms - moc)); if (++chan > 4) tt.thap = Math.min(tt.thap, tt.fps); } nHinh = 0; moc = ms; hud.ve(tt.fps); } });
window.nsoi = { CAM, dichCam, datViTri, veGocCam, bangCam, datKieu, vaoBung, diTay, LO, get deDung() { return deDung; }, HD, datHD, bangBuoc, MT_NGOAI, MT_TRONG, get huongDan() { return huongDan; }, hd, nutRa, dichDot, KHOI, baoDot, DC, mm, tt, ch, soi, phong, trong, camera, renderer, ban, mh, nhin, buoc, veSoi, hud, khung, toi, lamLai, quay, docTay, tayCam, buocTay(dt) { datSoi(); DC.trai.chay(dt); DC.phai.chay(dt); soi.updateMatrixWorld(true); luyen(dt); }, get camTay() { return camTay; }, set camTay(v) { camTay = v; } };
