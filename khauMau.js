// Bài làm mẫu tự chạy: máy làm theo đường chuẩn. Dùng để xem trên máy tính và để kiểm tra. kb: a = quy trình đủ với ba kiểu cơ bản; b = mũi vùi và đệm nửa vùi; c = khâu trong da; d = khâu vắt.
export function taoMau(nk, kb = 'a') {
  const { THREE, mm, RK, tay, vt } = nk, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DO = Math.PI / 180, R = tay.R, L = tay.L, hang = [], X = V(1), Y = V(0, 1), Z = V(0, 0, 1), am = v => v.clone().negate(), D = vt.dai * mm;
  const tu = (s, g, dau) => { let t = 0, st; return dt => { if (!t) st = dau?.(); t += dt; g(Math.min(1, t / s), st); return t >= s; }; };
  const diToi = (o, s, dich, q) => tu(s, (u, st) => { const e = u * u * (3 - 2 * u); o.p.lerpVectors(st.p, typeof dich === 'function' ? dich() : dich, e); if (q) o.q.slerpQuaternions(st.q, q, e); }, () => ({ p: o.p.clone(), q: o.q.clone() }));
  const diToi_ = (o, s, dich) => { let f; return dt => (f ??= diToi(o, s, dich()))(dt); }, toi = (g, toiDa = 8) => { let t = 0; return dt => (t += dt, g(dt) || t > toiDa); }, mot = g => () => (g(), true), cho = s => tu(s, () => { }), I = new THREE.Quaternion();
  const lay = ma => hang.push(tu(.3, () => { R.co = 0; }), diToi(R, .8, () => nk.KHAY.find(k => k.ma === ma).p.clone(), I), tu(.25, () => { R.co = 1; }), tu(.2, () => { R.co = 0; }));
  const layChi = i => hang.push(tu(.2, () => { L.co = 0; }), diToi(L, .8, () => nk.GOI[i].p.clone()), tu(.25, () => { L.co = 1; }), tu(.2, () => { L.co = 0; }), diToi(L, .5, V(-40 * mm, 30 * mm, 30 * mm)));
  function chuanBi() { // cầm máu, gây tê, rửa, thăm dò, lấy dị vật, cắt lọc
    lay('gac'); hang.push(diToi(R, .8, V(0, 3 * mm, 0)), toi(() => nk.xl.gd >= 1, 12));
    lay('te'); for (const [sx, sz] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) hang.push(diToi(R, .7, () => V(sx * (nk.he(sz * D * .45) + 3 * mm), .8 * mm, sz * D * .45)), tu(1, () => { R.co = 1; }), tu(.2, () => { R.co = 0; }), diToi(R, .3, () => R.p.clone().setY(12 * mm)));
    lay('rua'); hang.push(diToi(R, .8, V(6 * mm, 32 * mm, 0)), toi(() => { R.co = 1; R.p.z = D * .7 * Math.cos(performance.now() / 300); return nk.xl.gd >= 3; }, 16), mot(() => { R.co = 0; }));
    hang.push(diToi(L, .9, V(0, 8 * mm, 0)), diToi(L, .5, V(0, -3 * mm, 0)), cho(1)); for (const r of nk.RAC) hang.push(diToi(L, .6, () => r.o.position.clone()), tu(.25, () => { L.co = 1; }), tu(.15, () => { L.co = 0; }));
    hang.push(diToi(L, .5, V(-40 * mm, 30 * mm, 30 * mm))); if (nk.DAP.length) { lay('keo'); for (const d of nk.DAP) hang.push(diToi(R, .6, () => d.o.position.clone().setY(1 * mm)), tu(.25, () => { R.co = 1; }), tu(.15, () => { R.co = 0; })); }
  }
  // một lượt kim: quay kim quanh tâm C trong mặt phẳng (u, v) từ góc a0 tới a1 (độ). rut: 'xoay' rút tiếp theo chiều cong, 'nang' nhấc thẳng lên
  function luot(Cf, u, v, a0, a1, rut = 'xoay') { // Cf: tâm quay, tính lúc bắt đầu lượt vì mép vết thương đã dịch sau các mũi trước
    let C = typeof Cf === 'function' ? null : Cf; const B = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, u.clone().cross(v))), n = u.clone().cross(v), q = a => B.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Z, a)), tam = a => C.clone().sub(V(0, RK, 0).applyQuaternion(q(a)));
    let bo = false; const mang = diToi_(R, .7, () => V(26 * mm, 32 * mm, C.z)); hang.push(mot(() => { C ??= Cf(); bo = !nk.camKim; }), dt => bo || mang(dt), tu(.6, () => { R.co = 0; }));      // đang cầm kim thì mang sang bên phải rồi thả, để kẹp lại ở thế chuẩn
    hang.push(diToi(R, .9, () => V().setFromMatrixPosition(nk.N), I), tu(.3, () => { R.co = 1; }), diToi(R, .8, () => tam(a0 * DO).add(V(0, 34 * mm, 0)), q(a0 * DO)), diToi(R, .8, () => tam(a0 * DO), q(a0 * DO)));
    hang.push(tu(Math.max(1.2, Math.abs(a1 - a0) / 55), k => { const a = (a0 + (a1 - a0) * k) * DO; R.p.copy(tam(a)); R.q.copy(q(a)); }), tu(.4, () => { R.co = 0; }), diToi(R, .8, () => nk.diemKim(-65 * DO)), tu(.3, () => { R.co = 1; }));
    if (rut === 'xoay') hang.push(tu(2.4, (k, st) => { const r = new THREE.Quaternion().setFromAxisAngle(n, Math.sign(a1 - a0) * 150 * DO * k); R.p.copy(st.p).sub(C).applyQuaternion(r).add(C); R.q.copy(r).multiply(st.q); }, () => ({ p: R.p.clone(), q: R.q.clone() })));
    else hang.push(tu(1.2, (k, st) => { R.p.copy(st.p).add(V(0, 40 * mm * k, 0)); }, () => ({ p: R.p.clone() })));
  }
  const cy0 = Math.max(2, 10.5 - vt.day), qua = (z, cy = cy0, nguoc = false) => luot(V(0, cy * mm, z), nguoc ? am(X) : X, Y, 205, -40);                                   // lượt qua cả hai mép
  const xw = (z, d) => nk.vach(z, d * mm);
  const vachDung = (s, z, dSau, dNong) => { const h = (dSau - dNong) / 2 * mm, d = Math.sqrt(RK * RK - h * h), a = Math.atan2(h, d) / DO; luot(() => V(s * (xw(z, (dSau + dNong) / 2) - d), -(dSau + dNong) / 2 * mm, z), s > 0 ? am(X) : X, s > 0 ? Y : am(Y), a + 12, -a - 12, 'nang'); }; // bên phải: sâu lên nông; bên trái: nông xuống sâu
  const vachNgang = (s, z1, sau = 1.2) => { const d = 6.9 * mm, h = Math.sqrt(RK * RK - d * d), a = Math.atan2(h, d) / DO; luot(() => V(s * (xw(z1 + h, sau) - d), -sau * mm, z1 + h), s > 0 ? am(X) : X, Z, a + 12, -a - 12, 'nang'); return z1 + 2 * h; };
  const keo = (ben, con) => { const h = V(-.8 * ben, .6, 0).normalize(); hang.push(toi(dt => { R.p.addScaledVector(h, dt * (nk.neo && nk.tt.duoi < 12 ? 9 : 110) * mm); return nk.neo ? nk.tt.c >= con : nk.tt.duoi <= con; }, 9)); };
  function buoc() { // giữ đuôi chỉ, ba vòng nút đổi bên, cắt chỉ
    hang.push(mot(() => { L.co = 0; }), diToi(L, 1, () => nk.day.p[nk.day.n - 5].clone()), tu(.3, () => { L.co = 1; }));
    [1, -1, 1].forEach((s, i) => { const dR = V(-.9 * s, .4, 0).normalize(), dL = V(.9 * s, .4, 0).normalize();
      hang.push(tu(1, (k, st) => { const e = k * k * (3 - 2 * k); R.p.lerpVectors(st.r, st.k.clone().add(V(-28 * s * mm, 30 * mm, 0)), e); L.p.lerpVectors(st.l, st.k.clone().add(V(28 * s * mm, 30 * mm, 0)), e); }, () => ({ r: R.p.clone(), l: L.p.clone(), k: nk.vias.length ? nk.viTri(nk.vias[0]).setY(0) : V() })));
      hang.push(mot(() => { R.a = true; }), cho(.15), toi(dt => { const w = (nk.tt.c > 0 ? 8 : 45) * mm; R.p.addScaledVector(dR, dt * w); L.p.addScaledVector(dL, dt * w); return nk.tt.c >= (i ? .55 : .97); }, 9), cho(.5), toi(dt => { R.p.addScaledVector(dR, -dt * 40 * mm); L.p.addScaledVector(dL, -dt * 40 * mm); return !nk.nut.mo && nk.tt.c < .02; }, 3)); });
    hang.push(mot(() => { L.x = true; }), tu(.4, () => { L.co = 0; }), diToi(L, .8, V(-30 * mm, 30 * mm, 30 * mm)));
  }
  function ketChay() { const h = V(-.8, .6, 0).normalize(); for (let i = 0; i < 3; i++) hang.push(toi(dt => { R.p.addScaledVector(h, -dt * 60 * mm); return nk.tt.c < .02; }, 3), mot(() => { R.a = true; }), cho(.15), toi(dt => { R.p.addScaledVector(h, dt * 30 * mm); return nk.tt.c >= .55; }, 6), toi(dt => { R.p.addScaledVector(h, -dt * 40 * mm); return !nk.nut.mo; }, 3)); hang.push(mot(() => { L.x = true; }), cho(.4)); }
  const kieu = ma => hang.push(mot(() => nk.datKieu(nk.KIEU.findIndex(k => k.ma === ma))));
  if (nk.xl.gd < 4) chuanBi();
  if (!vt.khongKhau) {
    if (kb === 'a') { const gan = Math.sqrt(64 - (vt.ho + 2.5) ** 2); if (vt.haiLop) { layChi(vt.chiSau[0]); lay('kim'); kieu('vui'); const ds = Math.min(vt.day - .8, Math.max(.6 * vt.day, 5.5)); vachDung(1, -.3 * D, ds, 1); keo(1, 60); vachDung(-1, -.3 * D, ds, 1); keo(-1, 30); buoc(); }
      layChi(vt.chiDa[0]); lay('kim'); kieu('roi'); qua(-.55 * D); keo(1, 30); buoc(); kieu('demDoc'); qua(-.05 * D, Math.max(0, cy0 - 1.5)); keo(1, 55); qua(-.05 * D, gan, true); keo(-1, 30); buoc(); kieu('demNgang'); qua(.35 * D); keo(1, 55); qua(.65 * D, cy0, true); keo(-1, 30); buoc(); if (vt.dai > 22) { kieu('roi'); for (const k of [-.82, -.3, .15, .9]) { qua(k * D); keo(1, 30); buoc(); } } }
    if (kb === 'b') { layChi(vt.chiSau[0]); lay('kim'); kieu('vui'); vachDung(1, -.4 * D, .6 * vt.day, 1); keo(1, 60); vachDung(-1, -.4 * D, .6 * vt.day, 1); keo(-1, 30); buoc(); layChi(vt.chiDa[0]); kieu('nuaVui'); luot(V(0, 2 * mm, .1 * D), X, Y, 205, 90, 'nang'); keo(1, 70); const z2 = vachNgang(-1, .1 * D); keo(-1, 60); luot(V(0, 2 * mm, z2), am(X), Y, 90, -35, 'nang'); keo(-1, 30); buoc(); }
    if (kb === 'c') { layChi(vt.chiSau.at(-1)); lay('kim'); kieu('trongDa'); let z = -.72 * D; for (const s of [1, -1, 1, -1]) z = vachNgang(s, z) - 1.2 * mm; keo(1, .95); ketChay(); }
    if (kb === 'd') { layChi(vt.chiDa[0]); lay('kim'); kieu('vat'); qua(-.7 * D); keo(1, 30); buoc(); for (const k of [-.35, 0, .35, .7]) { qua(k * D); keo(1, .95); } ketChay(); }
  }
  lay('bang'); hang.push(diToi(R, .8, V(0, 5 * mm, 0)), tu(.4, () => { R.co = 1; }), mot(() => { R.co = 0; }), diToi(R, .6, V(60 * mm, 40 * mm, 40 * mm)));
  return dt => { if (hang.length && hang[0](dt)) hang.shift(); return hang.length; };
}
