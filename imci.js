// Phòng khám Nhi IMCI: khám, đánh giá và phân loại trẻ bệnh từ 2 tháng đến 5 tuổi. Dữ liệu đọc từ ca/imci.json, chạy được khi mất mạng, không gọi AI.
// Năm bài học có hướng dẫn (gợi ý từng bước, báo đúng sai ngay) và năm bài tự làm (không gợi ý, chấm điểm, đáp án chỉ hiện sau khi nộp).
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { khoiNap, napGlb } from './nap.js';
import { napBe } from './beBonTuoi.js';
import { nhanHieu, bienTen, gan } from './hieu.js';
import { taoKham } from './khamTre.js?v=2';
import { taoNutThoat, thoatKinh } from './nutThoat.js?v=2';

const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), F = 'BVP,BVPV,"Segoe UI",sans-serif', V = (x, y, z) => new THREE.Vector3(x, y, z);
const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const MAU = { hong: '#d6456c', vang: '#a87400', xanh: '#0a7d33', khong: '#51605e' }, NEN = { hong: '#fde3ea', vang: '#fff3cf', xanh: '#e1f3e4', khong: '#eef1f0' }, TEN_MAU = { hong: 'Hồng', vang: 'Vàng', xanh: 'Xanh', khong: '' };

/* ---------- cảnh ---------- */
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.xr.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace;
const phong = new THREE.Scene(); phong.background = new THREE.Color('#e9efe9'); const camera = new THREE.PerspectiveCamera(62, 1, .05, 30), rig = new THREE.Group(); rig.add(camera); phong.add(rig); camera.position.set(0, 1.6, .35);
phong.add(new THREE.HemisphereLight('#fffdf6', '#d9c9a8', 2.5)); { const d = new THREE.DirectionalLight('#fff3dc', 1.5); d.position.set(-1.5, 3, 1.5); phong.add(d); const e = new THREE.DirectionalLight('#eaf4ff', .6); e.position.set(2, 2, -1); phong.add(e); }
const LOP = 1; phong.traverse(o => { if (o.isLight) o.layers.enable(LOP); }); // khung phóng to chỉ vẽ lớp này: trẻ, giường, bàn tay, dụng cụ khám
const coDan = () => { const w = innerWidth, h = innerHeight; if (!renderer.xr.isPresenting) renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }; addEventListener('resize', coDan); coDan();

function bangChu(rong, cao, W) { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * cao / rong); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { m: new THREE.Mesh(new THREE.PlaneGeometry(rong, cao), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), c, g, moi() { t.needsUpdate = true; } }; }
const chu = (g, px, dam = false) => { g.font = `${dam ? 700 : 500} ${px}px ${F}`; };
function tachDong(g, s, w) { const ra = []; let d = ''; for (const tu of String(s).split(' ')) { if (d && g.measureText(d + tu).width > w) { ra.push(d.trim()); d = ''; } d += tu + ' '; } if (d.trim()) ra.push(d.trim()); return ra; }
function vietGoi(g, s, x, y, w, px, { dam = false, mau = '#10302f', gian = 1.28, giua = false } = {}) { chu(g, px, dam); g.fillStyle = mau; g.textAlign = giua ? 'center' : 'left'; g.textBaseline = 'top'; for (const d of tachDong(g, s, w)) { g.fillText(d, giua ? x + w / 2 : x, y); y += px * gian; } return y; }
const caoGoi = (g, s, w, px, dam = false, gian = 1.28) => { chu(g, px, dam); return tachDong(g, s, w).length * px * gian; };

gan(phong, bienTen(1.7), [-2.585, 2.05, -1.25], [0, Math.PI / 2, 0]); // biển lớn trên tường trái, thấy rõ từ chỗ đứng khám // biển logo DNC và tên bệnh viện trên tường sau, bên trái cửa sổ, thấy ngay khi vào phòng

/* ---------- phòng dựng bằng Blender, trẻ và mẹ ---------- */
const DUNG_CU = { dcDongHo: ['ho2', 'Đồng hồ đếm nhịp thở'], dcNhietKe: ['s0', 'Nhiệt kế'], dcMuac: ['dd2', 'Thước đo vòng cánh tay MUAC'], dcCoc: ['tc5', 'Cốc nước và thìa'], dcOngNghe: ['ho4', 'Ống nghe'], dcSo: ['k1', 'Sổ tiêm chủng'], dcCan: ['dd3', 'Cân trẻ nhỏ'] };
const VUNG = [], giuong = new THREE.Group(); giuong.position.set(-.3, 0, -2.1); giuong.rotation.y = Math.PI / 2; phong.add(giuong);
const me = new THREE.Group(); me.position.set(-.95, 0, -2.98); me.rotation.y = .12; phong.add(me); let BE = null, pha = 0;
function gopLuoi(g) { // gộp các khối đứng yên theo chất liệu để kính vẽ nhẹ hơn
  const nhom = new Map(), bo = []; g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; let p = o, giu = false; while (p) { if (DUNG_CU[p.name]) giu = true; p = p.parent; } const m = o.material; if (giu || m.transparent) return; const h = o.geometry.clone().applyMatrix4(o.matrixWorld); for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k); if (!h.attributes.uv) h.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(h.attributes.position.count * 2), 2)); h.computeBoundingBox(); const t = h.boundingBox.getCenter(V(0, 0, 0)), kt = h.boundingBox.getSize(V(0, 0, 0)), oGiuong = t.x > -1.5 && t.x < .5 && t.z > -2.75 && t.z < -1.45 && t.y > .1 && t.y < 1.5 && kt.x < 2.2 && kt.z < 1.6, k = m.uuid + oGiuong; (nhom.get(k) || nhom.set(k, { m, oGiuong, ds: [] }).get(k)).ds.push(h); bo.push(o); });
  try { const ra = []; for (const { m, oGiuong, ds } of nhom.values()) { const h = mergeGeometries(ds.map(x => x.index ? x.toNonIndexed() : x)); if (!h) throw 0; const o = new THREE.Mesh(h, m); if (oGiuong) o.layers.enable(LOP); ra.push(o); } for (const o of bo) o.removeFromParent(); for (const o of ra) phong.add(o); } catch (e) { console.warn('Không gộp được lưới', e); }
}
// Phòng IMCI không gắn nhãn trên áo quần nhân vật: thay bằng vải cùng màu không in chữ
const vaiTron = (g, mau, tep) => { const t = new THREE.TextureLoader().load(tep); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; g.traverse(o => { if (o.isMesh && mau.test(o.material.name)) { o.material.map = t; o.material.needsUpdate = true; } }); };
const sanSang = (async () => {
  const { scene: g } = await new GLTFLoader().loadAsync('mohinh/phongImci.glb'); phong.add(g); g.traverse(o => { const m = o.material; if (!m) return; if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; } if (m.transparent) { m.depthWrite = false; o.renderOrder = 1; } if (m.metalness > .3) { m.metalness = .25; m.roughness = .32; m.color.multiplyScalar(1.12); } if (/^tran/.test(m.name)) { m.emissive = new THREE.Color('#fbf8f0'); m.emissiveIntensity = .55; } });
  gopLuoi(g);
  for (const [ten, [viec, nhan]] of Object.entries(DUNG_CU)) { const o = g.getObjectByName(ten); if (!o) continue; const h = new THREE.Box3().setFromObject(o), kt = h.getSize(V(0, 0, 0)), tam = h.getCenter(V(0, 0, 0)); const v = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.13, kt.x + .03), Math.max(.1, kt.y + .04), Math.max(.13, kt.z + .03)), new THREE.MeshBasicMaterial({ visible: false })); v.position.copy(tam); v.userData = { viec, nhan, dinh: h.max.y }; phong.add(v); VUNG.push(v); }
  gan(phong, nhanHieu(.13, { mau: '#0b4a4f' }), [.955, .47, -1.735], [0, .21, 0]);
  try { khoiNap(renderer); BE = await napBe(giuong); vaiTron(BE.be, /VaiQuan/, 'mohinh/quanBeTron.jpg'); BE.be.traverse(o => o.layers.enable(LOP)); datTre(null); BE.chay(0, 0, 1); if (await choTay) KH = taoKham({ phong, BE, khungTre, banTay, LOP, rung() { for (const d of DK) if (d === CX?.d) d.c.userData.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.35, 45); } });
    const { scene: m } = await napGlb('mohinh/meThu.glb'); m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const mt = o.material, t = mt.name, toc = /long01|ponytail01/.test(t), mo = /eyebrow|eyelashes/.test(t); mt.transparent = mo; mt.depthWrite = !mo; mt.side = mo || toc ? THREE.DoubleSide : THREE.FrontSide; if (toc) mt.alphaTest = .35; if (/high-poly/.test(t)) mt.alphaTest = .5; mt.metalness = 0; mt.roughness = /high-poly/.test(t) ? .4 : .7; });
    const hop = new THREE.Box3().setFromObject(m), cao = hop.max.y - hop.min.y; if (cao > .2) { const k = 1.58 / cao; m.scale.multiplyScalar(k); m.position.y -= hop.min.y * k; } vaiTron(m, /casualsuit/, 'mohinh/aoMeTron.jpg'); me.add(m); } catch (e) { console.warn('Không nạp được nhân vật', e); }
})();
function datTre(c) { // cỡ người theo tuổi, co quanh nếp gập của giường để lưng và mông vẫn tì lên nệm
  if (!BE) return; const k = c?.tiLe || 1, m = BE.muc, b = c?.bieuHien || {}; BE.be.scale.setScalar(k); BE.be.position.set(0, .655 * (1 - k), -.10 * (1 - k)); khungTre.scale.copy(BE.be.scale); khungTre.position.copy(BE.be.position); MB = null;
  m.rutDuoiSuon = b.rut ? 1 : 0; m.rutLienSuon = b.rut ? .6 : 0; m.canhMui = b.rut ? .6 : 0; m.liBi = b.liBi || 0; m.quayKhoc = b.quayKhoc || 0; m.tai = Math.max(b.liBi ? .4 : 0, c && DL ? ({ vang: .55, hong: .9 })[lop('tm', c.dung.tm).mau] || 0 : 0); m.hong = 1; KH?.datCa(c, id => c.kq[id] ?? viec(id).macDinh);
}

/* ---------- giọng người mẹ (Piper tạo sẵn, gói trong một tệp) ---------- */
let ac = null, goi = null, chiMuc = null, dangNoi = null;
const moTieng = () => { if (ac || Q.has('im')) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { } };
const loiMe = t => t.startsWith('Mẹ: ') ? t.slice(4).split(/ (?=Nhiệt độ nách|Không có nguy cơ)/)[0] : null;
let khi = null; function tiengTho(v) { // tiếng thở nhẹ khi ghé tai nghe
  if (!ac || (!khi && v < .02)) return; if (!khi) { const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = .7; khi = ac.createGain(); khi.gain.value = 0; s.connect(f).connect(khi).connect(ac.destination); s.start(); } khi.gain.setTargetAtTime(Math.max(0, v) * .11, ac.currentTime, .04); }
async function noi(cau) { if (!ac || !cau) return; try { if (!chiMuc) [chiMuc, goi] = await Promise.all([fetch('audio/imci.json').then(r => r.json()), fetch('audio/imci.mp3').then(r => r.arrayBuffer())]); const r = chiMuc[cau]; if (!r) return; const b = await ac.decodeAudioData(goi.slice(r[0], r[0] + r[1])); try { dangNoi?.stop(); } catch { } const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); dangNoi = s; } catch { } }

