// Nút THOÁT nổi trong kính, dùng chung cho phòng Nhi, Sản, VR khâu và VR nội soi.
// Chĩa tay cầm vào nút, bóp cò hai lần (lần hai trong vòng 4 giây) để ra ngoài: tránh thoát nhầm khi đang làm.
import * as THREE from 'three';
const F = 'BVP,BVPV,"Segoe UI",sans-serif', CHO = 4000, NGHI = 300;
export function thoatKinh(renderer, sau) { // đóng phiên VR rồi mới chạy việc kế tiếp
  const s = renderer.xr.getSession(); if (!s) return sau(); let xong = false; const ra = () => { if (!xong) { xong = true; setTimeout(sau, 80); } }; s.addEventListener('end', ra, { once: true }); s.end().catch(ra);
}
export function taoNutThoat(khiThoat, rong = .3, tuong = false) { // tuong: gắn trên vách, vật đứng phía trước che được nút
  const W = 600, H = 190, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rong, rong * H / W), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: tuong, toneMapped: false })); m.renderOrder = tuong ? 0 : 20; m.visible = false;
  const que = [0, 1].map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]), new THREE.LineBasicMaterial({ color: '#ffd45e', depthTest: false, transparent: true })); l.renderOrder = 21; l.visible = false; l.frustumCulled = false; return l; });
  let cu = '', lucBam = -1e9, chia = false, daRa = false; const ray = new THREE.Raycaster(), q = new THREE.Quaternion(), truoc = [false, false];
  const hoi = () => performance.now() - lucBam < CHO;
  const ve = () => { const k = `${chia}${hoi()}`; if (k === cu) return; cu = k; g.clearRect(0, 0, W, H); g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 34); g.fillStyle = hoi() ? '#ffd45e' : chia ? '#ff8a78' : '#a5301f'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = hoi() || chia ? '#2a0a05' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (hoi()) { g.font = `700 54px ${F}`; g.fillText('Bóp cò lần nữa', W / 2, 66); g.fillText('để thoát', W / 2, 130); } else { g.font = `700 88px ${F}`; g.fillText('✕  THOÁT', W / 2, H / 2 + 4); } t.needsUpdate = true; };
  const o = { m, que, nuot: { L: false, R: false }, get hoi() { return hoi(); },
    hover(b) { const moi = b && !chia; chia = b; ve(); return moi; },
    bam() { const n = performance.now(); if (daRa || n - lucBam < NGHI) return; if (hoi()) { daRa = true; lucBam = -1e9; ve(); khiThoat(); setTimeout(() => { daRa = false; }, 1500); } else { lucBam = n; ve(); } },
    // ds: [{ src, tro }], tro là vật thể có trục -Z là hướng chĩa. nuot: cú bóp cò dành cho nút này, trang không dùng vào việc khác
    capNhat(ds) { let co = false; ds.forEach((d, i) => { const tro = d.tro || d.c, l = que[i], b = d.src?.handedness === 'left' ? 'L' : 'R', v = (d.src?.gamepad?.buttons[0]?.value || 0) > .5; l.visible = false; if (!d.src?.gamepad || !m.visible) { truoc[i] = v; o.nuot[b] = false; return; }
        tro.updateWorldMatrix(true, false); m.updateWorldMatrix(true, false); ray.ray.origin.setFromMatrixPosition(tro.matrixWorld); ray.ray.direction.set(0, 0, -1).applyQuaternion(tro.getWorldQuaternion(q)); const h = ray.intersectObject(m)[0];
        if (h) { co = true; l.visible = true; l.position.copy(ray.ray.origin); l.lookAt(h.point); l.scale.z = h.distance; } if (v && !truoc[i] && h) { o.nuot[b] = true; d.src.gamepad.hapticActuators?.[0]?.pulse?.(.6, 40); o.bam(); } if (!v) o.nuot[b] = false; truoc[i] = v; }); o.hover(co); } };
  ve(); document.fonts?.ready.then(() => { cu = ''; ve(); }); return o;
}
