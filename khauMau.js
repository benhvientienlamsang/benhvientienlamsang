// Bài làm mẫu tự chạy: máy đưa kìm và nhíp theo đường chuẩn của mũi rời đơn. Dùng để xem trên máy tính và để kiểm tra bản thử.
export function taoMau(nk) {
  const { THREE, mm, RK, tay } = nk, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DO = Math.PI / 180, Rz = a => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a), R = tay.R, L = tay.L, hang = [];
  const tu = (s, g, dau) => { let t = 0, st; return dt => { if (!t) st = dau?.(); t += dt; g(Math.min(1, t / s), st); return t >= s; }; };
  const diToi = (o, s, dich, q) => tu(s, (u, st) => { const e = u * u * (3 - 2 * u); o.p.lerpVectors(st.p, typeof dich === 'function' ? dich() : dich, e); if (q) o.q.slerpQuaternions(st.q, q, e); }, () => ({ p: o.p.clone(), q: o.q.clone() }));
  const toi = (g, toiDa = 8) => { let t = 0; return dt => (t += dt, g(dt) || t > toiDa); }, mot = g => () => (g(), true);
  function mui(z0) {
    const C = V(0, 2 * mm, z0), tam = a => V(C.x + RK * Math.sin(a), C.y - RK * Math.cos(a), z0), quay = a => { R.p.copy(tam(a)); R.q.copy(Rz(a)); };
    hang.push(tu(.7, () => { R.co = 0; }), diToi(R, 1, () => V().setFromMatrixPosition(nk.N)), tu(.3, () => { R.co = 1; }), diToi(R, .9, V(20 * mm, 32 * mm, z0), Rz(205 * DO)), diToi(R, .9, tam(205 * DO), Rz(205 * DO)));
    hang.push(tu(4.5, u => quay((205 - 245 * u) * DO)), tu(.4, () => { R.co = 0; }), diToi(R, .9, () => nk.diemKim(-65 * DO), Rz(-130 * DO)), tu(.3, () => { R.co = 1; }));
    hang.push(tu(2.6, (u, st) => { const q = Rz(-150 * DO * u); R.p.copy(st.p).sub(C).applyQuaternion(q).add(C); R.q.copy(q).multiply(st.q); }, () => ({ p: R.p.clone(), q: R.q.clone() })));
    const keo = V(-.8, .6, 0).normalize(); hang.push(toi(dt => { R.p.addScaledVector(keo, dt * 110 * mm); return nk.vias.length >= 2 && nk.tt.duoi <= 30; }, 6));
    hang.push(mot(() => { L.co = 0; }), diToi(L, 1, () => nk.day.p[nk.day.n - 5].clone()), tu(.3, () => { L.co = 1; }));
    [1, -1, 1].forEach((s, i) => { const dR = V(-.9 * s, .4, 0).normalize(), dL = V(.9 * s, .4, 0).normalize();
      if (i) { hang.push(tu(1, (u, st) => { const e = u * u * (3 - 2 * u); R.p.lerpVectors(st.r, st.k.clone().add(V(-28 * s * mm, 30 * mm, 0)), e); L.p.lerpVectors(st.l, st.k.clone().add(V(28 * s * mm, 30 * mm, 0)), e); }, () => ({ r: R.p.clone(), l: L.p.clone(), k: nk.K.clone() }))); }
      hang.push(mot(() => { R.a = true; }), tu(.15, () => { }), toi(dt => { const v = (nk.tt.c > 0 ? 8 : 45) * mm; R.p.addScaledVector(dR, dt * v); L.p.addScaledVector(dL, dt * v); return nk.tt.c >= (i ? .55 : .97); }, 9), tu(.5, () => { }), toi(dt => { R.p.addScaledVector(dR, -dt * 40 * mm); L.p.addScaledVector(dL, -dt * 40 * mm); return !nk.nut.mo && nk.tt.c < .02; }, 3)); });
    hang.push(mot(() => { L.x = true; }), tu(.4, () => { L.co = 0; }), diToi(L, .8, V(-30 * mm, 30 * mm, 30 * mm)));
  }
  for (const z of [-9, 0, 9]) mui(z * mm);
  return dt => { if (hang.length && hang[0](dt)) hang.shift(); return hang.length; };
}