/* ---------- dữ liệu và trạng thái ---------- */
let DL = null, S = null; const KQ = { trang: 0 };
const viec = id => DL.viec.find(v => v.id === id), bang = id => DL.bang.find(b => b.id === id), lop = (b, id) => bang(b).lop.find(l => l.id === id);
function moCa(id) {
  const c = DL.ca.find(x => x.id === id), xt = {}; for (const b of c.chinh) xt[b] = { ds: xao([...new Set(bang(b).lop.flatMap(l => l.xuTri))]), chon: new Set(), kiem: false };
  S = { c, hd: c.che === 'hd', buoc: 'gt', nhomXem: 'nh', da: {}, dem: null, chon: {}, bangXem: 'nh', xt, xtTrang: 0, sai: 0, phanHoi: null, diem: null, cho: null, buocTT: 0, lam: {}, vung: null, chonO: false, nhan: {}, hoi: null, loiKT: {}, tin: null, veo: null }; CX = null; VEO.gd = null; nepDa.visible = vach.visible = tayK.visible = false; KH?.dung(); dongKinh(); datTre(c); ve(); noi(c.loi);
}
const ketQua = id => S.c.kq[id] ?? viec(id).macDinh;
function lamViec(id) { const v = viec(id); S.nhomXem = v.nhom; S.vung = null; S.tin = null; S.cho = null; vach.visible = false; if (v.kieu === 'dem') { S.dem = { chay: false, t: 0, so: 0, xong: false }; S.buoc = 'dem'; KH?.dung(); moKinh('dem', 0, 'Nhìn ngực và bụng trẻ, đếm nhịp thở'); return ve(); }
  KH?.dung(); dongKinh();
  if (THAO_TAC[id] && KH) { S.cho = id; if (S.da[id]) delete S.lam[id]; S.buocTT = buocChua(id); S.chonO = THAO_TAC[id].length > 1; if (id === 'tc6' && !MB) matBung(); chuanBi(); return ve(); } // việc khám: phải làm trên người trẻ
  S.da[id] = ketQua(id); noi(loiMe(S.da[id])); ve(); }
const conThieu = () => S.c.can.filter(i => !S.da[i]);

/* ---------- bảng thao tác ---------- */
const W = 1600, H = 1000; let NUT = [], chiVao = -1;
const B = bangChu(1.44, .9, W); B.m.position.set(.8, 1.56, -2.12); B.m.rotation.set(-.08, -.62, 0, 'YXZ'); phong.add(B.m);
function nut(g, x, y, w, h, nhan, fn, { chon = false, tat = false, px = 34, mau = null, trai = false, nen = null, phu = null } = {}) {
  const i = NUT.length, dangChi = i === chiVao && !tat; NUT.push({ x, y, w, h, nhan, fn: tat ? null : fn });
  g.beginPath(); g.roundRect(x, y, w, h, 16); g.fillStyle = tat ? '#d5dcda' : chon ? (mau || '#0b6b62') : dangChi ? '#ffe9a8' : (nen || '#ffffff'); g.fill(); g.lineWidth = chon || dangChi ? 5 : 3; g.strokeStyle = tat ? '#b5c0bd' : chon ? '#063f3a' : dangChi ? '#c98a00' : (mau || '#6f9b97'); g.stroke();
  const c1 = caoGoi(g, nhan, w - 36, px, true, 1.2), c2 = phu ? caoGoi(g, phu, w - 36, px * .78, false, 1.22) + 4 : 0, y0 = y + (h - c1 - c2) / 2 + 2, mc = tat ? '#8a9895' : chon ? '#ffffff' : '#10302f';
  vietGoi(g, nhan, x + 18, y0, w - 36, px, { dam: true, mau: mc, gian: 1.2, giua: !trai }); if (phu) vietGoi(g, phu, x + 18, y0 + c1 + 4, w - 36, px * .78, { mau: chon ? '#e6f2f0' : '#3d5a57', gian: 1.22, giua: !trai });
}
const caoNut = (g, s, w, px = 34, toiThieu = 70, phu = null) => Math.max(toiThieu, caoGoi(g, s, w - 36, px, true, 1.2) + (phu ? caoGoi(g, phu, w - 36, px * .78, false, 1.22) + 4 : 0) + 24);
function dau(g, ten, phu) { g.fillStyle = '#f4f7f6'; g.fillRect(0, 0, W, H); g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, W, 92); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; let px = 44; chu(g, px, true); while (g.measureText(ten).width > W - 420 && px > 26) chu(g, --px, true); g.fillText(ten, 34, 48); g.textAlign = 'right'; g.fillStyle = '#ffd45e'; chu(g, 32, true); g.fillText(phu || '', W - 34, 48); }
const hop = (g, x, y, w, h, nen, vien = null) => { g.beginPath(); g.roundRect(x, y, w, h, 16); g.fillStyle = nen; g.fill(); if (vien) { g.lineWidth = 3; g.strokeStyle = vien; g.stroke(); } };
const tenBai = () => `${S.hd ? 'Có hướng dẫn' : 'Tự làm'} · Bài ${S.c.id.slice(2)} · ${S.c.tre}`;
function ve() { NUT = []; const g = B.g; if (!DL) { dau(g, 'Phòng khám Nhi · IMCI', ''); vietGoi(g, 'Đang nạp dữ liệu.', 40, 140, W - 80, 40); } else if (!S) veChon(g); else ({ gt: veGT, kham: veKham, dem: veDem, loai: veLoai, xt: veXuTri, kq: veKQ, veo: veVeo, nhan: veNhan })[S.buoc](g); B.moi(); }

