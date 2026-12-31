// Hướng dẫn nút tay cầm Meta Quest 3S (Touch Plus), dùng chung cho VR khâu và VR nội soi: một bảng trong kính (nút đang bấm sáng lên, kiểm tra tay trái và tay phải) và hình ở màn hình vào.
// Vị trí nút lấy theo mô hình meta-quest-touch-plus của WebXR Input Profiles. Chỉ số nút: 0 cò, 1 nút bên, 3 bấm cần, 4 X hoặc A, 5 Y hoặc B.
import * as THREE from 'three';
export const MAU_TAY = { L: '#2f7fb8', R: '#c8553d' }, TEN_TAY = { L: 'TRÁI', R: 'PHẢI' };
export const NUT_KHAU = { ten: 'Tay cầm Quest 3S: khâu vết thương', dong: 'Giữ nút Y 1 giây: mở hoặc đóng bảng này. Nút đỏ THOÁT trên vách tường: bóp cò hai lần',
  L: { co: 'Bóp hàm nhíp: lấy gói chỉ, giữ đuôi chỉ, gắp và kéo kim', ben: 'Cùng cò: NẮM nhíp. Buông cả hai: đặt nhíp xuống', can: 'Xoay camera cận. Bấm cần: về góc ban đầu', duoi: 'Không dùng', tren: 'Bấm: trả các bảng về chỗ. Giữ 1 giây: bảng này' },
  R: { co: 'Bóp: ngậm kìm, kẹp chỉ, bơm, khép kéo. Thả: mở kìm, mở kéo', ben: 'Cùng cò: NẮM dụng cụ. Buông cả hai: đặt xuống', can: 'Trái, phải: kiểu khâu. Lên, xuống: độ cao bàn. Bấm: bỏ qua chuẩn bị', duoi: 'Không dùng', tren: 'Giữ hơn 1 giây: làm lại từ đầu (thoát kính)' } };
export const NUT_NOISOI = { ten: 'Tay cầm Quest 3S: cắt ruột thừa nội soi', dong: 'Bấm nút Y: mở hoặc đóng bảng này. Nút đỏ THOÁT trên vách tường: bóp cò hai lần',
  L: { co: 'Đưa kẹp vào bụng, kẹp và nhả mô', ben: 'Giữ để đổi thế tay', can: 'Lên, xuống: camera gần, xa. Trái, phải: xoay ống kính. Bấm: tắt, bật hướng dẫn', duoi: 'Tự cầm camera, hoặc trả cho người phụ', tren: 'Mở hoặc đóng bảng này' },
  R: { co: 'Đưa dụng cụ đốt vào bụng', ben: 'Giữ để đổi thế tay. Giữ và gạt cần: độ cao bàn mổ', can: 'Dịch khung hình camera. Bấm: đặt lại camera', duoi: 'GIỮ để ĐỐT mạc treo, thả để ngừng', tren: 'Giữ hơn 1 giây: làm lại từ đầu' } };
const MA = ['co', 'ben', 'can', 'duoi', 'tren'], F = 'BVP,BVPV,"Segoe UI",sans-serif', chu = (g, px, dam) => { g.font = `${dam ? 700 : 500} ${px}px ${F}`; };
const ten = (b, m) => ({ co: 'Cò (ngón trỏ)', ben: 'Nút bên (ngón giữa)', can: 'Cần gạt', duoi: b === 'L' ? 'Nút X' : 'Nút A', tren: b === 'L' ? 'Nút Y' : 'Nút B' })[m];
const oTron = (g, x, y, r, nen, vien) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = nen; g.fill(); if (vien) { g.strokeStyle = vien; g.lineWidth = 4; g.stroke(); } };

