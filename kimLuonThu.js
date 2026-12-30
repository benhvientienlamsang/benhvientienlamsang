// Bài thử cầm nắm: tay cầm giả lập có rung 1,5 mm, 72 hình/giây, buông tay giữa chừng rồi nắm lại.
// Chạy: (await import('./kimLuonThu.js')).chayNam({ hat: 1, tran: false })
export function chayNam({ hat = 1, tran = false, rung = .003 } = {}) {
  const k = window.kl, { THREE, tay, c, TAY, theoMa, CHO, DT } = k, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), log = {}, dt = 1 / 72; k.renderer.setAnimationLoop(null); const T = TAY[k.ben];
  for (const b of 'RL') Object.assign(tay[b], { gia: true, tran, co: 0, nam: 0, chum: tran ? V() : null, huong: V(0, 0, -1), goc: V() });
  let rn = hat * 7919; const rnd = () => { rn = (rn * 16807) % 2147483647; return rn / 2147483647 - .5; }, goc = { R: V(.2, 1.3, .1), L: V(-.2, 1.3, .1) };
  // tay trần: goc là chỗ chụm ngón, đầu dụng cụ ở phía trước
  const zc = b => { const d = tay[b].cam; return tran && d && !d.ao ? k.theCam(d).zc : 0; };
  const buoc = (n = 1) => { for (let i = 0; i < n; i++) { for (const b of 'RL') { const o = tay[b], P = goc[b].clone().add(V(rnd(), rnd(), rnd()).multiplyScalar(rung)); o.huong = V(0, 0, -1).applyQuaternion(o.q); if (tran) { o.chum.copy(P); o.p.copy(P).addScaledVector(o.huong, zc(b)); o.goc = P; } else { o.p.copy(P); o.goc = P.clone().addScaledVector(o.huong, -.07); } } k.buoc(dt); } };
  const di = (b, P, n = 36) => { const a = goc[b].clone(), z = P.clone().addScaledVector(V(0, 0, -1).applyQuaternion(tay[b].q), -zc(b)); for (let i = 1; i <= n; i++) { goc[b].lerpVectors(a, z, i / n); buoc(); } }, dich = (b, v, n = 36) => { const a = goc[b].clone(), z = a.clone().add(v); for (let i = 1; i <= n; i++) { goc[b].lerpVectors(a, z, i / n); buoc(); } };
  const nam = b => { tay[b].co = 1; tay[b].nam = 1; buoc(3); }, tha = b => { tay[b].co = 0; tay[b].nam = 0; buoc(15); }, nhat = (b, d) => { if (typeof d === 'string') d = theoMa[d]; tha(b); di(b, k.viTri(d)); nam(b); return tay[b].cam === d; }, can = (ten, v) => { log[ten] = v; };
  const huong = (b, g) => { const n = k.tren(T, k.matDa(T, .05, 0, 0)).n.clone(), r = g * Math.PI / 180, h = T.a.clone().negate().multiplyScalar(Math.cos(r)).addScaledVector(n, -Math.sin(r)); tay[b].q.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), h, n)); };
  const thung = ma => CHO[ma].o.localToWorld(V(0, CHO[ma].o.mieng[1] + .05, 0)), da = (t, x = 0, cao = 0) => k.matDa(T, t, T.uV(t) + x, cao), zcua = d => V(0, 0, 1).applyQuaternion(d.o.quaternion), nghi = b => di(b, V(b === 'R' ? .3 : -.1, 1.35, .15));
  k.chonHang({ k: 'tenMo' }); k.chonHang({ k: 'khop' }); k.so = 10; k.layVat('R', CHO.gel); k.layVat('R', CHO.gang);
  // garô: thả ra ở cánh tay là buộc
  can('cầm garô', nhat('R', 'garo')); di('R', k.matDa(T, -.25, 0, .01)); tha('R'); can('thả garô thì buộc', !!T.garo);
  can('cầm bông', nhat('R', 'bong1')); di('R', da(.05, 0, .003)); buoc(450); di('R', thung('layNhiem')); tha('R'); can('bông vào thùng', c.kt.rac.dung === 1 && c.kt.rac.sai === 0); nghi('R'); buoc(400); can('sát khuẩn đủ', T.sat.giay >= 30 && T.sat.kho >= 30 && !T.sat.cham);
  // bơm tiêm: đặt xuống bàn, nhặt lại
  const d = theoMa.bomTiem; can('cầm bơm tiêm', nhat('R', d)); di('R', k.xe.localToWorld(V(.05, .16, .13))); tha('R'); buoc(20); const L = k.xe.worldToLocal(d.o.getWorldPosition(V())); can('đặt xuống mặt xe', d.cam == null && Math.abs(L.x - .05) < .03 && L.y > .1 && L.y < .13 && d.o.parent === k.xe); can('nhặt lại', nhat('R', d));
  k.chonHang({ k: 'baoDam' }); huong('R', 20); di('R', da(.05, .003, .02)); di('R', da(.05, .003, -.004), 24); buoc(20); can('vào tĩnh mạch', c.mau.trung && !!d.ghim); const p0 = d.o.position.clone(); tha('R'); nghi('R'); buoc(300); can('buông 4 giây, kim lệch (mm)', +(d.o.position.distanceTo(p0) * 1000).toFixed(2)); can('kim còn cố định', !!d.ghim && d.cam == null && c.mau.trung);
  const pit = () => d.o.localToWorld(V(0, 0, d.o.pit((d.ml || 0) / 10))); di('L', pit()); nam('L'); can('tay trái nắm pít tông', tay.L.cam?.ma === 'pit'); dich('L', zcua(d).multiplyScalar(.055), 260); can('máu rút được (ml)', +d.ml.toFixed(1)); can('kéo quá mạnh', c.mau.keoManh); tha('L'); nghi('L');
  k.thaoGaro(T); nhat('L', 'gac1'); di('L', da(.05, 0, .004)); tha('L'); can('gạc nằm trên da', theoMa.gac1.gan?.kieu === 'da'); nghi('L');
  can('nắm lại kim', nhat('R', d)); buoc(72); can('cầm 1 giây chưa tuột', !!d.ghim); dich('R', zcua(d).multiplyScalar(.05).add(V(0, .05, 0)), 40); buoc(10); can('rút kim ra, lấy máu xong', !d.ghim && c.mau.xong && d.cam === 'R');
  // chuyển máu qua ống bỏ qua; bỏ kim
  d.ml = 0; di('R', thung('sacNhon')); tha('R'); can('kim vào hộp sắc nhọn', c.mau.boKim === true); nghi('R');
  // kim luồn
  k.layVat('R', CHO.layNhiem); k.layVat('R', CHO.gel); k.layVat('R', CHO.gang); nhat('R', 'garo'); di('R', k.matDa(T, .15, 0, .01)); tha('R'); nhat('R', 'bong2'); di('R', da(.45, 0, .003)); buoc(450); di('R', thung('layNhiem')); tha('R'); nghi('R'); buoc(400);
  const e = theoMa.kl20; can('cầm kim luồn', nhat('R', e)); k.chonHang({ k: 'baoDam' }); huong('R', 22); di('R', da(.45, -.004, .02)); di('R', da(.45, -.004, -.004), 24); buoc(20); can('kim luồn thấy máu', c.kl.trung && !!e.ghim); huong('R', 10); buoc(40); can('hạ góc', c.kl.trung); tha('R'); nghi('R'); buoc(200); can('buông tay, kim luồn còn nguyên', !!e.ghim && c.kl.trung && !c.kl.hong);
  di('L', e.o.localToWorld(V(0, .004, .034))); nam('L'); can('nắm cánh ống nhựa', tay.L.cam?.ma === 'pit'); dich('L', zcua(e).multiplyScalar(-.05), 200); can('luồn hết', c.kl.luon >= 1); tha('L'); k.thaoGaro(T); di('L', da(.33, 0, .01)); tay.L.co = 1; tay.L.nam = 1; buoc(5);
  can('nắm lại nòng', nhat('R', e)); dich('R', zcua(e).multiplyScalar(.05), 40); can('rút nòng, ống nhựa ở lại', c.kl.xong && !!T.kimLuon && e.loai === 'nong'); can('ấn chặn', c.kl.anChan); tha('L'); nghi('L'); di('R', thung('sacNhon')); tha('R'); can('nòng vào hộp sắc nhọn', c.kl.boNong === true);
  const K = T.kimLuon; nhat('R', 'nutChan'); di('R', K.dauNoi); tha('R'); can('nút chặn', c.kl.nut); const f = theoMa.bomNaCl; nhat('R', f); di('R', K.dauNoi); tha('R'); nghi('R'); buoc(100); can('bơm rửa gắn yên', f.gan?.kieu === 'bom'); di('L', f.o.localToWorld(V(0, 0, f.o.pit(f.ml / 5 * .62)))); nam('L'); dich('L', zcua(f).multiplyScalar(-.03), 200); can('đã bơm (ml)', +c.kl.bom.toFixed(1)); tha('L'); nhat('R', f); di('R', thung('layNhiem')); tha('R');
  nhat('R', 'bangTrong'); di('R', k.matDa(T, K.t, K.u, .01)); tha('R'); can('băng dán', c.kl.bang); nhat('R', 'but'); di('R', theoMa.bangTrong.o.getWorldPosition(V())); tha('R'); can('ghi ngày giờ', c.kl.ghi);
  k.chonHang({ k: 'chao' }); k.nopBai(); can('lỗi nặng', [...c.nang]); return log;
}