function veChon(g) {
  dau(g, 'Phòng khám Nhi · Bệnh viện Tiền Lâm Sàng', 'IMCI'); vietGoi(g, DL.tieuDe, 40, 112, W - 80, 36, { dam: true, mau: '#0b4a4f' });
  for (const [k, che, ten, mo, x] of [[0, 'hd', 'Học có hướng dẫn', 'Có gợi ý từng bước theo bảng IMCI, báo đúng sai ngay khi chọn. Không tính điểm.', 40], [1, 'tl', 'Tự làm, có chấm điểm', 'Không gợi ý. Tự hỏi, khám, phân loại và chọn xử trí. Đáp án chỉ hiện sau khi nộp bài.', 820]]) {
    hop(g, x, 180, 740, 700, k ? '#fff6e0' : '#e6f3f0', k ? '#d9a521' : '#6f9b97'); vietGoi(g, ten, x + 30, 200, 680, 46, { dam: true, mau: k ? '#8a5a00' : '#0b4a4f' }); vietGoi(g, mo, x + 30, 266, 680, 30, { mau: '#3d5a57' });
    DL.ca.filter(c => c.che === che).forEach((c, i) => nut(g, x + 30, 372 + i * 98, 680, 86, `Bài ${i + 1} · ${c.tre}`, () => moCa(c.id), { px: 36, trai: true }));
  }
  vietGoi(g, 'Chĩa tay cầm vào ô, bóp cò để chọn. Chĩa vào bảng rồi giữ nút nắm ở cạnh tay cầm để kéo bảng tới chỗ khác.', 40, 912, W - 80, 30, { mau: '#3d5a57' });
}
function veGT(g) {
  const c = S.c; dau(g, tenBai(), 'Tiếp nhận'); hop(g, 40, 120, W - 80, 250, '#ffffff', '#c4d6d3'); vietGoi(g, c.tre + ', mẹ bế đến khám', 70, 142, W - 140, 44, { dam: true, mau: '#0b4a4f' }); vietGoi(g, 'Mẹ nói:', 70, 212, 200, 34, { dam: true }); vietGoi(g, '“' + c.loi + '”', 70, 258, W - 140, 38);
  let y = 400; y = vietGoi(g, S.hd ? 'Bài có hướng dẫn' : 'Bài tự làm', 40, y, W - 80, 38, { dam: true, mau: '#0b4a4f' }) + 6;
  for (const s of S.hd ? ['Hỏi và khám theo thứ tự nào cũng được: chọn việc trên bảng, hoặc chạm thẳng vào vùng muốn khám.', 'Cuối bài có bảng kiểm đối chiếu với quy trình IMCI.', 'Mỗi nhóm có ô gợi ý cách hỏi và khám.', 'Khi phân loại và chọn xử trí, bảng báo đúng sai ngay và nêu dấu hiệu của từng phân loại.'] : ['Tự quyết định hỏi gì, khám gì, chỗ nào trước cũng được. Không có gợi ý và không báo đúng sai trong lúc làm. Cuối bài có bảng kiểm theo quy trình IMCI.', 'Phân loại đủ mười một mục, chọn xử trí rồi nộp bài.', `Thang điểm: đánh giá ${DL.chamDiem.danhGia}, phân loại ${DL.chamDiem.phanLoai}, xử trí ${DL.chamDiem.xuTri}. Bỏ sót một phân loại màu hồng thì không đạt.`]) y = vietGoi(g, '• ' + s, 60, y, W - 120, 34) + 10;
  nut(g, 40, 890, 360, 84, 'Chọn bài khác', () => { S = null; dongKinh(); datTre(null); ve(); }, { px: 32 }); nut(g, 430, 890, 400, 84, 'Nghe lại lời mẹ', () => noi(c.loi), { px: 32 }); nut(g, 1090, 890, 470, 84, 'Bắt đầu khám', () => { S.buoc = 'kham'; toiGiuong(); ve(); }, { px: 40, chon: true });
}
function veKham(g) {
  const c = S.c; dau(g, tenBai(), 'Hỏi và khám'); let y = 112;
  for (const n of DL.nhom) { const ds = DL.viec.filter(v => v.nhom === n.id), xong = ds.filter(v => S.da[v.id]).length; nut(g, 30, y, 430, 92, n.ten, () => { S.nhomXem = n.id; S.vung = null; ve(); }, { chon: !S.vung && S.nhomXem === n.id, px: 24, trai: true, phu: `Đã làm ${xong}/${ds.length}`, mau: '#1f5553' }); y += 100; }
  const n = DL.nhom.find(x => x.id === S.nhomXem); y = 112;
  const tt = S.cho && THAO_TAC[S.cho], bt = tt && tt[S.buocTT], xr = renderer.xr.isPresenting;
  const huong = S.cho && S.chonO ? 'Chọn chỗ cần khám:' : !tt ? (S.hd ? n.hd : null) : bt.k === 'veo' ? (S.hd ? HD_VEO + ' ' : '') + `Giữ cò để véo, thả cò để thả da. ${xr ? 'Xoay cổ tay để đổi hướng nếp véo.' : 'Lăn chuột hoặc bấm phím Q, E để đổi hướng nếp véo.'}` : S.hd ? `${bt.n}. ${bt.k === 'giu' ? 'Giữ cò đến khi vòng tròn đầy.' : 'Bóp cò một lần vào vòng sáng.'}` : null;
  if (S.vung) { y = vietGoi(g, `Khám ở ${TEN_VUNG[S.vung]}: chọn việc cần làm`, 490, y + 6, 1080, 34, { dam: true, mau: '#0b4a4f' }) + 14; } else if (huong) { const px = tt ? 27 : 26, ch = caoGoi(g, huong, 1040, px); hop(g, 490, y, 1080, ch + 28, tt ? '#e3f0ff' : '#fff6e0', tt ? '#2f7fb8' : '#d9a521'); vietGoi(g, huong, 510, y + 14, 1040, px, { mau: tt ? '#123a5c' : '#5a4300' }); y += ch + 40; }
  if (S.cho && tt.length > 1 && !S.vung) { const w = (1080 - (tt.length - 1) * 12) / tt.length; tt.forEach((b, i) => { const x = daLam(S.cho).has(i); nut(g, 490 + i * (w + 12), y, w, 74, (x ? '✓ ' : '') + b.o, () => chonCho(i), { px: 27, chon: x || (!S.chonO && i === S.buocTT), tat: x, mau: '#2f7fb8', nen: '#e3f0ff' }); }); y += 88; }
  for (const v of S.vung ? viecO(S.vung) : DL.viec.filter(x => x.nhom === n.id)) { const da = S.da[v.id], nl = S.lam[v.id]?.size || 0, tong = THAO_TAC[v.id]?.length || 0, ten = v.ten + (!da && tong > 1 && nl ? ` (đã khám ${nl}/${tong} chỗ)` : ''), h = caoNut(g, ten, 1080, 29, 58); nut(g, 490, y, 1080, h, ten, () => lamViec(v.id), { chon: !!da, trai: true, px: 29, mau: '#1f5553', nen: S.cho === v.id ? '#d6e9ff' : null }); y += h + 4; if (da && !S.vung) { const ch = caoGoi(g, da, 1030, 27); hop(g, 520, y, 1050, ch + 16, '#fff4d6'); vietGoi(g, da, 534, y + 8, 1030, 27); y += ch + 22; } else y += 4; }
  const thieu = S.hd ? conThieu() : [];
  nut(g, 30, 900, 300, 80, 'Lời mẹ lúc đầu', () => noi(c.loi), { px: 28 }); if (S.tin) vietGoi(g, S.tin[1], 350, 906, 720, 25, { dam: true, mau: S.tin[0] ? '#0a5a26' : '#8f1f3d', gian: 1.2 });
  if (thieu.length && !S.tin) vietGoi(g, `Còn ${thieu.length} việc trong bảng kiểm chưa làm.`, 350, 922, 720, 26, { mau: '#3d5a57' }); nut(g, 1090, 900, 480, 80, 'Sang phân loại', () => { S.buoc = 'loai'; S.cho = S.vung = null; KH?.dung(); dongKinh(); ve(); }, { px: 36, chon: true });
}
function veDem(g) {
  const d = S.dem, c = S.c; dau(g, tenBai(), 'Đếm nhịp thở'); vietGoi(g, 'Nhìn ngực và bụng trẻ trên giường khám. Đếm trong đủ 60 giây khi trẻ nằm yên.', 60, 130, W - 120, 38, { dam: true });
  vietGoi(g, 'Bấm ô lớn mỗi lần ngực trẻ nhô lên, hoặc tự đếm nhẩm rồi chỉnh số bằng nút cộng trừ khi hết giờ.', 60, 240, W - 120, 32, { mau: '#3d5a57' });
  hop(g, 60, 340, 620, 420, '#ffffff', '#c4d6d3'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b4a4f'; chu(g, 170, true); g.fillText(String(Math.max(0, Math.ceil(60 - d.t))), 370, 500); chu(g, 36, true); g.fillText(d.xong ? 'Hết giờ' : d.chay ? 'giây còn lại' : 'giây', 370, 640);
  hop(g, 720, 340, 820, 420, '#ffffff', '#c4d6d3'); g.fillStyle = '#10302f'; chu(g, 150, true); g.fillText(String(d.so), 1130, 480); chu(g, 34, true); g.fillText('nhịp đã đếm', 1130, 590);
  nut(g, 760, 650, 220, 90, '− 1', () => { d.so = Math.max(0, d.so - 1); ve(); }, { px: 44 }); nut(g, 1280, 650, 220, 90, '+ 1', () => { d.so++; ve(); }, { px: 44 });
  if (!d.chay && !d.xong) nut(g, 60, 790, 1480, 90, 'Bắt đầu đếm 60 giây', () => { d.chay = true; d.t = 0; d.so = 0; ve(); }, { px: 40, chon: true });
  else if (d.chay) nut(g, 60, 790, 1480, 90, 'Bấm mỗi lần ngực nhô lên', () => { d.so++; ve(); }, { px: 40, nen: '#e6f3f0' });
  else nut(g, 60, 790, 1480, 90, `Ghi kết quả: ${d.so} lần/phút`, () => { S.da.ho2 = `Bạn đếm được ${d.so} lần/phút.` + (S.hd ? ` Nhịp thở của trẻ là ${c.tho} lần/phút.` : ''); S.demSo = d.so; S.buoc = 'kham'; dongKinh(); ve(); }, { px: 40, chon: true, tat: !d.so });
  nut(g, 60, 900, 360, 76, 'Quay lại', () => { S.buoc = 'kham'; dongKinh(); ve(); }, { px: 30 }); if (d.xong) nut(g, 440, 900, 360, 76, 'Đếm lại', () => { S.dem = { chay: true, t: 0, so: 0, xong: false }; ve(); }, { px: 30 });
}
function veLoai(g) {
  dau(g, tenBai(), 'Phân loại'); let y = 108;
  for (const b of DL.bang) { const l = S.chon[b.id] && lop(b.id, S.chon[b.id]); nut(g, 30, y, 470, 68, b.ten, () => { S.bangXem = b.id; S.phanHoi = null; ve(); }, { chon: S.bangXem === b.id, px: 27, trai: true, mau: '#1f5553' }); if (l) { g.fillStyle = MAU[l.mau]; g.beginPath(); g.arc(470, y + 34, 13, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); } y += 72; }
  const b = bang(S.bangXem); vietGoi(g, b.ten + ': chọn phân loại', 530, 110, 1040, 36, { dam: true }); y = 164; const px = b.lop.length > 5 ? 26 : 30;
  for (const l of b.lop) { const phu = S.hd ? l.dauHieu : null, h = caoNut(g, l.ten, 1040, px, 62, phu); nut(g, 530, y, 1040, h, (TEN_MAU[l.mau] ? TEN_MAU[l.mau] + ' · ' : '') + l.ten, () => chonLop(b.id, l), { chon: S.chon[b.id] === l.id, trai: true, px, mau: MAU[l.mau], nen: NEN[l.mau], phu }); y += h + 8; }
  if (S.phanHoi) { const ch = caoGoi(g, S.phanHoi[1], 1000, 27, true); hop(g, 530, Math.min(y + 4, 880 - ch - 24), 1040, ch + 24, S.phanHoi[0] ? '#e1f3e4' : '#fde3ea', S.phanHoi[0] ? '#0a7d33' : '#d6456c'); vietGoi(g, S.phanHoi[1], 550, Math.min(y + 4, 880 - ch - 24) + 12, 1000, 27, { dam: true, mau: S.phanHoi[0] ? '#0a5a26' : '#8f1f3d' }); }
  const chua = DL.bang.filter(x => !S.chon[x.id]);
  nut(g, 530, 904, 420, 76, 'Xem lại kết quả khám', () => { S.buoc = 'kham'; ve(); }, { px: 28 });
  if (chua.length) nut(g, 1090, 904, 480, 76, `Còn ${chua.length} mục chưa phân loại`, () => { S.bangXem = chua[0].id; S.phanHoi = null; ve(); }, { px: 28 }); else nut(g, 1090, 904, 480, 76, 'Sang xử trí', () => { S.buoc = 'xt'; S.xtTrang = 0; ve(); }, { px: 36, chon: true });
}
function chonLop(b, l) {
  if (!S.hd) { S.chon[b] = l.id; return ve(); } const dung = lop(b, S.c.dung[b]);
  if (l.id === dung.id) { S.chon[b] = l.id; S.phanHoi = [true, 'Đúng. ' + dung.dauHieu]; } else { S.sai++; S.phanHoi = [false, `Chưa đúng. ${l.ten}: ${l.dauHieu} Hãy đối chiếu lại kết quả hỏi và khám.`]; } ve();
}
function veXuTri(g) {
  const c = S.c, id = c.chinh[S.xtTrang], x = S.xt[id], da = lop(id, S.chon[id]), dungXT = new Set(lop(id, c.dung[id]).xuTri); dau(g, tenBai(), `Xử trí ${S.xtTrang + 1}/${c.chinh.length}`);
  vietGoi(g, `${bang(id).ten}: bạn đã phân loại “${da.ten}”. Chọn mọi việc cần làm cho trẻ này.`, 40, 108, W - 80, 32, { dam: true }); const cot = x.ds.length > 7 ? 2 : 1, w = cot === 2 ? 750 : 1520, moi = Math.ceil(x.ds.length / cot); let ys = [196, 196];
  x.ds.forEach((s, i) => { const k = Math.floor(i / moi), h = caoNut(g, s, w, 27, 64), ch = x.chon.has(s), dg = dungXT.has(s), mau = x.kiem ? (dg ? '#0a7d33' : '#b3263f') : '#0b6b62'; nut(g, 40 + k * 770, ys[k], w, h, (x.kiem ? (dg ? '✓ ' : ch ? '✗ ' : '') : '') + s, () => { if (x.kiem) return; ch ? x.chon.delete(s) : x.chon.add(s); ve(); }, { chon: ch || (x.kiem && dg), trai: true, px: 27, mau }); ys[k] += h + 8; });
  const cuoi = S.xtTrang === c.chinh.length - 1, tiep = () => { if (!cuoi) { S.xtTrang++; return ve(); } S.diem = cham(); KQ.trang = 0; S.buoc = 'kq'; ve(); };
  nut(g, 40, 904, 360, 76, 'Quay lại phân loại', () => { S.buoc = 'loai'; ve(); }, { px: 28 });
  if (S.hd && !x.kiem) nut(g, 1090, 904, 480, 76, 'Kiểm tra', () => { x.kiem = true; x.saiLan = [...x.chon].filter(s => !dungXT.has(s)).length + [...dungXT].filter(s => !x.chon.has(s)).length; ve(); }, { px: 36, chon: true, tat: !x.chon.size });
  else nut(g, 1090, 904, 480, 76, cuoi ? (S.hd ? 'Xem tổng kết' : 'Nộp bài') : 'Mục xử trí kế tiếp', tiep, { px: 36, chon: true, tat: !x.chon.size });
  if (S.hd && x.kiem) vietGoi(g, x.saiLan ? `Có ${x.saiLan} ý chưa khớp. Ô xanh là việc cần làm theo bảng, ô đỏ là ý chọn thừa.` : 'Chọn đúng tất cả.', 420, 916, 650, 26, { dam: true, mau: x.saiLan ? '#8f1f3d' : '#0a5a26' });
}

/* ---------- chấm điểm ---------- */
function cham() {
  const c = S.c, C = DL.chamDiem, danhGia = C.danhGia * c.can.reduce((a, i) => a + (S.da[i] ? (S.loiKT[i] ? .5 : 1) : 0), 0) / c.can.length; let tu = 0, mau = 0; const saiLoai = [], sotHong = [];
  for (const b of DL.bang) { const w = c.chinh.includes(b.id) ? C.heSoChinh : 1, dg = S.chon[b.id] === c.dung[b.id]; mau += w; if (dg) tu += w; else { saiLoai.push(b.id); if (lop(b.id, c.dung[b.id]).mau === 'hong') sotHong.push(b.id); } }
  let xt = 0; for (const id of c.chinh) { const dg = new Set(lop(id, c.dung[id]).xuTri), x = S.xt[id], trung = [...x.chon].filter(s => dg.has(s)).length, thua = x.chon.size - trung; xt += dg.size ? Math.max(0, trung - thua) / dg.size : (x.chon.size ? 0 : 1); }
  const muc = [['Đánh giá: hỏi và khám đủ', danhGia, C.danhGia], ['Phân loại', C.phanLoai * tu / mau, C.phanLoai], ['Xử trí', C.xuTri * xt / c.chinh.length, C.xuTri]];
  return { muc, tong: Math.round(muc.reduce((a, m) => a + m[1], 0) * 10) / 10, toiDa: muc.reduce((a, m) => a + m[2], 0), khongDat: sotHong.length > 0 && C.boSotHong === 'khong_dat', sotHong, saiLoai, boSot: c.can.filter(i => !S.da[i]), loiKT: Object.keys(S.loiKT).filter(i => S.da[i]) };
}
const so = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
function veKQ(g) {
  const c = S.c, D = S.diem, tr = KQ.trang, TR = S.hd ? ['Tổng kết', 'Phân loại', 'Xử trí, nguồn', 'Bảng kiểm'] : ['Điểm', 'Đáp án phân loại', 'Xử trí, nguồn', 'Bảng kiểm']; dau(g, tenBai(), TR[tr]);
  if (tr === 0 && !S.hd) {
    hop(g, 50, 116, 520, 300, D.khongDat ? '#a5301f' : '#0b6b62'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; chu(g, 150, true); g.fillText(so(D.tong), 310, 230); chu(g, 40, true); g.fillText('trên ' + D.toiDa + ' điểm', 310, 350);
    if (D.khongDat) { vietGoi(g, 'KHÔNG ĐẠT', 50, 436, 520, 60, { dam: true, mau: '#a5301f', giua: true }); vietGoi(g, 'Bỏ sót phân loại màu hồng: ' + D.sotHong.map(b => lop(b, c.dung[b]).ten).join('; '), 50, 520, 520, 28, { mau: '#a5301f', giua: true }); }
    let y = 126; for (const [ten, d, td] of D.muc) { hop(g, 610, y, 940, 84, '#fff'); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#10302f'; chu(g, 36, true); g.fillText(ten, 634, y + 44); g.textAlign = 'right'; g.fillStyle = d >= td ? '#0a7d33' : d > 0 ? '#b07a00' : '#a5301f'; g.fillText(`${so(d)} / ${td}`, 1526, y + 44); y += 96; }
    y = vietGoi(g, D.boSot.length ? 'Việc cần làm mà bạn bỏ qua: ' + D.boSot.map(i => viec(i).ten.replace(/^(Hỏi|Nhìn|Nghe|Khám): /, '')).join('; ') + '.' : 'Bạn đã hỏi và khám đủ các việc cần làm.', 610, y + 10, 940, 28, { mau: D.boSot.length ? '#a5301f' : '#0a5a26' }) + 10;
    if (D.loiKT.length) y = vietGoi(g, 'Thao tác khám chưa đạt ngay lần đầu (tính nửa điểm): ' + D.loiKT.map(i => viec(i).ten.replace(/^(Hỏi|Nhìn|Nghe|Khám): /, '')).join('; ') + '.', 610, y, 940, 26, { mau: '#8a5a00' }) + 8;
    if (S.veo) y = vietGoi(g, `Véo da: bạn nhận định ${TEN_VEO[S.veo.chon]}, thực tế ${TEN_VEO[S.veo.dung]}.` + (S.veo.loi.length ? ' ' + S.veo.loi.join(' ') : ''), 610, y, 940, 26, { dam: true, mau: S.veo.chon === S.veo.dung && !S.veo.loi.length ? '#0a5a26' : '#8f1f3d' }) + 8;
    if (S.demSo != null) vietGoi(g, `Nhịp thở bạn đếm: ${S.demSo} lần/phút. Nhịp thở của trẻ: ${c.tho} lần/phút.`, 610, y, 940, 28, { dam: true });
  } else if (tr === 0) {
    let y = vietGoi(g, 'Bạn đã hoàn thành bài có hướng dẫn.', 50, 120, W - 100, 44, { dam: true, mau: '#0b4a4f' }) + 10; y = vietGoi(g, `Số lần chọn phân loại chưa đúng trước khi sửa: ${S.sai}. Số ý xử trí chưa khớp: ${c.chinh.reduce((a, b) => a + (S.xt[b].saiLan || 0), 0)}.`, 50, y, W - 100, 32) + 20;
    y = vietGoi(g, 'Lập luận của ca', 50, y, W - 100, 36, { dam: true, mau: '#0b4a4f' }) + 4; y = vietGoi(g, c.giaiThich, 50, y, W - 100, 33) + 20; if (S.demSo != null) vietGoi(g, `Nhịp thở bạn đếm: ${S.demSo} lần/phút. Nhịp thở của trẻ: ${c.tho} lần/phút.`, 50, y, W - 100, 32, { dam: true });
  } else if (tr === 1) {
    let y = 106; for (const b of DL.bang) { const dg = lop(b.id, c.dung[b.id]), ch = lop(b.id, S.chon[b.id]), ok = dg === ch; hop(g, 40, y, W - 80, 68, ok ? '#ffffff' : '#fde3ea'); g.fillStyle = MAU[dg.mau]; g.fillRect(40, y, 14, 68); vietGoi(g, b.ten, 70, y + 6, 400, 25, { dam: true }); vietGoi(g, dg.ten, 480, y + 6, 1060, 24, { dam: true, mau: MAU[dg.mau] }); vietGoi(g, ok ? 'Bạn chọn đúng.' : 'Bạn chọn: ' + ch.ten, 480, y + 36, 1060, 23, { mau: ok ? '#3d5a57' : '#8f1f3d' }); y += 72; }
  } else if (tr === 3) { // bảng kiểm: xếp theo quy trình IMCI, đối chiếu với việc người học đã làm; thứ tự làm chỉ ghi lại, không tính điểm
    const ds = DL.viec.filter(v => c.can.includes(v.id)), thu = Object.keys(S.da), nhanSai = v => S.nhan[v.id] && S.nhan[v.id].chon !== S.nhan[v.id].dung, dat = ds.filter(v => S.da[v.id] && !S.loiKT[v.id] && !nhanSai(v)).length, moi = Math.ceil(ds.length / 2); vietGoi(g, `Đạt ${dat}/${ds.length} mục. Thứ tự làm chỉ ghi lại, không tính điểm.`, 40, 106, W - 80, 30, { dam: true, mau: '#0b4a4f' }); const cao = Math.min(82, 740 / moi);
    ds.forEach((v, i) => { const x = 40 + Math.floor(i / moi) * 770, y = 156 + (i % moi) * cao, da = S.da[v.id], loi = S.loiKT[v.id], ns = nhanSai(v), nl = S.lam[v.id]?.size || 0, tong = THAO_TAC[v.id]?.length || 0, mau = !da ? '#a5301f' : loi || ns ? '#8a5a00' : '#0a7d33'; hop(g, x, y, 750, cao - 6, da ? (loi || ns ? '#fff3cf' : '#ffffff') : '#fde3ea'); g.fillStyle = mau; g.fillRect(x, y, 12, cao - 6); let px = 25; chu(g, px, true); while (g.measureText(v.ten).width > 710 && px > 17) chu(g, --px, true); vietGoi(g, v.ten, x + 28, y + 7, 9999, px, { dam: true });
      vietGoi(g, !da ? (nl ? `Chưa đủ: mới khám ${nl}/${tong} chỗ` : 'Chưa làm') : `${loi ? 'Làm được, thao tác chưa đạt ngay lần đầu' : S.nhan[v.id] && S.nhan[v.id].chon !== S.nhan[v.id].dung ? 'Đã khám, nhận định chưa đúng' : 'Đạt'} · làm thứ ${thu.indexOf(v.id) + 1}`, x + 28, y + 39, 700, 22, { mau }); });
  } else {
    let y = vietGoi(g, c.giaiThich, 50, 108, W - 100, 27) + 12;
    for (const id of c.chinh) { const dg = lop(id, c.dung[id]), x = S.xt[id], ds = new Set(dg.xuTri), thua = [...x.chon].filter(s => !ds.has(s)), thieu = dg.xuTri.filter(s => !x.chon.has(s)); y = vietGoi(g, `Xử trí của ${dg.ten}: ${dg.xuTri.join('; ') || 'không có'}.`, 50, y, W - 100, 26, { dam: true, mau: '#0a5a26' }) + 2; y = vietGoi(g, thua.length || thieu.length ? `${thieu.length ? 'Bạn chọn thiếu: ' + thieu.join('; ') + '. ' : ''}${thua.length ? 'Bạn chọn thừa: ' + thua.join('; ') + '.' : ''}` : 'Bạn chọn đúng tất cả.', 50, y, W - 100, 25, { mau: thua.length || thieu.length ? '#8f1f3d' : '#3d5a57' }) + 12; }
    y = vietGoi(g, 'Nguồn: ' + DL.nguon, 50, y + 6, W - 100, 25, { dam: true, mau: '#0b4a4f' }) + 4; vietGoi(g, DL.trangThai + '.', 50, y, W - 100, 24, { mau: '#3d5a57' });
  }
  [0, 3, 1, 2].forEach((i, j) => nut(g, 40 + j * 236, 906, 228, 76, TR[i], () => { KQ.trang = i; ve(); }, { chon: tr === i, px: 24 }));
  nut(g, 990, 906, 270, 76, 'Làm lại bài này', () => moCa(c.id), { px: 28 }); nut(g, 1280, 906, 280, 76, 'Chọn bài khác', () => { S = null; dongKinh(); datTre(null); ve(); }, { px: 28 });
}

/* ---------- nhãn dụng cụ khi chĩa vào ---------- */
const nhanDC = bangChu(.42, .075, 840); nhanDC.m.visible = false; nhanDC.m.material.depthTest = false; nhanDC.m.material.transparent = true; nhanDC.m.renderOrder = 7; phong.add(nhanDC.m); let dangNhan = null;
function hienNhan(v) { if (v === dangNhan) return; dangNhan = v; nhanDC.m.visible = !!v; if (!v) return; const g = nhanDC.g; g.clearRect(0, 0, 840, 150); g.fillStyle = '#0b4a4f'; g.beginPath(); g.roundRect(0, 0, 840, 150, 40); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 64; chu(g, px, true); while (g.measureText(v.userData.nhan).width > 780) chu(g, --px, true); g.fillText(v.userData.nhan, 420, 78); nhanDC.moi(); v.getWorldPosition(_n); nhanDC.m.position.set(_n.x, (v.userData.dinh ?? _n.y + .08) + .1, _n.z); }

/* ---------- chĩa và chọn ---------- */
const ray = new THREE.Raycaster(), _m = new THREE.Matrix4(), _p = V(0, 0, 0), _f = V(0, 0, 0), DK = [0, 1].map(i => { const c = renderer.xr.getController(i); c.addEventListener('connected', e => { c.userData.src = e.data; }); c.addEventListener('disconnected', () => { c.userData.src = null; }); rig.add(c);
  const que = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#0b6b62' })); que.frustumCulled = false; c.add(que); c.add(new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .1, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: i ? '#c8553d' : '#2f7fb8', roughness: .5 })));
  const cham = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb300', depthTest: false })); cham.renderOrder = 8; cham.visible = false; phong.add(cham); return { c, que, cham, truoc: false }; });
function tim() { const hs = ray.intersectObjects([B.m, ...VUNG, ...(S?.buoc === 'kham' ? VUNG_TRE : []), ...(kinh.visible ? [barK.m] : [])], false)[0]; if (!hs) return null; const k = { diem: hs.point, xa: hs.distance, nut: -1 };
  if (hs.object === barK.m) { k.nutK = Math.min(NUT_K.length - 1, Math.floor(hs.uv.x * NUT_K.length)); k.co = true; } else if (hs.object === B.m) { const x = hs.uv.x * W, y = (1 - hs.uv.y) * H; k.nut = NUT.findIndex(n => n.fn && x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h); k.co = k.nut >= 0; } else if (hs.object.userData.vt) { k.vt = hs.object; k.co = true; k.tia = ray.ray.clone(); if (S.cho === 'tc6' && k.vt.userData.vt === 'bung') { k.veo = diemVeo(ray.ray); if (k.veo) k.diem = k.veo.P; } } else { k.vung = hs.object; k.co = S?.buoc === 'kham'; } return k; }
function bam(k) { if (!k || !k.co || k.vt) return; if (k.nutK != null) return nutKinh(k.nutK); if (k.vung) return lamViec(k.vung.userData.viec); if (k.nut >= 0) NUT[k.nut].fn(); }
const nutRa = taoNutThoat(() => thoatKinh(renderer, () => { location.href = './#osce'; }), .34, true); nutRa.m.position.set(.35, 2.3, -3.48); phong.add(nutRa.m); nutRa.que.forEach(l => phong.add(l));
/* ---------- khám trực tiếp trên trẻ: chạm, ấn giữ, véo da, khung phóng to ---------- */
// Mỗi việc khám là một chuỗi bước làm ngay trên người trẻ. k: 'bam' chạm rồi nhìn, 'giu' giữ cò đủ số giây (thời gian mô phỏng đã rút ngắn).
const TEN_VUNG = { dau: 'đầu, mặt, cổ', nguc: 'ngực', bung: 'bụng', canhTay: 'cánh tay, nách', tay: 'bàn tay', chan: 'bàn chân' };
const THAO_TAC = {
  nh4: [{ v: ['nguc', 'canhTay', 'tay'], k: 'bam', n: 'Gọi trẻ, chạm và lay nhẹ vào người trẻ, xem trẻ có thức và đáp ứng không', tay: 'cham' }],
  ho3: [{ v: ['nguc'], k: 'giu', giay: 3, n: 'Nhìn phần dưới lồng ngực khi trẻ hít vào, lúc trẻ nằm yên' }],
  ho4: [{ v: ['dau', 'nguc'], k: 'giu', giay: 3, n: 'Ghé sát trẻ, nghe tiếng thở khi trẻ hít vào, lúc trẻ nằm yên' }],
  tc3: [{ v: ['dau', 'nguc'], k: 'bam', n: 'Quan sát toàn trạng: li bì, khó đánh thức hay vật vã, kích thích' }],
  tc4: [{ v: ['dau'], k: 'bam', n: 'Nhìn hai mắt của trẻ' }],
  tc5: [{ v: ['dau'], k: 'giu', giay: 3, n: 'Đưa cốc và thìa nước đến miệng trẻ, quan sát trẻ uống' }],
  s0: [{ v: ['canhTay', 'nguc'], k: 'giu', giay: 3, n: 'Đặt nhiệt kế vào hõm nách, giữ cánh tay trẻ khép sát thân', tay: 'do' }],
  s3: [{ v: ['dau'], k: 'bam', o: 'Thóp', n: 'Sờ thóp khi trẻ không khóc', tay: 'cham' }, { v: ['dau'], k: 'giu', giay: 2, o: 'Cổ', n: 'Một tay đỡ lưng và vai, tay kia đỡ đầu, gập nhẹ đầu trẻ về phía ngực', tay: 'do' }],
  s7: [{ v: ['dau'], k: 'bam', n: 'Nhìn mũi của trẻ' }],
  s4: [{ v: ['nguc', 'bung'], k: 'bam', o: 'Da toàn thân', n: 'Nhìn da toàn thân tìm ban' }, { v: ['dau'], k: 'bam', o: 'Mắt, mũi', n: 'Nhìn mắt, mũi của trẻ' }],
  s5: [{ v: ['tay'], k: 'giu', giay: 3, o: 'Bàn tay, mạch quay', n: 'Sờ bàn tay, bắt mạch quay', tay: 'cham' }, { v: ['chan'], k: 'bam', o: 'Bàn chân', n: 'Sờ bàn chân xem ấm hay lạnh', tay: 'do' }, { v: ['nguc', 'bung', 'canhTay'], k: 'bam', o: 'Da', n: 'Nhìn da tìm chấm, nốt, mảng xuất huyết' }, { v: ['dau'], k: 'bam', o: 'Mũi, lợi', n: 'Nhìn mũi và lợi tìm chảy máu' }],
  s6: [{ v: ['tay'], k: 'bam', o: 'Bàn tay', n: 'Mở lòng bàn tay tìm phỏng nước', tay: 'do' }, { v: ['chan'], k: 'bam', o: 'Bàn chân, gối', n: 'Nhìn lòng bàn chân, gối tìm phỏng nước' }, { v: ['dau'], k: 'bam', o: 'Miệng', n: 'Nhìn trong miệng tìm vết loét' }],
  dd1: [{ v: ['chan'], k: 'giu', giay: 3, o: 'Bàn chân phải', n: 'Ấn nhẹ ngón trỏ lên mu bàn chân phải trong vài giây', tay: 'an' }, { v: ['chan'], k: 'giu', giay: 3, khac: true, o: 'Bàn chân trái', n: 'Ấn nhẹ ngón trỏ lên mu bàn chân trái trong vài giây', tay: 'an' }],
  dd2: [{ v: ['canhTay'], k: 'giu', giay: 2, n: 'Quấn thước MUAC quanh điểm giữa cánh tay, vừa khít, không siết', tay: 'do' }],
  tm1: [{ v: ['tay'], k: 'giu', giay: 2, n: 'Đỡ bàn tay trẻ mở ra từ phía bên, không bẻ ngửa các ngón, so với lòng bàn tay mình', tay: 'do' }],
  tm2: [{ v: ['dau'], k: 'giu', giay: 4, n: 'Kéo nhẹ mi dưới xuống, nhìn màu niêm mạc mắt' }],
  tc6: [{ v: ['bung'], k: 'veo' }],
};
const HD_VEO = 'Trẻ nằm ngửa, tay để hai bên, chân duỗi. Véo ở giữa rốn và thành bụng, dùng ngón cái và ngón trỏ, không dùng đầu ngón tay. Nếp gấp da nằm dọc theo thân trẻ, không nằm ngang. Nhấc tất cả lớp da và lớp dưới da, véo một giây rồi thả, nhìn nếp da mất rất chậm (trên 2 giây), chậm hay nhanh.';
const khungTre = new THREE.Group(), VUNG_TRE = []; giuong.add(khungTre);
for (const [vt, ben, x, y, z, w, h, d, rx] of [['dau', '', 0, 1.07, -.5, .2, .2, .22, .51], ['nguc', '', 0, .951, -.29, .2, .1, .13, .51], ['bung', '', 0, .84, -.165, .2, .1, .12, .51], ['canhTay', 'L', .15, .87, -.315, .1, .12, .15, .51], ['canhTay', 'R', -.155, .87, -.315, .1, .12, .15, .51], ['tay', 'L', .255, .75, -.165, .11, .09, .13, 0], ['tay', 'R', -.275, .75, -.175, .11, .09, .13, 0], ['chan', 'L', .18, .77, .31, .12, .14, .18, 0], ['chan', 'R', -.185, .775, .3, .12, .14, .18, 0]]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.rotation.x = rx; m.userData = { vt, ben, nhan: TEN_VUNG[vt][0].toUpperCase() + TEN_VUNG[vt].slice(1) }; khungTre.add(m); VUNG_TRE.push(m);
}
const tenVung = ds => ds.map(v => TEN_VUNG[v]).join(' hoặc ');

// khung phóng to: một máy quay phụ nhìn sát vùng đang khám, hình hiện trên khung cạnh giường
const RT = new THREE.WebGLRenderTarget(1024, 768, { samples: 4 }), camK = new THREE.PerspectiveCamera(34, 4 / 3, .02, 6), kinh = new THREE.Group(), chuK = bangChu(1, .1, 1088); let K = null, chuKCu = '', KH = null, nhipVe = 0; camK.layers.set(LOP);
{ const vien = new THREE.Mesh(new THREE.PlaneGeometry(1, .77), new THREE.MeshBasicMaterial({ color: '#0b4a4f' })), man = new THREE.Mesh(new THREE.PlaneGeometry(.96, .72), new THREE.MeshBasicMaterial({ map: RT.texture, toneMapped: false })); man.position.z = .002; chuK.m.position.set(0, .432, 0); kinh.add(vien, man, chuK.m); kinh.position.set(-.5, 1.66, -2.66); kinh.rotation.x = -.05; kinh.visible = false; phong.add(kinh); }
function chuKinh(s) { if (s === chuKCu) return; chuKCu = s; const g = chuK.g; g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, 1088, 109); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 50; chu(g, px, true); while (g.measureText(s).width > 1040 && px > 26) chu(g, --px, true); g.fillText(s, 544, 57); chuK.moi(); }
// mỗi bước khám có góc quay riêng (khamTre.js); người học chỉnh thêm gần, xa, xoay quanh vùng khám, bấm Đặt lại để về góc ban đầu
const KV0 = { az: 0, el: 0, he: 1 }, KV = { ...KV0 }, NUT_K = [['Gần', () => { KV.he = Math.max(.4, KV.he * .8); }], ['Xa', () => { KV.he = Math.min(2.2, KV.he * 1.25); }], ['◀ Xoay', () => { KV.az -= .4; }], ['Xoay ▶', () => { KV.az += .4; }], ['Lên', () => { KV.el = Math.min(1, KV.el + .25); }], ['Xuống', () => { KV.el = Math.max(-1, KV.el - .25); }], ['Đặt lại', () => { Object.assign(KV, KV0); }]];
const barK = bangChu(1, .1, 1360); barK.m.position.set(0, -.434, 0); kinh.add(barK.m); let nutKChi = -1;
function veBarK() { const g = barK.g, w = 1360 / NUT_K.length; g.fillStyle = '#0b4a4f'; g.fillRect(0, 0, 1360, 136); NUT_K.forEach(([ten], i) => { g.beginPath(); g.roundRect(i * w + 8, 12, w - 16, 112, 22); g.fillStyle = i === nutKChi ? '#ffe9a8' : '#ffffff'; g.fill(); g.fillStyle = '#10302f'; g.textAlign = 'center'; g.textBaseline = 'middle'; chu(g, 38, true); g.fillText(ten, i * w + w / 2, 70); }); barK.moi(); }
veBarK(); document.fonts?.ready.then(veBarK);
const _tam = V(0, 0, 0), _cam = V(0, 0, 0);
function datCamK(dt = 1) { if (!K || !KH) return; const g = KH.goc(K.id, K.b, KH.H?.id === K.id && KH.H.b === K.b ? KH.H.s : K.s), az = Math.atan2(g.huong.x, g.huong.z) + KV.az, el = Math.min(1.5, Math.max(-.2, Math.asin(g.huong.y) + KV.el)), r = Math.max(.12, g.xa * KV.he), c = Math.cos(el);
  if (KH.H?.id === K.id) K.s = KH.H.s || 0; khungTre.updateWorldMatrix(true, false); _tam.copy(g.tam); _cam.set(r * c * Math.sin(az), r * Math.sin(el), r * c * Math.cos(az)).add(_tam); khungTre.localToWorld(_tam); khungTre.localToWorld(_cam);
  const a = K.moi ? 1 : 1 - Math.exp(-dt * 5); K.moi = false; K.tam.lerp(_tam, a); camK.position.lerp(_cam, a); camK.lookAt(K.tam); camK.updateMatrixWorld(); KH.C.camQ.copy(camK.quaternion); }
function nutKinh(i) { NUT_K[i][1](); if (K && K.het > 0) K.het = Math.max(K.het, 10); }
function moKinh(id, b, chuThich) { if (K?.id !== id) Object.assign(KV, KV0); K = { id, b, s: 0, tam: K ? K.tam : V(0, 0, 0), het: 0, moi: !K, chot: null }; datCamK(); kinh.visible = true; nhipVe = 0; chuKinh(chuThich); }
function dongKinh() { K = null; kinh.visible = false; }
function chupKinh() { if (!kinh.visible || (renderer.xr.isPresenting && nhipVe++ % 2)) return; // trong kính chỉ vẽ lại cách một khung hình để giữ mượt
  const rt = renderer.getRenderTarget(), xr = renderer.xr.enabled; renderer.xr.enabled = false; renderer.setRenderTarget(RT); renderer.render(phong, camK); renderer.setRenderTarget(rt); renderer.xr.enabled = xr; }
// bước kế tiếp: bài có hướng dẫn thì chiếu mẫu thao tác và hiện vòng sáng ở chỗ cần khám, bài tự làm thì không
const daLam = id => S.lam[id] ??= new Set(), buocChua = id => Math.max(0, THAO_TAC[id].findIndex((_, i) => !daLam(id).has(i))), benKham = () => S.cho === 'dd1' ? (S.buocTT ? 'L' : 'R') : null;
const buocO = (id, u) => THAO_TAC[id].findIndex((b, i) => !daLam(id).has(i) && b.v.includes(u.vt) && (id !== 'dd1' || (i ? 'L' : 'R') === u.ben)); // bước chưa làm của một việc khám tại vùng vừa chạm
const viecO = vt => DL.viec.filter(v => THAO_TAC[v.id]?.some(b => b.v.includes(vt)) || (v.id === 'ho2' && (vt === 'nguc' || vt === 'bung')));
function chonCho(i) { S.chonO = false; S.buocTT = i; S.tin = null; KH.dung(); moKinh(S.cho, i, THAO_TAC[S.cho][i].o); chuanBi(); ve(); } // chọn chỗ khám: khung phóng to tới ngay chỗ đó
function chuanBi() { const id = S.cho; if (!id || S.chonO) return; if (id === 'tc6') { if (S.hd) moKinh(id, 0, 'Véo da bụng'); return; } if (!S.hd) return; KH.batDau(id, S.buocTT, { mau: true, hd: true, ben: benKham() }); moKinh(id, S.buocTT, ''); }
function toiGiuong() { camera.getWorldPosition(_p); if (_p.z < -.9 && _p.x < .3) return; if (renderer.xr.isPresenting) { camera.getWorldDirection(_f); xoay(-Math.atan2(-_f.x, -_f.z)); } else { nhin[0] = -.13; nhin[1] = -.24; } camera.updateMatrixWorld(); rig.updateMatrixWorld(true); camera.getWorldPosition(_p); const xr = renderer.xr.isPresenting; rig.position.x += (xr ? -.3 : -.05) - _p.x; rig.position.z += (xr ? -1.12 : -.62) - _p.z; } // đưa người khám tới sát giường

// bàn tay người khám dựng bằng Blender (mohinh/banTayNguoi.glb): mỗi đốt ngón là một nút, đổi tư thế bằng cách gập từng đốt
// tư thế: góc gập (rad) ba đốt của ngón cái, trỏ, giữa, nhẫn, út; MOC: điểm của bàn tay đặt vào chỗ khám
const TU_THE = { cham: [[.25, .15, .15], [.2, .25, .2], [.2, .25, .2], [.25, .3, .2], [.3, .3, .2]], do: [[.1, .15, .2], [.4, .45, .3], [.42, .5, .3], [.45, .5, .3], [.5, .5, .3]], an: [[.55, .5, .5], [.12, .1, .1], [1.25, 1.45, .9], [1.3, 1.5, .9], [1.3, 1.5, .9]], veoMo: [[.3, .15, .15], [.6, .55, .3], [1.25, 1.4, .9], [1.3, 1.45, .9], [1.3, 1.45, .9]], veo: [[.35, .1, .3], [1, .85, .3], [1.25, 1.4, .9], [1.3, 1.45, .9], [1.3, 1.45, .9]] }, MOC = { cham: 'dau3', do: 'long', an: 'dau2', veoMo: 'kep', veo: 'kep' };
const tayK = new THREE.Group(), NG = [], gocNg = [0, 1, 2, 3, 4].map(() => [0, 0, 0]), BT = { tuThe: null, P: V(0, 0, 0), n: V(0, 1, 0), g: V(0, 0, -1), gap: -1 }, TRUC_X = V(1, 0, 0); let banTay = null;
const choTay = new GLTFLoader().loadAsync('mohinh/banTayNguoi.glb').then(({ scene: g }) => { banTay = g; g.visible = false; g.scale.setScalar(.95); g.traverse(o => o.layers.enable(LOP)); phong.add(g); for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) { const o = g.getObjectByName(`ngon${f}${j}`); if (o) NG.push({ o, q0: o.quaternion.clone(), f, j }); } return true; }).catch(e => { console.warn('Không nạp được bàn tay', e); return false; });
const vongNen = new THREE.Mesh(new THREE.RingGeometry(.03, .036, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: .9 })), vongDay = new THREE.Mesh(new THREE.CircleGeometry(.03, 40), new THREE.MeshBasicMaterial({ color: '#ffb300', depthTest: false, transparent: true, opacity: .55 })); vongNen.renderOrder = vongDay.renderOrder = 6; tayK.add(vongNen, vongDay); tayK.visible = false; phong.add(tayK);
const _n = V(0, 0, 0), _q4 = new THREE.Quaternion(), LEN = V(0, 1, 0), _x = V(0, 0, 0), _z = V(0, 0, 0), _mh = new THREE.Matrix4();
function datTay(diem, phapTuyen, tuThe, huong = null) { // huong: hướng các ngón chĩa tới, mặc định là từ người khám vươn tới
  tayK.visible = true; tayK.position.copy(diem); camera.getWorldPosition(_p); tayK.lookAt(_p); BT.tuThe = tuThe; BT.P.copy(diem); BT.n.copy(phapTuyen).normalize(); if (BT.n.y < .45) { BT.n.y += .9; BT.n.normalize(); } if (huong) BT.g.copy(huong); else BT.g.copy(diem).sub(_p); BT.g.addScaledVector(BT.n, -BT.g.dot(BT.n)); if (BT.g.lengthSq() < 1e-6) BT.g.set(0, 0, -1); BT.g.normalize(); }
function capNhatTay(dt) { if (!banTay) return; const hien = tayK.visible && !!BT.tuThe; banTay.visible = hien; if (!hien) return; const T = TU_THE[BT.tuThe], a = Math.min(1, dt * 14);
  for (const x of NG) { const c = gocNg[x.f - 1]; c[x.j - 1] += (T[x.f - 1][x.j - 1] - c[x.j - 1]) * a; x.o.quaternion.copy(x.q0).multiply(_q4.setFromAxisAngle(TRUC_X, BT.gap * c[x.j - 1])); }
  _z.copy(BT.g).negate(); _x.crossVectors(BT.n, _z); _mh.makeBasis(_x, BT.n, _z); banTay.quaternion.setFromRotationMatrix(_mh); banTay.position.copy(BT.P); banTay.updateMatrixWorld(true);
  const m = MOC[BT.tuThe]; if (m === 'kep') { banTay.getObjectByName('dau1').getWorldPosition(_x); banTay.getObjectByName('dau2').getWorldPosition(_z); _x.add(_z).multiplyScalar(.5); } else banTay.getObjectByName(m).getWorldPosition(_x); banTay.position.add(_z.copy(BT.P).sub(_x)); }
let CX = null, tayTat = 0;
const loiKT = id => { S.loiKT[id] = (S.loiKT[id] || 0) + 1; };
function nhanTre(k, d) { // bóp cò (hoặc nhấn chuột) lên một vùng cơ thể trẻ: vùng nào trước cũng được
  if (S?.buoc !== 'kham' || CX || VEO.gd) return; const u = k.vt.userData; let i = -1;
  if (S.cho === 'tc6' && u.vt === 'bung') { if (k.veo) batDauVeo(k, d); return; }
  if (S.cho && S.cho !== 'tc6') i = buocO(S.cho, u);
  if (i < 0) { // chạm vùng khác với việc đang chọn: chuyển sang các việc khám làm được ở vùng này
    if (S.cho === 'dd1' && u.vt === 'chan') { S.tin = [true, 'Bàn chân này đã ấn, còn bàn chân bên kia.']; return ve(); }
    const ds = viecO(u.vt), con = ds.filter(v => !S.da[v.id]); if (con.length === 1 && THAO_TAC[con[0].id] && con[0].id !== 'tc6') { S.cho = con[0].id; S.nhomXem = con[0].nhom; i = buocO(S.cho, u); }
    if (i < 0) { S.cho = null; vach.visible = false; KH.dung(); dongKinh(); S.vung = u.vt; S.tin = null; return ve(); } }
  S.vung = null; S.chonO = false; S.buocTT = i; const b = THAO_TAC[S.cho][i];
  const id = S.cho; CX = { d, vt: k.vt, t: 0, b, can: KH.thoiGian(id, S.buocTT) }; const g = b.k === 'giu'; tayK.visible = g; tayK.position.copy(k.diem); camera.getWorldPosition(_p); tayK.lookAt(_p); tayTat = 0; BT.tuThe = null; vongNen.visible = vongDay.visible = g; vongDay.scale.setScalar(.01);
  KH.moiGoi(null); KH.batDau(id, S.buocTT, { hd: S.hd, ben: id === 'dd1' ? u.ben : null }); moKinh(id, S.buocTT, ''); S.tin = null; ve();
}
const KQ_PHONG = (i, co) => (co ? ['Lòng bàn tay có phỏng nước.', 'Lòng bàn chân có phỏng nước, gối không có.', 'Trong miệng có vết loét.'] : ['Lòng bàn tay không có phỏng nước.', 'Lòng bàn chân và gối không có phỏng nước.', 'Niêm mạc miệng không loét.'])[i];
// người học tự nhận định bình thường hay bất thường, có hình màu đối chiếu
const mucNhot = id => { const t = ketQua(id); return /rất nhợt/.test(t) ? 'ratNhot' : /nhợt/.test(t) ? 'nhot' : 'hong'; };
const NIEM = { tm1: { hong: '#e8968a', nhot: '#e9c0a8', ratNhot: '#efe2d2' }, tm2: { hong: '#d2585d', nhot: '#e2a39a', ratNhot: '#efdcd3' } };
function hinhMau(g, id, k, x, y) { // hình vẽ đối chiếu: lòng bàn tay hoặc niêm mạc mi dưới
  const m = NIEM[id][k], da = { hong: '#dba585', nhot: '#dcb798', ratNhot: '#e2cdb8' }[k]; g.save(); g.beginPath(); g.roundRect(x, y, 230, 150, 14); g.fillStyle = da; g.fill(); g.clip();
  if (id === 'tm2') { g.fillStyle = '#f7f4ef'; g.beginPath(); g.ellipse(x + 115, y + 62, 84, 38, 0, 0, 7); g.fill(); g.fillStyle = '#4a2f22'; g.beginPath(); g.arc(x + 115, y + 54, 30, 0, 7); g.fill(); g.fillStyle = '#0d0a09'; g.beginPath(); g.arc(x + 115, y + 54, 13, 0, 7); g.fill(); g.fillStyle = m; g.beginPath(); g.moveTo(x + 32, y + 72); g.quadraticCurveTo(x + 115, y + 112, x + 198, y + 72); g.quadraticCurveTo(x + 115, y + 162, x + 32, y + 72); g.fill(); if (k !== 'ratNhot') { g.strokeStyle = k === 'hong' ? '#8e1d2a' : '#c97f7c'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x + 62 + i * 13, y + 94 + 8 * Math.sin((i + .5) / 9 * Math.PI)); g.lineTo(x + 66 + i * 12.4, y + 104 + 10 * Math.sin((i + .5) / 9 * Math.PI)); g.stroke(); } } g.strokeStyle = 'rgba(90,40,30,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 115, y + 62, 84, 38, 0, Math.PI, 0); g.stroke(); }
  else { g.fillStyle = m; g.beginPath(); g.roundRect(x + 70, y + 66, 90, 100, 26); g.fill(); for (const [a, b, h] of [[72, 26, 70], [94, 12, 80], [116, 16, 80], [138, 32, 66]]) { g.beginPath(); g.roundRect(x + a, y + b, 19, h, 9); g.fill(); } g.beginPath(); g.save(); g.translate(x + 66, y + 118); g.rotate(-.75); g.roundRect(-14, -46, 22, 66, 11); g.fill(); g.restore(); g.strokeStyle = k === 'hong' ? '#b9604f' : k === 'nhot' ? '#c49a83' : '#d3c0ae'; g.lineWidth = 3; for (const [a, b, c, d] of [[84, 92, 148, 84], [80, 108, 142, 112]]) { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + 115, y + b + 14, x + c, y + d); g.stroke(); } }
  g.restore(); }