/* một tay cầm và danh sách nút, vẽ trong ô 780 x 640. bam: tập mã nút đang bấm */
export function veTay(g, x0, y0, b, nhan, bam = new Set()) {
  const k = b === 'R' ? 1 : -1, cx = 145, cy = 270, u = 4.6, X = mm => cx + k * mm * u, Y = mm => cy + (mm + 24) * u, sang = m => bam.has(m); g.save(); g.translate(x0, y0);
  g.fillStyle = '#17262a'; g.beginPath(); g.roundRect(0, 0, 768, 640, 22); g.fill(); g.fillStyle = MAU_TAY[b]; g.beginPath(); g.roundRect(0, 0, 768, 66, [22, 22, 0, 0]); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; chu(g, 40, 1); g.fillText('TAY ' + TEN_TAY[b], 384, 35);
  // cò và nút bên nằm phía các ngón tay: tay phải ở bên trái tay cầm, tay trái ngược lại
  g.save(); g.translate(X(-12), Y(-51)); g.rotate(-k * .25); g.fillStyle = sang('co') ? '#ffd45e' : '#6d7f84'; g.beginPath(); g.roundRect(-44, -34, 88, 74, 30); g.fill(); g.restore();
  g.save(); g.translate(X(3), Y(24)); g.rotate(-k * .1); g.fillStyle = '#d9dfe0'; g.beginPath(); g.roundRect(-50, -120, 100, 290, 48); g.fill(); g.fillStyle = sang('ben') ? '#ffd45e' : '#6d7f84'; g.beginPath(); g.roundRect(k > 0 ? -68 : 38, -62, 30, 104, 14); g.fill(); g.restore();
  oTron(g, X(-2), Y(-24), 118, '#eef1f1', '#aab6b8'); oTron(g, X(11), Y(-31), 39, sang('can') ? '#ffd45e' : '#2b3639', '#8a989b'); oTron(g, X(-3), Y(-13), 25, sang('duoi') ? '#ffd45e' : '#2b3639'); oTron(g, X(-16), Y(-26), 25, sang('tren') ? '#ffd45e' : '#2b3639');
  chu(g, 30, 1); for (const [m, x, y] of [['duoi', -3, -13], ['tren', -16, -26]]) { g.fillStyle = sang(m) ? '#0b2d32' : '#fff'; g.fillText(ten(b, m).at(-1), X(x), Y(y) + 2); }
  chu(g, 28, 1); for (const [i, x, y] of [[1, -12, -56], [2, -15, 20], [3, 11, -31]]) { oTron(g, X(x), Y(y), 19, '#fff'); g.fillStyle = '#0b2d32'; g.fillText(i, X(x), Y(y) + 2); }
  g.textAlign = 'left'; let y = 104; MA.forEach((m, i) => { const s = sang(m), dong = []; chu(g, 29); let d = ''; for (const w of nhan[m].split(' ')) { if (g.measureText(d + w).width > 410) { dong.push(d); d = ''; } d += w + ' '; } dong.push(d); const cao = 36 + dong.length * 33;
    if (s) { g.fillStyle = '#ffd45e'; g.beginPath(); g.roundRect(286, y - 22, 474, cao + 8, 10); g.fill(); } oTron(g, 312, y, 20, s ? '#0b2d32' : MAU_TAY[b]); g.fillStyle = '#fff'; g.textAlign = 'center'; chu(g, 27, 1); g.fillText(i < 3 ? i + 1 : ten(b, m).at(-1), 312, y + 2); g.textAlign = 'left'; g.fillStyle = s ? '#0b2d32' : '#ffd45e'; chu(g, 31, 1); g.fillText(ten(b, m), 344, y + 1); g.fillStyle = s ? '#0b2d32' : '#eef5f4'; chu(g, 29); dong.forEach((t, j) => g.fillText(t, 344, y + 35 + j * 33)); y += cao + 15; });
  g.restore(); g.textBaseline = 'alphabetic';
}
export function veTrang(cha, ND) { // hình ở màn hình vào, mỗi tay một ảnh
  for (const b of ['L', 'R']) { const c = document.createElement('canvas'); c.width = 768; c.height = 640; c.style.cssText = 'position:static;width:100%;height:auto;display:block;touch-action:auto;margin-bottom:10px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Tay ${TEN_TAY[b].toLowerCase()}. ` + MA.map(m => `${ten(b, m)}: ${ND[b][m]}`).join('. ')); cha.append(c); const ve = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 768, 640); veTay(g, 0, 0, b, ND[b]); }; ve(); document.fonts?.ready.then(ve); }
}
export function taoBangTay(ND, rong = 1.15) { // bảng trong kính. ds: [{ src, c }] với c là vật thể tay cầm
  const W = 1600, H = 860, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rong, rong * H / W), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.visible = false; let cu = '', xong = 0; const nhan = { L: false, R: false }, a = new THREE.Vector3(), bv = new THREE.Vector3();
  const ve = (bam, nguoc) => { g.fillStyle = '#0b1517'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#ffd45e'; chu(g, 48, 1); g.fillText(ND.ten, W / 2, 62); veTay(g, 24, 92, 'L', ND.L, bam.L); veTay(g, 808, 92, 'R', ND.R, bam.R); g.textAlign = 'center'; chu(g, 40, 1);
    if (nguoc) { g.fillStyle = '#ff8d7a'; g.fillText('Có vẻ bạn đang cầm ngược hai tay cầm: tay cầm có nút X, Y phải ở tay trái.', W / 2, 806); }
    else if (o.kiem) { g.fillStyle = '#fff'; g.fillText(`Kiểm tra tay: bóp cò tay TRÁI ${nhan.L ? '(đã nhận)' : '(chưa)'}, rồi bóp cò tay PHẢI ${nhan.R ? '(đã nhận)' : '(chưa)'}`, W / 2, 806); }
    else { g.fillStyle = '#9fb8b5'; g.fillText(ND.dong, W / 2, 806); } t.needsUpdate = true; };
  const o = { m, kiem: false, nhan,
    batDau() { nhan.L = nhan.R = false; xong = 0; cu = ''; o.kiem = m.visible = true; }, doi() { o.kiem = false; cu = ''; m.visible = !m.visible; },
    capNhat(dt, ds, camera) { if (!m.visible) return; const bam = { L: new Set(), R: new Set() }, x = {}; for (const { src, c } of ds) { const b = src?.handedness === 'left' ? 'L' : src?.handedness === 'right' ? 'R' : null, gp = src?.gamepad; if (!b || !gp) continue; const v = i => (gp.buttons[i]?.value || 0) > .5; if (v(0)) bam[b].add('co'); if (v(1)) bam[b].add('ben'); if (v(3) || Math.abs(gp.axes[2] || 0) > .4 || Math.abs(gp.axes[3] || 0) > .4) bam[b].add('can'); if (v(4)) bam[b].add('duoi'); if (v(5)) bam[b].add('tren'); x[b] = camera.worldToLocal(c.getWorldPosition(b === 'L' ? a : bv)).x; if (v(0)) nhan[b] = true; }
      const nguoc = x.L != null && x.R != null && x.L > x.R + .08; if (o.kiem && nhan.L && nhan.R && !nguoc && (xong += dt) > 1.2) { o.kiem = m.visible = false; return; }
      const moi = [...bam.L, '|', ...bam.R, nguoc, nhan.L, nhan.R, o.kiem].join(); if (moi !== cu) { cu = moi; ve(bam, nguoc); } } };
  return o;
}
