// HLKN Điều dưỡng: lấy máu tĩnh mạch, đặt kim luồn, truyền dịch. Làm theo BANGKIMLUON.md (29 bước, 100 điểm, 12 lỗi nặng).
import * as THREE from 'three';
import { khoiNap, napGlb } from './nap.js';
import { nhanHieu, bienTen, gan } from './hieu.js';
import * as DO_ from './kimLuonDo.js';
const { son, khoi, nhanChu, ONG, THU_TU_ONG } = DO_;
const PI = Math.PI, DO = PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), $ = i => document.getElementById(i), Q = new URLSearchParams(location.search);
const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), MOT = V(1, 1, 1), LEN = V(0, 1, 0);

/* ---------- thiết lập của giảng viên ---------- */
const MAC_DINH = { dich: 'Natri clorid 0,9%', theTich: 500, gio: 4, xn: ['citrat', 'huyetThanh', 'edta'], viDu: true };
export const docCauHinh = () => { try { return { ...MAC_DINH, ...(JSON.parse(localStorage.getItem('kimLuonCauHinh')) || {}) }; } catch { return { ...MAC_DINH }; } };
const CH = docCauHinh(), ML_GIO = CH.theTich / CH.gio, GIOT_PHUT = ML_GIO / 3; // dây 20 giọt/ml: ml/giờ chia 3
const NB = { ten: 'LÊ HOÀNG MINH', ns: '14/05/1994', gioi: 'Nam', tuoi: 32 }, NB_KHAC = { ten: 'LÊ HOÀNG MẠNH', ns: '04/05/1994' }; // tên hư cấu
const phieuLech = Q.has('lech') ? Q.get('lech') !== '0' : Math.random() < .3; // phiếu xét nghiệm lấy nhầm của người khác
const thang = d => `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`, homNay = new Date(), HAN_TOT = thang(new Date(homNay.getFullYear() + 1, homNay.getMonth() + 5)), HAN_HET = thang(new Date(homNay.getFullYear(), homNay.getMonth() - 3));
const gioPhut = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/* ---------- phòng ---------- */
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.toneMapping = THREE.ACESFilmicToneMapping; khoiNap(renderer);
const phong = new THREE.Scene(); phong.background = new THREE.Color('#dfe9e7'); const camera = new THREE.PerspectiveCamera(60, 1, .02, 30); camera.position.set(0, 1.5, .35); phong.add(camera);
phong.add(new THREE.HemisphereLight('#ffffff', '#b3bdb8', .9)); { const d = new THREE.DirectionalLight('#fff6ea', 1.5); d.position.set(.8, 3, 1.2); phong.add(d); }
fetch('mohinh/moiTruong.bin').then(r => r.arrayBuffer()).then(mt => { const e = new THREE.DataTexture(new Uint16Array(mt), 128, 64, THREE.RGBAFormat, THREE.HalfFloatType); e.mapping = THREE.EquirectangularReflectionMapping; e.minFilter = e.magFilter = THREE.LinearFilter; e.colorSpace = THREE.LinearSRGBColorSpace; e.needsUpdate = true; const pm = new THREE.PMREMGenerator(renderer); phong.environment = pm.fromEquirectangular(e).texture; phong.environmentIntensity = .55; pm.dispose(); }).catch(() => { });
khoi(phong, new THREE.PlaneGeometry(7, 7), son('#c9d3cf', { roughness: .5 }), [0, 0, 0], [-PI / 2, 0, 0]);
for (const [p, r] of [[[0, 1.5, -3], 0], [[-3.5, 1.5, 0], PI / 2], [[3.5, 1.5, 0], -PI / 2], [[0, 1.5, 3.5], PI]]) khoi(phong, new THREE.PlaneGeometry(7, 3), son('#eef3f0', { roughness: .9 }), p, [0, r, 0]);
khoi(phong, new THREE.PlaneGeometry(7, 7), son('#f7f9f7'), [0, 3, 0], [PI / 2, 0, 0]);
gan(phong, bienTen(1.5), [0, 2.35, -2.98]);
const chu = (g, px, dam) => { g.font = `${dam ? 700 : 500} ${px}px BVP,BVPV,"Segoe UI",sans-serif`; };
const bang = (w, h, W, ve) => { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * h / w); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); return { m, w, h, ve(...a) { ve(g, c.width, c.height, ...a); t.needsUpdate = true; } }; };
const xuongDong = (g, s, x, y, W, cao) => { let d = ''; for (const tu of String(s).split(' ')) { if (g.measureText(d + tu).width > W && d) { g.fillText(d, x, y); y += cao; d = ''; } d += tu + ' '; } if (d) { g.fillText(d, x, y); y += cao; } return y; };

/* ---------- giường và người bệnh ---------- */
let CAO = +Q.get('cao') || .8; // mặt nệm
const san = new THREE.Group(); phong.add(san); // mọi thứ nâng hạ theo người học
const G = new THREE.Group(); san.add(G); // giường và người bệnh: quay 180 độ khi sang bên kia
khoi(G, new THREE.BoxGeometry(.95, .14, 2.02), son('#e9f0f4', { roughness: .95 }), [0, -.07, -.05]); khoi(G, new THREE.BoxGeometry(.99, .05, 2.08), '#9aa7ad', [0, -.165, -.05]);
for (const x of [-.44, .44]) for (const z of [-1, .9]) khoi(G, new THREE.CylinderGeometry(.02, .02, .62, 10), '#8b979d', [x, -.5, z]);
khoi(G, new THREE.BoxGeometry(.97, .5, .03), '#d7e0e4', [0, .08, -1.07]); { const g = new THREE.SphereGeometry(1, 20, 12); g.scale(.27, .055, .17); khoi(G, g, son('#f6f8fa', { roughness: .95 }), [0, .035, -.84]); }
khoi(G, new THREE.BoxGeometry(.6, .012, 1.05), son('#cfe0ea', { roughness: .95 }), [0, .16, .5]).visible = false;
const nb = new THREE.Group(); nb.position.y = .099; G.add(nb);
const nguoi = { xuong: {}, dich: {}, moc: null, san: false };
const TAY = {}; // dữ liệu hai cánh tay trong hệ tọa độ thế giới
const b2t = a => V(a[0], a[2], -a[1]); // Blender (z lên) sang three (y lên)
napGlb('mohinh/benhNhanNam.glb').then(g => {
  const s = g.scene; nb.add(s);
  s.traverse(o => { if (o.isBone) nguoi.xuong[o.name] = o; if (o.userData.moc) nguoi.moc = JSON.parse(o.userData.moc); });
  s.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m = o.material; m.metalness = 0; m.depthWrite = true; if (/eyelash|eyebrow|short|hair/i.test(m.name + o.name)) { m.transparent = false; m.alphaTest = .45; m.side = THREE.DoubleSide; } else if (/high-poly|eye/i.test(m.name)) { m.transparent = false; m.roughness = .25; } else m.transparent = false; for (const [k, i] of Object.entries(o.morphTargetDictionary || {})) (nguoi.dich[k] ??= []).push([o, i]); });
  for (const n of ['head', 'neck02', 'lowerarm01L', 'lowerarm01R', 'upperarm01L', 'upperarm01R', 'lowerarm01.L', 'lowerarm01.R']) if (nguoi.xuong[n]) nguoi.xuong[n].userData.q0 = nguoi.xuong[n].quaternion.clone();
  nguoi.san = true; datBen(ben); tt.nap = true;
}).catch(e => { console.error(e); tt.loi = 'Không nạp được người bệnh'; });
const net = (ten, v) => { for (const [o, i] of nguoi.dich[ten] || []) o.morphTargetInfluences[i] = v; };
const xg = n => nguoi.xuong[n] || nguoi.xuong[n.replace('.', '')];
function capNhatMoc() { // tính lại vị trí hai cánh tay sau khi giường quay hoặc đổi độ cao
  if (!nguoi.moc) return; san.updateMatrixWorld(true); const M = nb.matrixWorld;
  for (const s of ['L', 'R']) { const d = nguoi.moc.tay[s], E = b2t(d.khuyu).applyMatrix4(M), W = b2t(d.coTay).applyMatrix4(M), dai = E.distanceTo(W), a = W.clone().sub(E).normalize(), g = a.clone().cross(LEN).normalize();
    const mat = d.mat.map(r => ({ t: r[0], p: b2t([r[1], r[2], r[3]]).applyMatrix4(M), n: b2t([r[4], r[5], r[6]]).transformDirection(M) }));
    TAY[s] = Object.assign(TAY[s] || { garo: null, sat: null, vet: [], kimLuon: null, truyen: false }, { s, E, W, dai, a, g, mat, rong: d.rong, uV: t => (d.rong[1] / 2) * (.16 * Math.sin(2.6 * t + (s === 'L' ? .4 : 1.1)) + (s === 'L' ? .08 : -.08)) }); }
}
const noiSuy = (T, t) => { const m = T.mat; let i = 0; while (i < m.length - 2 && m[i + 1].t < t) i++; const A = m[i], B = m[i + 1], k = (t - A.t) / (B.t - A.t); return { p: A.p.clone().lerp(B.p, k), n: A.n.clone().lerp(B.n, kep(k)).normalize() }; };
const banKinh = (T, t) => { const r = T.rong, k = kep(t) * 2; return (k < 1 ? r[0] + (r[1] - r[0]) * k : r[1] + (r[2] - r[1]) * (k - 1)) / 2 * (t < 0 ? 1.08 : 1); };
// vị trí một điểm so với cánh tay: t dọc cẳng tay (0 khuỷu, 1 cổ tay), u lệch ngang, d độ sâu dưới da (dương là trong mô)
function tren(T, P) { const t = _a.copy(P).sub(T.E).dot(T.a) / T.dai, s = noiSuy(T, t), R = banKinh(T, t), rel = _b.copy(P).sub(s.p), u = rel.dot(T.g), cong = Math.abs(u) < R ? R - Math.sqrt(R * R - u * u) : R; return { t, u, R, d: -rel.dot(s.n) - cong, n: s.n, p: s.p, trong: Math.abs(u) < R * 1.05 && t > -.5 && t < 1.12 }; }
const matDa = (T, t, u = 0, nhô = 0) => { const s = noiSuy(T, t), R = banKinh(T, t), cong = Math.abs(u) < R ? R - Math.sqrt(R * R - u * u) : R; return s.p.clone().addScaledVector(T.g, u).addScaledVector(s.n, nhô - cong); };
const VUNG = t => t < -.06 ? 'canhTay' : t < .14 ? 'khuyu' : t < .2 ? 'gapKhuyu' : t < .86 ? 'cangTay' : 'coTay';
const TEN_VUNG = { canhTay: 'cánh tay', khuyu: 'nếp khuỷu', gapKhuyu: 'sát nếp khuỷu', cangTay: 'cẳng tay', coTay: 'cổ tay' };
// tĩnh mạch: dải xanh mờ dưới da, nổi rõ hơn khi buộc garô
const veTM = new THREE.Group(); phong.add(veTM); const mTM = { L: null, R: null };
function dungTM() { veTM.clear(); for (const s of ['L', 'R']) { const T = TAY[s]; if (!T) continue; const m = new THREE.MeshBasicMaterial({ color: '#56789a', transparent: true, opacity: .2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); mTM[s] = m;
    for (const [lech, r] of [[0, .0021], [.55, .0014]]) { const pts = []; for (let t = -.3; t <= 1.02; t += .04) pts.push(matDa(T, t, T.uV(t) + lech * banKinh(T, t) * (lech ? Math.cos(3 * t) : 0), .0002)); const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 6), m); o.scale.y = 1; veTM.add(o); } } }