function veNhan(g) { const id = S.hoi, v = viec(id); dau(g, tenBai(), id === 'tm2' ? 'Niêm mạc mắt' : 'Lòng bàn tay'); let y = vietGoi(g, id === 'tm2' ? 'Niêm mạc mắt của trẻ thế nào?' : 'Lòng bàn tay của trẻ thế nào?', 50, 116, W - 100, 44, { dam: true, mau: '#0b4a4f' }) + 4; y = vietGoi(g, 'Nhìn khung phóng to rồi so với hình màu đối chiếu.', 50, y, W - 100, 30, { mau: '#3d5a57' }) + 14;
  v.nhan.forEach(([k, ten, mo]) => { nut(g, 50, y, W - 100, 184, '', () => chonNhan(k), { mau: k === 'hong' ? MAU.xanh : k === 'nhot' ? MAU.vang : MAU.hong, nen: k === 'hong' ? NEN.xanh : k === 'nhot' ? NEN.vang : NEN.hong }); hinhMau(g, id, k, 72, y + 17); vietGoi(g, ten, 340, y + 26, 1180, 40, { dam: true }); vietGoi(g, mo, 340, y + 82, 1180, 31, { mau: '#3d5a57' }); y += 198; });
  if (S.tin) vietGoi(g, S.tin[1], 480, 902, W - 540, 29, { dam: true, mau: '#8f1f3d' }); nut(g, 50, 890, 400, 84, 'Khám lại', () => { S.buoc = 'kham'; lamViec(id); }, { px: 36 }); }
