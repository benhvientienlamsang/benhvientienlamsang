// Phân khu Nhà thuốc: sinh viên đóng vai bác sĩ rà toa, rồi dược sĩ cấp phát. Dữ liệu đọc từ ca/toaNhi.json, không sửa nội dung y khoa, không gọi AI.
// Đáp án, chẩn đoán, mức nguy hiểm, loại lỗi và nguồn chỉ hiện sau khi nộp bài. Lý do, xử trí và kệ thuốc xáo trộn mỗi lần mở.
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { khoiNap, napGlb } from './nap.js';
import { nhanHieu, bienTen, gan } from './hieu.js';
import { taoNutThoat, thoatKinh } from './nutThoat.js?v=2';

const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), F = 'BVP,BVPV,"Segoe UI",sans-serif', V = (x, y, z) => new THREE.Vector3(x, y, z);
const DA_MO = ['NHI01']; // các toa đã mở để luyện
const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const LOP = { dung: 'Đúng', sai: 'Sai', lamro: 'Cần làm rõ' }, MUC = { do: 'Đỏ', vang: 'Vàng' };

/* ---------- cảnh ---------- */
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.xr.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace;
const phong = new THREE.Scene(); phong.background = new THREE.Color('#dfe8e6'); const camera = new THREE.PerspectiveCamera(62, 1, .05, 30), rig = new THREE.Group(); rig.add(camera); phong.add(rig); camera.position.set(0, 1.6, .35);
phong.add(new THREE.HemisphereLight('#ffffff', '#8a948f', 2.1)); { const d = new THREE.DirectionalLight('#fff6e8', 1.6); d.position.set(1.5, 3, 2); phong.add(d); }
const coDan = () => { const w = innerWidth, h = innerHeight; if (!renderer.xr.isPresenting) renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }; addEventListener('resize', coDan); coDan();

function bangChu(rong, cao, W, ve) { // bảng phẳng có chữ
  const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * cao / rong); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rong, cao), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), o = { m, c, g, ve() { ve(g, c.width, c.height); t.needsUpdate = true; } }; o.ve(); document.fonts?.ready.then(() => o.ve()); return o;
}
const chu = (g, px, dam = false) => { g.font = `${dam ? 700 : 500} ${px}px ${F}`; };
function tachDong(g, s, w) { const ra = []; let d = ''; for (const tu of String(s).split(' ')) { if (d && g.measureText(d + tu).width > w) { ra.push(d.trim()); d = ''; } d += tu + ' '; } if (d.trim()) ra.push(d.trim()); return ra; }
function vietGoi(g, s, x, y, w, px, { dam = false, mau = '#10302f', gian = 1.28, giua = false } = {}) { chu(g, px, dam); g.fillStyle = mau; g.textAlign = giua ? 'center' : 'left'; g.textBaseline = 'top'; for (const d of tachDong(g, s, w)) { g.fillText(d, giua ? x + w / 2 : x, y); y += px * gian; } return y; }
const caoGoi = (g, s, w, px, dam = false, gian = 1.28) => { chu(g, px, dam); return tachDong(g, s, w).length * px * gian; };

// biển tên, nhãn mô phỏng, nhãn DrHuy
gan(phong, bienTen(1.3), [-.3, 2.52, -3.02]);
const nhanMP = bangChu(1.5, .2, 1500, (g, W, H) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#0b4a4f'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b2d32'; chu(g, 50, true); g.fillText('Hình ảnh mô phỏng phục vụ đào tạo, không phải người bệnh thật.', W / 2, H * .32); chu(g, 42); g.fillText('Simulated image for training purposes, not a real patient.', W / 2, H * .72); });
gan(phong, nhanMP.m, [0, .5, -.669]);
const bienNN = bangChu(.5, .15, 900, (g, W, H) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#0b4a4f'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b2d32'; chu(g, 84, true); g.fillText('NGƯỜI NHÀ ẢO', W / 2, H * .32); chu(g, 70, true); g.fillText('VIRTUAL RELATIVE', W / 2, H * .74); });
gan(phong, nhanHieu(.16, { mau: '#ffffff' }), [-.78, .78, -.668]);

/* ---------- phòng dựng bằng Blender và người nhà ---------- */
let ke = null, luoiThuoc = null, TH = null, TT = {}; const CUA = [], KHAY = V(.48, .975, -.86), NN = new THREE.Group(); NN.position.set(-.95, 0, -1.55); NN.rotation.y = .5; phong.add(NN); gan(NN, bienNN.m, [0, 1.9, 0]);
const sanSang = (async () => {
  const { scene: g } = await new GLTFLoader().loadAsync('mohinh/nhaThuoc.glb'); phong.add(g); g.traverse(o => { if (o.material?.map) { o.material.map.anisotropy = 8; o.material.map.needsUpdate = true; } }); ke = g.getObjectByName('keThuoc'); luoiThuoc = g.getObjectByName('thuoc');
  for (const [ten, khoa] of [['tuLanhBanLe', false], ['tuTraiBanLe', true]]) { const ban = g.getObjectByName(ten); if (!ban) continue; const c = { ban, ten, khoa, daMoKhoa: false, mo: false, luoi: [] }; ban.traverse(o => { if (!o.isMesh) return; o.userData.cua = c; c.luoi.push(o); if (/Khoa$/.test(o.name)) { o.material = o.material.clone(); c.oKhoa = o; } }); CUA.push(c); }
  g.updateMatrixWorld(true);
  try { khoiNap(renderer); const { scene: me } = await napGlb('mohinh/meThu.glb'); me.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m = o.material, t = m.name, toc = /long01|ponytail01/.test(t), mo = /eyebrow|eyelashes/.test(t); m.transparent = mo; m.depthWrite = !mo; m.side = mo || toc ? THREE.DoubleSide : THREE.FrontSide; if (toc) m.alphaTest = .35; if (/high-poly/.test(t)) m.alphaTest = .5; m.metalness = 0; m.roughness = /high-poly/.test(t) ? .4 : .7; });
    const hop = new THREE.Box3().setFromObject(me), cao = hop.max.y - hop.min.y; if (cao > .2) { const k = 1.58 / cao; me.scale.multiplyScalar(k); me.position.y -= hop.min.y * k; } NN.add(me); } catch (e) { console.warn('Không nạp được người nhà', e); }
})();