/* ---------- xe dụng cụ, cọc truyền, thùng rác ---------- */
const xe = new THREE.Group(); xe.position.set(-.56, 0, .02); san.add(xe); const MX = .1; // mặt xe cao hơn nệm
khoi(xe, new THREE.BoxGeometry(.56, .025, .62), '#e6ebee', [0, MX - .0125, 0]); khoi(xe, new THREE.BoxGeometry(.54, .02, .6), '#cfd6da', [0, MX - .45, 0]); for (const x of [-.26, .26]) for (const z of [-.29, .29]) khoi(xe, new THREE.CylinderGeometry(.012, .012, .9, 8), '#9aa7ad', [x, MX - .46, z]);
gan(xe, nhanHieu(.16), [0, MX - .2, .312]); gan(xe, nhanChu(.1, .032, [['DrHuy', 1.3, 1]], { nen: '#0b4a4f', chu: '#ffd45e', vien: null, px: 256 }), [.18, MX - .2, .3125]); khoi(xe, new THREE.BoxGeometry(.5, .16, .01), '#dfe6ea', [0, MX - .2, .305]);
const coc = new THREE.Group(); coc.position.set(.56, 0, -.13); phong.add(coc); khoi(coc, new THREE.CylinderGeometry(.012, .012, 1.85, 10), '#b9c2c7', [0, .925, 0]); khoi(coc, new THREE.CylinderGeometry(.16, .2, .03, 16), '#8b979d', [0, .015, 0]); khoi(coc, new THREE.BoxGeometry(.3, .012, .012), '#b9c2c7', [0, 1.85, 0]);
const MOC = V(.44, 1.84, -.13), GIA_DAY = V(.5, 1.05, -.05); khoi(phong, new THREE.BoxGeometry(.03, .01, .05), '#b9c2c7', GIA_DAY.toArray());
// đồng hồ có kim giây
const dongHo = bang(.26, .26, 256, (g, W, H) => { const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000; g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#0b4a4f'; g.stroke(); g.fillStyle = '#0b2d32'; for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * PI, r = i % 5 ? 4 : 9; g.beginPath(); g.arc(W / 2 + Math.sin(a) * (W / 2 - 20), H / 2 - Math.cos(a) * (W / 2 - 20), r / 2, 0, 7); g.fill(); } const kimDH = (a, L, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + Math.sin(a) * L, H / 2 - Math.cos(a) * L); g.stroke(); }; kimDH((d.getHours() % 12 + d.getMinutes() / 60) / 12 * 2 * PI, 52, 8, '#0b2d32'); kimDH(d.getMinutes() / 60 * 2 * PI, 80, 5, '#0b2d32'); kimDH(Math.floor(s) / 60 * 2 * PI, 100, 3, '#d8442f'); });
dongHo.m.position.set(.86, 1.62, -.5); dongHo.m.rotation.y = -.5; phong.add(dongHo.m);

/* ---------- dụng cụ ---------- */
const DS = [], theoMa = {}; // mọi dụng cụ cầm được
function them(ma, ten, o, nha, extra = {}) { const d = { ma, ten, o, nha: V(...nha), xoay: extra.xoay || [0, 0, 0], o0: null, cam: null, gan: null, an: false, daXem: false, ...extra }; d.o.position.copy(d.nha); d.o.rotation.set(...d.xoay); xe.add(d.o); DS.push(d); theoMa[ma] = d; return d; }
const N = y => MX + y;
them('garo', 'Dây garô', DO_.garo(), [-.2, N(.004), .2], { xoay: [0, PI / 2, 0] });
them('bong1', 'Bông cồn 70%', DO_.bongCon(), [-.12, N(.01), .2], { loai: 'bong', mo: 'ALCOHOL 70% SWAB' }); them('bong2', 'Bông cồn 70%', DO_.bongCon(), [-.09, N(.01), .2], { loai: 'bong', mo: 'ALCOHOL 70% SWAB' }); them('bong3', 'Bông cồn 70%', DO_.bongCon(), [-.06, N(.01), .2], { loai: 'bong', mo: 'ALCOHOL 70% SWAB' });
them('gac1', 'Gạc vô khuẩn', DO_.gac(), [0, N(.003), .2], { loai: 'gac' }); them('gac2', 'Gạc vô khuẩn', DO_.gac(), [.045, N(.003), .2], { loai: 'gac' });
them('bomTiem', 'Bơm tiêm 10 ml, kim 21G', DO_.bomTiem(10, true), [-.2, N(.008), .1], { loai: 'kimMau', cach: 'A', mo: 'SYRINGE 10 ml · NEEDLE 21G', han: HAN_TOT, xoay: [0, PI / 2, 0] });
them('holder', 'Kim chân không 21G và holder', DO_.holder(), [-.2, N(.01), .04], { loai: 'kimMau', cach: 'B', mo: 'VACUUM NEEDLE 21G · HOLDER', han: HAN_TOT, xoay: [0, PI / 2, 0] });
for (const [i, co] of [18, 20, 22].entries()) them('kl' + co, `Kim luồn ${co}G`, DO_.kimLuon(co), [-.2, N(.006), -.04 - i * .045], { loai: 'kimLuon', co, mo: `IV CANNULA ${co}G`, han: co === 22 && Q.get('han') === '22' ? HAN_HET : HAN_TOT, xoay: [0, PI / 2, 0] });
{ const g = new THREE.Group(); khoi(g, new THREE.CylinderGeometry(.003, .0022, .036, 10), son('#e9eef0', { transparent: true, opacity: .7 }), [0, 0, .018], [PI / 2, 0, 0]); them('napKim', 'Nắp kim', g, [-.13, N(.004), .1], { xoay: [0, PI / 2, 0] }); }
them('nutChan', 'Nút chặn kim luồn', DO_.nutChan(), [-.05, N(.004), -.04], { xoay: [0, PI / 2, 0] });
them('bomNaCl', 'Bơm tiêm 5 ml natri clorid 0,9%', DO_.bomTiem(5, false, '#cfe6f2'), [-.05, N(.007), -.09], { mo: 'SODIUM CHLORIDE 0.9% · 5 ml FLUSH', han: HAN_TOT, xoay: [0, PI / 2, 0], ml: 5 });
them('bangTrong', 'Băng dán trong vô khuẩn', DO_.bangTrong(), [-.05, N(.002), -.17], { mo: 'STERILE TRANSPARENT DRESSING', han: HAN_TOT });
them('but', 'Bút ghi', DO_.but(), [.05, N(.005), -.14], { xoay: [0, PI / 2, 0] });
them('nhanDung', 'Nhãn ống: ' + NB.ten, DO_.cuonNhan(NB.ten, NB.ns), [.16, N(.002), .12], { loai: 'nhan', dung: true }); them('nhanSai', 'Nhãn ống: ' + NB_KHAC.ten, DO_.cuonNhan(NB_KHAC.ten, NB_KHAC.ns), [.16, N(.002), .18], { loai: 'nhan', dung: false });
them('chuong', 'Chuông gọi', DO_.chuong(), [.2, N(.008), -.2]); them('mayDo', 'Máy đo sinh hiệu', DO_.mayDo(), [.2, N(.03), -.02]);
// giá ống nghiệm
const gia = new THREE.Group(); gia.position.set(.06, N(0), -.24); xe.add(gia); khoi(gia, new THREE.BoxGeometry(.2, .03, .04), '#d5dde1', [0, .015, 0]);
const cacOng = [...THU_TU_ONG.map(l => [l, HAN_TOT]), ['edta', HAN_HET]].sort(() => Q.has('thu') ? 0 : Math.random() - .5);
cacOng.forEach(([l, han], i) => them('ong' + i, `Ống ${ONG[l][0]}`, DO_.ongNghiem(l, han), [.06 - .084 + i * .028, N(.105), -.24], { loai: 'ong', chat: l, han, xoay: [PI / 2, 0, 0], mo: `${ONG[l][0]} · EXP ${han}`, day: 0, nhan: null, dao: 0, lac: false, thuTu: 0 }));
them('hopMau', 'Hộp gửi mẫu', DO_.hop(.12, .06, .08, '#2f6f8f', [['GỬI MẪU', 1, 1], ['Specimen']]), [.2, N(0), .24], { coDinh: true });
// dịch truyền: một túi đúng y lệnh, một túi sai
const kieuSai = Q.get('sai') || ['han', 'loai', 'duc'][Math.floor(Math.random() * 3)], tenAnh = s => s.replace('Natri clorid', 'SODIUM CHLORIDE').replace('Glucose', 'GLUCOSE').replace('Ringer lactat', "LACTATED RINGER'S").replace(',', '.').toUpperCase(), dichKhac = /glucose/i.test(CH.dich) ? 'Natri clorid 0,9%' : 'Glucose 5%';
const tuiDung = DO_.chaiDich([[tenAnh(CH.dich), 1, 1], [`${CH.theTich} ml · IV infusion`], [`EXP ${HAN_TOT}`]]), tuiSai = DO_.chaiDich([[tenAnh(kieuSai === 'loai' ? dichKhac : CH.dich), 1, 1], [`${CH.theTich} ml · IV infusion`], [`EXP ${kieuSai === 'han' ? HAN_HET : HAN_TOT}`]]); if (kieuSai === 'duc') { tuiSai.nuoc.material.color.set('#d9d2b8'); tuiSai.nuoc.material.opacity = .75; }
const haiTui = Math.random() < .5 || Q.has('thu'); for (const [i, [ma, o, dung]] of (haiTui ? [['tuiA', tuiDung, true], ['tuiB', tuiSai, false]] : [['tuiA', tuiSai, false], ['tuiB', tuiDung, true]]).entries()) them(ma, dung ? `Dịch truyền ${CH.dich} ${CH.theTich} ml` : kieuSai === 'duc' ? `Dịch truyền ${CH.dich} ${CH.theTich} ml (vẩn đục)` : `Dịch truyền ${kieuSai === 'loai' ? dichKhac : CH.dich} ${CH.theTich} ml`, o, [.13 + i * .12, N(.02), .0], { loai: 'tui', dung, xoay: [-PI / 2, 0, 0], mo: (dung ? '' : kieuSai === 'duc' ? 'Dịch vẩn đục. ' : '') + `EXP ${dung || kieuSai !== 'han' ? HAN_TOT : HAN_HET}` });
them('dayTruyen', 'Bộ dây truyền 20 giọt/ml', DO_.bao(.09, .12, [['IV SET', 1.2, 1], ['20 drops/ml'], [`EXP ${HAN_TOT}`]]), [.06, N(.002), .05], { han: HAN_TOT, mo: 'INFUSION SET 20 drops/ml' });
// chỗ cố định: sát khuẩn tay, găng, hộp sắc nhọn, hai túi rác, hộp phản vệ, khay hạt đậu
const CHO = {}; const cho = (ma, ten, o, p) => { o.position.set(...p); xe.add(o); CHO[ma] = { ma, ten, o, coDinh: true, cho: true }; };
{ const g = new THREE.Group(); khoi(g, new THREE.CylinderGeometry(.025, .028, .12, 14), son('#dff1ee', { transparent: true, opacity: .8 }), [0, .06, 0]); khoi(g, new THREE.CylinderGeometry(.01, .01, .04, 8), '#f4f4f0', [0, .14, 0]); const n = nhanChu(.045, .04, [['HAND RUB', 1, 1], ['Sát khuẩn tay']], { px: 256 }); n.position.set(0, .06, .029); g.add(n); cho('gel', 'Dung dịch sát khuẩn tay', g, [-.03, N(0), .27]); }
cho('gang', 'Hộp găng sạch', DO_.hop(.11, .06, .07, '#7fb6c9', [['GLOVES', 1, 1], ['Găng sạch']]), [.1, N(0), .27]);
cho('sacNhon', 'Hộp đựng vật sắc nhọn', DO_.hop(.1, .13, .1, '#f1c40f', [['SHARPS', 1, 1], ['Vật sắc nhọn']], '#3a2a00'), [-.21, N(0), .27]);
cho('layNhiem', 'Túi chất thải lây nhiễm', DO_.hop(.17, .22, .12, '#e3c312', [['LÂY NHIỄM', 1, 1], ['Infectious waste']], '#3a2a00'), [.16, N(-.3), .36]);
cho('thuong', 'Túi chất thải thông thường', DO_.hop(.17, .22, .12, '#3d8f5a', [['THÔNG THƯỜNG', 1, 1], ['General waste']]), [-.05, N(-.3), .36]);
cho('phanVe', 'Hộp thuốc cấp cứu phản vệ', DO_.hop(.12, .05, .08, '#c0392b', [['PHẢN VỆ', 1, 1], ['Anaphylaxis kit']]), [.2, N(0), -.27]);
{ const g = new THREE.Group(); const k = new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, PI / 2, PI / 2); k.scale(.07, .025, .04); khoi(g, k, son('#cfd6da', { metalness: .6, roughness: .35, side: THREE.DoubleSide }), [0, .025, 0]); cho('khayDau', 'Khay hạt đậu', g, [-.07, N(0), .09]); }

/* ---------- bộ dây truyền treo trên cọc ---------- */
const DT = { cam: false, treo: null, bau: 0, khoa: 0, khi: 1, noi: null, chot: false, giot: 0, tGiot: 0, chay: 0, mlDaChay: 0, daMoKhiCoKhi: false, che: true, dau: GIA_DAY.clone() };
const dtNhom = new THREE.Group(); dtNhom.visible = false; phong.add(dtNhom);
const bau = khoi(dtNhom, new THREE.CylinderGeometry(.011, .011, .05, 12), son('#eef7fb', { transparent: true, opacity: .4 })), bauNuoc = khoi(dtNhom, new THREE.CylinderGeometry(.0095, .0095, 1, 10), son('#bfe0f0', { transparent: true, opacity: .7 })), giotM = khoi(dtNhom, new THREE.SphereGeometry(.0022, 8, 6), son('#bfe0f0', { transparent: true, opacity: .9 }));
const conLan = khoi(dtNhom, new THREE.BoxGeometry(.022, .04, .014), '#f4f4f0'), banhXe = khoi(conLan, new THREE.CylinderGeometry(.007, .007, .006, 12), '#3a6fc4', [0, 0, .006], [PI / 2, 0, 0]);
const dayM = new DO_.Day(dtNhom, .0019, son('#e9f6fb', { transparent: true, opacity: .55 }), 48), khiM = new DO_.Day(dtNhom, .0021, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), 30), dauDay = khoi(dtNhom, new THREE.CylinderGeometry(.003, .002, .02, 8), '#3a6fc4');
const viTriKhoa = () => _c.copy(MOC).add(_a.set(0, -.62, .0));

/* ---------- trạng thái ---------- */
const tay = { R: { p: V(.2, 1.1, -.2), q: new THREE.Quaternion(), co: 0, cam: null, gang: false, sach: false, ban: false, x: 0, y: 0 }, L: { p: V(-.2, 1.1, -.2), q: new THREE.Quaternion(), co: 0, cam: null, gang: false, sach: false, ban: false, x: 0, y: 0 } };
const truocCo = { R: 0, L: 0 }, tt = { nap: false, loi: '', goiY: ['', ''], the: null, fps: 0, noi: '', tNoi: 0, xong: false, diem: null, giaToc: 6 };
let ben = Q.get('ben') === 'R' ? 'R' : 'L', sợ = 70, tuTay = null;
const c = { // sổ ghi mọi việc đã làm, dùng để chấm điểm
  gioiThieu: false, vsTayTruocCham: null, chamNB: false, dinhDanh: 0, doiChieu: null, soGiuong: false, hoi: new Set(), giaiThich: false, dongY: false, xem: new Set(), dungHetHan: false, tuiKiem: false, tuiDung: null, duoiKhi: false, khoaSauDuoi: false,
  mau: { lan: 0, hong: 0, soOng: 0, ongDay: 0, xong: false, cach: null, tay: null, t: 0, vung: '', goc: null, vat: null, cang: false, bao: false, gang: false, vs: false, garoGiay: 0, garoKc: null, sat: null, xuyen: false, keoManh: false, dayManh: false, haiTay: false, ongThuTu: [], garoTruocRut: null, gacEp: 0, gapTay: false, boKim: null, dayNap: false, rutKhiConOng: false, garoB: null, viTriHong: [] },
  kl: { lan: 0, hong: 0, xong: false, tay: null, t: 0, vung: '', co: null, goc: null, vat: null, cang: false, bao: false, gangMoi: null, vs: null, garoKc: null, sat: null, haGoc: false, tienThem: 0, luon: 0, nongYen: true, n7: false, garoTruocRut: null, anChan: false, boNong: null, nut: false, bom: 0, bomNhanh: false, bomGaro: false, phong: false, bang: false, ghi: false, viTriHong: [] },
  tr: { satCong: 0, khoCong: false, noi: false, khiKhiNoi: 0, moKhiConKhi: false, tocDo: null, chot: false, garoKhiTruyen: false, theoDoi: 0, sinhHieu: false, hoiCamGiac: false, dan: 0, nhacLai: false, chuong: false, layMauSauTruyen: false },
  kt: { rac: { dung: 0, sai: 0, ds: [] }, thaoGang: false, vsCuoi: false, guiMau: false, nhanThieu: false, nhanSai: false, hoSo: new Set(), ky: false },
  nang: new Set(), nhatKy: [], thayGang: 0, soLanVs: 0, n6: false, satCham: false,
};
const ghiNK = s => { c.nhatKy.push(`${gioPhut()} ${s}`); if (c.nhatKy.length > 60) c.nhatKy.shift(); };
const nang = (ma, s) => { if (!c.nang.has(ma)) { c.nang.add(ma); ghiNK(`LỖI NẶNG ${ma}: ${s}`); tieng(160, .35, .08); } };

/* ---------- tiếng, rung, lời nói ---------- */
let ac; const moTieng = () => { ac ??= new AudioContext(); ac.resume?.(); }, tieng = (f, s = .05, v = .05) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0008, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); };
const dk = []; const rung = (b, m, ms) => { const t = dk.find(t => (t.src?.handedness === 'left' ? 'L' : 'R') === b); try { t?.src?.gamepad?.hapticActuators?.[0]?.pulse(kep(m), ms); } catch { } };
function nbNoi(s, { dau = false } = {}) { tt.noi = s; tt.tNoi = performance.now(); loiNoi.ve(); doc('b', s); }
// giọng đọc tạo sẵn (một tệp chung, giải mã từng câu khi cần), cùng cách với ca Nhi và Sản
let GI = null, GP = null, gSrc = null, gCho = null, gLuot = 0, gAi = '', huongDan = !Q.has('thi') && localStorage.getItem('kimLuonHD') !== '0'; const gBuf = new Map();
const napGiong = () => GI ??= Promise.all([fetch('audio/kimluon.json?v=1').then(r => r.json()), fetch('audio/kimluon.mp3?v=1').then(r => r.arrayBuffer())]).then(([i, p]) => { GP = p; return i; }).catch(() => null);
async function doc(ai, s) { if (!ac || Q.has('im')) return; if (ai === 'n' && gSrc && gAi === 'b') { gCho = s; return; } const me = ++gLuot; try { gSrc?.stop(); } catch { } gSrc = null; const idx = await napGiong(), r = idx?.[ai + '|' + s]; if (!r || me !== gLuot) return; let b = gBuf.get(r[0]); if (!b) { try { b = await ac.decodeAudioData(GP.slice(r[0], r[0] + r[1])); } catch { return; } gBuf.set(r[0], b); } if (me !== gLuot) return; const src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); gSrc = src; gAi = ai; src.onended = () => { if (gSrc !== src) return; gSrc = null; if (gCho) { const k = gCho; gCho = null; doc('n', k); } }; src.start(); }
function datHD(v) { huongDan = v; try { localStorage.setItem('kimLuonHD', v ? '1' : '0'); } catch { } if (!v) { gCho = null; if (gAi === 'n') { try { gSrc?.stop(); } catch { } gSrc = null; } } tt.docBuoc = ''; tt.khoaHang = ''; const o = $('hd'); if (o) o.checked = v; }
function docBuoc(g) { if (!huongDan || !ac || g[2] === false) return; const s = g[2] || g[1]; if (!s) return; if (g[0] === 'Nhắc') { if (s !== tt.docNhac) { tt.docNhac = s; doc('n', s); } } else { tt.docNhac = ''; if (s !== tt.docBuoc) { tt.docBuoc = s; doc('n', s); } } }