function chonNhan(k) { const id = S.hoi, dung = mucNhot(id), ten = viec(id).nhan.find(x => x[0] === k)[1]; if (S.hd && k !== dung) { S.sai++; S.tin = [false, 'Chưa đúng. Nhìn lại màu trong khung phóng to và so với hình đối chiếu.']; return ve(); }
  S.nhan[id] = { chon: k, dung }; S.da[id] = S.hd ? ketQua(id) : `Bạn nhận định: ${id === 'tm2' ? 'niêm mạc mắt' : 'lòng bàn tay'} ${ten.split(':').pop().trim().toLowerCase()}.`; S.hoi = null; S.buoc = 'kham'; S.tin = [true, 'Đã ghi nhận định.']; KH.xong(); if (K) { K.chot = S.da[id]; K.het = 3; } ve(); }
function ketBuoc() { const id = S.cho; const tt0 = S.buocTT; daLam(id).add(tt0); CX = null; const het = daLam(id).size >= THAO_TAC[id].length; const chu = id === 's6' ? KQ_PHONG(tt0, KH.D.phong) : null; if (!het) { S.buocTT = buocChua(id); S.chonO = true; } tayTat = .2; const hoi = het && viec(id).nhan; KH.xong(!!hoi); if (chu) { S.tin = [true, chu]; if (K) { K.chot = chu; K.het = 0; } } if (hoi) { S.cho = null; S.hoi = id; S.tin = null; S.buoc = 'nhan'; return ve(); }
  if (het) { S.da[id] = ketQua(id); noi(loiMe(S.da[id])); S.cho = null; S.tin = [true, chu ? chu + ' Đã khám đủ.' : 'Đã khám xong. Kết quả ghi ở bảng.']; if (K) { K.chot = S.da[id].length > 70 ? viec(id).ten : S.da[id]; K.het = 6; } } ve(); }
