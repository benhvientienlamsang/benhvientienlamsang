// Bài chạy thử: đi hết 29 bước bằng tay cầm giả lập. Dùng khi kiểm tra trên máy: (await import('./kimLuonMau.js')).chay()
export function chay(tuy = {}) {
  const k = window.kl, { THREE, tay, c, TAY, DS, theoMa, CHO, DT } = k, V = (x, y, z) => new THREE.Vector3(x, y, z), nk = [];
  k.renderer.setAnimationLoop(null);
  const T = TAY[k.ben], buoc = (n = 1, dt = .1) => { for (let i = 0; i < n; i++) k.buoc(dt); }, noi = ma => k.chonHang({ k: ma }), lay = (b, d) => k.layVat(b, typeof d === 'string' ? (theoMa[d] || CHO[d] || { ma: d }) : d);
  const toi = (b, P) => { tay[b].p.copy(P); }, dung = (b, P) => { if (P) toi(b, P); k.dungVat(b); }, cho = ma => CHO[ma].o.getWorldPosition(V()).add(V(0, ma === 'sacNhon' ? .13 : .2, 0)), xa = V(0, 1.3, .1);
  const huongKim = (b, goc) => { const s = k.tren(T, tay[b].p), n = s.n.clone(), a = T.a.clone().negate(), h = a.multiplyScalar(Math.cos(goc * Math.PI / 180)).addScaledVector(n, -Math.sin(goc * Math.PI / 180)); tay[b].q.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(0, 0, 0), h, n)); return h; };
  const ghi = s => nk.push(s + ' -> ' + k.goiY()[0]);
  // A
  lay('R', 'gel'); for (const m of ['chao', 'tenMo', 'khop', 'diUng', 'chongDong', 'ngat', 'giaiThich', 'dauThat']) noi(m); ghi('A1-4');
  for (const d of DS) if (d.mo) { d.daXem = true; c.xem.add(d.ma); }
  const tui = DS.find(d => d.loai === 'tui' && d.dung === !tuy.saiDich); lay('R', tui); dung('R', k.MOC); lay('R', 'dayTruyen'); lay('R', 'bopBau'); ghi('A6 treo');
  toi('R', k.viTriKhoa()); tay.R.y = -1; for (let i = 0; i < 400 && !c.duoiKhi; i++) buoc(); tay.R.y = 1; for (let i = 0; i < 100 && DT.khoa > 0; i++) buoc(); tay.R.y = 0; buoc(); ghi('A6 duoi khi');
  // B
  lay('R', 'gang'); lay('R', 'garo'); const tM = .05, uM = T.uV(tM); dung('R', k.matDa(T, tM - .3, 0, .01)); ghi('B8');
  if (!tuy.khongSat) { lay('R', 'bong1'); toi('R', k.matDa(T, tM, uM, .002)); buoc(55); dung('R', cho('layNhiem')); buoc(55); } ghi('B9');
  lay('R', 'holder'); noi('baoDam'); toi('L', k.matDa(T, tM + .25, 0, .02)); tay.L.co = 1; toi('R', k.matDa(T, tM, uM, .012)); huongKim('R', 20); buoc(2); toi('R', k.matDa(T, tM, uM, -.003)); buoc(3); ghi('B10 dam, trung=' + c.mau.trung);
  tay.L.co = 0; buoc();
  const ongs = (tuy.thuTu || ['citrat', 'huyetThanh', 'edta']).map(l => DS.find(d => d.loai === 'ong' && d.chat === l && d.han !== k.HAN_HET));
  ongs.forEach((o, i) => { lay('L', o); dung('L', V(0, 0, theoMa.holder.o.ong + .05).applyQuaternion(tay.R.q).add(tay.R.p)); buoc(30); if (i === 0 && !tuy.quenGaro) k.layVat('L', { ma: 'thaoGaro', tayNB: T.s }); lay('L', o); k.thaVat('L'); });
  lay('L', 'gac1'); dung('L', k.matDa(T, tM, uM, .004)); toi('R', k.matDa(T, tM, uM, .03)); buoc(2); ghi('B13 rut, xong=' + c.mau.xong);
  dung('R', cho('sacNhon')); toi('R', xa); ghi('B14');
  for (const o of ongs) { lay('R', o); for (let i = 0; i < 8; i++) { tay.R.q.setFromAxisAngle(V(1, 0, 0), i % 2 ? Math.PI / 2 : -Math.PI / 2); buoc(2, .2); } tay.R.q.identity(); lay('L', tuy.nhanSai ? 'nhanSai' : 'nhanDung'); dung('L', tay.R.p); k.thaVat('L'); k.thaVat('R'); } ghi('B15');
  if (T.garo) k.layVat('L', { ma: 'thaoGaro', tayNB: T.s });
  // C
  lay('R', 'layNhiem'); lay('R', 'gel'); lay('R', 'gang'); const tK = .45, uK = T.uV(tK); lay('R', 'garo'); dung('R', k.matDa(T, tK - .3, 0, .01)); lay('R', 'bong2'); toi('R', k.matDa(T, tK, uK, .002)); buoc(55); dung('R', cho('layNhiem')); buoc(55); ghi('C18');
  lay('R', 'kl20'); noi('baoDam'); toi('L', k.matDa(T, tK + .2, 0, .02)); tay.L.co = 1; toi('R', k.matDa(T, tK, uK, .012)); huongKim('R', 20); buoc(2); toi('R', k.matDa(T, tK, uK, -.003)); buoc(3); ghi('C19 dam, trung=' + c.kl.trung);
  const h = huongKim('R', 8); tay.R.p.addScaledVector(h, .0015); buoc(2); tay.R.y = -1; for (let i = 0; i < 60 && c.kl.luon < 1; i++) buoc(); tay.R.y = 0; ghi('C20 luon=' + c.kl.luon);
  tay.L.co = 0; buoc(); k.layVat('L', { ma: 'thaoGaro', tayNB: T.s }); toi('L', k.matDa(T, tK - .12, uK, .002)); tay.L.co = 1; buoc(2); tay.R.p.addScaledVector(h, -.04); buoc(3); tay.L.co = 0; ghi('C21 rut nong, xong=' + c.kl.xong + ', an=' + c.kl.anChan);
  dung('R', cho('sacNhon')); if (c.choHaiLan) noi('haiLanDung'); const K = T.kimLuon;
  lay('R', 'nutChan'); dung('R', K.dauNoi); lay('R', 'bomNaCl'); dung('R', K.dauNoi); tay.R.y = -.5; for (let i = 0; i < 200 && c.kl.bom < 3.6; i++) buoc(); tay.R.y = 0; dung('R', cho('layNhiem')); ghi('C22 bom=' + c.kl.bom.toFixed(1));
  lay('R', 'bangTrong'); dung('R', k.matDa(T, K.t, K.u, .003)); lay('R', 'but'); dung('R', theoMa.bangTrong.o.getWorldPosition(V())); k.thaVat('R'); ghi('C23');
  // D
  lay('R', 'bong3'); toi('R', K.dauNoi); buoc(30); dung('R', cho('layNhiem')); buoc(40); lay('R', 'dauDay'); dung('R', K.dauNoi); ghi('D24 noi=' + c.tr.noi);
  toi('R', k.viTriKhoa()); const dich = k.GIOT_PHUT * (tuy.tocDo || 1); tay.R.y = -.5; for (let i = 0; i < 2000 && DT.chay < dich; i++) buoc(1, .02); tay.R.y = 0; tay.R.nutA = true; buoc(); ghi('D25 chot ' + c.tr.tocDo?.toFixed(1));
  toi('R', xa); noi('camGiac'); lay('R', 'mayDo'); dung('R', T.W); k.thaVat('R'); noi('danDu'); noi('nhacLai'); lay('R', 'chuong'); dung('R', T.W); buoc(100); ghi('D27');
  // E
  lay('R', ongs[0]); dung('R', theoMa.hopMau.o.getWorldPosition(V())); lay('R', 'layNhiem'); lay('R', 'gel'); noi('hoSo'); for (const m of ['gioMau', 'viTri', 'dich', 'tocDo', 'gioTruyen', 'tinhTrang']) noi('hs:' + m); noi('ky'); ghi('E29');
  k.nopBai(); const d = k.tt.diem; return { tong: d.tong, dat: d.dat, nang: d.nang, thieu: d.D.filter(x => x[2] < x[3]).map(x => `${x[0]}:${x[2]}/${x[3]}`), gy: d.gy, nk, so: k.so, nhatKy: c.nhatKy };
}
// Bài thử các lỗi nặng N3, N6, N7, N8, N10, N11: (await import('./kimLuonMau.js')).chayLoi()
export function chayLoi() {
  const k = window.kl, { THREE, tay, c, TAY, DS, theoMa, CHO, DT } = k, V = (x, y, z) => new THREE.Vector3(x, y, z); k.renderer.setAnimationLoop(null);
  const T = TAY[k.ben], buoc = (n = 1, dt = .1) => { for (let i = 0; i < n; i++) k.buoc(dt); }, lay = (b, d) => k.layVat(b, typeof d === 'string' ? (theoMa[d] || CHO[d] || { ma: d }) : d), toi = (b, P) => { tay[b].p.copy(P); }, dung = (b, P) => { if (P) toi(b, P); k.dungVat(b); }, cho = ma => CHO[ma].o.getWorldPosition(V()).add(V(0, ma === 'sacNhon' ? .13 : .2, 0)), xa = V(0, 1.3, .1);
  const huongKim = (b, goc) => { const s = k.tren(T, tay[b].p), n = s.n.clone(), h = T.a.clone().negate().multiplyScalar(Math.cos(goc * Math.PI / 180)).addScaledVector(n, -Math.sin(goc * Math.PI / 180)); tay[b].q.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(0, 0, 0), h, n)); return h; };
  const sat = (bong, t) => { lay('R', bong); toi('R', k.matDa(T, t, T.uV(t), .002)); buoc(55); dung('R', cho('layNhiem')); buoc(55); }, dam = (t, lech = 0) => { toi('R', k.matDa(T, t, T.uV(t) + lech, .012)); huongKim('R', 20); buoc(2); toi('R', k.matDa(T, t, T.uV(t) + lech, -.003)); buoc(3); }, rut = t => { toi('R', k.matDa(T, t, T.uV(t), .03)); buoc(2); };
  lay('R', 'gel'); k.chonHang({ k: 'tenMo' }); k.chonHang({ k: 'khop' }); k.so = 10; lay('R', 'gang');
  lay('R', DS.find(d => d.loai === 'tui' && d.dung)); dung('R', k.MOC); lay('R', 'dayTruyen'); lay('R', 'bopBau');                       // không đuổi khí
  lay('R', 'garo'); dung('R', k.matDa(T, -.25, 0, .01)); sat('bong1', .05); lay('R', 'holder'); dam(.05, .012); rut(.05); const hong = c.mau.hong;
  dam(.05); const o1 = DS.find(d => d.loai === 'ong' && d.chat === 'citrat'), o2 = DS.find(d => d.loai === 'ong' && d.chat === 'edta' && d.han !== k.HAN_HET);   // N6: dùng lại kim
  lay('L', o1); dung('L', V(0, 0, theoMa.holder.o.ong + .05).applyQuaternion(tay.R.q).add(tay.R.p)); buoc(30); k.layVat('L', { ma: 'thaoGaro', tayNB: T.s }); lay('L', o1); k.thaVat('L'); rut(.05);
  toi('R', xa); lay('L', 'napKim'); dung('L', tay.R.p); k.thaVat('R');                                                                 // N8: đậy nắp hai tay
  lay('R', o1); dung('R', o2.o.getWorldPosition(V())); k.thaVat('R');                                                                 // N10: đổ máu sang ống khác
  lay('R', 'garo'); dung('R', k.matDa(T, .15, 0, .01)); sat('bong2', .45); lay('R', 'kl20'); dam(.45); tay.R.y = -1; for (let i = 0; i < 60 && (theoMa.kl20.luon || 0) < .4; i++) buoc(1, .05); tay.R.y = 1; buoc(2); // N7
  tay.R.y = -1; for (let i = 0; i < 80 && c.kl.luon < 1; i++) buoc(); tay.R.y = 0; k.layVat('L', { ma: 'thaoGaro', tayNB: T.s }); tay.R.p.addScaledVector(T.a, .04); buoc(3); dung('R', cho('sacNhon')); const K = T.kimLuon;
  lay('R', 'nutChan'); dung('R', K.dauNoi); lay('R', 'dauDay'); dung('R', K.dauNoi); toi('R', k.viTriKhoa()); tay.R.y = -1; buoc(5); tay.R.y = 0;   // N3: mở khi còn khí
  sat('bong3', .05); lay('R', 'bomTiem'); dam(.05); rut(.05);                                                                          // N11: lấy máu tay đang truyền, phía trên
  return { hongLanDau: hong, nang: [...c.nang].sort(), nk: c.nhatKy.filter(x => /LỖI/.test(x)) };
}