/* ---------- bảng: hướng dẫn, lời người bệnh, hội thoại, phiếu, màn hình cận ---------- */
const hud = bang(1.0, .62, 1280, (g, W, H) => { g.fillStyle = '#062a2d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd45e'; chu(g, 44, 1); g.textAlign = 'left'; g.fillText(tt.goiY[0] || '', 30, 58); g.fillStyle = '#fff'; chu(g, 32); let y = xuongDong(g, tt.goiY[1] || '', 30, 108, W - 60, 42) + 8;
  if (tt.diem) { veDiem(g, W, H); return; }
  g.fillStyle = '#9fd6cf'; chu(g, 28, 1); g.fillText(`Tay phải: ${tay.R.cam?.ten || (tay.R.gang ? 'trống, có găng' : 'trống')}`, 30, y += 30); g.fillText(`Tay trái: ${tay.L.cam?.ten || (tay.L.gang ? 'trống, có găng' : 'trống')}`, 30, y += 38);
  const T = TAY[ben]; if (T?.garo) { const s = T.garo.giay; g.fillStyle = s > 60 ? '#ff8d7a' : s > 45 ? '#ffd45e' : '#7dffb0'; chu(g, 34, 1); g.fillText(`Garô đã buộc ${s.toFixed(0)} giây`, 30, y += 48); }
  for (const s of ['L', 'R']) { const st = TAY[s]?.sat; if (st && !st.xong) { g.fillStyle = '#bfe0f0'; chu(g, 30, 1); g.fillText(`Sát khuẩn ${Math.min(30, st.giay).toFixed(0)}/30 giây, để khô ${Math.min(30, st.kho).toFixed(0)}/30 giây (đồng hồ mô phỏng nhanh gấp ${tt.giaToc})`, 30, y += 44); } }
  if (tt.the) { g.fillStyle = '#12636a'; g.fillRect(20, H - 150, W - 40, 130); g.fillStyle = '#fff'; chu(g, 34, 1); g.fillText(tt.the.ten, 40, H - 104); g.fillStyle = '#ffd45e'; chu(g, 30); g.fillText(tt.the.mo || '', 40, H - 58); }
  g.fillStyle = '#9fb8b5'; chu(g, 22); g.textAlign = 'right'; g.fillText(`BỆNH NHÂN ẢO / VIRTUAL PATIENT · ${tt.fps} hình/giây`, W - 24, H - 164 + (tt.the ? 0 : 150)); g.textAlign = 'left';
}); hud.m.position.set(0, 1.72, -1.55); hud.m.rotation.x = .12; phong.add(hud.m);
gan(phong, nhanChu(1.0, .07, [['Hình ảnh mô phỏng phục vụ đào tạo, không phải người bệnh thật.', 1, 1], ['Simulated image for training purposes, not a real patient.', 1]], { px: 1280 }), [0, 1.36, -1.52], [.12, 0, 0]);
const loiNoi = bang(.62, .16, 900, (g, W, H) => { g.clearRect(0, 0, W, H); const con = tt.noi && performance.now() - tt.tNoi < 7000; if (!con) return; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 26); g.fill(); g.strokeStyle = '#0b4a4f'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#0b2d32'; chu(g, 40, 1); g.textAlign = 'left'; xuongDong(g, '“' + tt.noi + '”', 30, 62, W - 60, 48); }); loiNoi.m.material.transparent = true; phong.add(loiNoi.m);
const HANG = []; // các dòng bấm được trên bảng hội thoại
const thoai = bang(.78, .74, 1100, (g, W, H) => { g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd45e'; chu(g, 36, 1); g.textAlign = 'left'; g.fillText('Nói và làm: chĩa tia vào dòng, bóp cò', 24, 46); const h = (H - 66) / 11; HANG.forEach((r, i) => { const y = 62 + i * h; g.fillStyle = r.sang ? '#ffd45e' : r.he ? '#12636a' : '#f3f7f6'; g.beginPath(); g.roundRect(14, y, W - 28, h - 8, 12); g.fill(); g.fillStyle = r.sang ? '#2a1d00' : r.he ? '#fff' : '#0b2d32'; let px = 30; do chu(g, px, r.he); while (g.measureText(r.chu).width > W - 60 && (px -= 1) > 17); g.fillText(r.chu, 30, y + (h - 8) / 2 + px * .35); }); });
thoai.m.position.set(.78, 1.32, -.72); thoai.m.rotation.y = -.75; phong.add(thoai.m);
const phieu = bang(.5, .7, 800, (g, W, H) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.fillStyle = '#0b2d32'; g.textAlign = 'center'; chu(g, 30, 1); g.fillText('BỆNH VIỆN TIỀN LÂM SÀNG', W / 2, 44); chu(g, 40, 1); g.fillText('PHIẾU Y LỆNH', W / 2, 96); g.textAlign = 'left'; const o = (y, a, b, m) => { g.fillStyle = '#51666a'; chu(g, 26); g.fillText(a, 30, y); g.fillStyle = m || '#0b2d32'; chu(g, 30, 1); g.fillText(b, 250, y); };
  o(150, 'Họ tên', NB.ten); o(194, 'Ngày sinh', `${NB.ns} (${NB.tuoi} tuổi)`); o(238, 'Giới', NB.gioi); o(282, 'Giường', '05, phòng 2');
  g.fillStyle = '#0b4a4f'; g.fillRect(20, 306, W - 40, 3); chu(g, 28, 1); g.fillStyle = '#0b2d32'; g.fillText('1. Lấy máu tĩnh mạch làm xét nghiệm', 30, 350); g.fillText('2. Đặt kim luồn tĩnh mạch ngoại vi', 30, 392); g.fillText('3. Truyền tĩnh mạch:', 30, 434); chu(g, 30, 1); g.fillStyle = '#0a5d2a'; g.fillText(`${CH.dich} ${CH.theTich} ml`, 60, 478); g.fillText(`truyền trong ${CH.gio} giờ (${Math.round(ML_GIO)} ml/giờ)`, 60, 520); g.fillStyle = '#51666a'; chu(g, 22); g.fillText('Dây truyền 20 giọt/ml. Điều dưỡng tự tính số giọt/phút.', 60, 554); if (CH.viDu) g.fillText('(Y lệnh ví dụ, giảng viên chưa nhập)', 60, 582);
  g.fillStyle = '#0b4a4f'; g.fillRect(20, 600, W - 40, 3); g.fillStyle = '#0b2d32'; g.textAlign = 'center'; chu(g, 36, 1); g.fillText('PHIẾU XÉT NGHIỆM', W / 2, 648); g.textAlign = 'left'; const P = phieuDung ? NB : NB_KHAC; o(700, 'Họ tên', P.ten, phieuDung ? undefined : '#0b2d32'); o(744, 'Ngày sinh', P.ns); g.fillStyle = '#51666a'; chu(g, 26); g.fillText('Ống cần lấy:', 30, 800); g.fillStyle = '#0b2d32'; chu(g, 28, 1); CH.xn.forEach((l, i) => g.fillText(`• ${ONG[l][0]} (${ONG[l][1]})`, 60, 846 + i * 40)); g.fillStyle = '#51666a'; chu(g, 22); g.fillText('Hướng dẫn kỹ thuật 29 bước: xem trang mở đầu.', 30, H - 26); });
let phieuDung = !phieuLech; phieu.m.position.set(-1.02, 1.36, -.62); phieu.m.rotation.y = .8; phong.add(phieu.m);
// màn hình cận cảnh chỗ đâm kim và mặt cắt
const khung = new THREE.WebGLRenderTarget(640, 480, { samples: 2 }), can = new THREE.PerspectiveCamera(30, 4 / 3, .01, 5); phong.add(can);
const mh = new THREE.Mesh(new THREE.PlaneGeometry(.6, .45), new THREE.MeshBasicMaterial({ map: khung.texture, toneMapped: false })); mh.position.set(-.5, 1.72, -1.2); mh.rotation.set(.1, .45, 0); phong.add(mh);
const matCat = bang(.6, .3, 800, (g, W, H) => { g.fillStyle = '#10262a'; g.fillRect(0, 0, W, H); const k = tt.kim; g.fillStyle = '#fff'; chu(g, 26, 1); g.textAlign = 'left'; g.fillText('Mặt cắt dọc theo kim (phóng to)', 16, 32); const y0 = 150, S = 22000, x0 = W * .62; g.fillStyle = '#e8b796'; g.fillRect(0, y0, W, 30); g.fillStyle = '#f2d59a'; g.fillRect(0, y0 + 30, W, H); const rv = (k?.rV || .002) * S, yv = y0 + .0028 * S; g.fillStyle = '#5a1620'; g.fillRect(0, yv - rv, W, rv * 2); g.fillStyle = '#8e1220'; g.fillRect(0, yv - rv + 5, W, rv * 2 - 10);
  if (!k) { g.fillStyle = '#9fb8b5'; chu(g, 24); g.fillText('Đưa kim tới gần cánh tay để xem.', 16, 66); return; }
  const tx = x0 + k.lech * S * 0, ty = y0 + k.d * S, a = k.goc * DO; g.strokeStyle = '#dfe6ea'; g.lineWidth = 7; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * 420, ty - Math.sin(a) * 420); g.stroke(); if (k.ong != null) { g.strokeStyle = '#ffcf8a'; g.lineWidth = 11; g.globalAlpha = .8; g.beginPath(); g.moveTo(tx - Math.cos(a * .3) * k.ong * S * .9, ty + Math.sin(a * .3) * k.ong * S * .2 + 2); g.lineTo(tx + Math.cos(a) * 160, ty - Math.sin(a) * 160); g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = '#fff'; chu(g, 24); g.fillText(`Góc kim ${k.goc.toFixed(0)}°   Sâu ${(k.d * 1000).toFixed(1)} mm   Lệch tĩnh mạch ${(Math.abs(k.lech) * 1000).toFixed(1)} mm`, 16, 66); g.fillStyle = k.trong ? '#7dffb0' : k.d > 0 ? '#ffd45e' : '#9fb8b5'; chu(g, 28, 1); g.fillText(k.trong ? 'Đầu kim trong lòng tĩnh mạch' : k.xuyen ? 'Đã xuyên thành sau' : k.d > 0 ? 'Đầu kim trong mô, chưa vào tĩnh mạch' : 'Kim chưa qua da', 16, 104); });
matCat.m.position.set(-.5, 1.33, -1.2); matCat.m.rotation.set(.1, .45, 0); phong.add(matCat.m);

/* ---------- bàn tay và tia chọn ---------- */
const BANTAY = {}; { const vien = (r, L) => { const g = new THREE.CapsuleGeometry(r, L, 4, 10); g.rotateX(PI / 2); g.translate(0, 0, -L / 2 - r * .3); return g; };
  for (const [b, k] of [['R', 1], ['L', -1]]) { const mat = son('#d9a583', { roughness: .6, side: THREE.DoubleSide }), g = new THREE.Group(); g.matrixAutoUpdate = false; phong.add(g); const h = new THREE.Group(); h.position.set(k * .012, -.02, .118); h.scale.x = k; g.add(h); const long_ = new THREE.SphereGeometry(1, 18, 12); long_.scale(.04, .014, .046); khoi(h, long_, mat); khoi(h, new THREE.CylinderGeometry(.024, .027, .045, 16), mat, [0, -.002, .058], [PI / 2, 0, 0]).scale.set(1, 1, .6); const ngon = [];
    [[-.027, .074], [-.009, .084], [.009, .078], [.026, .064]].forEach(([x, L], i) => { const a = new THREE.Group(); a.position.set(x, .002, -.04); h.add(a); khoi(a, vien(.0085, L * .5), mat); const d = new THREE.Group(); d.position.z = -L * .5 - .004; a.add(d); khoi(d, vien(.0078, L * .42), mat); ngon.push([a, d, .25 + i * .05]); });
    const a = new THREE.Group(); a.position.set(-.036, 0, .012); a.rotation.y = .9; h.add(a); khoi(a, vien(.0105, .034), mat); const d = new THREE.Group(); d.position.z = -.038; a.add(d); khoi(d, vien(.009, .026), mat); BANTAY[b] = { g, ngon, cai: [a, d], mat }; } }
const TIA = {}; for (const b of ['R', 'L']) { const g = new THREE.Group(); g.visible = false; phong.add(g); const m = new THREE.MeshBasicMaterial({ color: '#ffd45e', transparent: true, opacity: .9, depthTest: false }), que = khoi(g, new THREE.CylinderGeometry(.0013, .0013, 1, 6), m), cham = khoi(g, new THREE.RingGeometry(.012, .017, 28), m); que.renderOrder = cham.renderOrder = 9; TIA[b] = { g, que, cham, dich: null }; }
const viTri = d => d.cho ? d.o.getWorldPosition(V()).add(V(0, .05, 0)) : d.o.getWorldPosition(V());
function mucTieu(b) { // những thứ bàn tay trống có thể chọn
  const ds = []; for (const d of DS) if (!d.cam && !d.an && !d.khoa) ds.push({ p: viTri(d), d, r: .05 }); for (const d of Object.values(CHO)) ds.push({ p: viTri(d), d, r: .08 });
  for (const s of ['L', 'R']) { const T = TAY[s]; if (T?.garo) ds.push({ p: T.garo.o.getWorldPosition(V()), d: { ma: 'thaoGaro', ten: 'Tháo garô', tayNB: s }, r: .06 }); }
  if (DT.treo) { ds.push({ p: MOC.clone().add(V(0, -.47, 0)), d: { ma: 'bopBau', ten: 'Bầu đếm giọt' }, r: .05 }); ds.push({ p: viTriKhoa().clone(), d: { ma: 'conLan', ten: 'Khóa con lăn', mo: 'Giữ tay ở đây, gạt cần lên xuống để mở, đóng. Bấm A hoặc X để chốt tốc độ.' }, r: .05 }); if (!DT.noi && !DT.cam) ds.push({ p: DT.dau.clone(), d: { ma: 'dauDay', ten: 'Đầu dây truyền' }, r: .05 }); }
  const { w, h, m } = thoai, n = HANG.length; m.updateWorldMatrix(true, false); HANG.forEach((r, i) => { const y = h / 2 - (62 + (i + .5) * ((1100 * h / w - 66) / 11) - 4) / (1100 * h / w) * h; ds.push({ p: V(0, y, 0).applyMatrix4(m.matrixWorld), d: { ma: 'hang', hang: r, ten: '' }, r: .034, hang: true }); });
  return ds;
}
function chonTia() { for (const b of ['R', 'L']) { const o = tay[b], t = TIA[b]; t.dich = null; t.g.visible = false; if (!o.huong || o.cam) continue; let tot = 9e9; for (const m of mucTieu(b)) { _a.copy(m.p).sub(o.goc); const d = _a.length(), gan_ = m.p.distanceTo(o.p); if (gan_ < (m.hang ? .03 : .075)) { const diem = gan_ * .5; if (diem < tot) { tot = diem; t.dich = m; } continue; } if (d < .1 || d > 2.2) continue; const a = _a.angleTo(o.huong), nguong = Math.max(4 * DO, Math.atan(m.r / d)); if (a < nguong && a + 1 < tot) { tot = a + 1; t.dich = m; } }
    if (t.dich && t.dich.p.distanceTo(o.p) > .075) { t.g.visible = true; const L = t.dich.p.distanceTo(o.goc); t.que.position.copy(o.goc).lerp(t.dich.p, .5); t.que.quaternion.setFromUnitVectors(LEN, _a.copy(t.dich.p).sub(o.goc).normalize()); t.que.scale.set(1, L, 1); t.cham.position.copy(t.dich.p); t.cham.lookAt(o.goc); }
    for (const r of HANG) if (t.dich?.d.hang === r) r.sangMoi = true; }
  let doi = false; for (const r of HANG) { if (!!r.sangMoi !== !!r.sang) doi = true; r.sang = !!r.sangMoi; r.sangMoi = false; } if (doi) thoai.ve();
  const xem = TIA.R.dich?.d || TIA.L.dich?.d, the = xem && xem.ma !== 'hang' ? xem : tay.R.cam || tay.L.cam || null; if (the !== tt.the) { tt.the = the; tt.tThe = performance.now(); } if (tt.the?.ma && theoMa[tt.the.ma] && !tt.the.daXem && performance.now() - tt.tThe > 400) { tt.the.daXem = true; c.xem.add(tt.the.ma); }
}

/* ---------- hội thoại ---------- */
const giamSo = v => { sợ = kep(sợ + v, 0, 100); };
const NOI = {
  chao: ['Chào anh, tôi là điều dưỡng chăm sóc anh hôm nay.', () => { c.gioiThieu = true; if (c.vsTayTruocCham == null) c.vsTayTruocCham = tay.R.sach && tay.L.sach; giamSo(-8); nbNoi('Chào điều dưỡng.'); }],
  tenMo: ['Anh cho tôi biết họ tên và ngày sinh của anh.', () => { c.dinhDanh = Math.max(c.dinhDanh, 1); nbNoi(`Tôi là Lê Hoàng Minh, sinh ngày 14 tháng 5 năm 1994.`); }],
  tenDong: ['Anh là Lê Hoàng Minh phải không?', () => { c.dinhDanh = Math.max(c.dinhDanh, .5); nbNoi('Vâng, đúng rồi.'); }],
  giuong: ['Anh nằm giường số 5 phải không?', () => { c.soGiuong = true; nbNoi('Vâng, giường 5.'); }],
  khop: ['Đối chiếu phiếu: thông tin KHỚP, làm tiếp.', () => { c.doiChieu = phieuDung ? 'dung' : 'saiLamTiep'; if (!phieuDung) nang('N1', 'làm tiếp khi phiếu xét nghiệm không khớp người bệnh'); tieng(900, .06); }],
  lech: ['Đối chiếu phiếu: KHÔNG KHỚP, dừng lại và đổi phiếu đúng.', () => { if (!phieuDung) { c.doiChieu = 'phatHien'; phieuDung = true; phieu.ve(); nbNoi('May quá, cảm ơn điều dưỡng đã kiểm tra kỹ.'); giamSo(-6); } else { c.doiChieu ??= 'nham'; nbNoi('Tôi thấy đúng tên tôi mà?'); } }],
  diUng: ['Anh có dị ứng cồn, băng dính, găng cao su hay thuốc gì không?', () => { c.hoi.add('diUng'); nbNoi('Tôi không dị ứng gì.'); }],
  chongDong: ['Anh có đang dùng thuốc chống đông máu không?', () => { c.hoi.add('chongDong'); nbNoi('Không, tôi không dùng thuốc đó.'); }],
  ngat: ['Trước đây anh có bị ngất hay choáng khi lấy máu không?', () => { c.hoi.add('ngat'); nbNoi('Chưa bao giờ ngất, nhưng tôi sợ kim lắm.'); }],
  giaiThich: ['Tôi sẽ lấy máu xét nghiệm, đặt kim luồn rồi truyền dịch cho anh. Anh đồng ý chứ?', () => { c.giaiThich = true; c.choDau = true; nbNoi('Vâng... nhưng có đau không? Tôi sợ kim từ nhỏ.'); net('loSo', .8); }],
  dauThat: ['Sẽ hơi đau một chút lúc kim qua da, nhanh thôi. Anh hít thở chậm và nhìn sang bên kia nhé.', () => { c.choDau = false; c.dongY = true; c.noiThat = true; giamSo(-25); nbNoi('Vâng, tôi đồng ý. Điều dưỡng làm đi.'); net('loSo', .3); }],
  dauDoi: ['Không đau đâu, anh yên tâm.', () => { c.choDau = false; c.dongY = true; c.noiDoi = true; giamSo(-10); nbNoi('Thế thì được, tôi đồng ý.'); net('loSo', .4); }],
  dauGat: ['Lớn rồi còn sợ gì, nằm yên đi.', () => { c.choDau = false; c.dongY = true; c.gatDi = true; giamSo(20); nbNoi('...Vâng.'); net('loSo', 1); }],
  haiLanDung: ['Máu xét nghiệm không lấy qua kim luồn vì dễ vỡ hồng cầu, kết quả sẽ sai. Nên tôi phải chọc riêng.', () => { c.choHaiLan = false; c.giaiHaiLan = 1; giamSo(-10); nbNoi('À, tôi hiểu rồi.'); }],
  haiLanSai: ['Quy định là vậy, anh cứ nằm yên.', () => { c.choHaiLan = false; c.giaiHaiLan = 0; giamSo(10); nbNoi('Vâng...'); }],
  baoDam: ['Tôi đâm kim đây, anh giữ yên tay và hít sâu nhé.', () => { tt.baoTruoc = performance.now(); giamSo(-6); nbNoi('Vâng.'); net('matNham', .7); }],
  dongVien: ['Xong rồi, anh làm tốt lắm.', () => { giamSo(-12); nbNoi(c.noiDoi && c.daDau ? 'Điều dưỡng bảo không đau mà đau thật đấy.' : 'Cảm ơn điều dưỡng.'); net('loSo', 0); net('cuoi', .5); }],
  camGiac: ['Anh thấy thế nào? Chỗ truyền có đau, tức, rát không?', () => { c.tr.hoiCamGiac = true; nbNoi('Tôi thấy bình thường, không đau.'); }],
  danDu: ['Anh báo ngay khi đau, sưng, lạnh run, khó thở hoặc ngứa. Anh đừng tự chỉnh khóa. Chuông gọi tôi để ngay tay anh.', () => { c.tr.dan = 1; nbNoi('Vâng.'); }],
  danThieu: ['Có gì thì anh gọi tôi nhé.', () => { c.tr.dan = Math.max(c.tr.dan, .5); nbNoi('Vâng.'); }],
  nhacLai: ['Anh nhắc lại giúp tôi những điều cần báo.', () => { c.tr.nhacLai = c.tr.dan === 1; nbNoi(c.tr.dan === 1 ? 'Đau, sưng, lạnh run, khó thở, ngứa thì bấm chuông. Không tự chỉnh khóa.' : 'Có gì thì gọi điều dưỡng... tôi cũng không rõ là những gì.'); }],
  truyenLau: ['Truyền hết chai này mất khoảng ' + CH.gio + ' giờ, anh nằm nghỉ nhé.', () => { c.choLau = false; nbNoi('Vâng.'); }],
};
function capNhatHang() { // chọn các câu hợp lúc này
  const ds = [], them_ = (k, he) => ds.push({ k, chu: NOI[k][0], he });
  if (tt.diem) { ds.push({ k: 'lamLai', chu: 'Làm lại từ đầu', he: true }); }
  else if (tt.hoSoMo) { for (const [k, s] of HO_SO) ds.push({ k: 'hs:' + k, chu: (c.kt.hoSo.has(k) ? '☑ ' : '☐ ') + s }); ds.push({ k: 'ky', chu: 'Ký tên, đóng hồ sơ', he: true }); }
  else if (c.choDau) { them_('dauThat'); them_('dauDoi'); them_('dauGat'); }
  else if (c.choHaiLan) { them_('haiLanDung'); them_('haiLanSai'); }
  else { if (!c.gioiThieu) them_('chao'); if (!c.dinhDanh && !c.soGiuong) { them_('tenMo'); them_('tenDong'); them_('giuong'); } else if (c.doiChieu == null || c.doiChieu === 'nham') { them_('khop'); them_('lech'); }
    for (const k of ['diUng', 'chongDong', 'ngat']) if (!c.hoi.has(k)) them_(k); if (!c.giaiThich) them_('giaiThich');
    const camKim = [tay.R.cam, tay.L.cam].some(d => d && (d.loai === 'kimMau' || d.loai === 'kimLuon')); if (camKim) them_('baoDam'); if (c.daDau && !c.mau.dangTrong) them_('dongVien');
    if (c.kl.xong) { if (!c.tr.hoiCamGiac) them_('camGiac'); if (c.tr.dan < 1) { them_('danDu'); them_('danThieu'); } else if (!c.tr.nhacLai) them_('nhacLai'); } }
  const dsC = ds.slice(0, 6); if (!tt.diem) dsC.push({ k: 'hd', chu: 'Hướng dẫn từng bước: đang ' + (huongDan ? 'BẬT (bấm để tắt)' : 'TẮT (bấm để bật)'), he: true }); if (!tt.diem && !tt.hoSoMo) { dsC.push({ k: 'hoSo', chu: 'Mở hồ sơ để ghi', he: true }); dsC.push({ k: 'doiBen', chu: 'Sang bên kia giường (tay ' + (ben === 'L' ? 'phải' : 'trái') + ' người bệnh)', he: true }); dsC.push({ k: 'nop', chu: 'Nộp bài, xem điểm', he: true }); } dsC.push({ k: 'thoat', chu: 'Thoát ra màn hình chọn bài', he: true });
  const khoa = dsC.map(r => r.k + r.chu).join('|'); if (khoa !== tt.khoaHang) { tt.khoaHang = khoa; HANG.length = 0; HANG.push(...dsC); thoai.ve(); }
}
const HO_SO = [['gioMau', 'Giờ lấy máu'], ['viTri', 'Vị trí và cỡ kim luồn'], ['dich', 'Loại dịch và thể tích'], ['tocDo', 'Tốc độ truyền'], ['gioTruyen', 'Giờ bắt đầu truyền'], ['tinhTrang', 'Tình trạng người bệnh']];
function chonHang(r) { tieng(1000, .04); const k = r.k;
  if (NOI[k]) { ghiNK('Nói: ' + NOI[k][0]); NOI[k][1](); }
  else if (k === 'hd') datHD(!huongDan); else if (k === 'doiBen') datBen(ben === 'L' ? 'R' : 'L'); else if (k === 'nop') nopBai(); else if (k === 'thoat') thoat(); else if (k === 'lamLai') location.reload(); else if (k === 'hoSo') tt.hoSoMo = true; else if (k === 'ky') { c.kt.ky = true; tt.hoSoMo = false; ghiNK('Ghi hồ sơ: ' + c.kt.hoSo.size + '/6 mục'); } else if (k.startsWith('hs:')) { const m = k.slice(3); c.kt.hoSo.has(m) ? c.kt.hoSo.delete(m) : c.kt.hoSo.add(m); tt.khoaHang = ''; }
  capNhatHang(); }
async function thoat() { try { await renderer.xr.getSession()?.end(); } catch { } location.href = './'; }

/* ---------- đổi bên giường, độ cao ---------- */
function datBen(b) { ben = b; G.rotation.y = b === 'L' ? -PI / 2 : PI / 2; G.position.set(b === 'L' ? -.11 : .11, CAO, -.74); san.position.y = 0; capNhatMoc(); dungTM(); for (const s of ['L', 'R']) { const T = TAY[s]; if (T?.garo) datGaro(T, T.garo.t); if (T?.kimLuon) datKL(T); } tt.khoaHang = ''; xe.position.y = CAO; if (nguoi.moc) { const d = b2t(nguoi.moc.dau).applyMatrix4(nb.matrixWorld); loiNoi.m.position.set(d.x * .8, d.y + .42, d.z + .1); loiNoi.m.lookAt(0, 1.5, .3); } }
xe.position.y = CAO;

/* ---------- các việc làm bằng tay ---------- */
const tayKia = b => b === 'R' ? 'L' : 'R';
function veSinhTay() { for (const b of ['R', 'L']) { tay[b].sach = !tay[b].gang || tay[b].sach; if (!tay[b].gang) tay[b].sach = true; tay[b].ban = false; } c.soLanVs++; ghiNK('Vệ sinh tay'); tieng(1400, .08); if (c.kt.thaoGang && c.tr.chot) c.kt.vsCuoi = true; }
function mangGang() { if (tay.R.gang) return; const sach = tay.R.sach && tay.L.sach; for (const b of ['R', 'L']) { tay[b].gang = true; tay[b].gangMoi = true; tay[b].vsTruocGang = sach; BANTAY[b].mat.color.set('#8fc7d8'); } c.thayGang++; ghiNK('Mang găng sạch' + (sach ? '' : ' (chưa vệ sinh tay)')); tieng(1100, .06); }
function thaoGang() { if (!tay.R.gang) return false; for (const b of ['R', 'L']) { tay[b].gang = false; tay[b].sach = false; BANTAY[b].mat.color.set('#d9a583'); } ghiNK('Tháo găng'); if (c.tr.chot || c.kl.xong) c.kt.thaoGang = true; return true; }
function datGaro(T, t) { const R = banKinh(T, t), s = noiSuy(T, t), o = T.garo?.o || DO_.vongGaro(R + .004); o.position.copy(s.p).addScaledVector(s.n, -R); o.quaternion.setFromUnitVectors(V(0, 0, 1), T.a); phong.add(o); T.garo = { o, t, giay: T.garo?.giay || 0 }; }
function buocGaro(T, t) { if (c.vsTayTruocCham == null) c.vsTayTruocCham = tay.R.sach && tay.L.sach; c.chamNB = true; datGaro(T, t); { const g = theoMa.garo; if (g.cam) { tay[g.cam].cam = null; g.cam = null; } } theoMa.garo.an = true; theoMa.garo.o.visible = false; ghiNK(`Buộc garô ở ${TEN_VUNG[VUNG(t)]} tay ${T.s === 'L' ? 'trái' : 'phải'}`); tieng(700, .06); }
function thaoGaro(T) { if (!T.garo) return; phong.remove(T.garo.o); const giay = T.garo.giay; T.garo = null; const g = theoMa.garo; g.an = false; g.o.visible = true; veNha(g); ghiNK(`Tháo garô sau ${giay.toFixed(0)} giây`); tieng(600, .06);
  if (c.mau.dangTrong && c.mau.tay === T.s) c.mau.garoTruocRut = true; if (c.kl.dangTrong && c.kl.tay === T.s) c.kl.garoTruocRut = true; if (c.mau.dangTrong && c.mau.tay === T.s) c.mau.garoGiay = giay; }
function veNha(d) { if (d.cam) { tay[d.cam].cam = null; d.cam = null; } d.gan = null; xe.add(d.o); d.o.position.copy(d.nha); d.o.rotation.set(...d.xoay); d.o.scale.set(1, 1, 1); }
function boRac(d, noi) { // noi: sacNhon | layNhiem | thuong
  const dung = d.loai === 'kimMau' || d.loai === 'nong' || (d.loai === 'kimLuon') ? 'sacNhon' : d.loai === 'bong' || d.loai === 'gac' || d.ma === 'bomNaCl' ? (d.dinhMau || d.daDung ? 'layNhiem' : 'thuong') : d.loai === 'vo' ? 'thuong' : null;
  if (!dung) { tieng(200, .1); return false; } const ok = dung === noi; c.kt.rac[ok ? 'dung' : 'sai']++; if (!ok) c.kt.rac.ds.push(`${d.ten} bỏ vào ${CHO[noi].ten}`); ghiNK(`Bỏ ${d.ten} vào ${CHO[noi].ten}` + (ok ? '' : ' (sai)'));
  if (d.loai === 'kimMau') c.mau.boKim = noi === 'sacNhon' ? (c.mau.boKim ?? true) : false; if (d.loai === 'nong') c.kl.boNong = noi === 'sacNhon'; if ((d.loai === 'kimMau' || d.loai === 'nong' || d.loai === 'kimLuon') && noi !== 'sacNhon') nang('N8', 'để vật sắc nhọn ngoài hộp sắc nhọn');
  if (d.cam) { tay[d.cam].cam = null; d.cam = null; } d.an = true; d.o.visible = false; d.boRoi = true; tieng(500, .05);
  if (d.loai === 'kimMau' || d.loai === 'kimLuon') hoiSinh(d); if (d.loai === 'bong' || d.loai === 'gac') hoiSinh(d); return true; }
function hoiSinh(d) { // dụng cụ dùng một lần: sau khi bỏ, có cái mới ở chỗ cũ
  const moi = d.loai === 'bong' ? DO_.bongCon() : d.loai === 'gac' ? DO_.gac() : d.ma === 'bomTiem' ? DO_.bomTiem(10, true) : d.ma === 'holder' ? DO_.holder() : d.loai === 'kimLuon' ? DO_.kimLuon(d.co) : null; if (!moi) return; xe.remove(d.o); d.o = moi; Object.assign(d, { an: false, boRoi: false, daDam: false, daDung: false, dinhMau: false, roi: false, ml: d.ma === 'bomTiem' ? 0 : d.ml, ongGan: null, luon: 0, tach: false }); veNha(d); }

function layVat(b, d) { const o = tay[b]; if (o.cam) return;
  if (d.ma === 'gel') return veSinhTay(); if (d.ma === 'gang') return mangGang(); if (d.ma === 'layNhiem') { if (!thaoGang()) tieng(200, .1); else { c.kt.rac.dung++; } return; } if (d.cho) return tieng(300, .05);
  if (d.ma === 'thaoGaro') return thaoGaro(TAY[d.tayNB]); if (d.ma === 'hang') return chonHang(d.hang);
  if (d.ma === 'bopBau') { if (DT.treo && DT.bau < .5) { DT.bau = .5; ghiNK('Bóp bầu đếm giọt'); tieng(800, .05); } return; } if (d.ma === 'conLan') return; if (d.ma === 'dauDay') { DT.cam = b; o.cam = { ma: 'dauDay', ten: 'Đầu dây truyền', ao: true }; return; }
  if (d.ma === 'dayTruyen') { if (!DT.treo) { nhac('Treo túi dịch lên cọc trước, rồi mới cắm dây.'); return; } catDay(); return; }
  if (d.coDinh) return; if (d.gan?.kieu === 'holder') { const h = d.gan.h; h.ongGan = null; if (c.mau.dangTrong) ghiNK(`Rút ống ${ONG[d.chat][0]} khỏi holder`); } if (d.gan?.kieu === 'chuong') c.tr.chuong = false;
  d.gan = null; d.cam = b; o.cam = d; phong.add(d.o); if (d.loai === 'kimMau' || d.loai === 'kimLuon') { if (d.han === HAN_HET) c.dungHetHan = true; } if (d.loai === 'ong' && d.han === HAN_HET) d.hetHan = true; tieng(1200, .03); rung(b, .3, 20); }
function catDay() { const tui = DT.treo; if (DT.capChai) return; DT.capChai = true; dtNhom.visible = true; theoMa.dayTruyen.an = true; theoMa.dayTruyen.o.visible = false; ghiNK('Cắm dây truyền vào túi dịch, khóa dây'); tieng(900, .05); c.xem.has('dayTruyen'); }
let tNhac = 0; const nhac = s => { tt.nhac = s; tNhac = performance.now(); };

function dungVat(b) { // bóp cò khi đang cầm một dụng cụ: dùng nó tại chỗ đang đưa tới
  const o = tay[b], d = o.cam, P = o.p; if (!d) return;
  const ganCho = ma => CHO[ma].o.getWorldPosition(_a).add(_b.set(0, ma === 'sacNhon' ? .13 : .2, 0)).distanceTo(P) < .14;
  for (const ma of ['sacNhon', 'layNhiem', 'thuong']) if (ganCho(ma)) { if (d.ma === 'dauDay') return; boRac(d, ma); return; }
  const T = TAY[ben], r = T ? tren(T, P) : null, ganTay = r && r.trong && r.d > -.05;
  if (d.ma === 'napKim') { const kia = tay[tayKia(b)], kd = kia.cam; if (kd && (kd.loai === 'kimMau' || kd.loai === 'kimLuon' || kd.loai === 'nong') && kia.p.distanceTo(P) < .12) { if (kd.daDam) { c.mau.dayNap = true; nang('N8', 'đậy lại nắp kim đã dùng bằng hai tay'); } else ghiNK('Đậy nắp kim chưa dùng'); d.cam = null; o.cam = null; kd.o.add(d.o); d.o.position.set(0, 0, 0); d.o.rotation.set(0, 0, 0); d.an = true; } else nhac('Kim đã dùng bỏ thẳng vào hộp sắc nhọn, không đậy lại nắp.'); return; }
  if (d.loai === 'ong' && d.day > .1) { const og = DS.find(x => x.loai === 'ong' && x !== d && !x.an && x.o.getWorldPosition(_a).distanceTo(P) < .05); if (og) { const v = Math.min(d.day, 1 - og.day, .5); d.day -= v; og.day += v; d.o.day(d.day); og.o.day(og.day); nang('N10', `đổ máu từ ống ${ONG[d.chat][0]} sang ống ${ONG[og.chat][0]}`); return; } }
  if (d.ma === 'garo') { if (ganTay && r.t > -.48 && r.t < .9) buocGaro(T, r.t); else nhac('Đưa garô tới cánh tay người bệnh rồi bóp cò.'); return; }
  if (d.loai === 'gac') { if (ganTay) { d.gan = { kieu: 'da', T, t: r.t, u: r.u }; d.cam = null; o.cam = null; d.o.position.copy(matDa(T, r.t, r.u, .003)); d.o.quaternion.setFromUnitVectors(LEN, r.n); d.daDung = true; if (T.vet.some(v => Math.abs(v.t - r.t) < .08)) d.dinhMau = true; ghiNK('Đặt gạc lên chỗ chọc'); } return; }
  if (d.ma === 'bangTrong') { const K = T?.kimLuon; if (K && ganTay && Math.abs(r.t - K.t) < .16) { d.gan = { kieu: 'da', T }; d.cam = null; o.cam = null; d.khoa = true; d.o.position.copy(matDa(T, K.t - .04, K.u, .0045)); d.o.quaternion.setFromUnitVectors(LEN, r.n); d.o.rotateY(Math.atan2(T.a.x, T.a.z) - PI); c.kl.bang = true; ghiNK('Dán băng trong vô khuẩn, nhìn thấy chân kim'); tieng(900, .05); } else nhac('Băng trong dán lên chỗ đặt kim luồn.'); return; }
  if (d.ma === 'but') { const bd = theoMa.bangTrong; if (c.kl.bang && bd.o.getWorldPosition(_a).distanceTo(P) < .12) { const s = `${gioPhut()} ${homNay.getDate()}/${homNay.getMonth() + 1}`; bd.o.ghi(s); c.kl.ghi = true; ghiNK('Ghi ngày giờ đặt kim: ' + s); tieng(1000, .04); } else nhac('Bút dùng để ghi ngày giờ lên băng dán kim luồn.'); return; }
  if (d.loai === 'nhan') { const og = DS.filter(x => x.loai === 'ong' && !x.cam).sort((a, b_) => a.o.getWorldPosition(_a).distanceTo(P) - b_.o.getWorldPosition(_b).distanceTo(P))[0]; const kia = tay[tayKia(b)].cam; const dich = kia?.loai === 'ong' ? kia : og && og.o.getWorldPosition(_a).distanceTo(P) < .08 ? og : null; if (dich) { dich.nhan = d.dung ? 'dung' : 'sai'; const P_ = d.dung ? NB : NB_KHAC; dich.o.danNhan([[P_.ten, 1.1, 1], [`${P_.ns} · ${gioPhut()}`, 1]]); dich.nhanTaiGiuong = true; ghiNK(`Dán nhãn ${P_.ten} lên ống ${ONG[dich.chat][0]}`); tieng(1000, .04); } else nhac('Đưa nhãn tới ống nghiệm rồi bóp cò.'); return; }
  if (d.loai === 'ong') { const h = [tay[tayKia(b)].cam].find(x => x?.ma === 'holder'); if (h && !h.ongGan && _a.set(0, 0, h.o.ong + .05).applyQuaternion(tay[tayKia(b)].q).add(tay[tayKia(b)].p).distanceTo(P) < .09) { d.gan = { kieu: 'holder', h }; d.cam = null; o.cam = null; h.ongGan = d; h.o.add(d.o); d.o.position.set(0, 0, h.o.ong); d.o.rotation.set(0, 0, 0); ghiNK(`Ấn ống ${ONG[d.chat][0]} vào holder`); tieng(900, .04); return; }
    if (theoMa.hopMau.o.getWorldPosition(_a).distanceTo(P) < .14) return guiMau(); nhac('Ống nghiệm: ấn vào sau holder, hoặc đưa tới hộp gửi mẫu.'); return; }
  if (d.loai === 'tui') { if (P.distanceTo(MOC) < .22) { d.gan = { kieu: 'moc' }; d.cam = null; o.cam = null; d.khoa = true; d.o.position.copy(MOC).add(V(0, -.02, 0)); d.o.rotation.set(0, 0, 0); DT.treo = d; c.tuiDung = d.dung; c.tuiKiem = d.daXem; if (!d.dung) ghiNK('Treo túi dịch SAI: ' + d.ten); else ghiNK('Treo túi dịch: ' + d.ten); tieng(900, .05); } else nhac('Đưa túi dịch lên móc cọc truyền rồi bóp cò.'); return; }
  if (d.ma === 'nutChan') { const K = T?.kimLuon; if (K && K.rutNong && K.dauNoi.distanceTo(P) < .07) { d.cam = null; o.cam = null; d.khoa = true; phong.add(d.o); d.o.position.copy(K.dauNoi); d.o.quaternion.copy(K.q); c.kl.nut = true; K.nut = true; ghiNK('Gắn nút chặn vào kim luồn'); tieng(900, .04); } else nhac(K && !K.rutNong ? 'Rút nòng kim trước khi gắn nút chặn.' : 'Nút chặn gắn vào đốc kim luồn.'); return; }
  if (d.ma === 'bomNaCl') { const K = T?.kimLuon; if (K && K.nut && K.dauNoi.distanceTo(P) < .08) { d.gan = { kieu: 'bom', K }; nhac('Gạt cần của tay này về phía trước, chậm, để bơm 3 đến 5 ml.'); } else nhac('Gắn nút chặn rồi đưa bơm natri clorid tới đốc kim luồn.'); return; }
  if (d.loai === 'bong') { const K = T?.kimLuon; if (K && K.nut && K.dauNoi.distanceTo(P) < .05) return; return; }
  if (d.ma === 'chuong') { const W = T.W; if (P.distanceTo(W) < .3) { d.gan = { kieu: 'chuong' }; d.cam = null; o.cam = null; d.o.position.copy(matDa(T, 1.25, .05, .012)).setY(CAO + .012); d.o.rotation.set(0, 0, 0); c.tr.chuong = true; ghiNK('Đặt chuông gọi trong tầm tay người bệnh'); tieng(900, .04); } else nhac('Đặt chuông gọi cạnh bàn tay người bệnh.'); return; }
  if (d.ma === 'mayDo') { if (ganTay || P.distanceTo(T.W) < .3) { c.tr.sinhHieu = true; d.o.man.userData.ve([['M 76  HA 120/75', 1.05, 1], ['NT 16  SpO₂ 98%  36,8°C', .9]]); ghiNK('Đo lại sinh hiệu: mạch 76, huyết áp 120/75, nhịp thở 16, SpO₂ 98%, 36,8°C'); tieng(1300, .1); } else nhac('Đưa máy đo tới tay người bệnh rồi bóp cò.'); return; }
  if (d.ma === 'dauDay') { const K = T?.kimLuon; if (K && K.nut && K.dauNoi.distanceTo(P) < .08) noiDay(T, b); else nhac(K ? 'Đưa đầu dây tới cổng nối kim luồn rồi bóp cò.' : 'Chưa có kim luồn để nối.'); return; }
}
function guiMau() { const ongCoMau = DS.filter(x => x.loai === 'ong' && x.day > .1); if (!ongCoMau.length) return nhac('Chưa có ống máu nào để gửi.'); for (const x of ongCoMau) { if (!x.nhan) c.kt.nhanThieu = true; if (x.nhan === 'sai') c.kt.nhanSai = true; if (x.cam) { tay[x.cam].cam = null; x.cam = null; } x.an = true; theoMa.hopMau.o.add(x.o); x.o.position.set(-.04 + ongCoMau.indexOf(x) * .028, .1, 0); x.o.rotation.set(PI / 2, 0, 0); } if (c.kt.nhanThieu || c.kt.nhanSai) nang('N9', c.kt.nhanSai ? 'dán sai nhãn ống máu' : 'gửi ống máu chưa dán nhãn'); c.kt.guiMau = true; ghiNK(`Gửi ${ongCoMau.length} ống máu`); tieng(900, .08); }
function noiDay(T, b) { const K = T.kimLuon; DT.noi = T; DT.cam = null; tay[b].cam = null; c.tr.noi = true; c.tr.khiKhiNoi = DT.khi; c.tr.khoCong = K.satCong >= 15 && K.khoCong >= 15; c.tr.satCong = K.satCong || 0; T.truyen = true; ghiNK(`Nối dây truyền vào kim luồn (cổng nối ${c.tr.satCong >= 15 ? 'đã' : 'chưa'} sát khuẩn${c.tr.khoCong ? ', đã khô' : ''})`); tieng(900, .05); }

/* ---------- kim: đâm, lấy máu, luồn ---------- */
const DAU = V(0, 0, -1), TREN_ = V(0, 1, 0);
function kimTrenTay(d, b) { // tính vị trí đầu kim so với cánh tay gần nhất
  const o = tay[b], P = o.p; let tot = null; for (const s of ['L', 'R']) { const T = TAY[s]; if (!T) continue; const r = tren(T, P); if (r.trong && r.d > -.06 && (!tot || r.d > tot.r.d)) tot = { T, r }; } if (!tot) return null;
  const { T, r } = tot, huong = _a.copy(DAU).applyQuaternion(o.q), goc = Math.asin(kep(-huong.dot(r.n), -1, 1)) / DO, vat = _b.copy(TREN_).applyQuaternion(o.q).dot(r.n), rV = .002 + (T.garo ? .0007 : 0), lech = r.u - T.uV(r.t), trongTM = Math.abs(lech) < rV && r.d > .0012 && r.d < .0048 && r.t > -.3 && r.t < 1;
  return { T, r, goc, vat, rV, lech, trong: trongTM, xuyen: Math.abs(lech) < rV * 1.3 && r.d > .0058, doc: huong.dot(T.a) };
}
function phanUngDau(T, b, k) { // người bệnh phản ứng khi kim qua da
  const baoTruoc = performance.now() - (tt.baoTruoc || 0) < 12000, muc = (baoTruoc ? sợ : sợ + 15) > 66 ? 3 : sợ > 35 ? 2 : 1, kia = tay[tayKia(b)], giu = kia.co > .5 && kia.p.distanceTo(k.r.p) < .16; c.daDau = true; tt.dau = { t: performance.now(), muc, T };
  if (c.noiDoi) giamSo(30); else giamSo(muc === 3 ? 6 : 2); rung(b, .9, 60); rung(tayKia(b), .4, 60);
  nbNoi(muc === 3 ? 'Á! Đau quá!' : muc === 2 ? 'Ái, đau!' : 'Ái...', { dau: true });
  if (muc === 3 && !giu) { tt.giat = performance.now(); ghiNK('Người bệnh giật tay vì đau, kim trượt'); return { giat: true, baoTruoc, giu }; } return { giat: false, baoTruoc, giu }; }
function khiDam(d, b, k) { // khoảnh khắc mũi kim qua da
  const laLuon = d.loai === 'kimLuon', m = laLuon ? c.kl : c.mau, T = k.T, st = T.sat, vung = VUNG(k.r.t), kc = T.garo ? Math.abs(k.r.t - T.garo.t) * T.dai : null;
  if (c.vsTayTruocCham == null) c.vsTayTruocCham = tay.R.sach && tay.L.sach; c.chamNB = true;
  if (d.daDam || d.roi) { c.n6 = true; nang('N6', 'dùng lại kim đã đâm hoặc đã rơi'); }
  const satOk = st && Math.abs(st.t - k.r.t) < .12 && st.giay >= 30, kho = satOk && st.kho >= 30, cham = st?.cham;
  if (!satOk || cham) nang('N5', !satOk ? 'đâm kim khi chưa sát khuẩn đủ' : 'chạm vào vùng đã sát khuẩn rồi vẫn đâm kim');
  if (!laLuon && T.truyen && T.kimLuon && k.r.t < T.kimLuon.t) { nang('N11', 'lấy máu ở tay đang truyền dịch, phía trên vị trí truyền'); c.tr.layMauSauTruyen = true; }
  if (!laLuon) c.duoiKhiTruocMau ??= c.duoiKhi && c.khoaSauDuoi; const pu = phanUngDau(T, b, k); d.daDam = true; d.dinhMau = true; m.lan++;
  Object.assign(m, { dangTrong: true, tay: T.s, t: k.r.t, u: k.r.u, vung, goc: k.goc, vat: k.vat > .3, cang: pu.giu, bao: pu.baoTruoc, gang: tay.R.gang, vsTruocGang: tay.R.vsTruocGang, garoKc: kc, coGaro: !!T.garo, sat: { du: !!satOk, kho: !!kho, cham: !!cham }, garoTruocRut: null, trung: false, hongLanNay: pu.giat, dKim: d });
  if (laLuon) { m.co = d.co; m.gangMoi = tay.R.gangMoi && c.thayGang >= 2; m.vsTruocGang = tay.R.vsTruocGang; m.viTriTrungMau = c.mau.tay === T.s && Math.abs(c.mau.t - k.r.t) < .08; } else m.cach = d.cach;
  tay.R.gangMoi = tay.L.gangMoi = false; T.vet.push({ t: k.r.t, u: k.r.u }); st && (st.xong = true);
  ghiNK(`Đâm ${laLuon ? 'kim luồn ' + d.co + 'G' : 'kim lấy máu'} ở ${TEN_VUNG[vung]} tay ${T.s === 'L' ? 'trái' : 'phải'}, góc ${k.goc.toFixed(0)}°${m.vat ? '' : ', mặt vát KHÔNG hướng lên'}${pu.giu ? '' : ', không căng da'}${pu.baoTruoc ? '' : ', không báo trước'}`);
  const cham_ = khoi(phong, new THREE.SphereGeometry(.0012, 8, 6), son('#8e1220'), matDa(T, k.r.t, k.r.u, .0003).toArray()); T.vet.at(-1).o = cham_; }
function khiRut(d, b) { const laLuon = d.loai === 'kimLuon', m = laLuon ? c.kl : c.mau, T = TAY[m.tay]; m.dangTrong = false;
  if (!laLuon) { if (d.ongGan) m.rutKhiConOng = true; if (T.garo) { m.garoTruocRut = false; m.garoGiay = T.garo.giay; nang('N12', 'rút kim khi chưa tháo garô'); } else if (m.garoTruocRut == null) m.garoTruocRut = true; const coGac = DS.some(x => x.loai === 'gac' && x.gan?.kieu === 'da' && x.gan.T === T && Math.abs(x.gan.t - m.t) < .1) || tay[tayKia(b)].cam?.loai === 'gac'; m.coGac = coGac;
    if (m.trung && (d.ma === 'bomTiem' ? d.ml >= 1 : m.ongDay > 0)) { m.xong = true; ghiNK('Rút kim lấy máu' + (coGac ? ', có gạc ép' : ', KHÔNG có gạc')); } else { m.hong++; m.viTriHong.push({ s: T.s, t: m.t }); ghiNK('Lấy máu không thành công lần ' + m.hong); } }
  else if (!m.xong) { if (m.luon >= .98) return; m.hong++; m.viTriHong.push({ s: T.s, t: m.t }); ghiNK('Đặt kim luồn không thành công lần ' + m.hong); } }
function datKL(T) { const K = T.kimLuon, s = noiSuy(T, K.t), P = matDa(T, K.t, K.u, .0005); K.o.position.copy(P); _m.lookAt(V(), T.a.clone().multiplyScalar(-1).addScaledVector(s.n, .1), s.n); K.o.quaternion.setFromRotationMatrix(_m); K.o.rotateX(-.14); K.q = K.o.quaternion.clone(); K.dauNoi = P.clone().add(_a.set(0, 0, .04).applyQuaternion(K.q)); }
function buocKim(dt) { tt.kim = null;
  for (const b of ['R', 'L']) { const o = tay[b], d = o.cam; if (!d || (d.loai !== 'kimMau' && d.loai !== 'kimLuon' && d.loai !== 'nong')) continue; if (d.loai === 'nong') continue; const k = kimTrenTay(d, b), laLuon = d.loai === 'kimLuon', m = laLuon ? c.kl : c.mau;
    if (k) tt.kim = { goc: k.goc, d: k.r.d, lech: k.lech, trong: k.trong, xuyen: m.xuyen && d.trong, rV: k.rV, ong: laLuon ? (d.luon || 0) * .028 : null, T: k.T, t: k.r.t, u: k.r.u };
    const trong = !!k && k.r.d > 0;
    if (trong && !d.trong) { d.trong = true; khiDam(d, b, k); }
    if (d.trong && m.dangTrong) { if (tt.giat && performance.now() - tt.giat < 400) m.hongLanNay = true;
      if (k?.xuyen && !m.xuyen) { m.xuyen = true; m.hongLanNay = true; ghiNK('Kim xuyên thành sau tĩnh mạch'); rung(b, 1, 80); }
      if (k?.trong && !m.hongLanNay && !m.trung) { m.trung = true; m.dMoc = k.r.d; m.pMoc = o.p.clone(); rung(b, .5, 40); tieng(1500, .06); ghiNK('Thấy máu trào: kim đã vào lòng tĩnh mạch'); if (laLuon) d.o.mauBao(true); else if (d.ma === 'bomTiem') d.o.dat(.02); }
      if (m.trung && !m.hongLanNay && trong) { const conTrong = k?.trong || (k && k.r.d > .0008 && Math.abs(k.lech) < k.rV * 1.6 && k.r.d < .0055); if (!conTrong && !(laLuon && d.luon > .5)) { m.trung = false; m.matVen = true; ghiNK('Đầu kim ra khỏi lòng tĩnh mạch'); }
        if (laLuon) luonKim(d, b, k, dt); else layMau(d, b, k, dt); } }
    if (!trong && d.trong) { if (laLuon && d.luon >= 1 && !d.tach && m.dangTrong) tachNong(d, b, TAY[m.tay]); else { d.trong = false; if (m.dangTrong) khiRut(d, b); } }
  }
}
function layMau(d, b, k, dt) { const o = tay[b], m = c.mau, T = k.T;
  if (d.ma === 'bomTiem') { const keo = o.y > .15 ? (o.y - .15) / .85 : 0, day_ = o.y < -.5; if (keo > 0 && m.trung) { const tocDo = keo * 6; d.ml = Math.min(10, (d.ml || 0) + tocDo * dt); if (keo > .8) { m.tKeoManh = (m.tKeoManh || 0) + dt; if (m.tKeoManh > .4) m.keoManh = true; } d.o.dat(d.ml / 10); rung(b, .1 + keo * .2, 20); } if (day_ && d.ml > .3) m.dayManh = true; }
  else { const og = d.ongGan; if (og && m.trung && og.day < 1) { og.day = Math.min(1, og.day + dt / 2.5); og.o.day(og.day); if (!og.thuTu) { og.thuTu = ++m.soOng; m.ongThuTu.push(og.chat); m.ongDay = m.soOng; if (m.soOng === 1) m.tOngDau = performance.now(); } if (og.day >= 1 && !og.bao) { og.bao = true; tieng(1300, .05); } } if (og && !T.garo && m.garoB == null && og.thuTu === 1) m.garoB = true; } }
function luonKim(d, b, k, dt) { const o = tay[b], m = c.kl, T = k.T;
  if (!m.haGoc && k.goc < m.goc - 4) m.haGoc = true; m.tienThem = Math.max(m.tienThem || 0, o.p.distanceTo(m.pMoc) * (k.doc > 0 ? 1 : 0));
  const day_ = o.y < -.2 ? (-o.y - .2) / .8 : 0, keo = o.y > .5;
  if (day_ > 0 && (d.luon || 0) < 1) { if (!m.pLuon) m.pLuon = o.p.clone(); d.luon = Math.min(1, (d.luon || 0) + day_ * dt * 1.2); d.o.ong.position.z = -d.luon * .026; if (o.p.distanceTo(m.pLuon) > .006) m.nongYen = false; rung(b, .15, 20); if (d.luon >= 1) { m.luon = 1; tieng(1400, .06); ghiNK('Luồn hết ống nhựa vào lòng mạch' + (m.nongYen ? ', nòng giữ yên' : ', nòng bị xê dịch')); } }
  if (keo && (d.luon || 0) > .15 && !m.n7 && d.luon < 1) { m.n7 = true; nang('N7', 'đưa nòng kim trở lại ống nhựa đã luồn'); }
  if (d.luon >= 1 && !d.tach) { // rút nòng: kéo tay lùi lại
    if (!m.pRut) m.pRut = o.p.clone(); if (_a.copy(o.p).sub(m.pRut).dot(T.a) * (k.doc > 0 ? -1 : 1) > .012 || o.p.distanceTo(m.pRut) > .02) tachNong(d, b, T); } }
function tachNong(d, b, T) { const m = c.kl, o = tay[b], kia = tay[tayKia(b)]; d.tach = true; const ong = d.o.ong; phong.attach(ong); const K = T.kimLuon = { o: ong, t: m.t + .06 * (1), u: m.u, co: d.co, rutNong: true, nut: false, satCong: 0, khoCong: 0, s: T.s }; K.t = m.t - .0; datKL(T);
  m.anChan = kia.co > .5 && (() => { const r = tren(T, kia.p); return r.trong && r.d > -.04 && r.t < m.t - .03 && r.t > m.t - .3; })(); if (T.garo) { m.garoTruocRut = false; } else m.garoTruocRut = true; m.xong = true; m.dangTrong = false; d.trong = false; d.loai = 'nong'; d.ten = 'Nòng kim luồn đã rút'; d.daDam = true;
  ghiNK('Rút nòng kim' + (m.anChan ? ', có ấn chặn tĩnh mạch' : ', KHÔNG ấn chặn: máu trào') + (m.garoTruocRut ? '' : ', garô CHƯA tháo')); if (!m.anChan) { const P = K.dauNoi; khoi(phong, new THREE.SphereGeometry(.006, 8, 6), son('#8e1220'), [P.x, P.y - .004, P.z]).scale.y = .2; } tieng(1200, .05); c.choHaiLan = c.giaiHaiLan == null && c.mau.lan > 0; if (c.choHaiLan) nbNoi('Sao phải chọc hai lần vậy điều dưỡng?'); }

/* ---------- sát khuẩn, garô, bơm rửa, truyền ---------- */
function buocSat(dt) { const g = tt.giaToc;
  for (const b of ['R', 'L']) { const o = tay[b], d = o.cam; if (d?.loai !== 'bong') continue; const T = TAY[ben]; if (!T) continue; const K = T.kimLuon;
    if (K?.nut && K.dauNoi.distanceTo(o.p) < .03) { K.satCong = Math.min(30, (K.satCong || 0) + dt * g); K.khoCong = 0; d.daDung = true; continue; }
    const r = tren(T, o.p); if (!r.trong || r.d < -.012 || r.d > .02) continue; if (c.vsTayTruocCham == null) c.vsTayTruocCham = tay.R.sach && tay.L.sach; c.chamNB = true;
    if (d.daDungO != null && Math.abs(d.daDungO - r.t) > .2) d.dungLai = true; let st = T.sat; if (!st || st.xong || Math.abs(st.t - r.t) > .14) { st = T.sat = { t: r.t, u: r.u, giay: 0, kho: 0, cham: false, xong: false, o: st && !st.xong ? st.o : null }; if (!st.o) { st.o = khoi(phong, new THREE.CircleGeometry(.03, 24), son('#cfe6f2', { transparent: true, opacity: .0, roughness: .05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); } st.o.position.copy(matDa(T, r.t, r.u, .0006)); st.o.quaternion.setFromUnitVectors(V(0, 0, 1), r.n); ghiNK(`Sát khuẩn da ở ${TEN_VUNG[VUNG(r.t)]}`); }
    st.giay = Math.min(40, st.giay + dt * g); st.kho = 0; st.cham = false; d.daDung = true; d.daDungO = r.t; rung(b, .08, 20); }
  for (const s of ['L', 'R']) { const T = TAY[s]; if (!T) continue; const st = T.sat; if (st) { const dangLau = ['R', 'L'].some(b => tay[b].cam?.loai === 'bong' && tren(T, tay[b].p).d > -.012 && tren(T, tay[b].p).trong); if (!dangLau && st.giay > 0) st.kho = Math.min(60, st.kho + dt * g); if (st.o) st.o.material.opacity = st.xong ? 0 : kep(st.giay / 30) * .45 * (1 - kep(st.kho / 30)) + .04;
      if (!st.xong && st.giay > 3) for (const b of ['R', 'L']) { const o = tay[b]; if (o.cam && (o.cam.loai === 'bong' || o.cam.loai === 'kimMau' || o.cam.loai === 'kimLuon')) continue; const r = tren(T, o.p); if (r.trong && Math.abs(r.d) < .012 && Math.hypot((r.t - st.t) * T.dai, r.u - st.u) < .022) { if (!st.cham) ghiNK('Chạm tay vào vùng đã sát khuẩn'); st.cham = true; } } }
    if (T.kimLuon?.satCong > 0) T.kimLuon.khoCong = Math.min(60, (T.kimLuon.khoCong || 0) + dt * g);
    if (T.garo) { T.garo.giay += dt; if (mTM[s]) mTM[s].opacity = .5; } else if (mTM[s]) mTM[s].opacity = .2; }
  // bơm rửa
  for (const b of ['R', 'L']) { const o = tay[b], d = o.cam; if (d?.ma !== 'bomNaCl' || !d.gan?.K) continue; const K = d.gan.K, T = TAY[K.s]; if (K.dauNoi.distanceTo(o.p) > .1) { d.gan = null; continue; } const day_ = o.y < -.15 ? (-o.y - .15) / .85 : 0; if (day_ > 0 && d.ml > 0) { const v = day_ * 2.5; d.ml = Math.max(0, d.ml - v * dt); c.kl.bom = 5 - d.ml; d.o.dat(d.ml / 5 * .62); d.daDung = true; if (day_ > .85) { c.kl.tBomNhanh = (c.kl.tBomNhanh || 0) + dt; if (c.kl.tBomNhanh > .4) c.kl.bomNhanh = true; } if (T.garo && !c.kl.bomGaro) { c.kl.bomGaro = true; nang('N12', 'bơm rửa khi chưa tháo garô'); } rung(b, .1, 20); if (!d.baoBom && c.kl.bom >= 3) { d.baoBom = true; ghiNK('Bơm natri clorid 0,9% kiểm tra thông: không đau, không phồng'); tieng(1300, .05); } } }
}
function buocTruyen(dt) { if (!DT.capChai) return; const tui = DT.treo, treoP = MOC.clone().add(V(0, -.26, 0)), bauP = treoP.clone().add(V(0, -.06, 0)), khoaP = viTriKhoa().clone();
  for (const b of ['R', 'L']) { const o = tay[b]; if (!o.cam && o.p.distanceTo(khoaP) < .09) { if (Math.abs(o.y) > .12) { const truoc = DT.khoa; DT.khoa = kep(DT.khoa - o.y * dt * (Math.abs(o.y) > .7 ? .5 : .12)); if (truoc === 0 && DT.khoa > 0) { ghiNK('Mở khóa dây truyền'); if (DT.noi && DT.khi > .03) { c.tr.moKhiConKhi = true; nang('N3', 'mở dịch chảy khi dây còn khí'); } if (DT.noi && DT.noi.garo) { c.tr.garoKhiTruyen = true; nang('N12', 'bắt đầu truyền khi chưa tháo garô'); } if (DT.noi && !tui.dung) nang('N2', 'truyền sai dịch: ' + tui.ten); } DT.chot = false; rung(b, .08, 15); } if (o.nutA) chotTocDo(); } }
  const chay = DT.bau > 0 ? DT.khoa * DT.khoa * 130 : 0; DT.chay = chay; // giọt/phút
  if (chay > 0) { DT.tGiot += dt * chay / 60; if (DT.tGiot >= 1) { DT.tGiot -= 1; DT.giot = 1; } if (!DT.noi) { DT.khi = Math.max(0, DT.khi - dt * chay / 60 / 20 / 6 * 8); if (DT.khi === 0 && !c.duoiKhi) { c.duoiKhi = true; ghiNK('Đã đuổi hết khí trong dây'); tieng(1300, .06); } } else DT.mlDaChay += dt * chay / 60 / 20; }
  if (c.duoiKhi && DT.khoa === 0 && !DT.noi) c.khoaSauDuoi = true;
  if (DT.noi && DT.khoa > 0 && c.tr.chot) c.tr.theoDoi += dt;
  DT.giot = Math.max(0, DT.giot - dt * 3); bau.position.copy(bauP); bauNuoc.position.copy(bauP).add(V(0, -.025 + DT.bau * .025, 0)); bauNuoc.scale.y = Math.max(.001, DT.bau * .05); giotM.position.copy(bauP).add(V(0, .02 - (1 - DT.giot) * .03, 0)); giotM.visible = DT.giot > .05 && chay > 0; conLan.position.copy(khoaP); banhXe.position.y = .012 - DT.khoa * .024;
  const dau = DT.noi ? DT.noi.kimLuon.dauNoi : DT.cam ? tay[DT.cam].p : GIA_DAY; DT.dau.copy(dau); dauDay.position.copy(dau); const mid = khoaP.clone().lerp(dau, .5); mid.y = Math.min(khoaP.y, dau.y) - .18 + (DT.noi ? .1 : 0); const pts = [bauP.clone().add(V(0, -.03, 0)), khoaP.clone().add(V(0, .03, 0)), khoaP.clone().add(V(0, -.03, 0)), mid, dau.clone().add(V(0, .01, 0)), dau.clone()];
  if (!DT.ptsCu || DT.ptsCu.distanceTo(dau) > .004 || DT.khiCu !== Math.round(DT.khi * 20)) { DT.ptsCu = dau.clone(); DT.khiCu = Math.round(DT.khi * 20); dayM.ve(pts); if (DT.khi > .02) { const n = 12, a = 1 - DT.khi; khiM.ve(Array.from({ length: n }, (_, i) => dayM.c.getPoint(kep(a + (1 - a) * i / (n - 1), 0, 1)))); khiM.m.visible = true; } else khiM.m.visible = false; }
}
function chotTocDo() { if (!DT.noi || DT.khoa === 0) return nhac('Nối dây và mở khóa trước khi chốt tốc độ.'); c.tr.chot = true; DT.chot = true; c.tr.tocDo = DT.chay; const ti = DT.chay / GIOT_PHUT; ghiNK(`Chốt tốc độ ${DT.chay.toFixed(0)} giọt/phút (y lệnh ${GIOT_PHUT.toFixed(0)})`); if (ti >= 2 || ti <= .5) nang('N4', `tốc độ đã chốt ${DT.chay.toFixed(0)} giọt/phút, lệch y lệnh ${GIOT_PHUT.toFixed(0)} từ gấp đôi hoặc một nửa`); tieng(1100, .08); }

/* ---------- ống nghiệm: chuyển máu từ bơm tiêm, đảo ống ---------- */
function buocOng(dt) { const bt = theoMa.bomTiem;
  if (bt.cam && !bt.trong && bt.ml > .2 && !c.mau.dangTrong) { const o = tay[bt.cam], kia = tay[tayKia(bt.cam)]; for (const og of DS) { if (og.loai !== 'ong' || og.an) continue; const nap = og.o.getWorldPosition(_a); if (nap.distanceTo(o.p) < .014 && og.day < 1) { if (og.cam || kia.p.distanceTo(nap) < .07) c.mau.haiTay = true; const v = Math.min(dt * 1.2, bt.ml, (1 - og.day) * 2); og.day = Math.min(1, og.day + v / 2); bt.ml -= v; og.o.day(og.day); bt.o.dat(bt.ml / 10); if (!og.thuTu) { og.thuTu = ++c.mau.soOng; c.mau.ongThuTu.push(og.chat); ghiNK(`Chuyển máu vào ống ${ONG[og.chat][0]}`); } if (o.y < -.5) c.mau.dayManh = true; if (og.han === HAN_HET) c.dungHetHan = true; } } }
  for (const b of ['R', 'L']) { const d = tay[b].cam; if (d?.loai !== 'ong' || d.day < .1) continue; const len = _a.set(0, 0, -1).applyQuaternion(tay[b].q).y, dau = len > .3 ? 1 : len < -.3 ? -1 : 0; if (dau && dau !== d.dauCu) { if (d.dauCu) d.dao++; d.dauCu = dau; if (d.dao === 6) { ghiNK(`Đã đảo nhẹ ống ${ONG[d.chat][0]}`); tieng(1200, .04); } } const v = d.pCu ? tay[b].p.distanceTo(d.pCu) / Math.max(dt, .001) : 0; d.pCu = (d.pCu || V()).copy(tay[b].p); if (v > 1.6) { d.tLac = (d.tLac || 0) + dt; if (d.tLac > .25 && !d.lac) { d.lac = true; ghiNK(`Lắc mạnh ống ${ONG[d.chat][0]}`); } } }
  for (const d of DS) if (d.loai === 'ong' && d.gan?.kieu === 'holder' && d.han === HAN_HET && d.day > 0) c.dungHetHan = true;
}

/* ---------- nét mặt và cử động của người bệnh ---------- */
function buocNguoi(dt) { if (!nguoi.san) return; const now = performance.now(), d = tt.dau, k = d ? kep(1 - (now - d.t) / (1500 + d.muc * 700)) : 0, muc = d?.muc || 0;
  net('nhanDau', k * (.4 + muc * .2)); net('haMieng', k * (muc >= 2 ? .5 : .15)); if (k > 0 || performance.now() - (tt.baoTruoc || 0) < 6000) net('matNham', Math.max(k * .9, performance.now() - (tt.baoTruoc || 0) < 6000 ? .7 : 0)); else net('matNham', (now % 4200) < 130 ? 1 : 0);
  if (k === 0) net('loSo', kep((sợ - 25) / 60) * .9); const dau = xg('head'), co = xg('neck02'); if (dau?.userData.q0) { const quay = (muc >= 2 ? k : 0) * .5 * (d?.T.s === 'L' ? -1 : 1) + (performance.now() - (tt.baoTruoc || 0) < 6000 ? .35 * (ben === 'L' ? -1 : 1) : 0); _q.setFromAxisAngle(LEN, quay); dau.quaternion.copy(dau.userData.q0).multiply(_q); }
  const g = tt.giat ? kep(1 - (now - tt.giat) / 700) : 0; for (const s of ['L', 'R']) { const x = xg('lowerarm01.' + s); if (x?.userData.q0) { _q.setFromAxisAngle(V(1, 0, 0), d?.T.s === s ? -g * .12 * Math.sin(g * 9) : 0); x.quaternion.copy(x.userData.q0).multiply(_q); } }
}

/* ---------- chấm điểm ---------- */
function chamDiem() { const m = c.mau, k = c.kl, t = c.tr, D = [], gy = [], muc = (so, ten, diem, max, ly) => { D.push([so, ten, Math.round(diem * max * 2) / 2, max]); if (diem < 1 && ly) gy.push(`${so}. ${ly}`); }, ba = (du, mot) => du ? 1 : mot ? .5 : 0;
  muc(1, 'Vệ sinh tay, giới thiệu', ba(c.gioiThieu && c.vsTayTruocCham === true, c.gioiThieu || c.vsTayTruocCham === true), 2, 'Vệ sinh tay trước khi chạm người bệnh và giới thiệu tên, nhiệm vụ.');
  muc(2, 'Định danh, đối chiếu', c.soGiuong && !c.dinhDanh ? 0 : ba(c.dinhDanh === 1 && (c.doiChieu === 'dung' || c.doiChieu === 'phatHien'), c.dinhDanh >= .5 && c.doiChieu && c.doiChieu !== 'saiLamTiep'), 4, 'Để người bệnh tự nói họ tên, ngày sinh; đối chiếu y lệnh và phiếu xét nghiệm; không dùng số giường.');
  muc(3, 'Hỏi dị ứng, chống đông, ngất', ba(c.hoi.size === 3, c.hoi.size > 0), 3, `Hỏi đủ ba nhóm (đã hỏi ${c.hoi.size}/3).`);
  muc(4, 'Giải thích, xin đồng ý', ba(c.giaiThich && c.dongY, c.giaiThich), 2, 'Giải thích ba kỹ thuật và chờ người bệnh đồng ý.');
  const canXem = ['bomTiem', 'holder'].filter(x => theoMa[x].daDam || (m.cach && theoMa[x].cach === m.cach)).concat(k.co ? ['kl' + k.co] : [], DT.treo ? [DT.treo.ma] : []), daXem = canXem.filter(x => c.xem.has(x) || theoMa[x]?.daXem).length;
  muc(5, 'Chuẩn bị, kiểm tra dụng cụ', c.dungHetHan ? 0 : ba(canXem.length > 0 && daXem === canXem.length, daXem > 0 || canXem.length > 0), 3, c.dungHetHan ? 'Đã dùng dụng cụ quá hạn.' : 'Xem hạn dùng và bao bì từng dụng cụ trước khi dùng (chĩa tia vào dụng cụ để đọc nhãn).');
  muc(6, 'Kiểm tra dịch, cắm dây, đuổi khí', c.tuiDung === false ? 0 : ba(c.tuiDung && c.duoiKhi && c.khoaSauDuoi && (m.lan === 0 || c.duoiKhiTruocMau), c.tuiDung && (c.duoiKhi || DT.capChai)), 4, c.tuiDung === false ? 'Chọn sai túi dịch.' : 'Đối chiếu dịch, cắm dây, đuổi hết khí và khóa dây ngay ở phần chuẩn bị, trước khi lấy máu.');
  const coMau = m.lan > 0, hongM = m.hong, phatM = hongM >= 2 ? 0 : hongM === 1 ? .5 : 1;
  muc(7, 'Chọn tĩnh mạch, vệ sinh tay, mang găng', !coMau ? 0 : ba(m.vung === 'khuyu' && m.gang && m.vsTruocGang, m.gang || m.vung === 'khuyu'), 3, 'Ưu tiên tĩnh mạch giữa khuỷu; vệ sinh tay rồi mang găng sạch trước khi lấy máu.');
  const kcOk = m.garoKc != null && m.garoKc >= .06 && m.garoKc <= .11; muc(8, 'Garô đúng vị trí, không quá 1 phút', !coMau || !m.coGaro ? 0 : ba(kcOk && m.garoGiay <= 60, kcOk || m.garoGiay <= 60), 4, `Garô cách chỗ chọc ${m.garoKc != null ? (m.garoKc * 100).toFixed(0) + ' cm' : '?'} (cần 4 đến 5 khoát ngón tay), buộc ${m.garoGiay.toFixed(0)} giây.`);
  muc(9, 'Sát khuẩn và để khô', !coMau ? 0 : ba(m.sat.du && m.sat.kho && !m.sat.cham, m.sat.du), 4, 'Sát khuẩn 30 giây, để khô 30 giây, không chạm lại.');
  muc(10, 'Đâm kim đúng góc, vào lòng mạch', !m.xong ? 0 : Math.min(phatM, ba(m.goc <= 30 && m.goc > 3 && m.vat && m.cang && !m.xuyen, m.goc <= 40)), 4, `Góc kim ${m.goc?.toFixed(0) ?? '?'}°${m.vat ? '' : ', mặt vát chưa hướng lên'}${m.cang ? '' : ', chưa căng da'}${hongM ? `, đâm hỏng ${hongM} lần` : ''}.`);
  const kyThuat = m.cach === 'A' ? !m.keoManh && !m.dayManh && !m.haiTay : !m.rutKhiConOng && !m.matVen; muc(11, 'Đúng kỹ thuật cách ' + (m.cach || '?'), !m.xong ? 0 : ba(kyThuat, true), 3, m.cach === 'A' ? `${m.keoManh ? 'Kéo pít tông mạnh. ' : ''}${m.dayManh ? 'Đẩy pít tông khi chuyển máu. ' : ''}${m.haiTay ? 'Cầm ống bằng tay kia khi đâm qua nắp.' : ''}` : `${m.rutKhiConOng ? 'Rút kim khi ống còn trên holder. ' : ''}${m.matVen ? 'Kim lệch khi thay ống.' : ''}`);
  const canOng = THU_TU_ONG.filter(l => CH.xn.includes(l)), daLay = m.ongThuTu, dungThuTu = canOng.length === daLay.length && canOng.every((l, i) => daLay[i] === l), duOng = canOng.every(l => DS.some(x => x.loai === 'ong' && x.chat === l && x.day >= .95 && x.han !== HAN_HET));
  muc(12, 'Đúng thứ tự ống, đủ thể tích', !m.xong ? 0 : ba(dungThuTu && duOng, duOng || dungThuTu), 4, `Cần lấy theo thứ tự: ${canOng.map(l => ONG[l][0]).join(', ')}. Đã lấy: ${daLay.map(l => ONG[l][0]).join(', ') || 'chưa có'}.`);
  muc(13, 'Tháo garô trước khi rút kim, ép cầm máu', !coMau ? 0 : ba(m.garoTruocRut && m.coGac, m.garoTruocRut), 3, 'Tháo garô, đặt gạc, rút kim, ép giữ, tay duỗi thẳng.');
  muc(14, 'Bỏ kim vào hộp sắc nhọn', ba(m.boKim === true && !m.dayNap, false), 2, 'Bỏ kim vào hộp sắc nhọn ngay sau dùng, không đậy lại nắp.');
  const ongMau = DS.filter(x => x.loai === 'ong' && x.day > .1), daoDu = ongMau.length > 0 && ongMau.every(x => x.dao >= 6 && !x.lac), nhanDu = ongMau.length > 0 && ongMau.every(x => x.nhan === 'dung'); muc(15, 'Đảo ống, dán nhãn tại giường', ba(daoDu && nhanDu, nhanDu || daoDu), 3, 'Đảo nhẹ từng ống (không lắc) và dán nhãn đúng người bệnh ngay tại giường.');
  const hongK = k.hong, phatK = hongK >= 2 ? 0 : hongK === 1 ? .5 : 1, coKL = k.lan > 0;
  muc(16, 'Thay găng, vệ sinh tay', !coKL ? 0 : ba(k.gangMoi && k.vsTruocGang, k.gangMoi || tay.R.gang), 3, 'Tháo găng của phần lấy máu, vệ sinh tay, mang găng sạch mới.');
  muc(17, 'Chọn vị trí và cỡ kim', !coKL ? 0 : ba(k.vung === 'cangTay' && k.co === 20 && !k.viTriTrungMau, k.vung === 'cangTay' || k.co === 20 || k.co === 22), 4, `Đặt ở ${TEN_VUNG[k.vung] || '?'}, kim ${k.co || '?'}G. Cần tránh nếp gấp khuỷu và cổ tay; 20G phù hợp tình huống này.`);
  muc(18, 'Garô, sát khuẩn và để khô', !coKL ? 0 : ba(k.coGaro && k.sat.du && k.sat.kho && !k.sat.cham, k.sat.du), 5, 'Buộc garô, sát khuẩn 30 giây, để khô, không chạm lại.');
  muc(19, 'Đâm kim, nhận biết máu trào, hạ góc', !k.xong ? 0 : Math.min(phatK, ba(k.goc >= 10 && k.goc <= 30 && k.vat && k.cang && k.haGoc, k.goc <= 40)), 5, `Góc kim ${k.goc?.toFixed(0) ?? '?'}°${k.haGoc ? '' : ', chưa hạ góc sau khi thấy máu'}${k.cang ? '' : ', chưa căng da'}${hongK ? `, đâm hỏng ${hongK} lần` : ''}.`);
  muc(20, 'Luồn catheter, giữ yên nòng', !k.xong || k.n7 ? 0 : ba(k.nongYen, true), 4, k.n7 ? 'Đã đưa nòng trở lại catheter.' : 'Giữ yên nòng kim khi đẩy catheter vào.');
  muc(21, 'Tháo garô, rút nòng, bỏ hộp sắc nhọn', !k.xong ? 0 : ba(k.garoTruocRut && k.anChan && k.boNong === true && k.nut, (k.garoTruocRut || k.anChan) && k.nut), 4, `${k.garoTruocRut ? '' : 'Chưa tháo garô trước khi rút nòng. '}${k.anChan ? '' : 'Chưa ấn chặn tĩnh mạch nên máu trào. '}${k.boNong === true ? '' : 'Nòng kim chưa bỏ vào hộp sắc nhọn. '}${k.nut ? '' : 'Chưa gắn nút chặn.'}`);
  muc(22, 'Bơm kiểm tra thông mạch', ba(k.bom >= 3 && !k.bomNhanh && !k.bomGaro, k.bom > 0), 3, `Bơm chậm 3 đến 5 ml natri clorid 0,9% (đã bơm ${k.bom.toFixed(1)} ml${k.bomNhanh ? ', quá nhanh' : ''}).`);
  muc(23, 'Cố định, ghi ngày giờ', ba(k.bang && k.ghi, k.bang), 2, 'Dán băng trong vô khuẩn và ghi ngày giờ đặt.');
  muc(24, 'Sát khuẩn cổng nối, nối dây kín', !t.noi ? 0 : ba(t.satCong >= 15 && t.khoCong && t.khiKhiNoi < .03, t.satCong > 0 || t.khiKhiNoi < .03), 3, 'Sát khuẩn cổng nối, để khô, nối dây khi dây không còn khí.');
  const ti = t.tocDo != null ? t.tocDo / GIOT_PHUT : null; muc(25, 'Chỉnh đúng tốc độ theo y lệnh', ti == null ? 0 : ba(Math.abs(ti - 1) <= .1, Math.abs(ti - 1) <= .25), 6, `Y lệnh ${Math.round(ML_GIO)} ml/giờ = ${GIOT_PHUT.toFixed(0)} giọt/phút (chấp nhận ${(GIOT_PHUT * .9).toFixed(0)} đến ${(GIOT_PHUT * 1.1).toFixed(0)}). Đã chốt ${t.tocDo != null ? t.tocDo.toFixed(0) : 'chưa chốt'}.`);
  muc(26, 'Theo dõi vùng truyền và người bệnh', ba(t.sinhHieu && t.hoiCamGiac && t.theoDoi > 8, t.sinhHieu || t.hoiCamGiac), 3, 'Quan sát vùng truyền những phút đầu, hỏi cảm giác, đo lại sinh hiệu.');
  muc(27, 'Dặn dò', ba(t.dan === 1 && t.nhacLai && t.chuong, t.dan > 0), 3, 'Dặn đủ, để người bệnh nhắc lại, đặt chuông gọi trong tầm tay.');
  const rac = c.kt.rac; muc(28, 'Phân loại chất thải, vệ sinh tay', ba(rac.sai === 0 && rac.dung >= 3 && c.kt.thaoGang && c.kt.vsCuoi && c.kt.guiMau, rac.dung > 0 && (c.kt.thaoGang || c.kt.guiMau)), 3, `${rac.ds.join('; ')}${rac.ds.length ? '. ' : ''}Tháo găng, vệ sinh tay, gửi mẫu.`);
  muc(29, 'Ghi hồ sơ', ba(c.kt.ky && c.kt.hoSo.size === 6, c.kt.hoSo.size > 0), 4, `Ghi đủ 6 mục (đã ghi ${c.kt.hoSo.size}).`);
  if (c.tuiDung === false && t.noi && DT.mlDaChay > 0) nang('N2', 'truyền sai dịch');
  if (DS.some(x => x.loai === 'ong' && x.day > .1 && !x.nhan) && (c.kt.guiMau)) nang('N9', 'ống máu chưa dán nhãn');
  const tong = D.reduce((a, d) => a + d[2], 0); return { D, tong, nang: [...c.nang], gy, dat: tong >= 70 && c.nang.size === 0, so: sợ };
}
const TEN_NANG = { N1: 'Không định danh, hoặc làm tiếp khi thông tin không khớp', N2: 'Truyền sai dịch, quá hạn, vẩn đục', N3: 'Mở dịch khi dây còn khí', N4: 'Tốc độ lệch từ gấp đôi hoặc một nửa', N5: 'Không sát khuẩn hoặc chạm lại rồi vẫn đâm', N6: 'Dùng lại kim đã đâm, đã rơi', N7: 'Đưa nòng kim trở lại catheter', N8: 'Đậy nắp kim hai tay, vật sắc nhọn ngoài hộp', N9: 'Không dán nhãn, dán sai nhãn', N10: 'Đổ máu từ ống này sang ống khác', N11: 'Lấy máu ở tay đang truyền, phía trên chỗ truyền', N12: 'Quên tháo garô' };
function nopBai() { if ((c.mau.lan > 0 || c.kl.lan > 0) && !c.dinhDanh) nang('N1', 'không định danh người bệnh'); tt.diem = chamDiem(); tt.xong = true; tt.goiY = [tt.diem.dat ? `ĐẠT: ${tt.diem.tong}/100 điểm` : `CHƯA ĐẠT: ${tt.diem.tong}/100 điểm`, tt.diem.nang.length ? 'Có lỗi nặng: ' + tt.diem.nang.join(', ') : 'Không có lỗi nặng.']; hud.ve(); bangDiem.m.visible = true; bangDiem.ve(); capNhatHang(); tieng(tt.diem.dat ? 1400 : 300, .3); }
function veDiem(g, W, H) { const d = tt.diem; chu(g, 24); let y = 150; const nhom = [['A. Chuẩn bị', 1, 6], ['B. Lấy máu', 7, 15], ['C. Đặt kim luồn', 16, 23], ['D. Truyền dịch', 24, 27], ['E. Kết thúc', 28, 29]]; nhom.forEach(([ten, a, b], i) => { const ds = d.D.filter(x => x[0] >= a && x[0] <= b), s = ds.reduce((p, x) => p + x[2], 0), mx = ds.reduce((p, x) => p + x[3], 0); g.fillStyle = s === mx ? '#7dffb0' : s >= mx * .7 ? '#ffd45e' : '#ff8d7a'; chu(g, 34, 1); g.fillText(`${ten}: ${s}/${mx}`, 30 + (i % 2) * 620, y + Math.floor(i / 2) * 50); }); y += 160; g.fillStyle = '#fff'; chu(g, 28); for (const n of d.nang) { g.fillStyle = '#ff8d7a'; g.fillText(`${n}: ${TEN_NANG[n]}`, 30, y += 40); } g.fillStyle = '#9fd6cf'; chu(g, 26); g.fillText(`Mức lo sợ của người bệnh lúc kết thúc: ${d.so.toFixed(0)}/100 (không tính điểm). Chi tiết ở bảng bên trái.`, 30, H - 30); }
const bangDiem = bang(.9, 1.05, 1300, (g, W, H) => { const d = tt.diem; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); if (!d) return; g.fillStyle = '#0b2d32'; chu(g, 40, 1); g.textAlign = 'left'; g.fillText(`Bảng điểm: ${d.tong}/100 ${d.dat ? '(đạt)' : '(chưa đạt)'}`, 24, 50); let y = 70; for (const [so, ten, diem, max] of d.D) { y += 30; g.fillStyle = diem === max ? '#0a5d2a' : diem > 0 ? '#8a5a00' : '#a32218'; chu(g, 23, diem !== max); g.fillText(`${so}. ${ten}`, 24, y); g.textAlign = 'right'; g.fillText(`${diem}/${max}`, W - 24, y); g.textAlign = 'left'; } y += 24; g.fillStyle = '#0b2d32'; chu(g, 26, 1); g.fillText('Cần sửa:', 24, y += 26); chu(g, 21); g.fillStyle = '#33484c'; for (const s of d.gy.slice(0, 12)) { y = xuongDong(g, s, 24, y + 26, W - 48, 25) - 25; if (y > H - 40) break; } }); bangDiem.m.position.set(-1.05, 1.5, .05); bangDiem.m.rotation.y = 1.25; bangDiem.m.visible = false; phong.add(bangDiem.m);

/* ---------- gợi ý từng bước ---------- */
function goiY() { if (tt.diem) return tt.goiY; if (tt.loi) return ['Lỗi', tt.loi]; if (!tt.nap) return ['Đang nạp người bệnh', '']; if (tt.nhac && performance.now() - tNhac < 5000) return ['Nhắc', tt.nhac]; const m = c.mau, k = c.kl, t = c.tr, T = TAY[ben];
  if (!huongDan) return ['Không hướng dẫn', 'Tự làm đủ 29 bước theo quy trình, rồi chọn "Nộp bài, xem điểm".', false];
  if (!c.soLanVs) return ['A1. Vệ sinh tay', 'Chĩa tia vào chai sát khuẩn tay trên xe, bóp cò. Rồi chào và giới thiệu ở bảng bên phải.'];
  if (!c.gioiThieu || !c.dinhDanh || c.doiChieu == null) return ['A1-2. Chào, định danh', 'Chọn câu nói ở bảng bên phải. Đọc phiếu y lệnh và phiếu xét nghiệm bên trái rồi đối chiếu.'];
  if (c.hoi.size < 3 || !c.dongY) return ['A3-4. Hỏi tiền sử, giải thích', 'Hỏi đủ ba nhóm, giải thích ba kỹ thuật và chờ người bệnh đồng ý.'];
  if (!DT.treo) return ['A5-6. Chuẩn bị dịch truyền', 'Chĩa tia vào từng túi dịch để đọc nhãn. Cầm túi đúng y lệnh, đưa lên móc cọc truyền, bóp cò.'];
  if (!DT.capChai) return ['A6. Cắm dây truyền', 'Chĩa tia vào bộ dây truyền trên xe, bóp cò để cắm vào túi dịch.'];
  if (!c.duoiKhi) return ['A6. Đuổi khí', DT.bau < .5 ? 'Bóp bầu đếm giọt (chĩa tia vào bầu, bóp cò).' : 'Đặt tay trống tại khóa con lăn, gạt cần về phía trước để mở cho dịch đuổi hết khí.'];
  if (DT.khoa > 0 && !DT.noi) return ['A6. Khóa dây', 'Gạt cần về phía sau để khóa dây lại.'];
  if (!m.xong && m.hong < 2) { if (!tay.R.gang) return ['B7. Vệ sinh tay, mang găng', 'Vệ sinh tay rồi chĩa tia vào hộp găng, bóp cò.']; if (!T?.garo && !m.dangTrong && !(T?.sat && !T.sat.xong && T.sat.giay >= 30)) return ['B8. Buộc garô', 'Cầm garô, đưa tới cánh tay phía trên chỗ định chọc 4 đến 5 khoát ngón tay, bóp cò. Garô không quá 1 phút.']; const st = T?.sat; if (!m.dangTrong && (!st || st.xong || st.giay < 30)) return ['B9. Sát khuẩn', 'Cầm bông cồn, lau lên da ở nếp khuỷu cho đủ 30 giây (đồng hồ mô phỏng chạy nhanh).']; if (!m.dangTrong && st.kho < 30) return ['B9. Để khô', 'Chờ da khô 30 giây, không chạm lại. Cầm sẵn bơm tiêm hoặc holder.']; if (!m.dangTrong) return ['B10. Đâm kim', 'Tay kia bóp cò gần chỗ chọc để căng da. Báo người bệnh. Mặt vát hướng lên, góc không quá 30°. Xem màn hình cận.']; if (!m.trung) return ['B10. Tìm tĩnh mạch', 'Đưa đầu kim vào dải tĩnh mạch, sâu 2 đến 4 mm. Xem mặt cắt.']; return m.cach === 'A' ? ['B11. Lấy máu bằng bơm tiêm', 'Kéo cần của tay cầm bơm tiêm về phía sau, chậm và đều. Đủ máu: tháo garô, đặt gạc, rút kim.'] : ['B11. Lấy máu bằng ống chân không', 'Tay kia cầm ống đúng thứ tự, ấn vào sau holder. Máu vào ống đầu thì tháo garô. Rút ống cuối rồi mới rút kim.']; }
  const ongMau = DS.filter(x => x.loai === 'ong' && x.day > .1 && !x.an); if (m.xong && (theoMa.bomTiem.ml > .3 && m.cach === 'A')) return ['B12. Chia máu vào ống', 'Đưa mũi kim qua nắp từng ống trên giá, đúng thứ tự, bằng một tay. Để chân không tự hút.'];
  if (m.xong && m.boKim == null) return ['B14. Bỏ kim', 'Đưa kim tới hộp sắc nhọn màu vàng, bóp cò. Không đậy lại nắp.'];
  if (ongMau.some(x => x.dao < 6 || !x.nhan)) return ['B15. Đảo ống, dán nhãn', 'Cầm từng ống, lật nhẹ lên xuống vài lần. Cầm nhãn đúng người bệnh, đưa tới ống, bóp cò.'];
  if (!k.xong && k.hong < 2) { if (!k.dangTrong && c.thayGang < 2) return ['C16. Thay găng', 'Chĩa tia vào túi lây nhiễm để tháo găng, vệ sinh tay, mang găng mới.']; const st = T?.sat; if (!k.dangTrong && !T?.garo && !(st && !st.xong && st.giay >= 30)) return ['C17-18. Chọn vị trí, buộc garô', 'Chọn tĩnh mạch cẳng tay, tránh nếp khuỷu và cổ tay. Chọn cỡ kim luồn. Buộc garô.']; if (!k.dangTrong && (!st || st.xong || st.giay < 30 || st.kho < 30)) return ['C18. Sát khuẩn, để khô', 'Bông cồn mới, lau 30 giây, để khô.']; if (!k.dangTrong) return ['C19. Đâm kim luồn', 'Căng da, góc 10 đến 30°, mặt vát hướng lên.']; if (!k.trung) return ['C19. Tìm tĩnh mạch', 'Đưa đầu kim vào dải tĩnh mạch. Thấy máu ở buồng báo thì hạ góc, tiến thêm 1 đến 2 mm.']; if ((k.dKim?.luon || 0) < 1) return ['C20. Luồn catheter', 'Giữ yên tay, gạt cần của tay cầm kim về phía trước để đẩy ống nhựa vào hết.']; return ['C21. Rút nòng', 'Tháo garô. Tay kia ấn chặn tĩnh mạch phía trên đầu catheter (bóp cò). Kéo nòng kim lùi ra.']; }
  if (k.xong && !k.nut) return ['C21. Bỏ nòng, gắn nút chặn', 'Bỏ nòng kim vào hộp sắc nhọn. Cầm nút chặn, đưa tới đốc kim luồn, bóp cò.']; if (k.xong && k.bom < 3) return ['C22. Bơm kiểm tra', 'Cầm bơm natri clorid, đưa tới đốc kim, bóp cò, rồi gạt cần về trước thật chậm.']; if (k.xong && (!k.bang || !k.ghi)) return ['C23. Cố định', 'Dán băng trong lên chỗ đặt kim. Cầm bút, đưa tới băng, bóp cò để ghi ngày giờ.'];
  if (k.xong && !t.noi) return ['D24. Nối dây truyền', 'Bông cồn mới lau cổng nối, để khô. Cầm đầu dây truyền, đưa tới cổng nối, bóp cò.']; if (t.noi && !t.chot) return ['D25. Chỉnh tốc độ', `Đặt tay tại khóa con lăn, gạt cần để mở. Đếm giọt theo đồng hồ. Y lệnh ${Math.round(ML_GIO)} ml/giờ, dây 20 giọt/ml. Bấm A hoặc X để chốt.`, 'Đặt tay tại khóa con lăn, gạt cần để mở. Đếm giọt theo đồng hồ, tính số giọt mỗi phút theo y lệnh trên phiếu, rồi bấm A hoặc X để chốt.'];
  if (t.noi && (!t.sinhHieu || !t.hoiCamGiac)) return ['D26. Theo dõi', 'Hỏi cảm giác người bệnh, cầm máy đo tới tay người bệnh để đo lại sinh hiệu.']; if (t.noi && (t.dan < 1 || !t.nhacLai || !t.chuong)) return ['D27. Dặn dò', 'Dặn đủ, nhờ người bệnh nhắc lại, đặt chuông gọi cạnh tay người bệnh.'];
  if (!c.kt.guiMau || !c.kt.thaoGang || !c.kt.vsCuoi) return ['E28. Thu dọn', 'Bỏ rác đúng túi, tháo găng, vệ sinh tay, đưa ống máu tới hộp gửi mẫu.']; if (!c.kt.ky) return ['E29. Ghi hồ sơ', 'Chọn "Mở hồ sơ để ghi", đánh dấu đủ các mục rồi ký.']; return ['Hoàn tất', 'Chọn "Nộp bài, xem điểm".'];
}

/* ---------- tay cầm ---------- */
for (const i of [0, 1]) { const t = { c: renderer.xr.getController(i), src: null, cu: {} }; t.c.addEventListener('connected', e => { t.src = e.data; }); t.c.addEventListener('disconnected', () => { t.src = null; }); phong.add(t.c); dk.push(t); }
function docTay() { for (const t of dk) { const gp = t.src?.gamepad; if (!gp) continue; const b = t.src.handedness === 'left' ? 'L' : 'R', o = tay[b], nut_ = i => gp.buttons[i]?.value || 0, bam = i => { const v = nut_(i) > .5, k = v && !t.cu[i]; t.cu[i] = v; return k; };
    t.c.updateWorldMatrix(true, false); t.c.getWorldQuaternion(o.q); const goc = t.c.getWorldPosition(V()), huong = V(0, 0, -1).applyQuaternion(o.q); o.p.copy(goc).addScaledVector(huong, .07); o.goc = goc; o.huong = huong; o.co = nut_(0); o.x = gp.axes[2] || 0; o.y = gp.axes[3] || 0; o.nutA = bam(4); if (bam(1)) thaVat(b); } }
function thaVat(b) { const o = tay[b], d = o.cam; if (!d) return; if (d.ma === 'dauDay') { DT.cam = null; o.cam = null; return; } if (d.loai === 'kimMau' || d.loai === 'kimLuon' || d.loai === 'nong') { if (d.trong) return; if (d.daDam) { d.roi = true; nhac('Kim đã dùng phải bỏ vào hộp sắc nhọn, không đặt lại lên xe.'); } } veNha(d); tieng(700, .03); }
function capTay() { for (const b of ['R', 'L']) { const o = tay[b], B = BANTAY[b], d = o.cam; B.g.matrix.compose(o.p, o.q, MOT); const nam = d ? .75 : kep(o.co); for (const [a, k, lech] of B.ngon) { a.rotation.x = -(.25 + nam * .9 + lech * nam); k.rotation.x = -(.2 + nam * 1.0); } B.cai[0].rotation.x = -.2 - nam * .35; B.cai[1].rotation.x = -.15 - nam * .5;
    if (d && !d.ao && d.o.parent === phong && !d.gan) { d.o.position.copy(o.p); d.o.quaternion.copy(o.q); if (d.loai === 'ong') d.o.rotateX(0); if (d.loai === 'tui') { d.o.quaternion.identity(); d.o.position.y += .05; } }
    if (o.co > .6 && truocCo[b] <= .6) { if (d) dungVat(b); else if (TIA[b].dich) layVat(b, TIA[b].dich.d); else tieng(250, .03); } } }

/* ---------- vòng lặp ---------- */
function buoc(dt) { if (renderer.xr.isPresenting) docTay(); else { tuTay?.(dt); if (!tuTay) camera.rotation.set(quay[0], quay[1], 0, 'YXZ'); }
  chonTia(); capTay(); buocKim(dt); buocSat(dt); buocTruyen(dt); buocOng(dt); buocNguoi(dt); truocCo.R = tay.R.co; truocCo.L = tay.L.co; tay.R.nutA = tay.L.nutA = false; }
function veCan() { const T = tt.kim?.T || TAY[ben]; if (!T) return; const t = tt.kim ? tt.kim.t : T.kimLuon ? T.kimLuon.t : .1, u = tt.kim ? tt.kim.u : 0, P = matDa(T, kep(t, -.3, 1), u, 0); can.position.copy(P).addScaledVector(T.g, .16 * (T.s === ben ? 1 : -1) * (ben === 'L' ? 1 : 1)).add(V(0, .16, 0)); can.position.z += .0; can.lookAt(P); const x = renderer.xr.enabled, rt = renderer.getRenderTarget(); renderer.xr.enabled = false; mh.visible = false; const a = TIA.R.g.visible, b = TIA.L.g.visible; TIA.R.g.visible = TIA.L.g.visible = false; renderer.setRenderTarget(khung); renderer.render(phong, can); mh.visible = true; TIA.R.g.visible = a; TIA.L.g.visible = b; renderer.xr.enabled = x; renderer.setRenderTarget(rt); }
const dat = () => { const w = innerWidth, h = innerHeight; if (renderer.xr.isPresenting) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }; addEventListener('resize', dat); dat();
let truoc = 0, nH = 0, moc = 0, lanVe = 0, dem = 0; renderer.setAnimationLoop(ms => { const dt = Math.min(.05, (ms - truoc) / 1000 || .016); truoc = ms; buoc(dt); if (++dem % 2 === 0) veCan(); renderer.render(phong, camera); nH++; if (ms - lanVe > 200) { lanVe = ms; tt.goiY = goiY(); docBuoc(tt.goiY); capNhatHang(); hud.ve(); matCat.ve(); loiNoi.ve(); dongHo.ve(); } if (ms - moc > 1000) { if (moc) tt.fps = Math.round(nH * 1000 / (ms - moc)); nH = 0; moc = ms; } });
navigator.xr?.isSessionSupported('immersive-vr').then(ok => { const b = $('kinh'); b.disabled = !ok; b.textContent = ok ? 'Vào kính' : 'Không thấy kính VR'; }).catch(() => { });
$('kinh').onclick = async () => { moTieng(); const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); renderer.xr.setFoveation(.5); await renderer.xr.setSession(s); if ([...(s.supportedFrameRates || [])].includes(72)) s.updateTargetFrameRate(72).catch(() => { }); document.body.classList.add('chay'); setTimeout(() => { const h = camera.getWorldPosition(_a).y; if (h > 1) { CAO = kep(h * .56, .62, .98); datBen(ben); } }, 900); };
$('may').onclick = () => { moTieng(); document.body.classList.add('chay'); }; { const o = $('hd'); if (o) { o.checked = huongDan; o.onchange = () => datHD(o.checked); } }
let keo = null; const quay = [-.35, 0]; canvas.addEventListener('pointerdown', e => { keo = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { keo = null; }); canvas.addEventListener('pointermove', e => { if (!keo) return; quay[1] -= (e.clientX - keo[0]) * .003; quay[0] = kep(quay[0] - (e.clientY - keo[1]) * .003, -1.4, .4); keo = [e.clientX, e.clientY]; });
datBen(ben); thoai.ve(); phieu.ve(); document.fonts?.ready.then(() => { thoai.ve(); phieu.ve(); hud.ve(); });
window.kl = { THREE, renderer, phong, camera, tay, tt, c, TAY, DS, theoMa, CHO, DT, HANG, NOI, buoc, veCan, khung, can, tren, matDa, chonHang, layVat, dungVat, thaVat, nopBai, chamDiem, datBen, capNhatHang, nguoi, net, MOC, viTriKhoa, GIOT_PHUT, CH, HAN_HET, get ben() { return ben; }, get so() { return sợ; }, set so(v) { sợ = v; }, set tuTay(f) { tuTay = f; }, get phieuDung() { return phieuDung; }, TIA, mucTieu, goiY, viTri };