function nhaTre() { if (VEO.gd === 'giu') return thaVeo(); if (!CX) return; if (CX.b.k === 'giu') { loiKT(S.cho); S.tin = [false, 'Thả tay quá sớm. Giữ cò đến khi vòng tròn đầy rồi mới thả.']; } if (CX.b.k === 'bam') return; CX = null; tayTat = .2; KH.dung(); if (S.hd) chuanBi(); else dongKinh(); ve(); }

// véo da bụng: vị trí, hướng nếp véo, thời gian giữ do người học tự làm; nếp da mất nhanh hay chậm theo ca
const VEO = { gd: null, t: 0 }, DA = new THREE.MeshStandardMaterial({ color: '#e8b796', roughness: .8 }), nepDa = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), DA), vach = new THREE.Group(), vachM = new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: .9 });
{ const que = new THREE.Mesh(new THREE.BoxGeometry(.06, .0015, .004), vachM); que.renderOrder = 6; vach.add(que); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(.007, 12, 8), vachM); c.position.set(0, .004, s * .02); c.renderOrder = 6; vach.add(c); } vach.visible = nepDa.visible = false; for (const o of [vach, nepDa]) o.traverse(x => x.layers.enable(LOP)); phong.add(vach, nepDa); }
const thanTre = () => { let t = null; BE?.be.traverse(o => { if (o.isSkinnedMesh && /body/.test(o.material.name)) t = o; }); return t; };
let MB = null, gocMay = Math.PI / 2; const ray2 = new THREE.Raycaster(), _a = V(0, 0, 0), _b = V(0, 0, 0), _mt = new THREE.Matrix4();
function matBung() { // mặt da bụng quanh rốn, dò một lần trên lưới thân của trẻ
  khungTre.updateMatrixWorld(true); const k = khungTre.scale.x, q = giuong.getWorldQuaternion(new THREE.Quaternion()), u = V(0, .49, -.87).normalize().applyQuaternion(q), l = V(1, 0, 0).applyQuaternion(q), n = V(0, .87, .49).normalize().applyQuaternion(q), ron = khungTre.localToWorld(V(0, .815, -.243)), than = thanTre();
  const doSau = a => { if (!than) return null; ray2.set(ron.clone().addScaledVector(l, a).addScaledVector(n, .3), n.clone().negate()); const h = ray2.intersectObject(than, false)[0]; return h ? .3 - h.distance : null; };
  let h0 = doSau(0), h1 = doSau(.05 * k); if (h0 == null || h0 < .02 * k || h0 > .16 * k) h0 = .08 * k; if (h1 == null || h1 > h0 || h0 - h1 > .04 * k) h1 = h0 - .012 * k; MB = { P: ron.addScaledVector(n, h0), u, l, n, k, cong: (h0 - h1) / (.05 * k) ** 2 };
}
function diemVeo(r) { // tia chĩa cắt mặt da bụng ở đâu
  if (!MB) return null; const mau = r.direction.dot(MB.n); if (mau > -.05) return null; const t = _a.copy(MB.P).sub(r.origin).dot(MB.n) / mau; if (t < 0) return null; const X = r.origin.clone().addScaledVector(r.direction, t), a = _a.copy(X).sub(MB.P).dot(MB.l), b = _a.copy(X).sub(MB.P).dot(MB.u), k = MB.k; if (Math.abs(a) > .1 * k || Math.abs(b) > .09 * k) return null; return { a, b, P: X.addScaledVector(MB.n, -MB.cong * a * a) }; }