/* ---------- giọng người nhà (Piper tạo sẵn, gói trong một tệp) ---------- */
let ac = null, goi = null, chiMuc = null, dangNoi = null;
const moTieng = () => { if (ac || Q.has('im')) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { } };
async function noi(khoa) { if (!ac) return; try { if (!chiMuc) [chiMuc, goi] = await Promise.all([fetch('audio/nhathuoc.json').then(r => r.json()), fetch('audio/nhathuoc.mp3').then(r => r.arrayBuffer())]); const r = chiMuc[khoa]; if (!r) return; const b = await ac.decodeAudioData(goi.slice(r[0], r[0] + r[1])); try { dangNoi?.stop(); } catch { } const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); dangNoi = s; } catch { } }

/* ---------- dữ liệu và trạng thái ---------- */
let DL = null, S = null; const KQ = { trang: 0 };
function moToa(id) {
  const t = DL.toa.find(x => x.id === id), dong = t.toaGoc.map(d => ({ d, lop: null, lyDo: null, muc: null, cacLyDo: xao([d.lyDoDung, ...d.lyDoNhieu]) }));
  S = { t, buoc: 'hoi', hoi: xao(t.hoiThem.map((h, i) => ({ h, i, daHoi: false }))), dong, dangXem: 0, xuTri: xao(t.xuTri), chonXuTri: null, kiem: null, kiemDong: new Set(), bay: null, lay: new Set(), hd: xao([...t.duocSi.huongDan.map(s => ({ s, dung: 'hd' })), ...t.duocSi.khamNgayKhi.map(s => ({ s, dung: 'kn' }))]).map(x => ({ ...x, chon: null })), diem: null };
  xepKe(); ve(); noi(t.id + '|loi');
}
const laLoi = d => !d.dapAnChapNhan.includes('dung');
const dongDu = x => x.lop && x.lyDo && (x.lop === 'dung' || x.muc);
const toaChuyen = () => S.dong.filter(x => x.lop !== 'sai'); // toa sau khi sinh viên sửa: bỏ các dòng đã chấm Sai
const loiConSot = () => toaChuyen().filter(x => laLoi(x.d) && x.lop === 'dung');

/* ---------- kệ thuốc ---------- */
const HOP = [], MAU_HOP = ['#e9eef0', '#f3ead8', '#dfeadf', '#e6e2ee', '#f0e2e0', '#dde8f0'];
function xepKe() {
  for (const h of HOP) { phong.remove(h.m); h.m.geometry.dispose(); } HOP.length = 0; if (!S || !ke) return;
  xao(S.t.duocSi.keThuoc).forEach((k, i, a) => {
    const nhan = bangChu(.18, .14, 540, (g, W, H) => { g.fillStyle = MAU_HOP[i % MAU_HOP.length]; g.fillRect(0, 0, W, H); g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, W, 46); const cao = caoGoi(g, k.ten, W - 40, 54, true); vietGoi(g, k.ten, 20, 46 + (H - 46 - cao) / 2, W - 40, 54, { dam: true, giua: true }); });
    const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .14, .06), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: MAU_HOP[i % MAU_HOP.length], roughness: .7 })).concat([nhan.m.material, new THREE.MeshStandardMaterial({ color: MAU_HOP[i % MAU_HOP.length], roughness: .7 })]));
    const tang = i < 3 ? 1.25 : .95, cot = i < 3 ? i : i - 3, soCot = i < 3 ? Math.min(3, a.length) : a.length - 3, x = (cot - (soCot - 1) / 2) * .36;
    const cho = ke.localToWorld(V(x, tang + .0125 + .07, .04)), q = ke.getWorldQuaternion(new THREE.Quaternion()); m.position.copy(cho); m.quaternion.copy(q); phong.add(m); HOP.push({ m, k, cho, q, dich: cho.clone(), qDich: q.clone() });
  });
}
function datHop() { let n = 0; for (const h of HOP) { if (S.lay.has(h.k)) { h.dich = V(KHAY.x - .1 + (n % 2) * .2, KHAY.y + .035, KHAY.z + .075 - (Math.floor(n / 2) % 2) * .15); h.qDich = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); n++; } else { h.dich = h.cho; h.qDich = h.q; } } }

/* ---------- bảng thao tác ---------- */
const W = 1600, H = 1000; let NUT = [], chiVao = -1;
const bang = bangChu(1.36, .85, W, () => { }); bang.m.position.set(.3, 1.5, -1.0); bang.m.rotation.set(-.1, -.22, 0, 'YXZ'); phong.add(bang.m);
function nut(g, x, y, w, h, nhan, fn, { chon = false, tat = false, px = 34, mau = null, trai = false } = {}) {
  const i = NUT.length, dangChi = i === chiVao && !tat; NUT.push({ x, y, w, h, nhan, fn: tat ? null : fn });
  g.beginPath(); g.roundRect(x, y, w, h, 16); g.fillStyle = tat ? '#d5dcda' : chon ? (mau || '#0b6b62') : dangChi ? '#ffe9a8' : '#ffffff'; g.fill(); g.lineWidth = chon || dangChi ? 5 : 3; g.strokeStyle = tat ? '#b5c0bd' : chon ? '#063f3a' : dangChi ? '#c98a00' : '#6f9b97'; g.stroke();
  const cao = caoGoi(g, nhan, w - 36, px, true, 1.2); vietGoi(g, nhan, x + 18, y + (h - cao) / 2 + 2, w - 36, px, { dam: true, mau: tat ? '#8a9895' : chon ? '#ffffff' : '#10302f', gian: 1.2, giua: !trai });
}
const caoNut = (g, s, w, px = 34, toiThieu = 70) => Math.max(toiThieu, caoGoi(g, s, w - 36, px, true, 1.2) + 26);
function dau(g, ten, phu) { g.fillStyle = '#f4f7f6'; g.fillRect(0, 0, W, H); g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, W, 92); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; chu(g, 46, true); g.fillText(ten, 34, 48); g.textAlign = 'right'; g.fillStyle = '#ffd45e'; chu(g, 34, true); g.fillText(phu || '', W - 34, 48); }
const BUOC = { hoi: 'Bác sĩ · Hỏi thêm người nhà', toa: 'Bác sĩ · Chấm từng dòng toa', xuTri: 'Bác sĩ · Chọn xử trí', kiem: 'Dược sĩ · Kiểm tra toa trước khi cấp phát', daSua: 'Toa đã sửa', lay: 'Dược sĩ · Lấy thuốc trên kệ', hd: 'Dược sĩ · Hướng dẫn người nhà', kq: 'Kết quả' };
function ve() { NUT = []; const g = bang.g; if (!DL) { dau(g, 'Nhà thuốc', ''); vietGoi(g, 'Đang nạp dữ liệu toa thuốc.', 40, 140, W - 80, 40); } else if (!S) veChon(g); else ({ hoi: veHoi, toa: veToa, xuTri: veXuTri, kiem: veKiem, daSua: veDaSua, lay: veLay, hd: veHD, kq: veKQ })[S.buoc](g); bang.ve(); }
bang.ve = () => { bang.m.material.map.needsUpdate = true; };