function huongVeo(d) { // hướng nếp gấp da: trong kính lấy theo cổ tay (ngón cái và ngón trỏ nằm hai bên nếp gấp), trên máy tính xoay bằng lăn chuột hoặc phím Q, E
  const f = V(0, 0, 0); if (d?.c) { d.c.getWorldQuaternion(_q4); let t = _a.set(0, 1, 0).applyQuaternion(_q4); t.addScaledVector(MB.n, -t.dot(MB.n)); if (t.lengthSq() < .04) { t.set(0, 0, -1).applyQuaternion(_q4); t.addScaledVector(MB.n, -t.dot(MB.n)); } f.crossVectors(MB.n, t).normalize(); } else f.copy(MB.u).multiplyScalar(Math.cos(gocMay)).addScaledVector(MB.l, Math.sin(gocMay)); return f; }
const datHe = (o, P, f) => { _b.crossVectors(f, MB.n); _mt.makeBasis(f, MB.n, _b); o.quaternion.setFromRotationMatrix(_mt); o.position.copy(P); };
const viTriDung = v => { const k = MB.k, a = Math.abs(v.a); return a >= .02 * k && a <= .07 * k && Math.abs(v.b) <= .045 * k; }, huongDung = f => Math.abs(f.dot(MB.u)) >= .866;
const huongTay = (f, P) => { camera.getWorldPosition(_p); return _a.copy(P).sub(_p).dot(f) < 0 ? f.clone().negate() : f; }; // các ngón chĩa dọc theo nếp véo, phía xa người khám
function xemVeo(v, d) { if (VEO.gd === 'giu' || VEO.gd === 'tha') return; vach.visible = !!v; if (!v) return; const f = huongVeo(d); datHe(vach, v.P, f); datTay(_n.copy(v.P).addScaledVector(MB.n, .025), MB.n, 'veoMo', huongTay(f, v.P)); vongNen.visible = vongDay.visible = false; tayTat = 1.2; vachM.color.set(!S.hd ? '#ffffff' : viTriDung(v) && huongDung(f) ? '#1fbf5a' : '#ff8a1f'); }
function batDauVeo(k, d) { const f = huongVeo(d), v = k.veo; Object.assign(VEO, { gd: 'giu', t: 0, d, v, f, loi: [] }); vach.visible = false; nepDa.visible = true; datHe(nepDa, v.P, f); nepDa.scale.set(.02 * MB.k, .0005, .0055 * MB.k); DA.color.set('#e8b796').lerp(_mauTai, BE.muc.tai * .5); datTay(v.P, MB.n, 'veo', huongTay(f, v.P)); vongNen.visible = vongDay.visible = false; tayTat = 0; moKinh('tc6', 0, 'Véo da bụng'); S.tin = null; ve(); }
const _mauTai = new THREE.Color('#d9c7b4');
function thaVeo() { const k = ketQua('tc6'), v = VEO.v; if (!viTriDung(v)) VEO.loi.push('Vị trí véo chưa đúng: véo ở giữa rốn và thành bụng.'); if (!huongDung(VEO.f)) VEO.loi.push('Hướng nếp véo chưa đúng: nếp gấp da phải nằm dọc theo thân trẻ, không nằm ngang.'); if (VEO.t < .9) VEO.loi.push('Véo chưa đủ một giây đã thả.'); VEO.dung = /rất chậm/.test(k) ? 'rc' : /mất chậm/.test(k) ? 'c' : 'n'; VEO.D = { rc: 3, c: 1.2, n: .18 }[VEO.dung]; VEO.giu = VEO.t; VEO.t = 0; VEO.gd = 'tha'; tayTat = .15; }
const TEN_VEO = { rc: 'mất rất chậm (trên 2 giây)', c: 'mất chậm', n: 'mất nhanh' };
function chonVeo(x) { if (S.hd && x !== VEO.dung) { S.sai++; S.tin = [false, 'Chưa đúng. Hãy véo lại và đếm thời gian nếp da mất từ lúc thả tay.']; return ve(); } if (VEO.loi.length) loiKT('tc6'); S.veo = { chon: x, dung: VEO.dung, loi: VEO.loi.slice() }; S.da.tc6 = S.hd ? ketQua('tc6') : `Bạn nhận định: nếp véo da ${TEN_VEO[x]}.`; S.cho = null; S.buoc = 'kham'; S.tin = [true, 'Đã ghi kết quả véo da.']; VEO.gd = null; nepDa.visible = false; if (K) K.het = 3; ve(); }
function veoLai() { VEO.gd = null; nepDa.visible = false; S.buoc = 'kham'; S.cho = 'tc6'; S.buocTT = 0; S.tin = null; ve(); }
function veVeo(g) {
  dau(g, tenBai(), 'Véo da bụng'); let y = 120;
  if (S.hd && VEO.loi.length) { y = vietGoi(g, 'Thao tác véo da chưa đúng', 50, y, W - 100, 44, { dam: true, mau: '#8f1f3d' }) + 14; for (const s of VEO.loi) y = vietGoi(g, '• ' + s, 60, y, W - 120, 34, { mau: '#8f1f3d' }) + 10; hop(g, 50, y + 20, W - 100, caoGoi(g, HD_VEO, W - 160, 30) + 40, '#fff6e0', '#d9a521'); vietGoi(g, HD_VEO, 80, y + 40, W - 160, 30, { mau: '#5a4300' }); nut(g, 1090, 890, 470, 84, 'Véo lại', () => { loiKT('tc6'); veoLai(); }, { px: 40, chon: true }); return; }
  y = vietGoi(g, 'Sau khi thả tay, nếp véo da mất thế nào?', 50, y, W - 100, 44, { dam: true, mau: '#0b4a4f' }) + 8; y = vietGoi(g, S.hd ? `Bạn giữ ${so(VEO.giu)} giây. Vị trí và hướng nếp véo đúng.` : 'Chọn theo điều bạn quan sát được. Chưa chắc thì véo lại.', 50, y, W - 100, 32, { mau: '#3d5a57' }) + 30;
  for (const [x, ten, m] of [['rc', 'Mất rất chậm (trên 2 giây)', 'hong'], ['c', 'Mất chậm', 'vang'], ['n', 'Mất nhanh', 'xanh']]) { nut(g, 50, y, W - 100, 110, ten, () => chonVeo(x), { px: 42, trai: true, mau: MAU[m], nen: NEN[m] }); y += 126; }
  if (S.tin) vietGoi(g, S.tin[1], 50, y + 10, W - 100, 32, { dam: true, mau: '#8f1f3d' });
  nut(g, 50, 890, 400, 84, 'Véo lại', veoLai, { px: 36 });
}
function capNhatKham(dt) { // gọi mỗi khung hình
  if (CX) { CX.t += dt; vongDay.scale.setScalar(Math.max(.01, Math.min(1, CX.t / CX.can))); if (CX.t >= CX.can) ketBuoc(); }
  if (KH && S?.buoc === 'kham' && S.cho && !S.chonO && S.hd && S.cho !== 'tc6' && !CX && !KH.H) chuanBi(); // bước trước rút tay xong thì chiếu mẫu bước sau
  const mau = KH?.H?.mau, bk = mau && KH.H.k; if (KH) KH.moiGoi(mau && S?.buoc === 'kham' ? bk.moc : null, dh.elapsedTime, camera.getWorldQuaternion(_q4)); if (K) { if (K.chot) chuKinh(K.chot); else if (KH?.H && KH.loi) chuKinh((mau ? 'Xem mẫu: ' : '') + KH.loi); }
  tiengTho(KH?.nghe && !mau ? (pha < .5 ? Math.sin(pha * 2 * Math.PI) : .55 * Math.sin((pha - .5) * 2 * Math.PI)) : 0); datCamK(dt);
  if (VEO.gd === 'giu') { VEO.t += dt; const r = Math.min(1, VEO.t / .22), k = MB.k; nepDa.scale.set(.02 * k, .0005 + .018 * k * r, .0055 * k); BT.P.copy(VEO.v.P).addScaledVector(MB.n, .009 * k * r); if (S.hd) chuKinh(`Đang véo: ${so(VEO.t)} giây`); }
  else if (VEO.gd === 'tha') { VEO.t += dt; const h = Math.max(0, 1 - VEO.t / VEO.D), k = MB.k; nepDa.scale.set(.02 * k, .0005 + .018 * k * h * h, .0055 * k * (1 + .5 * (1 - h))); if (S.hd) chuKinh(h > 0 ? `Đã thả: ${so(VEO.t)} giây` : 'Nếp da đã mất'); if (VEO.t > VEO.D + .7) { VEO.gd = 'hoi'; nepDa.visible = false; S.buoc = 'veo'; S.tin = null; ve(); } }
  if (tayTat > 0 && !CX && VEO.gd !== 'giu') { tayTat -= dt; if (tayTat <= 0) tayK.visible = false; }
  capNhatTay(dt);
  if (K && K.het > 0 && !CX && !VEO.gd) { K.het -= dt; if (K.het <= 0) dongKinh(); }
}
/* ---------- đi lại trong phòng ---------- */
const VAT = [[-1.2, .4, -2.6, -1.6], [.62, 1.28, -2.22, -1.68], [1.2, 2.6, -3.5, -2.65], [2.0, 2.6, -1.85, .75], [-2.6, -2.2, -1.9, -.8]], TRON = [[-1.6, .25, .62], [-.95, -2.98, .34], [.62, -3.14, .36], [1.75, -2.38, .34]], GAN = .22;
function giuTrong(p) {
  for (const [x0, x1, z0, z1] of VAT) if (p.x > x0 - GAN && p.x < x1 + GAN && p.z > z0 - GAN && p.z < z1 + GAN) { const d = [p.x - (x0 - GAN), (x1 + GAN) - p.x, p.z - (z0 - GAN), (z1 + GAN) - p.z], i = d.indexOf(Math.min(...d)); if (i === 0) p.x = x0 - GAN; else if (i === 1) p.x = x1 + GAN; else if (i === 2) p.z = z0 - GAN; else p.z = z1 + GAN; }
  for (const [x, z, r] of TRON) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { p.x = x + dx / d * r; p.z = z + dz / d * r; } }
  p.x = Math.min(2.3, Math.max(-2.3, p.x)); p.z = Math.min(1.6, Math.max(-3.2, p.z)); }
function di(ax, ay, dt) { camera.getWorldPosition(_p); camera.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() < 1e-6) return; _f.normalize(); const v = 1.3 * dt, x0 = _p.x, z0 = _p.z; _p.x += (-_f.x * ay - _f.z * ax) * v; _p.z += (-_f.z * ay + _f.x * ax) * v; giuTrong(_p); rig.position.x += _p.x - x0; rig.position.z += _p.z - z0; }
function xoay(a) { camera.getWorldPosition(_p); const dx = rig.position.x - _p.x, dz = rig.position.z - _p.z, c = Math.cos(a), s = Math.sin(a); rig.position.x = _p.x + dx * c + dz * s; rig.position.z = _p.z - dx * s + dz * c; rig.rotation.y += a; }
const PHIM = new Set(); addEventListener('keydown', e => PHIM.add(e.code)); addEventListener('keyup', e => PHIM.delete(e.code)); addEventListener('blur', () => PHIM.clear());
let KEO = null; // bảng đang được nắm kéo
function datBang(o, p) { o.position.set(Math.min(2.45, Math.max(-2.45, p.x)), Math.min(2.5, Math.max(.7, p.y)), Math.min(1.7, Math.max(-3.35, p.z))); camera.getWorldPosition(_p); o.lookAt(_p); }
addEventListener('keydown', e => { if (e.code !== 'KeyB' && e.code !== 'KeyK') return; const o = e.code === 'KeyB' ? B.m : kinh; camera.getWorldPosition(_p); camera.getWorldDirection(_f); datBang(o, _n.copy(_p).addScaledVector(_f, 1.15)); }); // máy tính: B gọi bảng, K gọi khung phóng to ra trước mặt
function docTay(dt) { let chi = -1, vung = null, veo = null, veoD = null, chiK = -1; nutRa.capNhat(DK.map(d => ({ src: d.c.userData.src, tro: d.c })));
  for (const d of DK) { const src = d.c.userData.src, gp = src?.gamepad; d.c.visible = !!src; d.cham.visible = false; if (!gp) { d.truoc = false; continue; } const b = src.handedness === 'left' ? 'L' : 'R', v = (gp.buttons[0]?.value || 0) > .5;
    _m.identity().extractRotation(d.c.matrixWorld); ray.ray.origin.setFromMatrixPosition(d.c.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(_m); const k = tim(); d.que.scale.z = k ? k.xa : 2.5; if (k) { d.cham.visible = true; d.cham.position.copy(k.diem); if (k.nut >= 0) chi = k.nut; if (k.nutK != null) chiK = k.nutK; if (k.vung || k.vt) vung = k.vung || k.vt; if (k.veo && !veo) { veo = k.veo; veoD = d; } }
    if (v && !d.truoc && !nutRa.nuot[b] && k && k.co) { gp.hapticActuators?.[0]?.pulse?.(.5, 30); k.vt ? nhanTre(k, d) : bam(k); } if (!v && d.truoc && (CX?.d === d || (VEO.gd === 'giu' && VEO.d === d))) nhaTre(); d.truoc = v; const cx = gp.axes[2] || 0, cy = gp.axes[3] || 0, nam = (gp.buttons[1]?.value || 0) > .5;
    if (nam && !d.namTruoc && !KEO) { const h = ray.intersectObjects(kinh.visible ? [B.m, ...kinh.children] : [B.m], false)[0]; if (h) { const o = h.object === B.m ? B.m : kinh; KEO = { d, o, xa: h.distance, lech: o.position.clone().sub(h.point) }; gp.hapticActuators?.[0]?.pulse?.(.4, 30); } } if (!nam && KEO?.d === d) KEO = null; d.namTruoc = nam;
    if (KEO?.d === d) { KEO.xa = Math.min(3.5, Math.max(.45, KEO.xa - cy * dt * 1.2)); datBang(KEO.o, _n.copy(ray.ray.origin).addScaledVector(ray.ray.direction, KEO.xa).add(KEO.lech)); } // đang kéo: cần gạt lên xuống để đưa bảng ra xa, lại gần
    else if (b === 'L') { if (Math.hypot(cx, cy) > .2) di(cx, cy, dt); } else { if (Math.abs(cx) > .7 && !d.daXoay) { xoay(-Math.sign(cx) * Math.PI / 6); d.daXoay = true; } else if (Math.abs(cx) < .3) d.daXoay = false; if (Math.abs(cy) > .6 && Math.abs(cx) < .4) rig.position.y = Math.min(.35, Math.max(-.45, rig.position.y - cy * .004)); } }
  hienNhan(vung); xemVeo(veo, veoD); if (chiK !== nutKChi) { nutKChi = chiK; veBarK(); } if (chi !== chiVao) { chiVao = chi; ve(); } }
let keo = null, daKeo = false; const nhin = [-.06, -.25], chuot = new THREE.Vector2();
const tiaChuot = e => { chuot.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(chuot, camera); return tim(); };
let giuChuot = false;
canvas.addEventListener('pointerdown', e => { if (!renderer.xr.isPresenting) { const k = tiaChuot(e); if (k?.vt) { giuChuot = true; keo = null; nhanTre(k, 'chuot'); return; } } keo = [e.clientX, e.clientY]; daKeo = false; });
addEventListener('wheel', e => { if (S?.cho === 'tc6') gocMay += Math.sign(e.deltaY) * Math.PI / 12; }, { passive: true }); addEventListener('keydown', e => { if (S?.cho === 'tc6' && (e.code === 'KeyQ' || e.code === 'KeyE')) gocMay += (e.code === 'KeyQ' ? -1 : 1) * Math.PI / 12; });
canvas.addEventListener('pointermove', e => { if (renderer.xr.isPresenting) return; if (keo && (daKeo || Math.hypot(e.clientX - keo[0], e.clientY - keo[1]) > 6)) { daKeo = true; nhin[1] -= (e.clientX - keo[0]) * .003; nhin[0] = Math.min(.9, Math.max(-.9, nhin[0] - (e.clientY - keo[1]) * .003)); keo = [e.clientX, e.clientY]; return; } const k = tiaChuot(e), i = k && k.nut >= 0 ? k.nut : -1; canvas.style.cursor = k && k.co ? 'pointer' : 'grab'; hienNhan(k?.vung || k?.vt || null); xemVeo(k?.veo || null, null); { const ck = k?.nutK ?? -1; if (ck !== nutKChi) { nutKChi = ck; veBarK(); } } if (i !== chiVao) { chiVao = i; ve(); } });
canvas.addEventListener('pointerup', e => { if (giuChuot) { giuChuot = false; nhaTre(); return; } if (!daKeo && !renderer.xr.isPresenting && keo) bam(tiaChuot(e)); keo = null; });

/* ---------- vòng lặp ---------- */
const dh = new THREE.Clock(); let giayVe = -1;
function buoc(dt) {
  if (renderer.xr.isPresenting) docTay(dt); else { camera.rotation.set(nhin[0], nhin[1], 0, 'YXZ'); const ax = (PHIM.has('KeyD') || PHIM.has('ArrowRight') ? 1 : 0) - (PHIM.has('KeyA') || PHIM.has('ArrowLeft') ? 1 : 0), ay = (PHIM.has('KeyS') || PHIM.has('ArrowDown') ? 1 : 0) - (PHIM.has('KeyW') || PHIM.has('ArrowUp') ? 1 : 0); if ((ax || ay) && document.body.classList.contains('chay')) di(ax, ay, dt); }
  if (BE) { KH?.traXuong(); const m = BE.muc, kh = S?.c.bieuHien?.quayKhoc || 0; m.quayKhoc += ((KH?.H && S?.cho !== 'tc3' ? Math.min(kh, .25) : kh) - m.quayKhoc) * Math.min(1, dt * 3); // đang khám thì trẻ được giữ yên hơn
    pha = (pha + dt * (S?.c.tho || 28) / 60) % 1; BE.chay(dt, pha, S?.c.bieuHien?.rut ? 1.25 : 1); KH?.capNhat(dt, pha); }
  capNhatKham(dt);
  if (nhanDC.m.visible) { camera.getWorldPosition(_p); nhanDC.m.lookAt(_p); }
  const d = S?.buoc === 'dem' ? S.dem : null; if (d?.chay) { d.t += dt; if (d.t >= 60) { d.t = 60; d.chay = false; d.xong = true; ve(); } else if (Math.ceil(d.t) !== giayVe) { giayVe = Math.ceil(d.t); ve(); } }
  nutRa.m.visible = renderer.xr.isPresenting;
}
renderer.setAnimationLoop(() => { buoc(Math.min(.05, dh.getDelta())); chupKinh(); renderer.render(phong, camera); });

/* ---------- vào bài ---------- */
const batDau = () => { moTieng(); document.body.classList.add('chay'); };
$('may').onclick = batDau;
$('kinh').onclick = async () => { batDau(); try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(.5); await renderer.xr.setSession(s); camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); rig.position.set(0, 0, .35); s.addEventListener('end', () => { camera.position.set(0, 1.6, .35); rig.position.set(0, 0, 0); coDan(); }); } catch (e) { $('kinh').textContent = 'Không vào được kính'; } };
if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { $('kinh').disabled = !ok; $('kinh').textContent = ok ? 'Vào kính VR' : 'Không thấy kính VR'; }).catch(() => { $('kinh').textContent = 'Không thấy kính VR'; }); else $('kinh').textContent = 'Không thấy kính VR';
ve(); document.fonts?.ready.then(ve);
Promise.all([fetch('ca/imci.json').then(r => r.json()), sanSang]).then(([d]) => { DL = d; ve(); if (Q.get('bai')) moCa(Q.get('bai')); }).catch(e => { const g = B.g; dau(g, 'Phòng khám Nhi · IMCI', ''); vietGoi(g, 'Không đọc được dữ liệu: ' + e.message, 40, 140, W - 80, 40, { mau: '#a5301f' }); B.moi(); });
window.imci = { chup: chupKinh, toiGiuong, THREE, renderer, phong, camera, rig, B, VUNG, giuong, me, nhin, get S() { return S; }, get NUT() { return NUT; }, get DL() { return DL; }, get BE() { return BE; }, moCa, ve, cham, bam, lamViec, tim, ray, di, xoay, datTre, THAO_TAC, VUNG_TRE, VEO, nhanTre, nhaTre, kinh, camK, get MB() { return MB; }, get CX() { return CX; }, khungTre, buoc, BT, KV, nutKinh, barK, TU_THE, get banTay() { return banTay; }, get KH() { return KH; }, get K() { return K; }, datGoc(g) { gocMay = g; } };