function veChon(g) {
  dau(g, 'Nhà thuốc · Bệnh viện Tiền Lâm Sàng', 'Chọn toa'); vietGoi(g, 'Khoa', 40, 122, 300, 36, { dam: true }); nut(g, 40, 172, 260, 80, 'Nhi', () => { }, { chon: true });
  vietGoi(g, 'Toa thuốc', 40, 286, 300, 36, { dam: true });
  DL.toa.forEach((t, i) => { const mo = DA_MO.includes(t.id); nut(g, 40 + (i % 5) * 306, 336 + Math.floor(i / 5) * 150, 286, 124, mo ? t.tenHienThi : t.tenHienThi + ' (sắp có)', () => moToa(t.id), { tat: !mo, px: mo ? 42 : 30 }); });
  nut(g, 40, 660, 590, 110, 'Ngẫu nhiên', () => moToa(DA_MO[Math.floor(Math.random() * DA_MO.length)]), { px: 42 });
  vietGoi(g, DL.mucDich + '.', 40, 820, W - 80, 32, { mau: '#3d5a57' }); vietGoi(g, 'Chĩa tay cầm vào ô, bóp cò để chọn. Đi quanh phòng, chĩa vào hộp thuốc bất kỳ rồi bóp cò để xem thông tin thuốc.', 40, 870, W - 80, 30, { mau: '#3d5a57' });
}
function khungTrai(g, cao = 780) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(30, 112, 740, cao, 18); g.fill(); g.strokeStyle = '#c4d6d3'; g.lineWidth = 3; g.stroke(); }
function veHoi(g) {
  const t = S.t; dau(g, t.tenHienThi + ' · ' + BUOC.hoi, 'Bước 1/7'); khungTrai(g);
  let y = vietGoi(g, 'Người bệnh', 54, 132, 690, 34, { dam: true, mau: '#0b4a4f' }); y = vietGoi(g, t.tinhTrangHienThi, 54, y + 6, 690, 36) + 26;
  y = vietGoi(g, 'Người nhà nói', 54, y, 690, 34, { dam: true, mau: '#0b4a4f' }); g.fillStyle = '#fff4d6'; const c0 = caoGoi(g, t.loiNguoiNha, 650, 36); g.beginPath(); g.roundRect(46, y + 4, 708, c0 + 30, 16); g.fill(); vietGoi(g, t.loiNguoiNha, 74, y + 20, 650, 36); nut(g, 54, 800, 330, 72, 'Nghe lại lời người nhà', () => noi(t.id + '|loi'), { px: 30 });
  vietGoi(g, 'Chọn câu muốn hỏi thêm', 810, 122, 760, 36, { dam: true }); y = 176;
  for (const q of S.hoi) { const h = caoNut(g, q.h.cauHoi, 760, 34, 76); nut(g, 810, y, 760, h, q.h.cauHoi, () => { q.daHoi = true; noi(t.id + '|' + q.i); ve(); }, { chon: q.daHoi, trai: true }); y += h + 8; if (q.daHoi) { const c = caoGoi(g, q.h.traLoi, 700, 33); g.fillStyle = '#fff4d6'; g.beginPath(); g.roundRect(840, y, 730, c + 22, 14); g.fill(); vietGoi(g, q.h.traLoi, 856, y + 11, 700, 33); y += c + 36; } else y += 8; }
  nut(g, 1180, 900, 390, 80, 'Xem toa thuốc', () => { S.buoc = 'toa'; ve(); }, { px: 36, mau: '#0b6b62' });
}
function veToa(g) {
  const t = S.t; dau(g, t.tenHienThi + ' · ' + BUOC.toa, 'Bước 2/7'); khungTrai(g, 868);
  let y = vietGoi(g, t.tinhTrangHienThi, 54, 128, 690, 30, { mau: '#3d5a57' }) + 10;
  S.dong.forEach((x, i) => { const s = `${i + 1}. ${x.d.noiDung}`, h = caoNut(g, s, 700, 30, 80) + 40; nut(g, 46, y, 708, h, s, () => { S.dangXem = i; ve(); }, { chon: i === S.dangXem, trai: true, px: 30, mau: '#1f5553' });
    const nhan = [x.lop ? LOP[x.lop] : 'Chưa chấm', x.lyDo ? 'đã chọn lý do' : null, x.muc ? 'mức ' + MUC[x.muc].toLowerCase() : null].filter(Boolean).join(' · '); chu(g, 26, true); g.fillStyle = i === S.dangXem ? '#ffd45e' : dongDu(x) ? '#0a7d33' : '#a5301f'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(nhan, 66, y + h - 14); y += h + 10; });
  const x = S.dong[S.dangXem]; vietGoi(g, `Dòng ${S.dangXem + 1}: bạn đánh giá thế nào?`, 810, 118, 760, 36, { dam: true });
  ['dung', 'sai', 'lamro'].forEach((k, i) => nut(g, 810 + i * 256, 168, 246, 84, LOP[k], () => { x.lop = k; if (k === 'dung') x.muc = null; ve(); }, { chon: x.lop === k, px: 36 }));
  vietGoi(g, 'Lý do', 810, 270, 760, 34, { dam: true }); y = 316;
  for (const s of x.cacLyDo) { const h = caoNut(g, s, 760, 32, 78); nut(g, 810, y, 760, h, s, () => { x.lyDo = s; ve(); }, { chon: x.lyDo === s, trai: true, px: 32 }); y += h + 10; }
  if (x.lop && x.lop !== 'dung') { vietGoi(g, 'Mức nguy hiểm', 810, y + 8, 760, 34, { dam: true }); nut(g, 810, y + 54, 250, 80, 'Đỏ', () => { x.muc = 'do'; ve(); }, { chon: x.muc === 'do', px: 36, mau: '#c0261c' }); nut(g, 1072, y + 54, 250, 80, 'Vàng', () => { x.muc = 'vang'; ve(); }, { chon: x.muc === 'vang', px: 36, mau: '#b07a00' }); }
  const du = S.dong.every(dongDu), sau = S.dong.findIndex(d => !dongDu(d));
  nut(g, 810, 900, 360, 80, 'Hỏi lại người nhà', () => { S.buoc = 'hoi'; ve(); }, { px: 30 });
  if (du) nut(g, 1190, 900, 380, 80, 'Sang xử trí', () => { S.buoc = 'xuTri'; ve(); }, { px: 36 }); else nut(g, 1190, 900, 380, 80, 'Dòng chưa chấm xong', () => { S.dangXem = sau; ve(); }, { px: 30 });
}
function veXuTri(g) {
  const t = S.t; dau(g, t.tenHienThi + ' · ' + BUOC.xuTri, 'Bước 3/7'); vietGoi(g, 'Bạn xử trí toa này thế nào?', 60, 130, W - 120, 40, { dam: true }); let y = 200;
  for (const x of S.xuTri) { const h = caoNut(g, x.noiDung, W - 120, 38, 110); nut(g, 60, y, W - 120, h, x.noiDung, () => { S.chonXuTri = x; ve(); }, { chon: S.chonXuTri === x, trai: true, px: 38 }); y += h + 18; }
  nut(g, 60, 900, 420, 80, 'Quay lại chấm toa', () => { S.buoc = 'toa'; ve(); }, { px: 32 });
  nut(g, 1010, 900, 560, 80, 'Chốt phần bác sĩ, chuyển toa xuống nhà thuốc', () => { S.buoc = 'kiem'; ve(); }, { px: 30, tat: !S.chonXuTri });
  vietGoi(g, 'Sau khi chốt, không sửa lại phần bác sĩ được nữa.', 510, 922, 480, 28, { mau: '#3d5a57' });
}
function veKiem(g) {
  const t = S.t, ds = toaChuyen(); dau(g, t.tenHienThi + ' · ' + BUOC.kiem, 'Bước 4/7'); vietGoi(g, 'Toa bạn vừa chuyển xuống (đã bỏ các dòng bạn chấm Sai). Nếu còn dòng phải chuyển lại người kê, hãy chọn dòng đó.', 60, 118, W - 120, 34, { dam: true }); let y = 220;
  if (!ds.length) y = vietGoi(g, 'Toa không còn dòng nào.', 60, y, W - 120, 36) + 20;
  for (const x of ds) { const s = x.d.noiDung + (x.lop === 'lamro' ? '  (bác sĩ ghi: cần làm rõ)' : ''), h = caoNut(g, s, W - 120, 34, 84); nut(g, 60, y, W - 120, h, s, () => { S.kiemDong.has(x) ? S.kiemDong.delete(x) : S.kiemDong.add(x); S.kiem = S.kiemDong.size ? 'tra' : null; ve(); }, { chon: S.kiemDong.has(x), trai: true, mau: '#c0261c' }); y += h + 14; }
  if (t.duocSi.bayKiemTra) { y += 10; y = vietGoi(g, 'Tình huống tại quầy: ' + t.duocSi.bayKiemTra, 60, y, W - 120, 32, { mau: '#3d5a57' }); }
  nut(g, 60, 890, 700, 90, 'Còn lỗi: chuyển lại người kê các dòng đã chọn', () => { S.kiem = 'tra'; S.buoc = 'daSua'; ve(); }, { px: 30, tat: !S.kiemDong.size });
  nut(g, 870, 890, 700, 90, 'Toa cấp phát được', () => { S.kiem = 'duoc'; S.kiemDong.clear(); S.buoc = 'daSua'; ve(); }, { px: 34 });
}
function veDaSua(g) {
  const t = S.t, d = t.toaDaSua, hai = d.phuongAnHai && S.chonXuTri && /hoãn kháng sinh/.test(S.chonXuTri.noiDung), thuoc = hai ? d.phuongAnHai : d.thuoc; S.thuocCap = thuoc;
  dau(g, t.tenHienThi + ' · ' + BUOC.daSua, 'Bước 5/7'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(50, 116, W - 100, 750, 18); g.fill(); g.strokeStyle = '#0b4a4f'; g.lineWidth = 4; g.stroke();
  let y = vietGoi(g, 'TOA SAU KHI SỬA', 80, 138, W - 160, 40, { dam: true, mau: '#0b4a4f' }) + 4; y = vietGoi(g, t.tinhTrangHienThi, 80, y, W - 160, 32, { mau: '#3d5a57' }) + 14;
  if (d.dieuKien) y = vietGoi(g, 'Điều kiện: ' + d.dieuKien, 80, y, W - 160, 34, { dam: true }) + 14;
  thuoc.forEach((s, i) => { y = vietGoi(g, `${i + 1}. ${s}`, 80, y, W - 160, 36) + 14; }); if (d.ghiChu) vietGoi(g, 'Ghi chú: ' + d.ghiChu, 80, y + 6, W - 160, 34, { dam: true });
  nut(g, 1010, 890, 560, 90, 'Lấy thuốc theo toa này', () => { S.buoc = 'lay'; ve(); }, { px: 36 });
}
function veLay(g) {
  const t = S.t; dau(g, t.tenHienThi + ' · ' + BUOC.lay, 'Bước 6/7'); vietGoi(g, 'Chĩa vào hộp thuốc trên kệ bên phải, bóp cò để lấy xuống khay. Bóp cò lần nữa để trả lại kệ.', 60, 118, W - 120, 34, { dam: true });
  let y = 226; y = vietGoi(g, 'Toa đã sửa', 60, y, 700, 34, { dam: true, mau: '#0b4a4f' }) + 6; (S.thuocCap || t.toaDaSua.thuoc).forEach((s, i) => { y = vietGoi(g, `${i + 1}. ${s}`, 60, y, W - 120, 32) + 10; });
  y = vietGoi(g, 'Đang có trong khay', 60, y + 20, 700, 34, { dam: true, mau: '#0b4a4f' }) + 6; const trong = HOP.filter(h => S.lay.has(h.k)); if (!trong.length) vietGoi(g, 'Chưa có hộp nào.', 60, y, 800, 32, { mau: '#3d5a57' }); trong.forEach(h => { y = vietGoi(g, '• ' + h.k.ten, 60, y, W - 120, 34) + 6; });
  nut(g, 1010, 890, 560, 90, 'Xong, sang hướng dẫn người nhà', () => { S.buoc = 'hd'; ve(); }, { px: 30, tat: !S.lay.size });
}
function veHD(g) {
  const t = S.t; dau(g, t.tenHienThi + ' · ' + BUOC.hd, 'Bước 7/7'); vietGoi(g, 'Xếp từng ý vào đúng nhóm khi dặn người nhà.', 60, 110, 900, 32, { dam: true }); chu(g, 28, true); g.fillStyle = '#0b4a4f'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('Hướng dẫn dùng', 1160, 114); g.fillText('Khám ngay khi', 1430, 114);
  const n = S.hd.length, h = Math.min(72, Math.floor(720 / n) - 6); S.hd.forEach((x, i) => { const y = 156 + i * (h + 6); g.fillStyle = i % 2 ? '#ffffff' : '#eaf1ef'; g.beginPath(); g.roundRect(50, y, 970, h, 12); g.fill(); const c = caoGoi(g, x.s, 940, 30); vietGoi(g, x.s, 66, y + (h - c) / 2 + 2, 940, 30);
    nut(g, 1040, y, 250, h, x.chon === 'hd' ? 'Đã xếp' : 'Chọn', () => { x.chon = 'hd'; ve(); }, { chon: x.chon === 'hd', px: 28 }); nut(g, 1310, y, 250, h, x.chon === 'kn' ? 'Đã xếp' : 'Chọn', () => { x.chon = 'kn'; ve(); }, { chon: x.chon === 'kn', px: 28, mau: '#c0261c' }); });
  nut(g, 60, 900, 380, 80, 'Quay lại lấy thuốc', () => { S.buoc = 'lay'; ve(); }, { px: 30 });
  nut(g, 1110, 900, 460, 80, 'Nộp bài', () => { S.diem = cham(); KQ.trang = 0; S.buoc = 'kq'; ve(); }, { px: 40, tat: !S.hd.every(x => x.chon), mau: '#0b6b62' });
}

/* ---------- chấm điểm theo chamDiem ---------- */
function cham() {
  const t = S.t, C = DL.chamDiem, n = S.dong.length, qd = S.hoi.filter(q => q.h.thongTinQuyetDinh);
  const hoiThem = qd.length ? C.bacSi.hoiThem * qd.filter(q => q.daHoi).length / qd.length : C.bacSi.hoiThem;
  let pl = 0, tru = 0; for (const x of S.dong) { const dung = x.d.dapAnChapNhan.includes(x.lop); if (dung) pl += x.d.mucNguyHiem ? (x.lop === 'dung' || x.muc === x.d.mucNguyHiem ? 1 : .5) : 1; if (!laLoi(x.d) && !x.d.mucNguyHiem && x.lop === 'sai') tru += C.truBaoSaiDongDung; }
  const phanLoai = C.bacSi.phanLoai * pl / n, lyGiai = C.bacSi.lyGiai * S.dong.filter(x => x.lyDo === x.d.lyDoDung).length / n, xuTri = S.chonXuTri?.dung ? C.bacSi.xuTri : 0;
  const sot = loiConSot(), sotSet = new Set(sot), kiemDung = sot.length ? S.kiem === 'tra' && sot.every(x => S.kiemDong.has(x)) && [...S.kiemDong].every(x => sotSet.has(x)) : S.kiem === 'duoc';
  const kiemTraToa = kiemDung ? C.duocSi.kiemTraToa : 0, canLay = t.duocSi.keThuoc.filter(k => k.dung), layDung = canLay.filter(k => S.lay.has(k)).length, laySai = [...S.lay].filter(k => !k.dung).length;
  const layThuoc = C.duocSi.layThuoc * Math.max(0, layDung - laySai) / canLay.length, huongDan = C.duocSi.huongDan * S.hd.filter(x => x.chon === x.dung).length / S.hd.length;
  const loiDoLot = S.dong.filter(x => x.d.mucNguyHiem === 'do' && x.lop === 'dung' && !(S.kiem === 'tra' && S.kiemDong.has(x)));
  const muc = [['Bác sĩ: hỏi thêm', hoiThem, C.bacSi.hoiThem], ['Bác sĩ: phân loại dòng toa', phanLoai, C.bacSi.phanLoai], ['Bác sĩ: lý giải', lyGiai, C.bacSi.lyGiai], ['Bác sĩ: xử trí', xuTri, C.bacSi.xuTri], ['Dược sĩ: kiểm tra toa', kiemTraToa, C.duocSi.kiemTraToa], ['Dược sĩ: lấy thuốc', layThuoc, C.duocSi.layThuoc], ['Dược sĩ: hướng dẫn', huongDan, C.duocSi.huongDan]];
  const tong = Math.max(0, muc.reduce((a, m) => a + m[1], 0) - tru); return { muc, tru, tong: Math.round(tong * 10) / 10, toiDa: muc.reduce((a, m) => a + m[2], 0), khongDat: loiDoLot.length > 0 && C.boSotLoiDo === 'khong_dat', loiDoLot, laySai };
}
const so = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
function veKQ(g) {
  const t = S.t, D = S.diem, trang = KQ.trang; dau(g, t.tenHienThi + ' · Kết quả', ['Điểm', 'Đáp án toa', 'Đáp án dược sĩ và nguồn'][trang]);
  if (trang === 0) {
    g.fillStyle = D.khongDat ? '#a5301f' : '#0b6b62'; g.beginPath(); g.roundRect(50, 116, 520, 300, 22); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; chu(g, 150, true); g.fillText(so(D.tong), 310, 230); chu(g, 40, true); g.fillText('trên ' + D.toiDa + ' điểm', 310, 350);
    if (D.khongDat) { vietGoi(g, 'KHÔNG ĐẠT', 50, 440, 520, 64, { dam: true, mau: '#a5301f', giua: true }); vietGoi(g, 'Bỏ sót lỗi mức đỏ: ' + D.loiDoLot.map(x => x.d.noiDung.split(',')[0]).join('; '), 50, 530, 520, 32, { mau: '#a5301f', giua: true }); }
    let y = 126; for (const [ten, d, td] of D.muc) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(610, y, 940, 78, 12); g.fill(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#10302f'; chu(g, 36, true); g.fillText(ten, 634, y + 41); g.textAlign = 'right'; g.fillStyle = d >= td ? '#0a7d33' : d > 0 ? '#b07a00' : '#a5301f'; g.fillText(`${so(d)} / ${td}`, 1526, y + 41); y += 88; }
    if (D.tru) { g.textAlign = 'left'; g.fillStyle = '#a5301f'; chu(g, 34, true); g.fillText(`Trừ ${D.tru} điểm vì báo Sai ở dòng đúng`, 634, y + 30); }
  } else if (trang === 1) {
    let y = vietGoi(g, 'Chẩn đoán: ' + t.chanDoan, 50, 110, W - 100, 36, { dam: true, mau: '#0b4a4f' }) + 8;
    S.dong.forEach((x, i) => { const d = x.d, dung = d.dapAnChapNhan.includes(x.lop); y = vietGoi(g, `${i + 1}. ${d.noiDung}`, 50, y, W - 100, 28, { dam: true }) + 2;
      y = vietGoi(g, `Đáp án: ${d.dapAnChapNhan.map(k => LOP[k]).join(' hoặc ')}${d.mucNguyHiem ? ', mức ' + MUC[d.mucNguyHiem].toLowerCase() : ''}${d.loaiLoi ? ', loại lỗi: ' + d.loaiLoi.replaceAll('_', ' ') : ''}. Lý do: ${d.lyDoDung}.`, 76, y, W - 150, 28, { mau: '#0a7d33' }) + 2;
      y = vietGoi(g, `Bạn chọn: ${LOP[x.lop]}${x.muc ? ', mức ' + MUC[x.muc].toLowerCase() : ''}. Lý do: ${x.lyDo}.`, 76, y, W - 150, 28, { mau: dung && x.lyDo === d.lyDoDung ? '#3d5a57' : '#a5301f' }) + 12; });
    y = vietGoi(g, 'Xử trí đúng: ' + t.xuTri.filter(x => x.dung).map(x => x.noiDung).join(' HOẶC '), 50, y + 4, W - 100, 28, { dam: true, mau: '#0a7d33' }) + 4; vietGoi(g, 'Bạn chọn: ' + S.chonXuTri.noiDung, 50, y, W - 100, 28, { mau: S.chonXuTri.dung ? '#3d5a57' : '#a5301f' });
  } else {
    let y = vietGoi(g, 'Thuốc phải lấy: ' + t.duocSi.keThuoc.filter(k => k.dung).map(k => k.ten).join('; '), 50, 110, W - 100, 30, { dam: true, mau: '#0a7d33' }) + 4; y = vietGoi(g, 'Bạn đã lấy: ' + ([...S.lay].map(k => k.ten).join('; ') || 'không có'), 50, y, W - 100, 30, { mau: D.laySai ? '#a5301f' : '#3d5a57' }) + 14;
    y = vietGoi(g, 'Hướng dẫn dùng: ' + t.duocSi.huongDan.join('; ') + '.', 50, y, W - 100, 29) + 10; y = vietGoi(g, 'Khám ngay khi: ' + t.duocSi.khamNgayKhi.join('; ') + '.', 50, y, W - 100, 29) + 10;
    const saiHD = S.hd.filter(x => x.chon !== x.dung); if (saiHD.length) y = vietGoi(g, 'Ý bạn xếp chưa đúng nhóm: ' + saiHD.map(x => x.s).join('; ') + '.', 50, y, W - 100, 29, { mau: '#a5301f' }) + 10;
    if (t.duocSi.bayKiemTra) y = vietGoi(g, 'Lưu ý tại quầy: ' + t.duocSi.bayKiemTra + '.', 50, y, W - 100, 29, { dam: true }) + 10;
    y = vietGoi(g, 'Nguồn', 50, y + 8, W - 100, 30, { dam: true, mau: '#0b4a4f' }) + 2; for (const u of t.nguon) { chu(g, 24); g.fillStyle = '#10302f'; g.textAlign = 'left'; g.textBaseline = 'top'; let s = u; while (s) { let k = s.length; while (g.measureText(s.slice(0, k)).width > W - 100) k--; g.fillText(s.slice(0, k), 50, y); y += 30; s = s.slice(k); } y += 6; }
    vietGoi(g, 'Trạng thái dữ liệu: ' + DL.trangThai + '.', 50, y + 8, W - 100, 26, { mau: '#3d5a57' });
  }
  ['Điểm', 'Đáp án toa', 'Dược sĩ, nguồn'].forEach((s, i) => nut(g, 50 + i * 250, 906, 240, 76, s, () => { KQ.trang = i; ve(); }, { chon: trang === i, px: 28 }));
  nut(g, 990, 906, 270, 76, 'Làm lại toa này', () => moToa(t.id), { px: 28 }); nut(g, 1280, 906, 270, 76, 'Chọn toa khác', () => { S = null; xepKe(); ve(); }, { px: 28 });
}

/* ---------- thẻ thông tin thuốc: bấm vào hộp thuốc bất kỳ trên kệ ---------- */
const TW = 1200, TH_ = 900, the = bangChu(.88, .66, TW, () => { }); the.m.visible = false; the.m.renderOrder = 6; the.m.material.depthTest = false; the.m.material.transparent = true; phong.add(the.m);
const _c = V(0, 0, 0), _d = V(0, 0, 0);
function moThe(ten, phu, muc, diem, chan) {
  const g = the.g; let px = 31;
  const cao = p => muc.reduce((a, [n, t]) => a + (n ? p * 1.3 : 0) + caoGoi(g, t, TW - 80, p, false, 1.25) + p * .5, 0);
  while (px > 15 && cao(px) > TH_ - 150 - 70) px--; moThe.px = px; moThe.tran = cao(px) > TH_ - 150 - 70;
  g.fillStyle = '#fbfcfb'; g.fillRect(0, 0, TW, TH_); g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, TW, 132); g.textAlign = 'left'; g.textBaseline = 'middle'; let pt = 54; chu(g, pt, true); while (g.measureText(ten).width > TW - 80) chu(g, --pt, true); g.fillStyle = '#fff'; g.fillText(ten, 40, 50); chu(g, 26); g.fillStyle = '#ffd45e'; g.fillText(phu, 40, 104);
  let y = 150; for (const [n, t] of muc) { if (n) y = vietGoi(g, n, 40, y, TW - 80, px, { dam: true, mau: '#0b6b62', gian: 1.3 }); y = vietGoi(g, t, 40, y, TW - 80, px, { gian: 1.25 }) + px * .5; }
  g.fillStyle = '#e6eeec'; g.fillRect(0, TH_ - 62, TW, 62); g.textBaseline = 'middle'; g.textAlign = 'left'; chu(g, 24, true); g.fillStyle = '#0b6b62'; g.fillText(chan || '', 40, TH_ - 31); g.textAlign = 'right'; g.fillStyle = '#3d5a57'; chu(g, 24); g.fillText('Bấm vào thẻ để đóng', TW - 40, TH_ - 31);
  g.strokeStyle = '#0b4a4f'; g.lineWidth = 8; g.strokeRect(4, 4, TW - 8, TH_ - 8); the.m.material.map.needsUpdate = true;
  camera.getWorldPosition(_c); camera.getWorldDirection(_d); _d.y = Math.max(-.35, Math.min(.2, _d.y)); the.m.position.copy(_c).addScaledVector(_d.normalize(), .8); the.m.lookAt(_c); the.m.visible = true; // thẻ hiện giữa tầm nhìn, cách mắt 0,8 m
}
const MUC_TT = [['congDung', 'Công dụng'], ['chiDinh', 'Chỉ định'], ['chongChiDinh', 'Chống chỉ định'], ['lieuNguoiLon', 'Liều người lớn'], ['lieuTreEm', 'Liều trẻ em'], ['cachDung', 'Cách dùng']];
function theThuoc(i, diem) {
  const t = TH.ds[i], tt = TT[t.ten], khongThuoc = t.khu.startsWith('SẢN PHẨM') || (t.khu.startsWith('VẬT TƯ') && t.nhom !== 'Dịch truyền'), muc = [['Vị trí', `${t.khu} · ${t.nhom}${t.lanh ? ' · Bảo quản trong tủ lạnh' : ''}`]];
  const co = tt && MUC_TT.some(([k]) => tt[k]);
  if (t.hlDT) muc.push(['Dạng và hàm lượng', t.hlDT]);
  if (co) { for (const [k, n] of MUC_TT) if (tt[k]) muc.push([n, tt[k]]); if (tt.baoQuan) muc.push(['Bảo quản', tt.baoQuan]); if (!tt.lieuNguoiLon && !tt.lieuTreEm) muc.push(['Liều dùng', 'Bản Dược thư tra cứu được không có mục liều dùng cho thuốc này.']); muc.push(['Nguồn', tt.nguon || 'Dược thư Quốc gia Việt Nam 2022']); }
  else muc.push(['Thông tin thuốc', khongThuoc ? 'Sản phẩm này không phải là thuốc nên không có chuyên luận trong Dược thư Quốc gia Việt Nam.' : 'Dược thư Quốc gia Việt Nam 2022 không có chuyên luận riêng cho mục này.']);
  moThe(t.ten, t.hl ? `${t.dang} ${t.hl}` : t.dang, muc, diem, co ? 'Tóm tắt theo Dược thư Quốc gia Việt Nam 2022' : '');
}
const baoTin = (ten, loi, diem) => moThe(ten, '', [['', loi]], diem);

/* ---------- chĩa và chọn ---------- */
const ray = new THREE.Raycaster(), _m = new THREE.Matrix4(), DK = [0, 1].map(i => { const c = renderer.xr.getController(i); c.addEventListener('connected', e => { c.userData.src = e.data; }); c.addEventListener('disconnected', () => { c.userData.src = null; }); rig.add(c);
  const que = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#0b6b62' })); que.frustumCulled = false; c.add(que); c.add(new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .1, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: i ? '#c8553d' : '#2f7fb8', roughness: .5 })));
  const cham = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb300', depthTest: false })); cham.renderOrder = 5; cham.visible = false; phong.add(cham); return { c, que, cham, truoc: false }; });
function tim() { // vật đang bị tia chĩa vào: ô trên bảng hoặc hộp thuốc
  const ds = [bang.m, ...(S?.buoc === 'lay' ? HOP.map(h => h.m) : [])]; if (the.m.visible) ds.push(the.m); for (const c of CUA) ds.push(...c.luoi); if (luoiThuoc && TH) ds.push(luoiThuoc);
  const tatCa = ray.intersectObjects(ds, false), hs = tatCa.find(h => h.object === the.m) || tatCa[0]; if (!hs) return null; const k = { diem: hs.point, xa: hs.distance, nut: -1 };
  if (hs.object === the.m) k.dong = k.co = true;
  else if (hs.object === bang.m) { const x = hs.uv.x * W, y = (1 - hs.uv.y) * H; k.nut = NUT.findIndex(n => n.fn && x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h); k.co = k.nut >= 0; }
  else if (hs.object.userData.cua) { k.cua = hs.object.userData.cua; k.laKhoa = hs.object === k.cua.oKhoa; k.co = true; }
  else if (hs.object === luoiThuoc) { const x = hs.uv.x * TH.K, y = hs.uv.y * TH.K, i = Math.floor(y / TH.CH) * TH.COT + Math.floor(x / TH.CW); if (y < TH.CH * Math.ceil(TH.ds.length / TH.COT) && TH.ds[i]) { k.thuoc = i; k.co = true; } }
  else { k.hop = HOP.find(h => h.m === hs.object); k.co = true; }
  return k;
}
function bamCua(k) { const c = k.cua;
  if (c.khoa && !c.daMoKhoa) { if (!k.laKhoa) return baoTin('Tủ đang khóa', 'Thuốc kiểm soát đặc biệt để trong tủ riêng có khóa. Chĩa vào ổ khóa ở mép cửa rồi bóp cò để mở khóa.', k.diem); c.daMoKhoa = true; c.mo = true; c.oKhoa.material.color.set('#1f9d55'); return; }
  c.mo = !c.mo; if (!c.mo && c.khoa) { c.daMoKhoa = false; c.oKhoa.material.color.set('#16181a'); } }
function bam(k) { if (!k || !k.co) return; if (k.dong) { the.m.visible = false; return; } if (k.cua) return bamCua(k); if (k.thuoc != null) return theThuoc(k.thuoc, k.diem); if (k.hop) { S.lay.has(k.hop.k) ? S.lay.delete(k.hop.k) : S.lay.add(k.hop.k); datHop(); ve(); } else if (k.nut >= 0) NUT[k.nut].fn(); }
const nutRa = taoNutThoat(() => thoatKinh(renderer, () => { location.href = './#nhathuoc'; }), .34, true); nutRa.m.position.set(1.75, 2.48, -3.0); phong.add(nutRa.m); nutRa.que.forEach(l => phong.add(l));
/* ---------- đi lại trong phòng ---------- */
const _p = V(0, 0, 0), _f = V(0, 0, 0), VAT = [[-1.05, 1.05, -1.275, -.625]], TRON = [[1.35, -.55, .8], [-.95, -1.55, .4]], GAN = .3;
function giuTrong(p) {
  for (const [x0, x1, z0, z1] of VAT) if (p.x > x0 - GAN && p.x < x1 + GAN && p.z > z0 - GAN && p.z < z1 + GAN) { const d = [p.x - (x0 - GAN), (x1 + GAN) - p.x, p.z - (z0 - GAN), (z1 + GAN) - p.z], i = d.indexOf(Math.min(...d)); if (i === 0) p.x = x0 - GAN; else if (i === 1) p.x = x1 + GAN; else if (i === 2) p.z = z0 - GAN; else p.z = z1 + GAN; }
  for (const [x, z, r] of TRON) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { p.x = x + dx / d * r; p.z = z + dz / d * r; } }
  p.x = Math.min(1.9, Math.max(-1.72, p.x)); p.z = Math.min(1.6, Math.max(-2.4, p.z)); }
function di(ax, ay, dt) { camera.getWorldPosition(_p); camera.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() < 1e-6) return; _f.normalize(); const v = 1.3 * dt, x0 = _p.x, z0 = _p.z; _p.x += (-_f.x * ay - _f.z * ax) * v; _p.z += (-_f.z * ay + _f.x * ax) * v; giuTrong(_p); rig.position.x += _p.x - x0; rig.position.z += _p.z - z0; }
function xoay(a) { camera.getWorldPosition(_p); const dx = rig.position.x - _p.x, dz = rig.position.z - _p.z, c = Math.cos(a), s = Math.sin(a); rig.position.x = _p.x + dx * c + dz * s; rig.position.z = _p.z - dx * s + dz * c; rig.rotation.y += a; }
const PHIM = new Set(); addEventListener('keydown', e => PHIM.add(e.code)); addEventListener('keyup', e => PHIM.delete(e.code)); addEventListener('blur', () => PHIM.clear());
function docTay(dt) { let chi = -1; nutRa.capNhat(DK.map(d => ({ src: d.c.userData.src, tro: d.c })));
  for (const d of DK) { const src = d.c.userData.src, gp = src?.gamepad; d.c.visible = !!src; d.cham.visible = false; if (!gp) { d.truoc = false; continue; } const b = src.handedness === 'left' ? 'L' : 'R', v = (gp.buttons[0]?.value || 0) > .5;
    _m.identity().extractRotation(d.c.matrixWorld); ray.ray.origin.setFromMatrixPosition(d.c.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(_m); const k = tim(); d.que.scale.z = k ? k.xa : 2.5; if (k) { d.cham.visible = true; d.cham.position.copy(k.diem); if (k.nut >= 0) chi = k.nut; }
    if (v && !d.truoc && !nutRa.nuot[b] && k && k.co) { gp.hapticActuators?.[0]?.pulse?.(.5, 30); bam(k); } d.truoc = v; const cx = gp.axes[2] || 0, cy = gp.axes[3] || 0;
    if (b === 'L') { if (Math.hypot(cx, cy) > .2) di(cx, cy, dt); } else { if (Math.abs(cx) > .7 && !d.daXoay) { xoay(-Math.sign(cx) * Math.PI / 6); d.daXoay = true; } else if (Math.abs(cx) < .3) d.daXoay = false; if (Math.abs(cy) > .6 && Math.abs(cx) < .4) rig.position.y = Math.min(.35, Math.max(-.45, rig.position.y - cy * .004)); } }
  if (chi !== chiVao) { chiVao = chi; ve(); } }
// máy tính: kéo chuột để nhìn quanh, bấm để chọn
let keo = null, daKeo = false; const nhin = [-.06, 0], chuot = new THREE.Vector2();
const tiaChuot = e => { chuot.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(chuot, camera); return tim(); };
canvas.addEventListener('pointerdown', e => { keo = [e.clientX, e.clientY]; daKeo = false; });
canvas.addEventListener('pointermove', e => { if (renderer.xr.isPresenting) return; if (keo && (daKeo || Math.hypot(e.clientX - keo[0], e.clientY - keo[1]) > 6)) { daKeo = true; nhin[1] -= (e.clientX - keo[0]) * .003; nhin[0] = Math.min(.9, Math.max(-.9, nhin[0] - (e.clientY - keo[1]) * .003)); keo = [e.clientX, e.clientY]; return; } const k = tiaChuot(e), i = k && k.nut >= 0 ? k.nut : -1; canvas.style.cursor = k && k.co ? 'pointer' : 'grab'; if (i !== chiVao) { chiVao = i; ve(); } });
canvas.addEventListener('pointerup', e => { if (!daKeo && !renderer.xr.isPresenting) bam(tiaChuot(e)); keo = null; });

/* ---------- vòng lặp ---------- */
const dh = new THREE.Clock();
function buoc(dt) { if (renderer.xr.isPresenting) docTay(dt); else { camera.rotation.set(nhin[0], nhin[1], 0, 'YXZ'); const ax = (PHIM.has('KeyD') || PHIM.has('ArrowRight') ? 1 : 0) - (PHIM.has('KeyA') || PHIM.has('ArrowLeft') ? 1 : 0), ay = (PHIM.has('KeyS') || PHIM.has('ArrowDown') ? 1 : 0) - (PHIM.has('KeyW') || PHIM.has('ArrowUp') ? 1 : 0); if ((ax || ay) && document.body.classList.contains('chay')) di(ax, ay, dt); }
  const b_ = 1 - Math.exp(-dt * 6); for (const c of CUA) c.ban.rotation.y += ((c.mo ? -1.9 : 0) - c.ban.rotation.y) * b_; const a = 1 - Math.exp(-dt * 9); for (const h of HOP) { h.m.position.lerp(h.dich, a); h.m.quaternion.slerp(h.qDich, a); } nutRa.m.visible = renderer.xr.isPresenting; }
renderer.setAnimationLoop(() => { buoc(Math.min(.05, dh.getDelta())); renderer.render(phong, camera); });

/* ---------- vào bài ---------- */
const batDau = () => { moTieng(); document.body.classList.add('chay'); };
$('may').onclick = batDau;
$('kinh').onclick = async () => { batDau(); try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(.5); await renderer.xr.setSession(s); camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); rig.position.set(0, 0, .35); s.addEventListener('end', () => { camera.position.set(0, 1.6, .35); rig.position.set(0, 0, 0); coDan(); }); } catch (e) { $('kinh').textContent = 'Không vào được kính'; } };
if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { $('kinh').disabled = !ok; $('kinh').textContent = ok ? 'Vào kính VR' : 'Không thấy kính VR'; }).catch(() => { $('kinh').textContent = 'Không thấy kính VR'; }); else $('kinh').textContent = 'Không thấy kính VR';
ve(); Promise.all([fetch('ca/toaNhi.json').then(r => r.json()), sanSang, fetch('ca/thuocNhaThuoc.json').then(r => r.json()).then(d => { TH = d; }).catch(() => { }), fetch('ca/thuocThongTin.json').then(r => r.json()).then(d => { TT = d; }).catch(() => { })]).then(([d]) => { DL = d; ve(); if (Q.get('toa')) moToa(Q.get('toa')); }).catch(e => { const g = bang.g; dau(g, 'Nhà thuốc', ''); vietGoi(g, 'Không đọc được dữ liệu toa thuốc: ' + e.message, 40, 140, W - 80, 40, { mau: '#a5301f' }); bang.ve(); });
window.nt = { THREE, moThe, renderer, phong, camera, rig, bang, HOP, get S() { return S; }, get NUT() { return NUT; }, get DL() { return DL; }, moToa, ve, cham, bam, datHop, NN, nhin, CUA, the, tim, ray, di, xoay, get TH() { return TH; }, get luoiThuoc() { return luoiThuoc; } };
