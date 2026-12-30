import * as THREE from 'three';
import { nhanHieu, gan } from './hieu.js';
import { taoNutThoat, thoatKinh } from './nutThoat.js?v=2';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import * as NHI from './scenario.js?v=4';
import * as SAN from './san.js?v=5';
const { SIGN, CABINET, CART, cupCheck, O2_FAST, O2_OK } = NHI;
let CA = 'nhi', Q = NHI, curCa = '', K0;

const $ = id => document.getElementById(id);
const FONT = 'BVP,BVPV,"Segoe UI",Roboto,sans-serif';
const C = { deep: '#0b4a4f', teal: '#6db7ae', white: '#fdfcf8', coral: '#ff6b57', sun: '#ffd45e', ink: '#12302f', soft: '#e6f0ed', line: '#c4d6d2' };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---------- khung dựng hình ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(0.4);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfeae6');
const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 30);
camera.rotation.order = 'YXZ';
const rig = new THREE.Group();
rig.add(camera); scene.add(rig);
scene.add(new THREE.HemisphereLight('#ffffff', '#dfe3da', 3.0));
const sun = new THREE.DirectionalLight('#fff3df', 1.5); sun.position.set(2.5, 3.2, 1.5); scene.add(sun);

const mats = {};
const mat = (color, o = {}) => mats[color + JSON.stringify(o)] ??= new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
function mk(parent, geo, m, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(...p); o.rotation.set(...r);
  Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  parent.add(o); return o;
}
const box = (w, h, d, r = .012) => r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r, n = 24) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const grp = (parent, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); parent.add(g); return g; };
function tube(parent, pts, r, m) { return mk(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 7), m); }

/* ---------- bảng chữ vẽ trên canvas ---------- */
class Panel {
  constructor(w, h, ppm = 1000) {
    this.w = w; this.h = h; this.cv = document.createElement('canvas');
    this.cv.width = Math.round(w * ppm); this.cv.height = Math.round(h * ppm);
    this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false }));
    this.mesh.userData.panel = this; this.buttons = []; this.hover = -1;
  }
  draw(fn = this.fn) {
    this.fn = fn; this.buttons = []; const g = this.g;
    g.clearRect(0, 0, this.cv.width, this.cv.height); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    fn?.(this, g, this.cv.width, this.cv.height); this.tex.needsUpdate = true;
  }
  rr(x, y, w, h, r, fill) { const g = this.g; g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
  font(px, b) { this.g.font = `${b ? 700 : 500} ${px}px ${FONT}`; }
  lines(t, w) { const out = []; let l = ''; for (const k of t.split(' ')) { const n = l ? l + ' ' + k : k; if (l && this.g.measureText(n).width > w) { out.push(l); l = k; } else l = n; } out.push(l); return out; }
  text(t, x, y, w, px, { b = false, c = C.ink, lh = 1.36 } = {}) { this.font(px, b); this.g.fillStyle = c; for (const l of this.lines(t, w)) { this.g.fillText(l, x, y); y += px * lh; } return y; }
  button(x, y, w, t, cb, { px = 30, alt = false } = {}) {
    this.font(px, !alt); const ls = this.lines(t, w - 48), h = Math.max(74, ls.length * px * 1.3 + 32), i = this.buttons.length, on = this.hover === i;
    this.rr(x, y, w, h, 12, alt ? (on ? C.sun : C.soft) : (on ? '#ff8a78' : C.coral));
    this.g.fillStyle = alt ? C.ink : '#2a0a05'; let ty = y + (h - ls.length * px * 1.3) / 2 + px * .98;
    for (const l of ls) { this.g.fillText(l, x + 24, ty); ty += px * 1.3; }
    this.buttons.push({ x, y, w, h, cb }); return y + h;
  }
  step(x, y, w, t, val, dec, inc) {
    this.rr(x, y, w, 96, 12, C.soft); this.text(t, x + 24, y + 60, w - 480, 32);
    const bx = x + w - 452; for (const [dx, ch, cb] of [[0, '−', dec], [356, '+', inc]]) { const i = this.buttons.length, on = this.hover === i; this.rr(bx + dx, y + 8, 80, 80, 12, cb ? (on ? '#ff8a78' : C.coral) : '#dfe6e3'); this.font(50, true); this.g.textAlign = 'center'; this.g.fillStyle = cb ? '#2a0a05' : '#9fb1ad'; this.g.fillText(ch, bx + dx + 40, y + 65); this.g.textAlign = 'left'; this.buttons.push({ x: bx + dx, y: y + 8, w: 80, h: 80, cb: cb || (() => { }) }); }
    this.font(38, true); this.g.textAlign = 'center'; this.g.fillStyle = C.deep; this.g.fillText(val, bx + 218, y + 62); this.g.textAlign = 'left'; return y + 96;
  }
  hit(uv) { const x = uv.x * this.cv.width, y = (1 - uv.y) * this.cv.height; return this.buttons.findIndex(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); }
  setHover(i) { if (i !== this.hover) { this.hover = i; this.draw(); return i >= 0; } return false; }
}

/* ---------- phòng, dán ảnh thật ---------- */
const TL = new THREE.TextureLoader(), photo = (f, o = {}) => { const t = TL.load('img/' + f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };
const pic = (f, o) => new THREE.MeshBasicMaterial({ map: photo(f), ...o });
const room = grp(scene), X = 2.7, Z0 = -2.75, Z1 = 2.4, H = 2.9; let floor;
{
  const ft = photo('floor.jpg'); ft.wrapS = ft.wrapT = THREE.MirroredRepeatWrapping; ft.repeat.set(2 * X / 1.6, (Z1 - Z0) / 1.6);
  floor = mk(room, new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshStandardMaterial({ map: ft, roughness: .55, color: '#e4e8e6' }), [0, 0, (Z0 + Z1) / 2], [-Math.PI / 2, 0, 0]);
  mk(room, new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshBasicMaterial({ color: '#dcd9cf' }), [0, H, (Z0 + Z1) / 2], [Math.PI / 2, 0, 0]);
  for (const [w, p, ry, f] of [[2 * X, [0, H / 2, Z0], 0, 'wallback.jpg'], [2 * X, [0, H / 2, Z1], Math.PI, 'walldoor.jpg'], [Z1 - Z0, [-X, H / 2, (Z0 + Z1) / 2], Math.PI / 2, 'wallleft.jpg'], [Z1 - Z0, [X, H / 2, (Z0 + Z1) / 2], -Math.PI / 2, 'wallright.jpg']]) {
    mk(room, new THREE.PlaneGeometry(w, H), pic(f), p, [0, ry, 0]);
    const b = grp(room, [p[0], 0, p[2]], [0, ry, 0]); mk(b, box(w, .085, .02, 0), '#b9b7ae', [0, .042, .01]);
  }
  for (const x of [-1.2, 1.2]) for (const z of [-1.3, .9]) { mk(room, box(.62, .03, 1.24, 0), '#ffffff', [x, H - .012, z]); mk(room, box(.56, .01, 1.18, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [x, H - .03, z]); }
  const d = grp(room, [1.3, 0, Z1 - .02], [0, Math.PI, 0]); mk(d, box(1.24, 2.16, .05), '#e9e7de', [0, 1.08, -.005]); mk(d, box(1.1, 2.08, .06), '#4b8f8a', [0, 1.04, 0]); mk(d, box(.22, .7, .07), '#dcebf0', [.3, 1.45, 0]); mk(d, cyl(.014, .014, .3), '#dfe5e3', [-.42, 1.02, .07]);
}
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(10,40,38,.5)'); r.addColorStop(1, 'rgba(10,40,38,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const blob = (x, z, w, d, ry = 0) => { const m = mk(room, new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), [x, .006, z], [-Math.PI / 2, 0, ry]); return m; };

/* ---------- giường và bệnh nhi ---------- */
const bed = grp(scene, [0, 0, -1.6]);
blob(0, -1.6, 1.5, 2.4);
function bedBuild(bed, tilt) {
  const fr = mat('#e8e7e0', { roughness: .4 }), teal = mat('#33706f', { roughness: .5 }), blue = mat('#bcd3ea', { roughness: .9 }), gray = '#5b6468', pipe = (pts, r = .017) => mk(bed, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .12), 36, r, 9), fr);
  mk(bed, box(.8, .12, 1.0, .045), blue, [0, .635, .3]); mk(bed, box(.805, .125, .42, .045), '#f7f8f8', [0, .635, .6]);
  const b = grp(bed, [0, .6, -.2], [tilt, 0, 0]); bed.userData.back = b; mk(b, box(.8, .12, .78, .045), blue, [0, .05, -.36]); mk(b, box(.8, .03, .78), fr, [0, -.03, -.36]);
  mk(b, box(.56, .13, .32, .062), '#ffffff', [0, .165, -.55], [.12, 0, 0]);
  mk(bed, box(.8, .03, 1.02), fr, [0, .555, .3]);
  for (const s of [-1, 1]) {
    mk(bed, box(.035, .06, 1.66), fr, [s * .4, .47, 0]); mk(bed, box(.035, .05, 1.2), fr, [s * .33, .27, 0]);
    for (const q of [-1, 1]) mk(bed, box(.03, .035, .62), fr, [s * .3, .37, q * .2], [q * .36, 0, 0]);
    pipe([[s * .435, .5, -.32], [s * .435, .86, -.32], [s * .435, .93, -.25], [s * .435, .93, .37], [s * .435, .86, .44], [s * .435, .5, .44]]); pipe([[s * .435, .53, -.32], [s * .435, .53, .44]], .013);
    for (let i = 0; i < 9; i++) mk(bed, cyl(.0065, .0065, .4, 8), fr, [s * .435, .73, -.24 + i * .075]);
    for (const z of [-.58, .58]) { mk(bed, cyl(.022, .022, .12, 12), fr, [s * .33, .21, z]); mk(bed, cyl(.062, .062, .03, 22), gray, [s * .33, .064, z], [0, 0, Math.PI / 2]); mk(bed, cyl(.042, .042, .034, 20), '#cfd3d2', [s * .33, .064, z], [0, 0, Math.PI / 2]); }
    for (const z of [-.86, .86]) mk(bed, cyl(.04, .04, .022, 20), '#dfdfd9', [s * .41, .42, z]);
  }
  for (const [z, top] of [[.85, .93], [-.85, 1.0]]) { pipe([[-.41, .44, z], [-.41, top - .09, z], [-.33, top, z], [.33, top, z], [.41, top - .09, z], [.41, .44, z]], .02); mk(bed, box(.72, top - .62, .018, .009), teal, [0, .5 + (top - .62) / 2, z]); mk(bed, box(.8, .06, .035), fr, [0, .47, z]); }
}
bedBuild(bed, .62);
const kid = grp(bed, [0, .72, -.12]);
const K = {};
{
  const skin = K.skin = new THREE.MeshStandardMaterial({ color: '#f3c6a5', roughness: .75 }), hair = mat('#241a17', { roughness: .9 });
  const gown = '#f6e7ac';
  const t = K.torso = grp(kid, [0, 0, 0], [-.42, 0, 0]);
  K.chest = mk(t, cap(.115, .2), gown, [0, .2, 0], [0, 0, 0], [1.08, 1, .82]);
  for (const y of [.31, .24, .17, .1]) mk(t, cyl(.0075, .0075, .004, 14), '#e3cd86', [0, y, .0955], [Math.PI / 2, 0, 0]); mk(t, box(.022, .27, .004, .002), '#f3e3a4', [0, .205, .092]);
  mk(t, cyl(.042, .048, .08), skin, [0, .4, .005]);
  K.notch = mk(t, ball(.02, 14), new THREE.MeshStandardMaterial({ color: '#8d5540', transparent: true, opacity: 0 }), [0, .378, .046], [0, 0, 0], [1.1, .7, .35]);
  const h = K.head = grp(t, [0, .545, .012], [.3, 0, 0]); h.scale.setScalar(1.16);
  mk(h, ball(.112, 32), skin, [0, 0, 0], [0, 0, 0], [.94, 1.06, 1]); mk(h, ball(.075), skin, [0, -.055, .03]);
  mk(h, new THREE.SphereGeometry(.119, 32, 20, 0, Math.PI * 2, 0, 1.62), hair, [0, .006, -.014], [-.5, 0, 0], [.97, 1.05, 1]);
  for (const [x, z] of [[-.066, .07], [-.034, .086], [0, .09], [.034, .086], [.066, .07]]) mk(h, ball(.027, 14), hair, [x, .072, z], [.5, 0, -x * 3], [.95, 1.15, .5]);
  for (const s of [-1, 1]) {
    mk(h, ball(.026, 14), skin, [s * .107, -.012, -.005], [0, 0, 0], [.5, 1, .8]);
    const e = grp(h, [s * .042, -.012, .099]); (K.eyes ??= []).push(e);
    mk(e, ball(.019, 16), '#ffffff', [0, 0, 0], [0, 0, 0], [1, .95, .5]); mk(e, ball(.013, 14), '#2b1a12', [0, -.001, .006], [0, 0, 0], [1, 1, .5]); mk(e, ball(.003, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), [.004, .005, .012]);
    mk(h, cap(.0026, .02), hair, [s * .042, .022, .1055], [0, 0, Math.PI / 2 - s * .3]); mk(h, ball(.02, 14), '#f2ab93', [s * .062, -.045, .083], [0, s * .6, 0], [1, .7, .3]);
  }
  mk(h, ball(.011, 12), skin, [0, -.036, .111]);
  K.lip = new THREE.MeshStandardMaterial({ color: '#c96a63', roughness: .5 });
  K.mouth = grp(h, [0, -.07, .1]); mk(K.mouth, new THREE.TorusGeometry(.0125, .0036, 8, 20), K.lip, [0, 0, .003], [0, 0, 0], [1.15, .75, 1]); mk(K.mouth, ball(.0115, 12), '#7a332d', [0, 0, 0], [0, 0, 0], [1.1, .75, .4]);
  // tay
  for (const s of [-1, 1]) { const a = grp(t, [s * .128, .33, 0], [-.55, 0, s * .22]); mk(a, cap(.034, .1), gown, [0, -.06, 0]); const f = grp(a, [0, -.14, 0], [-.55, 0, -s * .25]); mk(f, cap(.025, .11), skin, [0, -.06, 0]); mk(f, ball(.03, 14), skin, [0, -.145, 0], [0, 0, 0], [.9, 1.1, .7]); (K.hands ??= []).push(f); }
  // chăn và chân
  mk(kid, ball(.13, 20), gown, [0, .03, .02], [0, 0, 0], [1, .75, 1]);
  for (const s of [-1, 1]) { mk(kid, cap(.062, .17), gown, [s * .078, .04, .14], [Math.PI / 2 - .12, 0, -s * .1]); mk(kid, cap(.05, .15), gown, [s * .1, .035, .34], [Math.PI / 2 + .1, 0, -s * .1]); mk(kid, cyl(.056, .052, .03, 18), '#ead58c', [s * .112, .024, .44], [Math.PI / 2, 0, 0]); mk(kid, cap(.03, .05), skin, [s * .115, .02, .47], [Math.PI / 2, 0, 0]); const f = grp(kid, [s * .118, .03, .52], [-.25, -s * .25, 0]); mk(f, cap(.03, .06), skin, [0, .04, .005], [0, 0, 0], [1, 1, .62]); for (let i = 0; i < 5; i++) mk(f, ball(i ? .0085 : .012, 10), skin, [-s * (.02 - i * .0105), .103 - i * .004, .008]); }
  // dụng cụ gắn trên người, ẩn tới khi dùng
  const clear = new THREE.MeshStandardMaterial({ color: '#d8f3ea', transparent: true, opacity: .5, roughness: .2 });
  const mask = () => { const g = grp(h, [0, -.055, .106]); mk(g, new THREE.SphereGeometry(.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), clear, [0, 0, -.005], [Math.PI / 2, 0, 0], [.95, .95, 1.15]); mk(g, new THREE.TorusGeometry(.049, .004, 8, 24), '#9fd8c5', [0, 0, -.006]); g.visible = false; return g; };
  K.o2 = mask(); K.bag = mk(K.o2, ball(.05, 16), clear, [0, -.1, .035], [0, 0, 0], [.8, 1.15, .45]); tube(K.o2, [[0, -.05, .05], [.05, -.14, .07], [.2, -.25, 0], [.32, -.3, -.2]], .005, '#58b98d');
  K.adp = mk(K.o2, cyl(.017, .013, .045, 14), '#e8963a', [0, -.045, .048]);
  K.can = grp(h); tube(K.can, [[-.115, .0, .0], [-.085, -.03, .08], [-.03, -.047, .118], [.03, -.047, .118], [.085, -.03, .08], [.115, 0, 0]], .0038, '#bfe9da'); for (const s of [-1, 1]) mk(K.can, cyl(.0035, .0035, .014, 8), '#bfe9da', [s * .008, -.04, .117]); tube(K.can, [[-.085, -.03, .08], [-.05, -.13, .09], [.12, -.25, .05], [.32, -.3, -.2]], .0038, '#bfe9da'); K.can.visible = false;
  K.iv = grp(K.hands[1], [0, -.14, .024]); mk(K.iv, box(.03, .035, .006, .003), '#ffffff'); mk(K.iv, cyl(.004, .004, .03, 8), '#e8c53a', [0, .01, .006]); K.iv.visible = false;
  K.neb = mask(); mk(K.neb, cyl(.02, .013, .06), clear, [0, -.045, .05]); mk(K.neb, cyl(.017, .012, .02), '#58b9d6', [0, -.06, .05]); tube(K.neb, [[0, -.07, .05], [.06, -.18, .07], [.2, -.27, 0], [.32, -.3, -.2]], .005, '#58b98d');
  K.mist = Array.from({ length: 14 }, (_, i) => { const m = mk(K.neb, ball(.012, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .4, depthWrite: false }), [0, 0, .05]); m.userData.p = i / 14; return m; });
  K.probe = grp(K.hands[0], [0, -.17, .01]); mk(K.probe, box(.026, .045, .026, .008), '#e23d3d'); tube(K.probe, [[0, -.02, 0], [-.05, -.02, .05], [-.2, .05, -.1], [-.32, .1, -.4]], .003, '#5c6b69'); K.probe.visible = false;
  K.leads = grp(t); for (const [x, y, c] of [[-.07, .31, '#e23d3d'], [.07, .31, '#e8c53a'], [.075, .13, '#2f9e57']]) mk(K.leads, cyl(.014, .014, .008, 14), c, [x, y, .094], [Math.PI / 2, 0, 0]); K.leads.visible = false;
}
kid.scale.setScalar(1.12);

const glass = mat('#dff0f2', { transparent: true, opacity: .55, roughness: .15 });
/* ---------- giường người lớn và sản phụ ---------- */
const bedS = grp(scene, [0, 0, -1.6]); bedS.scale.set(1.08, 1, 1.2); bedBuild(bedS, .5); const backS = bedS.userData.back;
const wo = grp(scene, [0, .845, -1.5]), W = {}; // xoay quanh trục dọc để nằm nghiêng trái
{
  const skin = W.skin = new THREE.MeshStandardMaterial({ color: '#efc3a4', roughness: .72 }), hair = mat('#1c1513', { roughness: .9 }), gown = '#cfe1e6', L90 = [Math.PI / 2, 0, 0];
  const up = W.up = grp(wo, [0, 0, 0], [.52, 0, 0]);
  mk(up, cap(.15, .34), gown, [0, 0, -.3], L90, [1.2, 1, .8]); mk(up, ball(.14), gown, [0, .035, -.43], [0, 0, 0], [1.25, .75, 1]);
  W.belly = mk(up, ball(.185, 32), gown, [0, .075, -.11], [0, 0, 0], [.98, .92, 1.12]);
  for (let i = 0; i < 9; i++) mk(up, ball(.008, 8), '#7fb0bd', [-.09 + (i % 3) * .09, .118 + (i % 3 === 1 ? .022 : 0), -.52 + Math.floor(i / 3) * .1], [0, 0, 0], [1, .4, 1]);
  mk(up, cyl(.05, .056, .1), skin, [0, .012, -.585], L90);
  const h = W.head = grp(up, [0, .05, -.7], [-1.3, 0, 0]);
  mk(h, ball(.105, 32), skin, [0, 0, 0], [0, 0, 0], [.9, 1.14, .98]); mk(h, new THREE.SphereGeometry(.116, 30, 20, 0, Math.PI * 2, 0, 1.62), hair, [0, .01, -.018], [-.5, 0, 0], [.94, 1.1, 1]);
  for (const s of [-1, 1]) { mk(h, cap(.035, .2), hair, [s * .1, -.07, -.045], [.1, 0, s * .22], [.8, 1, .8]); mk(h, ball(.022, 12), skin, [s * .096, -.005, 0], [0, 0, 0], [.45, 1, .8]);
    const e = grp(h, [s * .036, .006, .094]); (W.eyes ??= []).push(e); mk(e, ball(.0145, 14), '#ffffff', [0, 0, 0], [0, 0, 0], [1.15, .85, .5]); const q = mk(e, ball(.0095, 12), '#2b1a12', [0, 0, .0045], [0, 0, 0], [1, 1, .5]); (W.pup ??= []).push(q);
    mk(h, cap(.0022, .024), hair, [s * .037, .031, .098], [0, 0, Math.PI / 2 - s * .15]); }
  mk(h, ball(.012, 12), skin, [0, -.022, .104]);
  W.lip = new THREE.MeshStandardMaterial({ color: '#c4675f', roughness: .5 }); W.mouth = grp(h, [0, -.06, .094]); mk(W.mouth, cap(.006, .022), W.lip, [0, .0035, 0], [0, 0, Math.PI / 2]); mk(W.mouth, cap(.0065, .018), W.lip, [0, -.0045, 0], [0, 0, Math.PI / 2]);
  W.foam = grp(h, [0, -.066, .1]); for (let i = 0; i < 7; i++) mk(W.foam, ball(.005 + (i % 3) * .0015, 8), '#ffffff', [-.014 + i * .0047, -.003 - (i % 2) * .005, 0]); W.foam.visible = false;
  for (const s of [-1, 1]) { const a = grp(up, [s * .19, .0, -.47], [0, s * .16, 0]); (W.arms ??= []).push(a); mk(a, cap(.045, .17), gown, [0, 0, .1], L90); const f = grp(a, [0, 0, .24], [0, -s * .12, 0]); (W.fore ??= []).push(f); mk(f, cap(.034, .17), skin, [0, 0, .1], L90); mk(f, ball(.04, 14), skin, [0, 0, .225], [0, 0, 0], [.85, .55, 1.2]); for (let i = 0; i < 4; i++) mk(f, cap(.009, .035), skin, [-.022 + i * .0148, 0, .275], L90); }
  mk(wo, cap(.15, .4), gown, [0, -.02, .27], L90, [1.25, 1, .72]); mk(wo, cyl(.155, .2, .16, 28), gown, [0, -.03, .56], [-Math.PI / 2, 0, 0], [1.12, 1, .62]);
  mk(wo, ball(.165, 24), gown, [0, -.01, .03], [0, 0, 0], [1.12, .8, 1]);
  for (const s of [-1, 1]) { const l = grp(wo, [s * .095, -.01, .06], [0, -s * .03, 0]); (W.legs ??= []).push(l); mk(l, cap(.082, .26), gown, [0, 0, .18], L90); const k = grp(l, [0, 0, .39]); (W.shin ??= []).push(k); mk(k, cap(.055, .27), skin, [0, -.012, .17], L90); mk(k, cap(.036, .1), skin, [0, .035, .37], [.25, 0, 0]); }
  const clear = new THREE.MeshStandardMaterial({ color: '#d8f3ea', transparent: true, opacity: .5, roughness: .2 });
  W.o2 = grp(h, [0, -.045, .1]); mk(W.o2, new THREE.SphereGeometry(.052, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), clear, [0, 0, -.006], L90, [.95, .95, 1.2]); mk(W.o2, new THREE.TorusGeometry(.051, .004, 8, 24), '#9fd8c5', [0, 0, -.006], [0, 0, 0], [.95, 1.2, 1]); tube(W.o2, [[0, -.05, .05], [-.06, -.12, .07], [-.22, -.12, 0], [-.36, .2, -.25]], .005, '#58b98d');
  W.bag = mk(W.o2, ball(.055, 16), clear, [0, -.105, .045], [0, 0, 0], [.8, 1.15, .45]); W.adp = grp(W.o2);
  W.can = grp(h); tube(W.can, [[-.1, .0, .0], [-.08, -.02, .07], [-.03, -.034, .112], [.03, -.034, .112], [.08, -.02, .07], [.1, 0, 0]], .0038, '#bfe9da');
  W.neb = grp(h); W.iv = grp(W.fore[1], [0, .026, .17]); mk(W.iv, box(.035, .006, .04, .003), '#ffffff'); mk(W.iv, cyl(.004, .004, .03, 8), '#4fa36b', [0, .006, .01], L90); tube(W.iv, [[0, .006, .02], [.06, .03, .12], [.22, .06, .16], [.42, .1, .3]], .003, glass);
  W.probe = grp(W.fore[0], [0, .004, .29]); mk(W.probe, box(.03, .026, .05, .008), '#e23d3d'); W.leads = grp(up); for (const [x, z, c] of [[-.09, -.5, '#e23d3d'], [.09, -.5, '#e8c53a'], [.12, -.3, '#2f9e57']]) mk(W.leads, cyl(.015, .015, .008, 14), c, [x, .125, z]);
  W.cuff = grp(W.arms[0], [0, 0, .1]); mk(W.cuff, cyl(.056, .056, .1, 20), '#24508c', [0, 0, 0], L90);
  W.belt = grp(up, [0, .1, -.1]); mk(W.belt, new THREE.TorusGeometry(.2, .012, 8, 40), '#e88aa0', [0, 0, .02], [0, 0, 0], [.99, .94, 1.8]); mk(W.belt, cyl(.035, .038, .022, 24), '#ffffff', [.05, .183, .02], [0, 0, -.25]);
  W.pads = grp(scene, [0, 0, -1.6]); for (const s of [-1, 1]) mk(W.pads, box(.07, .3, .95, .035), '#8fbfe0', [s * .42, .86, .02]); mk(W.pads, box(.7, .3, .07, .035), '#8fbfe0', [0, .95, -.92]);
  for (const k of ['o2', 'can', 'iv', 'probe', 'leads', 'cuff', 'belt', 'pads']) W[k].visible = false;
}
const JERK = t => Math.max(0, Math.sin(t * 19)) ** 3;
function womanMove(dt, ms) {
  const t = ms / 1000, sz = CA === 'san' && S.sz > 0, tonic = sz && S.sz > 62, a = sz ? clamp(S.sz / 12, .25, 1) : 0, j = tonic ? .12 + Math.sin(t * 70) * .05 : JERK(t) * a, j2 = tonic ? j : JERK(t + .05) * a;
  const lim = 1 - Math.exp(-dt * 3), dir = S.side ? (S.pose === 'right' ? 1 : -1) : 0, tilt = dir * .85, rise = S.pose === 'flat' ? .02 : S.side ? .3 : .52; wo.rotation.z += (tilt - wo.rotation.z) * lim; wo.position.x = Math.sin(-wo.rotation.z) * -.13;
  const b = .5 - .5 * Math.cos(br * Math.PI * 2), q = sz ? 0 : 1; W.belly.scale.set(.98, .92 + b * .035 * q, 1.12); W.rise = (W.rise ?? .52) + (rise - (W.rise ?? .52)) * lim; W.up.rotation.x = W.rise + j * .06; backS.rotation.x = Math.max(0, W.rise - .02);
  W.head.rotation.x = -1.3 - j * .12; W.head.rotation.z = j2 * .16 + dir * .1;
  const flex = tonic ? 1 : sz ? .8 : 0; W.arms.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.x = -(flex * .22 + j * .25); m.rotation.y = s * (.16 + flex * .12); }); W.fore.forEach((m, i) => { m.rotation.x = -(flex * 1.95 + (i ? j : j2) * .5); });
  W.legs.forEach((m, i) => { m.rotation.x = -(i ? j2 : j) * .13 - (S.side ? .28 + i * .12 : 0); }); W.shin.forEach((m, i) => { m.rotation.x = (i ? j : j2) * .22 + (S.side ? .5 : 0); });
  const shut = sz ? .75 : S.stage === 0 ? .12 : S.tox ? .35 : 1; blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3; for (const e of W.eyes) e.scale.y = !sz && blink < 0 ? .12 : shut; for (const p of W.pup) p.position.y = sz ? .008 : 0;
  W.foam.visible = sz && !tonic && !W.o2.visible; W.lip.color.copy(lipC.set('#c4675f').lerp(blue, clamp((93 - S.v.spo2) / 11, 0, .95)));
}

/* ---------- mẹ ---------- */
const mom = grp(scene, [.86, 0, -2.0], [0, -.62, 0]);
{
  const skin = mat('#efc3a4'), hair = mat('#1f1715', { roughness: .9 }), shirt = '#6d4468';
  blob(.86, -2.0, .8, .8);
  mk(mom, cap(.13, .62), '#26272a', [0, .5, 0], [0, 0, 0], [1.05, 1, .8]);
  mk(mom, cap(.155, .34), shirt, [0, 1.07, 0], [0, 0, 0], [1.08, 1, .75]);
  for (const s of [-1, 1]) { const a = grp(mom, [s * .18, 1.24, 0], [s < 0 ? -.7 : -.25, 0, s * .12]); mk(a, cap(.045, .2), shirt, [0, -.13, 0]); const f = grp(a, [0, -.28, 0], [-.9, 0, -s * .5]); mk(f, cap(.032, .17), skin, [0, -.1, 0]); mk(f, ball(.038, 14), skin, [0, -.22, 0]); }
  mk(mom, cyl(.045, .05, .1), skin, [0, 1.38, 0]);
  const h = K.momHead = grp(mom, [0, 1.52, .01], [.12, 0, 0]); mk(h, ball(.108, 28), skin, [0, 0, 0], [0, 0, 0], [.88, 1.12, .95]);
  mk(h, new THREE.SphereGeometry(.118, 28, 18, 0, Math.PI * 2, 0, 1.6), hair, [0, .012, -.018], [-.45, 0, 0], [.93, 1.08, 1]); mk(h, ball(.055), hair, [0, .03, -.13]); for (const s of [-1, 1]) mk(h, cap(.036, .17), hair, [s * .092, -.075, -.03], [.08, 0, s * .1], [.75, 1, 1.1]); mk(h, cap(.08, .16), hair, [0, -.08, -.07], [0, 0, 0], [1.05, 1, .55]);
  for (const s of [-1, 1]) { mk(h, ball(.0125, 12), '#ffffff', [s * .036, .002, .092], [0, 0, 0], [1.25, .95, .5]); mk(h, ball(.0095, 12), '#2b1a12', [s * .036, .001, .097], [0, 0, 0], [1, 1, .5]); mk(h, cap(.002, .022), hair, [s * .037, .03, .096], [0, 0, Math.PI / 2 - s * .2]); }
  mk(h, ball(.011, 12), skin, [0, -.02, .103]); mk(h, cap(.005, .02), '#c4544f', [0, -.055, .095], [0, 0, Math.PI / 2]);
}

/* ---------- xe dụng cụ và vật bấm được ---------- */
const targets = [], steel = mat('#cfd4d3', { metalness: .35, roughness: .35 });
function trolley(x, z, ry, c) {
  const g = grp(scene, [x, 0, z], [0, ry, 0]); blob(x, z, 1.7, .8, ry);
  mk(g, box(1.3, .03, .44), steel, [0, .9, 0]); mk(g, box(1.3, .025, .44), steel, [0, .35, 0]); mk(g, box(1.24, .24, .4), c, [0, .765, 0]); tube(g, [[-.64, .92, .1], [-.64, .97, .05], [-.64, .97, -.21], [.64, .97, -.21], [.64, .97, .05], [.64, .92, .1]], .007, steel);
  for (const s of [-.31, .31]) { mk(g, box(.56, .16, .02), '#ffffff', [s, .765, .2]); mk(g, cyl(.008, .008, .2, 8), '#9db3ae', [s, .765, .225], [0, 0, Math.PI / 2]); }
  for (const a of [-.6, .6]) for (const b of [-.18, .18]) { mk(g, cyl(.016, .016, .88, 8), '#c3d0cc', [a, .47, b]); mk(g, ball(.035, 12), '#44615d', [a, .035, b]); }
  return g;
}
const L = trolley(-1.0, -.62, 1.0, '#e9edeb');

function label(parent, text, p, w = .23, ry = 0) {
  let ls = text.split('|'); const pn = new Panel(w, .034 * ls.length + .018, 1500); pn.done = false;
  pn.mesh.position.set(...p); pn.mesh.rotation.y = ry; parent.add(pn.mesh);
  pn.draw((q, g, W, H) => { q.rr(0, 0, W, H, 14, q.hot ? C.sun : q.done ? '#cfe6df' : C.white); g.textAlign = 'center'; q.font(36, true); g.fillStyle = C.ink; ls.forEach((t, i) => g.fillText((q.done && !i ? '✓ ' : '') + t, W / 2, 50 + i * 49)); });
  pn.setText = t => { ls = t.split('|'); pn.draw(); };
  return pn;
}
function item(id, parent, p, text, build, { lp = [0, .2, .03], hb = [.23, .3, .22], w, ls = 1 } = {}) {
  const g = grp(parent, p), body = grp(g); build(body);
  const hit = mk(g, box(...hb, 0), new THREE.MeshBasicMaterial(), [0, hb[1] / 2 - .02, 0]); hit.visible = false;
  const t = { id, g, body, hit, label: label(g, text, lp, w) }; hit.userData.t = t; t.label.mesh.userData.t = t; t.label.mesh.scale.setScalar(ls); t.ca = curCa; targets.push(t); return t;
}
const lay = [-Math.PI / 2, 0, 0]; const alive = t => !t.ca || t.ca === CA; curCa = 'nhi';
item('spo2', L, [-.5, .92, .04], 'SpO2 và|điện tim', g => { mk(g, box(.13, .05, .09), '#e8edec', [0, .025, 0]); mk(g, box(.03, .03, .055, .008), '#e23d3d', [.03, .065, .03]); tube(g, [[-.05, .05, 0], [-.04, .09, .03], [.0, .06, .05], [.03, .065, .04]], .004, '#5c6b69'); });
item('B', L, [-.25, .92, .04], 'Ống nghe', g => { tube(g, [[-.06, .015, -.05], [-.03, .015, .03], [.03, .015, .04], [.06, .015, -.03], [.02, .015, -.08]], .006, '#b8324a'); mk(g, cyl(.024, .024, .014), steel, [-.06, .015, -.055]); tube(g, [[.02, .015, -.08], [.05, .02, -.1], [.075, .02, -.07]], .004, steel); });
item('C', L, [0, .92, .04], 'Mạch, CRT,|huyết áp', g => { mk(g, box(.12, .03, .1, .012), '#24508c', [-.01, .015, 0]); mk(g, ball(.026), '#1b2a33', [.075, .024, .03], [0, 0, 0], [1, .8, 1.3]); mk(g, cyl(.032, .032, .014), '#ffffff', [-.03, .045, 0], [.5, 0, 0]); });
item('D', L, [.25, .92, .04], 'Tri giác,|đường huyết', g => { mk(g, cyl(.01, .012, .13, 14), steel, [-.035, .012, 0], [Math.PI / 2, 0, .2]); mk(g, box(.05, .02, .085), '#2b6f9e', [.035, .01, 0]); mk(g, box(.034, .003, .03, 0), '#c8f0d8', [.035, .021, -.015]); });
item('E', L, [.5, .92, .04], 'Nhiệt độ,|xem da', g => { mk(g, box(.026, .016, .12, .008), '#ffffff', [0, .008, 0], [0, .5, 0]); mk(g, box(.018, .003, .03, 0), '#9fe0c8', [.008, .017, .014], [0, .5, 0]); mk(g, ball(.007, 10), '#ff6b57', [-.03, .008, -.055]); });

// dụng cụ khám của ca sản
{ curCa = 'san'; const like = id => targets.find(t => t.id === id && t.ca === 'nhi').body.clone();
  item('mon', L, [-.5, .92, .04], 'SpO2, tim,|huyết áp', g => { g.add(like('spo2')); const c = like('C'); c.scale.setScalar(.7); c.position.set(.05, 0, -.08); g.add(c); });
  item('B', L, [-.25, .92, .04], 'Ống nghe', g => g.add(like('B')));
  item('ref', L, [0, .92, .04], 'Búa|phản xạ', g => { mk(g, cyl(.006, .008, .17, 12), steel, [0, .014, .01], [Math.PI / 2, 0, .3]); mk(g, box(.075, .028, .03, .01), '#d8523f', [.022, .016, -.075], [0, -.3, 0]); });
  item('D', L, [.25, .92, .04], 'Tri giác,|đường huyết', g => g.add(like('D')));
  item('fet', L, [.5, .92, .04], 'Tim thai', g => { mk(g, box(.09, .035, .13, .014), '#f3f0f2', [-.02, .018, 0]); mk(g, box(.055, .003, .04, 0), '#123a33', [-.02, .036, -.025]); mk(g, cyl(.02, .024, .02, 20), '#e88aa0', [.055, .012, .03]); tube(g, [[.0, .02, -.05], [.05, .02, -.07], [.075, .015, -.01], [.055, .02, .025]], .004, '#e88aa0'); });
  curCa = ''; }

/* ---------- xe thuốc 5 ngăn, tủ dụng cụ, đồ bên trong ---------- */
const soft = c => mat(c, { transparent: true, opacity: .72, roughness: .25 });
const SHAPE = {
  amp(g, c) { for (const x of [-.026, 0, .026]) { mk(g, cyl(.009, .009, .045, 14), glass, [x, .011, .004], [Math.PI / 2, 0, 0]); mk(g, cyl(.0092, .0092, .018, 14), c, [x, .011, .008], [Math.PI / 2, 0, 0]); mk(g, cyl(.003, .006, .016, 10), glass, [x, .011, -.026], [-Math.PI / 2, 0, 0]); } },
  vial(g, c) { for (const x of [-.022, .022]) { mk(g, cyl(.016, .016, .04, 18), glass, [x, .02, 0]); mk(g, cyl(.0163, .0163, .02, 18), '#ffffff', [x, .018, 0]); mk(g, cyl(.0166, .0166, .005, 18), c, [x, .023, 0]); mk(g, cyl(.011, .013, .013, 16), c, [x, .046, 0]); } },
  nebule(g, c) { for (let i = 0; i < 5; i++) { const x = -.034 + i * .017; mk(g, box(.015, .016, .042, .004), soft('#e9f3f5'), [x, .012, 0]); mk(g, box(.013, .003, .022, .001), c, [x, .021, .004]); mk(g, box(.012, .008, .02, .003), soft('#e9f3f5'), [x, .012, -.03]); } mk(g, box(.086, .004, .01, .001), soft('#e9f3f5'), [0, .012, .024]); },
  bottle(g, c) { mk(g, cyl(.026, .026, .064, 24), '#f7f7f2', [0, .032, 0]); mk(g, cyl(.0265, .0265, .032, 24), c, [0, .032, 0]); mk(g, cyl(.02, .02, .02, 24), '#ffffff', [0, .076, 0]); },
  bag(g, c) { mk(g, box(.105, .028, .15, .013), soft('#e6f1f4'), [0, .016, 0]); mk(g, box(.07, .003, .07, .001), '#ffffff', [0, .031, -.01]); mk(g, box(.07, .003, .015, .001), c, [0, .0325, -.03]); for (const x of [-.014, .014]) mk(g, cyl(.006, .006, .02, 10), '#dfe7ea', [x, .014, .083], [Math.PI / 2, 0, 0]); },
  iv(g, c) { mk(g, box(.02, .012, .03, .004), c, [0, .01, 0]); for (const s of [-1, 1]) mk(g, box(.02, .003, .024, .001), c, [s * .018, .008, 0]); mk(g, cyl(.003, .003, .04, 8), steel, [0, .01, -.034], [Math.PI / 2, 0, 0]); mk(g, cyl(.007, .007, .03, 12), glass, [0, .01, .028], [Math.PI / 2, 0, 0]); mk(g, box(.05, .003, .035, .001), '#ffffff', [.055, .003, .01]); },
  coil(g, c, r = .045) { for (let i = 0; i < 3; i++) mk(g, new THREE.TorusGeometry(r + i * .005, .0032, 7, 36), soft(c), [0, .006 + i * .004, 0], [Math.PI / 2, 0, 0]); },
  face(g, c, x = 0, z = .01) { const m = mk(g, new THREE.SphereGeometry(.045, 20, 12, 0, 6.3, 0, 1.57), soft('#dff3ec'), [x, .004, z], [0, 0, 0], [.85, .95, 1.1]); mk(g, new THREE.TorusGeometry(.043, .004, 8, 26), soft(c), [x, .006, z], [Math.PI / 2, 0, 0], [.87, 1.12, 1]); return m; },
  cannula(g, c) { SHAPE.coil(g, c); for (const s of [-1, 1]) mk(g, cyl(.0028, .0028, .014, 8), c, [s * .006, .024, .046]); },
  mask(g, c) { SHAPE.coil(g, c, .034); g.children.forEach(o => { o.position.x += .045; o.position.z -= .02; }); SHAPE.face(g, c, -.03); mk(g, cyl(.01, .012, .025, 12), soft('#e9f5f0'), [-.03, .05, .012]); },
  nrb(g, c) { SHAPE.face(g, c, -.035, -.01); mk(g, ball(.042, 18), soft('#e3f4ee'), [.045, .02, .012], [0, 0, 0], [1.05, .45, 1.35]); mk(g, cyl(.01, .01, .05, 12), soft(c), [.005, .03, 0], [0, 0, 1.4]); },
  venturi(g, c) { SHAPE.face(g, '#7fd0b4', -.03, -.012); [c, '#3a8fd6', '#ffffff', '#3fae6a'].forEach((k, i) => mk(g, cyl(.01, .013, .034, 14), k, [.03 + (i % 2) * .03, .018, -.02 + (i > 1) * .042])); },
  hfnc(g, c) { mk(g, box(.13, .16, .1, .018), '#f4f6f5', [0, .08, 0]); mk(g, box(.085, .055, .004, .002), '#0f2a33', [0, .112, .051]); mk(g, box(.05, .012, .002, 0), '#5fe08a', [-.008, .12, .0535]); mk(g, cyl(.013, .013, .01, 18), c, [.035, .058, .052], [Math.PI / 2, 0, 0]); mk(g, cyl(.03, .03, .045, 20), glass, [-.028, .03, .062]); tube(g, [[-.05, .13, .05], [-.09, .1, .06], [-.09, .02, .06], [-.04, .008, .09], [.05, .008, .085]], .008, soft('#bfdcec')); },
  cpap(g, c) { mk(g, box(.12, .1, .1, .02), c, [.01, .05, -.01]); mk(g, box(.07, .035, .004, .002), '#0f2a33', [.01, .06, .041]); const q = grp(g, [-.045, 0, .06]); SHAPE.face(q, '#9fb6c6'); q.scale.setScalar(.8); },
  bvm(g, c) { mk(g, ball(.045, 20), soft(c), [.02, .043, 0], [0, 0, 0], [1.35, .95, .95]); mk(g, cyl(.018, .018, .035, 16), '#e8eeee', [-.05, .043, 0], [0, 0, Math.PI / 2]); const q = grp(g, [-.085, .043, 0], [0, 0, Math.PI / 2]); SHAPE.face(q, '#5c6b69', 0, 0); q.scale.setScalar(.75); mk(g, ball(.028, 14), soft('#e3eef4'), [.095, .03, 0], [0, 0, 0], [1.1, .8, 1]); },
  spacer(g, c) { mk(g, cyl(.024, .024, .12, 22), soft('#e6eff6'), [0, .026, 0], [0, 0, Math.PI / 2]); const q = grp(g, [-.066, .026, 0], [0, 0, Math.PI / 2]); SHAPE.face(q, '#e8963a', 0, 0); q.scale.setScalar(.62); mk(g, box(.03, .024, .026, .008), c, [.072, .026, 0]); mk(g, box(.024, .062, .024, .008), c, [.084, .055, 0], [0, 0, -.12]); mk(g, cyl(.008, .008, .02, 12), steel, [.088, .09, 0]); },
  suction(g, c) { SHAPE.coil(g, '#dfe9ea', .04); mk(g, cyl(.007, .009, .024, 12), c, [.05, .01, .03], [Math.PI / 2, 0, 0]); },
  opa(g, c) { for (const [z, k] of [[-.025, 1.15], [.025, .9]]) { tube(g, [[-.035 * k, .035 * k, z], [-.01, .037 * k, z], [.02 * k, .025, z], [.03 * k, .004, z]], .007, z < 0 ? c : '#e88a8a'); mk(g, box(.004, .024, .022, .001), z < 0 ? c : '#e88a8a', [-.037 * k, .035 * k, z]); } },
  syr(g, c) { [[-.03, .012, .1], [.006, .016, .12], [.05, .02, .13]].forEach(([x, r, l]) => { mk(g, cyl(r, r, l, 16), glass, [x, r + .002, 0], [Math.PI / 2, 0, 0]); mk(g, cyl(r * .8, r * .8, .012, 14), '#22323a', [x, r + .002, l * .12], [Math.PI / 2, 0, 0]); mk(g, cyl(r * .28, r * .28, l * .55, 8), '#ffffff', [x, r + .002, l * .5], [Math.PI / 2, 0, 0]); mk(g, cyl(r * 1.25, r * 1.25, .004, 14), '#ffffff', [x, r + .002, l * .78], [Math.PI / 2, 0, 0]); mk(g, cyl(r * .3, r * .45, .014, 10), c, [x, r + .002, -l / 2 - .006], [Math.PI / 2, 0, 0]); }); },
  gauze(g, c) { for (let i = 0; i < 3; i++) mk(g, box(.062, .008, .062, .002), '#ffffff', [-.035, .005 + i * .009, .005 * i - .01], [0, i * .12, 0]); mk(g, cyl(.026, .026, .05, 22), '#f4f6f5', [.045, .025, -.01]); mk(g, cyl(.0265, .0265, .022, 22), c, [.045, .026, -.01]); mk(g, cyl(.027, .027, .01, 22), '#ffffff', [.045, .055, -.01]); for (const [x, z] of [[.02, .06], [.045, .068], [.07, .058]]) mk(g, ball(.012, 10), '#ffffff', [x, .011, z]); },
  tape(g, c) { for (const [x, r] of [[-.04, .026], [.01, .02]]) { mk(g, new THREE.TorusGeometry(r, r * .42, 10, 28), '#fbfaf5', [x, r * .42, -.01], [Math.PI / 2, 0, 0]); mk(g, cyl(r * .6, r * .6, r * .86, 18), '#d9c9a8', [x, r * .42, -.01]); } tube(g, [[.035, .006, .05], [.07, .006, .02], [.085, .006, -.03], [.06, .006, -.06], [.04, .006, -.03]], .0045, c); },
  ett(g, c) { tube(g, [[-.06, .008, .03], [-.02, .008, -.01], [.03, .008, -.02], [.065, .008, .005]], .005, soft('#e6f1f4')); mk(g, cyl(.007, .007, .02, 12), '#4d8fd1', [-.066, .008, .036], [Math.PI / 2, 0, .8]); mk(g, cyl(.011, .011, .1, 16), steel, [0, .012, .045], [0, 0, Math.PI / 2]); mk(g, box(.01, .004, .07, .002), c, [-.052, .02, .015]); }
};
const boxes = [];
function stock(def, parent, p, bx, o) { const t = item(def.id, parent, p, def.n, g => SHAPE[def.kind](g, def.c), o); t.box = bx; t.def = def; t.label.mesh.visible = false; bx.items.push(t); return t; }
function opener(id, parent, p, text, bx, hb, lp, w, ls = 1) { const t = item(id, parent, p, text, () => { }, { lp, hb, w, ls }); t.hit.position.set(0, 0, 0); t.fixed = t.noScale = true; t.opens = bx; bx.t = t; return t; }

// xe thuốc: ảnh mặt trước cắt theo từng ngăn
const M = grp(scene, [1.12, 0, -.92], [0, -.86, 0]); blob(1.12, -.92, 1.15, .85, -.86);
{
  const body = mat('#e3e6e4', { roughness: .45 });
  mk(M, box(.8, .032, .52), steel, [0, .985, 0]); mk(M, box(.035, .84, .48), body, [-.378, .55, 0]); mk(M, box(.035, .84, .48), body, [.378, .55, 0]); mk(M, box(.79, .84, .02), body, [0, .55, -.23]);
  mk(M, box(.79, .036, .48), body, [0, .952, 0]); mk(M, box(.79, .036, .48), body, [0, .15, 0]); mk(M, box(.72, .77, .01, 0), '#20302f', [0, .55, -.2]);
  tube(M, [[-.385, 1.0, .12], [-.385, 1.055, .08], [-.385, 1.06, -.24], [.385, 1.06, -.24], [.385, 1.055, .08], [.385, 1.0, .12]], .008, steel);
  for (const a of [-.33, .33]) for (const b of [-.19, .19]) { mk(M, cyl(.055, .055, .028, 20), '#6b7276', [a, .057, b], [0, 0, Math.PI / 2]); mk(M, cyl(.03, .03, .05, 12), '#aab0b0', [a, .115, b]); }
  CART.forEach(([name], i) => {
    const y = .86 - i * .1525, g = grp(M, [0, y, 0]), bx = { g, k: 0, open: false, items: [], kind: 'drawer', names: { nhi: name, san: SAN.CART[i][0] }, move: k => { g.position.z = k * .4; } }; boxes.push(bx);
    mk(g, new THREE.PlaneGeometry(.714, .148), pic(`drawer${i}.jpg`), [0, 0, .2425]); mk(g, box(.714, .148, .016, .003), '#eceeed', [0, 0, .2335]);
    const h = mk(g, cyl(.0125, .0125, .67, 14), mat('#c9cccc', { metalness: .45, roughness: .3 }), [0, .001, .268], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) mk(g, box(.016, .016, .03, .003), '#b9bcbc', [s * .315, .003, .254]);
    mk(g, new THREE.PlaneGeometry(.69, .42), pic('tray.jpg'), [0, -.045, .012], [-Math.PI / 2, 0, 0]); for (const s of [-1, 1]) mk(g, box(.008, .085, .43, 0), '#e8eae9', [s * .348, -.02, .012]); mk(g, box(.69, .085, .008, 0), '#e8eae9', [0, -.02, -.2]);
    opener('d' + i, g, [0, 0, .25], name, bx, [.72, .15, .06], [0, .046, .004], .34, .92);
    for (const [ca, list] of [['nhi', CART[i][1]], ['san', SAN.CART[i][1]]]) { curCa = ca; list.forEach((d, n) => { const front = n > 2, m = front ? list.length - 3 : Math.min(3, list.length); const col = n % 3; stock(d, g, [(col - 1) * .211, -.043, front ? .117 : -.078], bx, { lp: [0, front ? .122 : .128, front ? .15 : -.018], hb: [.2, .15, .17], w: .23, ls: .88 }); }); } curCa = '';
  });
}
// máy khí dung trên mặt xe
curCa = 'nhi'; item('neb', M, [-.2, 1.0, -.06], 'Máy khí dung', g => { mk(g, new THREE.PlaneGeometry(.24, .188), pic('nebfront.webp', { transparent: true, alphaTest: .4 }), [0, .094, .0935]); mk(g, box(.226, .155, .17, .045), '#f1f1f0', [0, .095, 0]); for (const x of [-.075, .075]) mk(g, cyl(.012, .012, .02, 12), '#c9cbcb', [x, .01, .05]); }, { lp: [0, .245, .05], hb: [.26, .2, .22], w: .25 });
const nebKit = grp(M, [.17, 1.0, .02]); curCa = 'san';
item('pump', M, [0, 1.0, -.02], 'Bơm tiêm điện', g => { mk(g, box(.34, .13, .15, .018), '#f1f2f0', [0, .066, 0]); mk(g, box(.3, .03, .05, .006), '#d9dfdd', [0, .145, .03]); mk(g, cyl(.017, .017, .15, 18), glass, [-.03, .172, .03], [0, 0, Math.PI / 2]); mk(g, cyl(.013, .013, .07, 14), '#3a8fd6', [-.02, .172, .03], [0, 0, Math.PI / 2]); mk(g, cyl(.005, .005, .09, 10), '#ffffff', [.09, .172, .03], [0, 0, Math.PI / 2]); mk(g, box(.02, .05, .04, .004), '#b9c2c0', [.135, .172, .03]); for (let i = 0; i < 3; i++) mk(g, cyl(.01, .01, .008, 14), ['#2f9e57', '#e23d3d', '#e8c53a'][i], [.06 + i * .035, .06, .077], [Math.PI / 2, 0, 0]); }, { lp: [0, .3, .06], hb: [.38, .24, .2], w: .29 }); targets.at(-1).noScale = true; curCa = '';
{ const g = nebKit; mk(g, box(.3, .014, .29, .006), steel, [0, .008, 0]); mk(g, new THREE.PlaneGeometry(.28, .27), pic('nebkit.jpg'), [0, .0165, 0], [-Math.PI / 2, 0, 0]); }

// tủ dụng cụ hô hấp: đặt đúng chỗ tủ trong ảnh tường, cánh là ảnh thật
const cab = grp(scene, [-2.5, 0, -1.72], [0, Math.PI / 2, 0]); blob(-2.45, -1.72, .75, 1.3);
{
  const w = mat('#d3d6d2', { roughness: .6 }), W = 1.06, HH = 1.9, D = .38;
  mk(cab, box(W, .05, D), w, [0, HH - .025, 0]); mk(cab, box(W, .1, D), w, [0, .05, 0]); mk(cab, box(W, HH, .02), w, [0, HH / 2, -D / 2 + .01]); for (const s of [-1, 1]) mk(cab, box(.03, HH, D), w, [s * (W / 2 - .015), HH / 2, 0]);
  const ys = [1.567, 1.273, .981, .683, .395, .1]; for (const y of ys) mk(cab, box(W - .06, .018, D - .05, .003), '#dfe3e0', [0, y - .009, 0]);
  const bx = { g: grp(cab), k: 0, open: false, items: [], kind: 'cab', doors: [], move: k => { bx.doors[0].rotation.y = -k * 1.95; bx.doors[1].rotation.y = k * 1.95; } }; boxes.push(bx);
  for (const s of [0, 1]) { const g = grp(cab, [(s ? 1 : -1) * (W / 2 - .02), 0, D / 2 + .012]), x = (s ? -1 : 1) * .255; mk(g, box(.508, 1.79, .022, .004), w, [x, .1 + .9, 0]); mk(g, new THREE.PlaneGeometry(.506, 1.786), pic(`door${s}.jpg`), [x, 1.0, .0125]); mk(g, cyl(.008, .008, .16, 10), steel, [x * 1.86, .97, .035]); bx.doors.push(g); }
  opener('cab', cab, [0, 1.0, D / 2 + .02], 'Tủ dụng cụ', bx, [1.0, 1.78, .05], [0, 1.0, .03], .5, 1.5);
  for (const [ca, rows] of [['nhi', CABINET], ['san', SAN.CABINET]]) { curCa = ca; rows.forEach((row, r) => row.forEach((d, n) => stock(d, cab, [-.375 + n * .25, ys[r === 0 ? 1 : r === 1 ? 0 : 2], .03], bx, { lp: [0, r === 1 ? .222 : .165, .14], hb: [.24, .25, .3], w: .235, ls: .95 }))); } curCa = '';
  for (let i = 0; i < 9; i++) mk(cab, box(.12 + (i % 3) * .03, .1 + (i % 2) * .05, .2), ['#b9ccd6', '#d9dcdc', '#a9c9bf'][i % 3], [-.36 + (i % 5) * .18, ys[3 + (i > 4)] + .06, -.02]);
}
// lưu lượng kế oxy trên dải kỹ thuật
item('flow', scene, [-.845, 1.5, -2.7], 'Chỉnh oxy', g => { mk(g, cyl(.017, .017, .05, 14), '#2f9e57', [0, .02, .02], [Math.PI / 2, 0, 0]); mk(g, cyl(.014, .014, .15, 16), glass, [0, -.06, .055]); mk(g, ball(.007, 10), '#e23d3d', [0, -.06, .055]); mk(g, cyl(.016, .016, .02, 14), '#2f9e57', [0, .02, .055]); mk(g, cyl(.02, .02, .07, 16), glass, [0, -.17, .055]); }, { lp: [-.02, .13, .08], hb: [.2, .34, .14], w: .19, ls: 1.5 });
targets.at(-1).hit.position.y = -.06;
// vùng thân trẻ, chỉ hiện nhãn khi đang cầm vật
curCa = 'nhi'; item('kid', bed, [0, .72, .1], 'Dùng cho trẻ', () => { }, { lp: [.33, .32, .1], hb: [.44, .42, .8], w: .24, ls: 1.35 }); { const t = targets.at(-1); t.noScale = true; t.hit.position.y = .16; t.label.mesh.visible = false; }
curCa = 'san'; item('kid', scene, [0, .72, -1.45], 'Dùng cho sản phụ', () => { }, { lp: [.42, .5, .15], hb: [.6, .5, 1.5], w: .31, ls: 1.35 }); { const t = targets.at(-1); t.noScale = true; t.hit.position.y = .16; t.label.mesh.visible = false; }
item('side', scene, [-.62, 1.17, -1.6], 'Tư thế', () => { }, { lp: [0, 0, 0], hb: [.01, .01, .01], w: .25, ls: 1.35 }); targets.at(-1).noScale = true;
item('prot', scene, [-.5, 1.06, -1.3], 'Chèn gối,|giữ an toàn', () => { }, { lp: [0, 0, 0], hb: [.01, .01, .01], w: .24, ls: 1.2 }); targets.at(-1).noScale = true;
item('A', scene, [-.3, 1.52, -2.3], 'Xem đường thở', () => { }, { lp: [0, 0, 0], hb: [.01, .01, .01], w: .29, ls: 1.35 }); { const t = targets.at(-1); t.noScale = true; t.hit.removeFromParent(); t.hit = mk(W.head, ball(.15, 10), new THREE.MeshBasicMaterial()); t.hit.visible = false; t.hit.userData.t = t; }
curCa = '';
const ring = mk(scene, new THREE.RingGeometry(.15, .19, 40), new THREE.MeshBasicMaterial({ color: '#ff6b57', transparent: true, opacity: .9 }), [0, .012, 0], [-Math.PI / 2, 0, 0]); ring.visible = false;
// biển tên bệnh viện trên tường đầu giường, logo ở trên, chữ xanh lá đậm ở dưới
const sign = new Panel(2.3, .74, 900); sign.mesh.position.set(0, 2.47, -2.735); scene.add(sign.mesh);
const signDraw = im => sign.draw((p, g, W, H) => { let px = 150; do p.font(px -= 2, true); while (g.measureText(SIGN.text).width > W - 40); g.textAlign = 'center'; g.fillStyle = '#0a7d33'; g.fillText(SIGN.text, W / 2, H - 60); g.textAlign = 'left'; if (im) { const h = H - px - 90, w = h * im.width / im.height; g.drawImage(im, (W - w) / 2, 10, w, h); } });
let logoIm = null; signDraw(); if (SIGN.logo) { logoIm = new Image(); logoIm.onload = () => { signDraw(logoIm); const e = $('logo'); e.src = logoIm.src; e.hidden = false; }; logoIm.src = 'img/' + SIGN.logo; }

curCa = 'nhi'; item('A', bed, [-.27, 1.02, -.4], 'Xem đường thở', () => { }, { lp: [-.13, .27, .14], hb: [.01, .01, .01], w: .29, ls: 1.35 });
{ const t = targets.at(-1); t.hit.removeFromParent(); t.hit = mk(K.head, ball(.15, 10), new THREE.MeshBasicMaterial(), [0, 0, 0]); t.hit.visible = false; t.hit.userData.t = t; t.body = K.head; t.noScale = true; }
curCa = ''; item('hx', mom, [0, 0, 0], 'Hỏi mẹ', () => { }, { lp: [0, 1.79, .05], hb: [.46, 1.7, .4], w: .17, ls: 1.6 }); targets.at(-1).noScale = true;
item('help', scene, [-.72, 1.17, -2.73], 'Gọi hỗ trợ', g => { mk(g, box(.13, .13, .03), '#ffffff'); mk(g, cyl(.045, .045, .03), '#e2322a', [0, 0, .025], [Math.PI / 2, 0, 0]); }, { lp: [0, .125, .05], hb: [.26, .3, .1], ls: 1.6 });
targets.at(-1).hit.position.y = .03;
const clockT = item('clock', scene, [-.62, 1.93, -2.72], 'Tới lần đánh giá sau', g => { mk(g, cyl(.17, .17, .03, 40), '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0]); mk(g, new THREE.TorusGeometry(.17, .014, 10, 48), C.deep, [0, 0, .012]); for (let i = 0; i < 12; i++) mk(g, box(.008, i % 3 ? .018 : .034, .004, 0), C.deep, [Math.sin(i * Math.PI / 6) * .14, Math.cos(i * Math.PI / 6) * .14, .017]); }, { lp: [0, -.255, .05], hb: [.4, .56, .1], w: .42, ls: 1.6 });
clockT.hit.position.y = -.05;
const handM = grp(clockT.body, [0, 0, .022]); mk(handM, box(.008, .12, .004, 0), C.deep, [0, .05, 0]);
const handS = grp(clockT.body, [0, 0, .027]); mk(handS, box(.004, .14, .003, 0), C.coral, [0, .055, 0]);
// nhãn quay về phía người dùng
clockT.g.scale.setScalar(.78);
const here = { x: 0, z: 0 };
const face = () => { scene.updateMatrixWorld(); for (const t of targets) if (!t.fixed) t.label.mesh.lookAt(here.x, 1.5, here.z); };

// gộp các khối đứng yên cùng chất liệu để kính vẽ ít lượt hơn
function weld(root, skip = []) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map();
  (function walk(o) { if (skip.includes(o) || o.userData.t) return; if (o.isMesh && !o.material.map && !o.material.transparent) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } o.children.forEach(walk); })(root);
  for (const [m, list] of by) { if (list.length < 2) continue; const gs = list.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }); const g = mergeGeometries(gs); if (!g) continue; root.add(new THREE.Mesh(g, m)); list.forEach(o => { o.children.length ? (o.geometry = new THREE.BufferGeometry()) : o.removeFromParent(); }); }
}
{ const live = targets.map(t => t.g); weld(room); weld(bedS, [backS]); weld(backS); weld(W.pads); weld(bed, [kid, ...live]); weld(L, live); weld(M, [...boxes.map(b => b.g), ...live]); for (const b of boxes) weld(b.g, live); weld(cab, [...boxes.map(b => b.g), ...boxes.flatMap(b => b.doors || []), ...live]); weld(mom, [K.momHead, ...live]); weld(K.momHead); for (const t of targets) if (!t.noScale && t.id !== 'clock' && t.body.children.length) weld(t.body); }

/* ---------- monitor và bảng thăm khám ---------- */
const mon = new Panel(.78, .52, 900), monG = grp(scene, [-1.52, 1.86, -2.3], [0, .55, 0]);
mk(monG, box(.86, .6, .06, .025), '#2a3937', [0, 0, -.035]); mk(monG, cyl(.025, .025, .6, 10), '#9db3ae', [0, -.1, -.37], [Math.PI / 2, 0, 0]); monG.add(mon.mesh);
const board = new Panel(.92, .84, 1000); board.mesh.position.set(1.66, 1.68, -2.1); board.mesh.rotation.y = -.66; board.mesh.scale.setScalar(1.12); scene.add(board.mesh);
{ const b = mk(scene, box(.96, .88, .03, .015), '#3f8d86', [0, 0, 0]); b.position.copy(board.mesh.position); b.rotation.copy(board.mesh.rotation); b.translateZ(-.02); b.scale.setScalar(1.12); }
// nhãn hiệu DrHuy: chỉ hai chỗ, cửa tủ dụng cụ và mặt trước xe thuốc
gan(boxes.find(b => b.kind === 'cab').doors[1], nhanHieu(.17), [-.255, 1.853, .0135]); gan(M, nhanHieu(.15), [-.28, .952, .2415]);

// tấm kết quả cuối giường, dễ đọc khi đang nhìn trẻ
const tag = new Panel(.8, .3, 1100); tag.mesh.position.set(0, .83, -.655); tag.mesh.rotation.x = -.5; scene.add(tag.mesh); const tagB = mk(scene, box(.83, .33, .015, .007), '#3f8d86', [0, 0, 0]); { const b = tagB; b.position.copy(tag.mesh.position); b.rotation.copy(tag.mesh.rotation); b.translateZ(-.01); }
const drawTag = () => tag.draw((p, g, W, H) => { p.rr(0, 0, W, H, 8, C.white); const n = S.find[1].length, y = p.text(S.find[0], 26, 50, W - 52, 36, { b: true, c: C.deep }); p.text(S.find[1], 26, y, W - 52, n > 170 ? 27 : 32, { lh: 1.28 }); });
const modal = new Panel(1.3, .96, 1000); modal.mesh.visible = false; modal.mesh.renderOrder = 10; modal.mesh.material.depthTest = false; scene.add(modal.mesh);
let modalAt = 0;
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function placeModal() {
  camera.getWorldPosition(_v); camera.getWorldQuaternion(_q);
  if (renderer.xr.isPresenting) {
    _e.setFromQuaternion(_q, 'YXZ'); const y = _e.y, d = 1.35;
    modal.mesh.position.set(_v.x - Math.sin(y) * d, clamp(_v.y - .08, 1, 2), _v.z - Math.cos(y) * d); modal.mesh.rotation.set(0, y, 0);
  } else {
    const t = Math.tan(camera.fov * Math.PI / 360), d = Math.max(modal.h / 2 / t / .9, modal.w / 2 / (t * camera.aspect) / .94);
    modal.mesh.position.set(0, 0, -d).applyQuaternion(_q).add(_v); modal.mesh.quaternion.copy(_q);
  }
}
function openModal(fn, say) { modal.hover = -1; modal.draw(fn); modal.mesh.visible = true; document.body.classList.add('ask'); modalAt = performance.now(); placeModal(); if (say) live(say); }
const closeModal = () => { modal.mesh.visible = false; document.body.classList.remove('ask'); };
const live = t => { $('live').textContent = t; };
const frame = (p, g, W, H, title) => { p.rr(0, 0, W, H, 28, C.white); g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 28); g.clip(); g.fillStyle = C.deep; g.fillRect(0, 0, W, 104); g.restore(); p.text(title, 48, 68, W - 96, 42, { b: true, c: '#fff' }); };

/* ---------- trạng thái ca ---------- */
let S, THU = null; // THU: nhân vật mới và bộ điều khiển chung. Thêm ?cu vào địa chỉ để xem bản cũ
const fresh = () => ({ on: false, over: false, t: 0, done: {}, pts: {}, pen: {}, lost: {}, rounds: 0, wait: false, nebOn: false, gas: 'oxy', cup: {}, lastCup: null, nebT: 0, dev: null, hold: null, iv: false, sev: 1, worse: 0, sed: 0, hrx: 0, o2At: 0, find: ['Chưa có kết quả', CA === 'san' ? 'Sản phụ đang co giật. Giữ an toàn trước, rồi thở oxy, lập đường truyền, dùng thuốc. Dụng cụ khám ở xe trái.' : 'Khám: chọn đầu trẻ, dụng cụ ở xe trái hoặc hỏi mẹ. Điều trị: mở tủ hoặc ngăn thuốc, cầm vật rồi dùng cho trẻ.'], v: CA === 'san' ? { spo2: 88, rr: 6, hr: 138, sys: 186, dia: 120, fhr: 92 } : { spo2: 87, rr: 52, hr: 156, sys: 98, dia: 62, fhr: 0 }, sz: CA === 'san' ? 75 : 0, ended: 0, re: false, stage: 0, tox: false, toxT: 0, side: false, pose: 'fowler', mg: false, mnt: false, rate: 0, bp: false, bpAt: 0, calci: false, apnea: false, late: false, ctg: false });
const fio2 = () => S.nebOn ? (S.gas === 'oxy' ? .5 : .21) : S.dev ? S.dev.fi : .21;
const goalSp = (s, w) => { if (THU) return THU.dk.spo2(S, s, w, fio2()); const base = 87 + 6.5 * (1 - s) - w * 6, f = fio2(); return base + (98.6 - base) * .8 * (1 - Math.exp(-(f - .21) / .18)) - (S.nebOn && S.gas !== 'oxy' ? 2 : 0); };
const goal = () => CA === 'san' ? goalSan() : goalNhi();
const goalNhi = () => { if (THU) return THU.dk.dich(S, fio2());
  const s = S.sev, w = S.worse; let sp = goalSp(s, w), rr = 28 + 24 * s + w * 5 - (S.dev?.rr || 0), hr = 120 + 36 * s + S.rounds * 4 + w * 8 + S.hrx;
  if (S.sed > 0) { const k = clamp(S.sed / 5, 0, 1); sp -= 14 * k; rr -= 32 * k; }
  return { spo2: clamp(sp, 60, 99), rr: Math.max(10, rr), hr };
};
const view = () => ({ ...S.v, sz: S.sz > 0, stage: S.stage, tox: S.tox, pose: S.pose, sev: S.sev, o2: fio2() > .21 });
const mmss = t => t >= 3600 ? `${Math.floor(t / 3600)} giờ ${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}` : `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const num = x => String(x).replace('.', ',');

function drawBoard() {
  board.draw((p, g, W, H) => {
    p.rr(0, 0, W, H, 10, C.white); let x = 34;
    for (const k of ['A', 'B', 'C', 'D', 'E']) { const on = S.done[CA === 'san' ? { A: 'A', B: 'B', C: 'mon', D: 'D', E: 'fet' }[k] : k]; p.rr(x, 30, 84, 84, 12, on ? C.deep : C.soft); p.font(48, true); g.textAlign = 'center'; g.fillStyle = on ? '#fff' : '#7d9a95'; g.fillText(k, x + 42, 90); g.textAlign = 'left'; x += 100; }
    p.text((S.t < 3600 ? 'Phút ' : '') + mmss(S.t), W - 330, 88, 320, 40, { b: true, c: C.deep });
    const y = p.text(S.find[0], 34, 186, W - 68, 42, { b: true, c: C.deep }); p.text(S.find[1], 34, y + 4, W - 68, S.find[1].length > 190 ? 34 : 38);
    const tx = [S.nebOn ? 'đang khí dung' : S.dev && S.dev.t, S.rounds && `giãn phế quản ${S.rounds}/3`, S.done.ster && 'corticoid', S.mnt ? `magnesi ${num(S.rate)} g/giờ` : S.mg && 'magnesi tấn công', S.bp && 'thuốc hạ áp', S.iv && 'đường truyền'].filter(Boolean);
    g.fillStyle = C.line; g.fillRect(34, H - 190, W - 68, 3); p.text(tx.length ? 'Đang dùng: ' + tx.join(', ') : 'Chưa có can thiệp nào', 34, H - 148, W - 68, 28, { c: '#35615c' });
    p.button(34, H - 92, 300, voiceOn ? 'Tắt lời đọc' : 'Bật lời đọc', () => { voiceOn = !voiceOn; if (!voiceOn) hush(); drawBoard(); }, { px: 28, alt: true }); if (S.on) p.button(W - 294, H - 92, 260, 'Kết thúc ca', askEnd, { px: 28, alt: true });
  });
}
const tell = (a, b, pre) => { S.find = [a, b]; drawBoard(); drawTag(); $('hint').textContent = a + '. ' + b; live(a + '. ' + b); if (pre !== false) speak([...(pre || []), ...N(a, b)]); };
const demo = () => CA === 'nhi' && THU?.gv.demo; // đang trình diễn ba mức, không chấm điểm
const found = (id, a, pre) => tell(...(demo() && THU.gv.loi(id, a) || Q.FIND[id](a)), demo() ? [] : pre);
const T = id => targets.find(t => t.id === id && alive(t));
const mark = id => { S.done[id] = true; const t = T(id); if (t && !t.label.done) { t.label.done = true; t.label.draw(); } };
const score = (id, n) => { if (!demo() && !(id in S.pts) && maxOf(id)) S.pts[id] = Math.max(0, n); };
const maxOf = id => Q.POINTS.find(p => p[0] === id)?.[2] ?? 0;
const penal = (id, n, why) => { if (n && !demo() && !(id in S.pen)) { S.pen[id] = [n, why]; return ` Trừ ${n} điểm.`; } return ''; };

function ask(key, then) {
  const q = Q.ASK[key]; let lost = 0; const max = maxOf(key), tried = new Set();
  const show = (note) => openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Quyết định'); let y = p.text(q.q, 48, 168, W - 96, 38, { b: true }) + 4;
    q.opts.forEach(([t, bad], i) => { y = tried.has(i) ? dim(p, 48, y, W - 96, t) : p.button(48, y, W - 96, t, () => { if (bad) { lost += q.cost; tried.add(i); beep(180, .25); show(bad); speak(N(bad)); } else { score(key, Math.max(0, max - lost)); closeModal(); then(); } }, { alt: true }); y += 14; });
    if (note) p.text(note, 48, Math.max(y + 34, H - 190), W - 96, 30, { c: '#a32c1a', b: true });
  }, note || q.q + ' ' + q.opts.map((o, i) => `${i + 1}. ${o[0]}`).join('. '));
  show(); speak(N(q.q, ...q.opts.map(o => o[0])));
}
function dim(p, x, y, w, t) { p.font(30); const ls = p.lines(t, w - 48), h = Math.max(74, ls.length * 39 + 32); p.rr(x, y, w, h, 12, '#f3f3ee'); let ty = y + (h - ls.length * 39) / 2 + 29; p.g.fillStyle = '#93a5a1'; for (const l of ls) { p.g.fillText(l, x + 24, ty); p.g.fillRect(x + 24, ty - 11, p.g.measureText(l).width, 2); ty += 39; } return y + h; }
const FACE = {}; for (const n of ['kid', 'mom']) { FACE[n] = new Image(); FACE[n].onload = () => { if (modal.mesh.visible) modal.draw(); }; FACE[n].src = `img/${n}.jpg`; }
function portrait(p, g, W, n) { const im = FACE[n]; if (!im.complete || !im.width) return 0; const w = 330, h = w * im.height / im.width; g.save(); g.beginPath(); g.roundRect(W - 48 - w, 136, w, h, 16); g.clip(); g.drawImage(im, W - 48 - w, 136, w, h); g.restore(); return w + 36; }
const info = (title, paras, btn, cb, who, pre) => { speak([...(pre || []), ...N(title, ...paras)]); openModal((p, g, W, H) => { frame(p, g, W, H, title); const cut = who ? portrait(p, g, W, who) : 0; let y = 176; const px = paras.join('').length > 330 ? 34 : 38; for (const t of paras) y = p.text(t, 48, y, W - 96 - cut, px) + 22; p.button(48, H - 126, W - 96, btn, () => { closeModal(); hush(); cb?.(); }); }, title + '. ' + paras.join(' ')); };

/* ---------- đi lại trong phòng ---------- */
const free = (x, z) => Math.abs(x) < 2.35 && z > -2.35 && z < 2.05 && !(Math.abs(x) < .72 && z < -.42) && Math.hypot(x - 1.12, z + .92) > .5 && Math.hypot(x + 1, z + .62) > .42 && !(x > .5 && z < -1.6 && x < 1.25);
function goTo(x, z, lx, lz, ly = 1.25) {
  const look = lx !== undefined, want = look ? Math.atan2(-(lx - x), -(lz - z)) : 0; here.x = x; here.z = z;
  if (renderer.xr.isPresenting) { if (look) { camera.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ'); turn(want - _e.y); rig.updateMatrixWorld(true); } camera.getWorldPosition(_v); rig.position.x += x - _v.x; rig.position.z += z - _v.z; } else { rig.position.set(x, 0, z); if (look) { yaw = want; pitch = clamp(Math.atan2(ly - 1.62, Math.hypot(lx - x, lz - z)), -1.1, .9); } camera.rotation.set(pitch, yaw, 0); camera.updateWorldMatrix(true, false); }
  face();
}

/* ---------- cầm, cất, dùng ---------- */
let inHand = null;
function carry() { inHand?.removeFromParent(); inHand = null; const t = S.hold; if (!t) return; inHand = t.body.clone(); inHand.visible = true; inHand.scale.setScalar(1); inHand.traverse(o => { o.frustumCulled = false; if (o.userData.gom) o.layers.set(0); }); if (renderer.xr.isPresenting) { ctrls[last].add(inHand); inHand.position.set(0, -.01, -.13); } else { camera.add(inHand); inHand.position.set(.2, -.17, -.5); inHand.rotation.set(.55, -.25, 0); } }
function take(t) { if (S.hold) putBack(true); S.hold = t; t.body.visible = false; t.label.setText('Cất lại'); aimLabels(); carry(); beep(520, .05); const n = t.def.n.replace('|', ' '); tell('Đang cầm ' + n, t.def.to === 'neb' ? 'Chọn máy khí dung trên xe để bỏ thuốc vào bầu. Chọn lại chỗ cũ để cất.' : `Chọn ${WHO()} để dùng rồi chỉnh liều hay lưu lượng. Chọn lại chỗ cũ để cất.`, false); speak(N('Đang cầm ' + n)); }
function putBack(quiet) { const t = S.hold; if (!t) return; S.hold = null; t.body.visible = true; t.label.setText(t.def.n); aimLabels(); carry(); if (!quiet) { beep(400, .05); tell('Đã cất', t.def.n.replace('|', ' ') + ' về đúng chỗ.', false); } }
const aimLabels = () => { T('kid').label.mesh.visible = !!S.hold && S.hold.def.to !== 'neb'; const n = T('neb')?.label; if (!n) return; n.setText(S.hold?.def.to === 'neb' ? 'Bỏ thuốc vào đây' : 'Máy khí dung'); };
function toggle(bx) {
  const on = !bx.open; for (const b of boxes) if (b.open && (b === bx || b.kind === bx.kind)) setOpen(b, false); if (on) setOpen(bx, true); hiss(.18);
  if (on && bx.kind === 'cab') goTo(-1.42, -1.72, -2.5, -1.72, 1.3);
  if (on && bx.kind === 'drawer') { const far = Math.hypot(here.x - .38, here.z + .1) > .5; if (far || !renderer.xr.isPresenting) goTo(far ? .38 : here.x, far ? -.1 : here.z, .84, -.68, bx.g.position.y); }
}
function setOpen(b, on) { b.open = on; for (const t of b.items) t.label.mesh.visible = on && alive(t); if (b.kind === 'cab') b.t.hit.position.y = on ? 9 : 0, b.t.label.mesh.position.y = on ? 1.04 : 1.0, b.t.label.setText(on ? 'Đóng tủ' : 'Tủ dụng cụ'); }

// bảng chỉnh liều, lưu lượng
function setup(def, title, note, yes, go, start) {
  const f = def.f || [], ix = start || f.map(q => q[4]), val = () => Object.fromEntries(f.map((q, i) => [q[0], q[2][ix[i]]]));
  const show = keep => openModal((p, g, W, H) => {
    frame(p, g, W, H, title); let y = 140;
    f.forEach((q, i) => { y = p.step(48, y, W - 96, q[1], `${num(q[2][ix[i]])} ${q[3]}`, ix[i] > 0 && (() => { ix[i]--; beep(480, .04); modal.draw(); }), ix[i] < q[2].length - 1 && (() => { ix[i]++; beep(560, .04); modal.draw(); })) + 18; });
    p.text(note, 48, y + 44, W - 96, 34, { c: '#35615c' });
    p.button(48, H - 126, 720, yes, () => { closeModal(); go(val(), ix); }); p.button(792, H - 126, W - 840, 'Quay lại', closeModal, { alt: true });
  }, title);
  show();
}
const WHO = () => Q.WHO || 'trẻ';
const NAME = d => d.n.replace('|', ' ');
function apply(t, sub) {
  const d0 = t.def; if (d0.modes && !sub) { speak(N(d0.ask, ...d0.modes.map(m => m.n))); return openModal((p, g, W, H) => { frame(p, g, W, H, NAME(d0)); let y = p.text(d0.ask, 48, 176, W - 96, 38) + 30; for (const m of d0.modes) y = p.button(48, y, W - 96, m.n, () => { closeModal(); hush(); apply(t, m); }) + 22; p.button(48, H - 126, W - 96, 'Quay lại', closeModal, { alt: true }); }, d0.ask + ' ' + d0.modes.map(m => m.n).join('. ')); }
  const d = sub ? { ...d0, ...sub } : d0; if (d0.iv && !S.iv) return info('Chưa có đường truyền', [`${NAME(d)} cần đường tĩnh mạch. ${CA === 'san' ? 'Kim luồn 18G ở ngăn 5 của xe thuốc.' : 'Kim luồn ở ngăn 5 của xe thuốc.'}`], 'Quay lại');
  if (d.id === 'mdi' && S.wait) return info('Đang chờ đáp ứng', ['Lượt giãn phế quản vừa rồi chưa đánh giá lại. Chọn đồng hồ trên tường trước.'], 'Quay lại');
  setup(d, sub ? 'Magnesi sulfat: ' + sub.n.toLowerCase() : NAME(d), `${CA === 'san' ? 'Sản phụ 68 kg' : 'Trẻ 16 kg'}. ${d.f ? 'Chỉnh mức bằng nút trừ và cộng, sau đó xác nhận.' : 'Xác nhận để thực hiện.'}`, 'Dùng cho ' + WHO(), (v, ix) => result(t, v, ix, sub));
}
function result(t, v, ix, sub) {
  const d = sub || t.def; if (demo() && d.id === 'bvm') { audio(); putBack(true); return THU.gv.bopBong(true); } const q = d.use(v, S); audio();
  if (q.lost) { const lk = CA === 'san' ? d.id : 'ster'; S.lost[lk] = (S.lost[lk] || 0) + q.lost; beep(180, .25); return info(q.t, [q.m, 'Thuốc chưa được dùng. Hãy chỉnh lại liều.'], 'Chỉnh lại', () => apply(t, sub)); }
  if (q.bad) { beep(180, .25); return info(q.t, [q.m], 'Chỉnh lại', () => apply(t, sub)); }
  putBack(true); mark(d.id); if (sub && t.def.modes.every(m => S.done[m.id])) mark(t.def.id); const cost = penal(d.id, q.pen, q.t);
  if (q.dev) wear({ ...q.dev, t: q.t, ix, def: d });
  if (q.fx) q.fx(S); if (q.pts) score(...q.pts); if (CA === 'san') drawPump();
  if (q.line) { S.iv = true; K0.iv.visible = true; }
  if (q.ster) { S.done.ster = true; score('ster', maxOf('ster') - (S.lost.ster || 0)); }
  if (q.sed) S.sed = .01; if (q.wake) { S.sed = 0; }
  if (q.hr) S.hrx += q.hr;
  if (q.round) startRound({ salb: q.round.salb }, 'mdi');
  beep(cost ? 170 : 660, cost ? .4 : .12); const pre = q.sed ? [Q.LINES.sed] : q.line ? [Q.LINES.iv] : []; tell(q.t, q.m + cost, cost ? false : pre); if (cost) info(q.t, [q.m, cost.trim()], 'Tiếp tục xử trí', null, null, pre);
}
function wear(dev) { S.dev = dev; dress(); hiss(.8); }
function dress() { const id = !S.nebOn && S.dev?.id; K0.can.visible = id === 'cannula' || id === 'hfnc'; K0.o2.visible = !!id && !K0.can.visible; K0.bag.visible = id === 'nrb'; K0.adp.visible = id === 'venturi'; K0.neb.visible = S.nebOn; }

// khí dung
const cupText = c => [c.salb && `salbutamol ${num(c.salb)} mg`, c.ipra && `ipratropium ${c.ipra} mcg`, c.bude && `budesonid ${num(c.bude)} mg`].filter(Boolean).join(', ') || 'trống';
function nebPanel() {
  const t = S.hold;
  if (t) {
    if (t.def.to !== 'neb') return info('Không dùng với máy khí dung', [`${NAME(t.def)} không bỏ vào bầu khí dung. Chọn trẻ để dùng.`], 'Quay lại');
    if (S.wait) return info('Đang chờ đáp ứng', ['Chọn đồng hồ trên tường để tới lần đánh giá sau, rồi pha lượt tiếp theo.'], 'Quay lại');
    return setup(t.def, NAME(t.def), `Trong bầu hiện có: ${cupText(S.cup)}. Có thể bỏ thêm thuốc khác trước khi chạy máy.`, 'Bỏ vào bầu', v => { S.cup[t.def.id] = v.d; mark(t.def.id); putBack(true); beep(660, .1); tell('Bầu khí dung', `Đang có ${cupText(S.cup)}. Chọn máy khí dung để chạy hoặc lấy thêm thuốc.`, false); speak(N('Đã bỏ thuốc vào bầu khí dung.')); });
  }
  if (S.wait) return info('Máy khí dung', [S.nebOn ? 'Máy đang chạy. Chọn đồng hồ trên tường để tới lần đánh giá sau.' : 'Đang chờ đáp ứng của lượt vừa rồi.'], 'Quay lại');
  openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Máy khí dung'); let y = p.text('Trong bầu: ' + cupText(S.cup), 48, 176, W - 96, 38, { b: true }) + 10;
    y = p.text('Khí nguồn', 48, y + 26, W - 96, 32) - 6; const w = (W - 116) / 2; for (const [i, k, n] of [[0, 'oxy', 'Oxy tường 6–8 L/phút'], [1, 'air', 'Khí nén của máy']]) p.button(48 + i * (w + 20), y, w, (S.gas === k ? '✓ ' : '') + n, () => { S.gas = k; beep(560, .04); modal.draw(); }, { alt: S.gas !== k });
    y += 104; if (S.lastCup && !Object.keys(S.cup).length) y = p.button(48, y, W - 96, 'Pha lại như lần trước: ' + cupText(S.lastCup), () => { S.cup = { ...S.lastCup }; modal.draw(); }, { alt: true }) + 14;
    if (!Object.keys(S.cup).length) p.text('Bầu đang trống. Lấy thuốc khí dung ở ngăn 2 rồi chọn máy này.', 48, y + 36, W - 96, 32, { c: '#a32c1a' }); else p.button(48, y, W - 96, 'Đổ bỏ thuốc trong bầu', () => { S.cup = {}; modal.draw(); }, { alt: true });
    p.button(48, H - 126, 720, 'Đeo mask, chạy máy', runNeb); p.button(792, H - 126, W - 840, 'Quay lại', closeModal, { alt: true });
  }, 'Máy khí dung. Trong bầu: ' + cupText(S.cup));
}
function runNeb() {
  if (!Object.keys(S.cup).length) return beep(180, .2);
  const r = cupCheck(S.cup, S.gas); if (r.stop) { beep(180, .25); return info('Chưa chạy máy', r.m, 'Quay lại', nebPanel); }
  closeModal(); score('neb', r.pts); S.lastCup = { ...S.cup }; if (S.cup.salb > 5) S.hrx += 14; hiss(2.5); startRound(S.cup, S.gas); S.cup = {};
  const end = 'Chọn đồng hồ trên tường để tới lần đánh giá sau.', ti = `Khí dung lần ${S.rounds}`; tell(ti, (r.m.length ? r.m.join(' ') : r.good) + ' ' + end, false);
  if (r.m.length) info(ti + ': cần chỉnh', [...r.m, 'Lượt này vẫn chạy. ' + end], 'Đã hiểu'); else speak(N(ti, r.good, end));
}
function startRound(cup, gas) { S.rounds++; S.wait = true; S.nebT = S.t; S.nebOn = gas !== 'mdi'; S.next = THU ? THU.dk.sauThuoc(S, cup) : S.sev * (cup.salb < 2.5 ? .9 : cup.ipra === 250 ? .72 : .8) * (S.done.ster ? .97 : 1); if (gas === 'mdi') { score('neb', 7); } mark(gas === 'mdi' ? 'mdi' : 'neb'); T('neb').label.done = false; T('neb').label.draw(); dress(); }

/* ---------- hành động ---------- */
function act(id) {
  if (!S.on || modal.mesh.visible) return;
  audio(); const t = T(id), first = !S.done[id];
  if (t.opens) return toggle(t.opens);
  if (demo() && THU.gv.chan(id, t)) return;
  if (t.def) return S.hold === t ? putBack() : take(t);
  if (id === 'neb') return nebPanel();
  if (CA === 'san' && !(S.hold && (id === 'kid' || id === 'A')) && actSan(id, first)) return;
  if (S.hold && (id === 'kid' || id === 'A')) return S.hold.def.to === 'neb' ? info('Thuốc này dùng qua máy khí dung', [`Chọn máy khí dung trên xe để bỏ ${NAME(S.hold.def).toLowerCase()} vào bầu.`], 'Quay lại') : apply(S.hold);
  if (id === 'kid') return tell('Chưa cầm vật nào', `Mở tủ dụng cụ hoặc ngăn thuốc, chọn một vật rồi chọn ${WHO()}.`);
  if (id === 'flow') { const d = S.dev; if (!d) return info('Chưa có dụng cụ oxy', ['Lấy dụng cụ thở oxy trong tủ kính trước, sau đó chỉnh lưu lượng tại đây.'], 'Quay lại'); return setup(d.def, 'Chỉnh ' + NAME(d.def).toLowerCase(), `SpO2 hiện tại ${Math.round(S.v.spo2)}%. ${CA === 'san' ? 'Mục tiêu từ 94%.' : 'Mục tiêu 94–98%.'}`, 'Áp dụng', (v, ix) => { const q = d.def.use(v, S); wear({ ...q.dev, t: q.t, ix, def: d.def }); if (q.pts) score(...q.pts); tell(q.t, q.m); }, [...d.ix]); }
  if (id === 'clock' && CA === 'san') return jumpSan();
  if (id === 'clock') return S.wait ? jump() : info('Chưa thể rời trẻ', ['Trẻ chưa được giãn phế quản ở lượt này. Cho thuốc trước, sau đó dùng đồng hồ để tới lần đánh giá kế tiếp.'], 'Quay lại');
  if (id === 'hx') return history();
  if (id === 'spo2') K.probe.visible = K.leads.visible = true;
  if (id === 'B') return stetho();
  if (id === 'C') listen({ site: Q.SITES[4], on: 'x', secs: 5 });
  mark(id); score(id, maxOf(id)); if (first) beep(660, .12); found(id, view(), Q.LINES[id] ? [Q.LINES[id]] : []);
}
// hỏi bệnh sử: chọn câu hỏi, mẹ trả lời bằng giọng nói
function history() {
  if (!S.done.hx && fio2() <= .21) S.pen.hx1 = Q.HX_EARLY; S.asked ??= new Set(); let now = -1;
  openModal((p, g, W, H) => {
    frame(p, g, W, H, Q.KIN || 'Hỏi mẹ'); const cut = CA === 'nhi' ? portrait(p, g, W, 'mom') : 0; let y = 132;
    Q.HX.forEach(([q], i) => { y = p.button(48, y, W - 96 - cut, (S.asked.has(i) ? '✓ ' : '') + q, () => { now = i; S.asked.add(i); if (S.asked.size >= Q.HX_MIN) { score('hx', maxOf('hx')); mark('hx'); } modal.draw(); live(Q.HX[i][1]); speak([['m', Q.HX[i][1]]]); }, { px: 27, alt: now !== i }) + 10; });
    if (now >= 0) p.text('“' + Q.HX[now][1] + '”', 48, y + 44, W - 96, 34, { b: true, c: C.deep }); else p.text(`Chọn câu để hỏi. Hỏi ít nhất ${Q.HX_MIN} câu.`, 48, y + 44, W - 96, 32, { c: '#35615c' });
    p.button(48, H - 104, W - 96, 'Hỏi xong', () => { closeModal(); if (S.done.hx) found('hx', view(), []); else tell('Bệnh sử chưa đủ', `Mới hỏi ${S.asked.size} câu. Chọn ${CA === 'san' ? 'chị gái' : 'mẹ'} để hỏi tiếp.`, false); });
  }, (Q.KIN || 'Hỏi mẹ') + '. ' + Q.HX.map((q, i) => `${i + 1}. ${q[0]}`).join(' ')); hush();
}
// nghe phổi, nghe tim theo vị trí
function stetho() {
  S.heard ??= new Set(); let at = null, on = 'all'; hush(); const play = () => at && listen({ site: at, on });
  openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Ống nghe'); const bx = 40, by = 124, bw = 600, bh = 690; p.rr(bx, by, bw, bh, 18, '#eef4f2');
    g.fillStyle = '#f3cdb0'; g.beginPath(); g.moveTo(bx + 235, by); g.lineTo(bx + 365, by); g.lineTo(bx + 372, by + 62); g.bezierCurveTo(bx + 430, by + 84, bx + 520, by + 90, bx + 548, by + 150); g.lineTo(bx + 560, by + 330); g.lineTo(bx + 496, by + 330); g.lineTo(bx + 486, by + 240); g.bezierCurveTo(bx + 470, by + 420, bx + 484, by + 560, bx + 476, by + bh); g.lineTo(bx + 124, by + bh); g.bezierCurveTo(bx + 116, by + 560, bx + 130, by + 420, bx + 114, by + 240); g.lineTo(bx + 104, by + 330); g.lineTo(bx + 40, by + 330); g.lineTo(bx + 52, by + 150); g.bezierCurveTo(bx + 80, by + 90, bx + 170, by + 84, bx + 228, by + 62); g.closePath(); g.fill();
    g.fillStyle = '#e9b99b'; for (const s of [-1, 1]) { g.beginPath(); const cx = bx + 300 + s * 98; g.ellipse(cx, by + 330, 74, 190, -s * .1, 0, 7); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
    for (const q of Q.SITES) { const x = bx + q.x * bw, y = by + q.y * bh, i = p.buttons.length, sel = at === q, hv = p.hover === i; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fillStyle = sel ? C.coral : hv ? C.sun : S.heard.has(q.id) ? C.teal : C.white; g.fill(); g.lineWidth = 5; g.strokeStyle = C.deep; g.stroke(); p.font(22, true); g.fillStyle = C.ink; g.textAlign = 'center'; g.fillText(q.id === 'tim' ? 'Tim' : S.heard.has(q.id) ? '✓' : '', x, y + 8); g.textAlign = 'left'; p.buttons.push({ x: x - 44, y: y - 44, w: 88, h: 88, cb: () => { audio(); at = q; S.heard.add(q.id); play(); modal.draw(); } }); }
    p.font(24, true); g.fillStyle = '#35615c'; g.fillText('Bên phải ' + WHO(), bx + 16, by + bh - 20); g.textAlign = 'right'; g.fillText('Bên trái ' + WHO(), bx + bw - 16, by + bh - 20); g.textAlign = 'left';
    const x = 676, w = W - x - 40; let y = p.text(at ? at.n : 'Chọn vị trí đặt ống nghe', x, 168, w, 38, { b: true, c: C.deep });
    y = p.text(`Nhịp thở ${Math.round(S.v.rr)}, tim ${Math.round(S.v.hr)} lần/phút`, x, y, w, 30) + 20;
    if (CA === 'san') p.text('Tìm ran ẩm ở hai đáy phổi. Phù phổi cấp là biến chứng nặng của tiền sản giật.', x, y + 20, w, 30, { c: '#35615c' }); else {
    y = p.text('Tách tiếng để nhận biết', x, y + 14, w, 28, { c: '#35615c' }) - 10;
    for (const [k, n] of [['all', 'Nghe đầy đủ'], ['w', 'Chỉ ran rít'], ['g', 'Chỉ ran ngáy']].slice(0, demo() && !THU.dk.ca.ongNghe.ran ? 1 : 3)) y = p.button(x, y, w, (on === k ? '✓ ' : '') + n, () => { audio(); on = k; play(); modal.draw(); }, { alt: on !== k }) + 12;
    p.text(demo() && on === 'all' && THU.dk.ca.loiKham?.ongNghe || { all: 'Trên trẻ này hai loại ran có cùng lúc.', w: 'Ran rít: âm cao như tiếng huýt, rõ ở thì thở ra, do đường thở nhỏ hẹp.', g: 'Ran ngáy: âm trầm, rung như tiếng ngáy, do dịch nhầy ở đường thở lớn, có thể đổi sau khi ho.' }[on], x, y + 34, w, 28); }
    p.button(48, H - 110, W - 96, 'Nghe xong, ghi kết quả', () => { listen(null); const h = S.heard, ok = (h.has('pd') || h.has('pb')) && (h.has('td') || h.has('tb')); if (!ok) { beep(180, .2); closeModal(); return tell('Nghe phổi chưa đủ', 'Cần nghe cả phổi phải và phổi trái để so sánh hai bên.'); } closeModal(); if (!S.sz) mark('B'); if (CA === 'nhi') score('B', maxOf('B')); beep(660, .12); found('B', view()); });
  }, 'Ống nghe. ' + Q.SITES.map((q, i) => `${i + 1}. ${q.n}`).join(', '));
}

const fade = mk(camera, new THREE.SphereGeometry(.3, 16, 10), new THREE.MeshBasicMaterial({ color: '#062a2d', side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false }));
fade.renderOrder = 20; fade.visible = false; scene.updateMatrixWorld();
let fx = null;
function jump() {
  S.on = false; fx = { t: 0, mid: false, cb() {
    S.t = S.nebT + (THU?.dk.ca.dapUng.danhGiaSauGiay ?? 1200); S.sev = S.next; S.worse = 0; S.wait = false; S.nebOn = false; dress(); Object.assign(S.v, goal()); found('B', view(), false);
  }, end() {
    S.on = true; drawBoard(); const v = view(), k = S.rounds, t = [`SpO2 ${Math.round(v.spo2)}% ${S.dev ? 'với ' + S.dev.t.toLowerCase() : 'khi hết khí nguồn, chưa có dụng cụ oxy'}, nhịp thở ${Math.round(v.rr)}, tim ${Math.round(v.hr)} lần/phút.`, Q.FIND.B(v)[1]];
    if (k < 3) { t.push('Trẻ còn co kéo, chưa đạt đáp ứng mong muốn. Bạn làm gì tiếp?'); info(`Đánh giá lại, phút ${k * 20} điều trị`, t, 'Tiếp tục xử trí', null, null, [Q.LINES['r' + k]]); }
    else { score('neb3', 5); info('Đánh giá lại sau 3 lần giãn phế quản', [...t, S.sev < .5 ? 'Trẻ nói được câu ngắn, đòi uống nước.' : 'Trẻ còn mệt, nói câu ngắn ngắt quãng.'], 'Chọn hướng xử trí', () => ask('dispo', finish), null, S.sev < .5 ? [Q.LINES.r3] : []); }
  } };
}
function askEnd() { if (demo()) return THU.gv.mo(); openModal((p, g, W, H) => { frame(p, g, W, H, 'Kết thúc ca ngay?'); p.text('Những việc chưa làm sẽ không có điểm.', 48, 180, W - 96, 36); p.button(48, 270, W - 96, 'Kết thúc và xem điểm', finish); p.button(48, 370, W - 96, 'Tiếp tục xử trí', closeModal, { alt: true }); }, 'Kết thúc ca ngay?'); }
const total = () => clamp(Q.POINTS.reduce((a, p) => a + (S.pts[p[0]] || 0), 0) - Object.values(S.pen).reduce((a, b) => a + b[0], 0), 0, 100);
function finish() {
  if (S.hold) putBack(true); S.on = false; S.over = true; drawBoard(); const sum = total();
  openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Kết quả'); p.font(60, true); g.textAlign = 'right'; g.fillStyle = C.sun; g.fillText(sum + '/100', W - 48, 76); g.textAlign = 'left';
    const half = Math.ceil(Q.POINTS.length / 2), cw = (W - 130) / 2;
    Q.POINTS.forEach(([id, t, m], i) => { const x = i < half ? 48 : 82 + cw, y = 156 + (i % half) * (half > 7 ? 49 : 54), v = S.pts[id] || 0; p.font(28, false); g.fillStyle = v ? C.ink : '#a32c1a'; g.fillText(t, x, y); p.font(28, true); g.textAlign = 'right'; g.fillText(`${v}/${m}`, x + cw, y); g.textAlign = 'left'; g.fillStyle = C.line; g.fillRect(x, y + 14, cw, 2); });
    const y = p.text(CA === 'san' ? (S.mg ? `Bắt đầu magnesi sulfat sau: ${mmss(S.mgAt)}` : 'Chưa dùng magnesi sulfat.') : 'o2' in S.pts ? `Đủ oxy để đạt SpO2 94% sau: ${mmss(S.o2At)}` : 'SpO2 chưa bao giờ được đưa lên mức 94%.', 48, 568, W - 96, 30, { b: true, c: C.deep }) + 2;
    const pen = Object.values(S.pen).map(([n, w]) => `${w} (−${n})`), tx = pen.length ? 'Điểm trừ: ' + pen.join(', ') + '.' : 'Không có can thiệp bị trừ điểm.'; p.text(tx, 48, y, W - 96, tx.length > 260 ? 22 : 27, { c: pen.length ? '#a32c1a' : C.ink });
    p.button(48, H - 104, 430, 'Xem phân tích ca', learn, { px: 28 }); p.button(494, H - 104, 340, 'Làm lại', restart, { px: 28, alt: true }); p.button(850, H - 104, W - 898, 'Chọn ca khác', lobby, { px: 28, alt: true });
  }, `Kết quả ${sum} trên 100 điểm.`); speak(N(`Kết quả ${sum} trên 100 điểm.`));
}
function learn() { openModal((p, g, W, H) => { frame(p, g, W, H, 'Phân tích ca'); let y = 156; for (const [h, t] of Q.LEARN) { y = p.text(h, 48, y, W - 96, 30, { b: true, c: '#b23a28' }); y = p.text(t, 48, y - 2, W - 96, 26) + 12; } p.text(Q.SOURCES, 48, y + 2, W - 96, 20, { c: '#4d6d69' }); p.button(48, H - 96, 590, 'Quay lại bảng điểm', finish, { px: 28, alt: true }); Q.FLOW ? p.button(662, H - 96, W - 710, 'Xem lưu đồ xử trí', () => flowChart(learn), { px: 28 }) : p.button(662, H - 96, W - 710, 'Làm lại từ đầu', restart, { px: 28 }); }, Q.LEARN.flat().join('. ')); speak(N(...Q.LEARN.flat())); }
function restart() {
  listen(null); if (S?.hold) putBack(true); THU?.gv.thoat(); S = fresh(); aimLabels(); for (const b of boxes) setOpen(b, false); goTo(0, renderer.xr.isPresenting ? 0 : .95, 0, -1.7);
  $('hint').textContent = 'Kéo để nhìn quanh, bấm vật có nhãn để dùng, bấm sàn để di chuyển'; drawTag(); for (const t of targets) { t.label.done = false; t.label.draw(); } for (const k of ['probe', 'leads', 'iv']) K0[k].visible = false; for (const k of ['cuff', 'belt', 'pads']) W[k].visible = false; wo.rotation.z = 0; drawPump(); dress(); fx = null; fade.visible = false; closeModal(); drawBoard();
  openModal((p, g, W, H) => { frame(p, g, W, H, Q.BRIEF.title); const cut = CA === 'nhi' ? portrait(p, g, W, 'kid') : 0; let y = 178; for (const t of Q.BRIEF.text) y = p.text(t, 48, y, W - 96 - cut, 37) + 22; if (THU && CA === 'nhi') p.button(48, H - 222, W - 96 - cut, 'Giảng viên: trình diễn các mức', () => THU.gv.mo(), { alt: true, px: 28 }); p.button(792, H - 126, W - 840, 'Chọn ca khác', lobby, { alt: true }); p.button(48, H - 126, 720, Q.BRIEF.go, () => { closeModal(); S.on = true; drawBoard(); audio(); speak([Q.LINES.start]); }); }, Q.BRIEF.title + '. ' + Q.BRIEF.text.join(' ')); speak(N(Q.BRIEF.title, ...Q.BRIEF.text));
}

/* ---------- ca sản giật: diễn tiến theo từng chặng ---------- */
const goalSan = () => {
  const f = fio2(), base = S.sz > 0 ? 80 : S.apnea ? 74 : S.tox ? 88 : S.stage ? 95 : 90; const sp = base + (98.8 - base) * .85 * (1 - Math.exp(-(f - .21) / .17));
  const lie = S.side ? 0 : S.pose === 'flat' ? 5 : 0, hi = S.sz > 0 ? 10 : 0, low = S.bp ? (S.stage ? 1 : clamp((S.t - S.bpAt) / 240, 0, .6)) : 0;
  return { spo2: clamp(sp - (S.stage ? 0 : lie), 60, 99), rr: S.sz > 0 ? 6 : S.apnea ? 4 : S.tox ? 9 : S.stage ? 18 : 26, hr: S.sz > 0 ? 138 : S.tox ? 74 : S.stage ? 94 : 116, sys: 178 + hi - low * 27, dia: 116 + hi / 2 - low * 19, fhr: (S.sz > 0 ? 86 : S.stage ? (S.tox ? 124 : 138) - (S.side ? 0 : 12) : S.side && f > .3 ? (S.pose === 'left' ? 126 : 118) : 104) - lie };
};
function tickSan(dt) {
  if (S.sz > 0) { S.sz -= dt; if (S.sz <= 0) { S.sz = 0; S.ended = S.t; tell('Cơn co giật đã hết', 'Sản phụ lơ mơ, thở lại. Đánh giá lại đường thở, phản xạ, huyết áp và phòng cơn tái phát.', [Q.LINES.end1]); } }
  else if (!S.mg && !S.re && S.stage === 0 && S.t > S.ended + 180) { S.re = true; S.sz = 60; beep(170, .5); tell('Co giật tái phát', 'Chưa có magnesi sulfat. Giữ an toàn, thở oxy và cho liều tấn công ngay.', [Q.LINES.again]); }
  if (S.bp && !S.bpAt) S.bpAt = S.t;
  if (S.tox) { S.toxT += dt; if (S.toxT > 100 && !S.apnea && !S.bagged && !(S.rate === 0 && S.calci)) { S.apnea = S.late = true; beep(170, .5); tell('Sắp ngưng thở', 'Nhịp thở 4 lần/phút, SpO2 tụt. Bóp bóng hỗ trợ, ngưng magnesi, tiêm calci gluconat.', [Q.LINES.apnea]); } }
}
function posture() {
  openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Chọn tư thế'); let y = 160; for (const [k, n] of Q.POSE) y = p.button(48, y, W - 96, (S.pose === k ? '✓ ' : '') + n, () => { closeModal(); setPose(k); }, { alt: S.pose !== k }) + 18;
    p.text('Dấu ✓ là tư thế hiện tại.', 48, y + 30, W - 96, 28, { c: '#4d6d69' }); p.button(48, H - 104, W - 96, 'Quay lại', () => { closeModal(); hush(); }, { alt: true });
  }, 'Chọn tư thế. ' + Q.POSE.map((o, i) => `${i + 1}. ${o[1]}`).join('. ')); speak(N('Chọn tư thế', ...Q.POSE.map(o => o[1])));
}
function setPose(k) {
  const [t, m, pen] = Q.POSE.find(o => o[0] === k)[2](S); S.pose = k; S.side = k === 'left' || k === 'right';
  if (S.side) { mark('side'); if (k === 'right') S.lost.side = 2; S.pts.side = Math.max(S.pts.side || 0, k === 'right' ? 4 : 8 - (S.lost.side || 0)); beep(660, .12); } else { const b = T('side'); S.done.side = false; b.label.done = false; b.label.draw(); if (pen) beep(180, .25); }
  tell(t, m + penal('pose_' + k, pen, t));
}
function actSan(id, first) { // trả về true nếu đã xử lý
  if (id === 'pump') {
    if (!S.mnt) { info('Bơm tiêm điện', ['Chưa có magnesi duy trì. Lấy magnesi sulfat ở ngăn 1 và chọn duy trì bằng bơm tiêm điện, sau liều tấn công.'], 'Quay lại'); return true; }
    const o = [0, .5, 1, 2]; setup({ f: [['r', 'Tốc độ', o, 'g/giờ', o.indexOf(S.rate)]] }, 'Bơm magnesi sulfat', 'Đang chạy ' + num(S.rate) + ' g/giờ. Chỉnh về 0 để ngưng bơm.', 'Áp dụng', v => {
      if (S.tox) { if (v.r > 0) return info('Vẫn còn truyền magnesi', ['Mất phản xạ gân xương và thở dưới 10 lần/phút thì phải ngưng hẳn, không chỉ giảm tốc độ.'], 'Chỉnh lại', () => act('pump')); S.rate = 0; drawPump(); beep(660, .12); return tell('Đã ngưng magnesi', 'Đúng. Tiếp tục thở oxy và tiêm calci gluconat 10% 10 ml, chậm 5–10 phút.'); }
      if (v.r === 0) return info('Chưa có lý do ngưng magnesi', ['Còn phản xạ gân xương và thở tốt. Magnesi cần duy trì tới 24 giờ sau cơn cuối.'], 'Quay lại'); S.rate = v.r; drawPump(); tell('Đã chỉnh bơm', `Magnesi duy trì ${num(v.r)} g/giờ.`, false);
    }); return true;
  }
  if (id === 'side') { posture(); return true; } if (id === 'prot') W.pads.visible = true;
  if (id === 'mon') W.probe.visible = W.leads.visible = W.cuff.visible = true;
  if (id === 'fet') { W.belt.visible = S.ctg = true; listen({ site: { fet: 1 }, on: 'x', secs: 5 }); }
  if (S.sz > 0 && ['ref', 'D', 'A'].includes(id)) { found(id, view()); return true; }
  if (id === 'B') { stetho(); return true; }
  return false;
}
function jumpTo(hop, set, end) { S.on = false; fx = { t: 0, mid: false, cb() { S.t += hop; set(); dress(); Object.assign(S.v, goal()); drawPump(); drawBoard(); }, end() { S.on = true; drawBoard(); end(); } }; }
const vit = () => `Huyết áp ${Math.round(S.v.sys)}/${Math.round(S.v.dia)} mmHg, nhịp thở ${Math.round(S.v.rr)}, tim ${Math.round(S.v.hr)} lần/phút, SpO2 ${Math.round(S.v.spo2)}%.`;
function jumpSan() {
  const no = (...m) => info('Chưa thể chuyển sang bước sau', m, 'Quay lại');
  if (S.sz > 0) return no('Sản phụ đang co giật. Ở lại giữ an toàn, thở oxy và cho magnesi.');
  if (S.stage === 0) {
    if (!S.mg) return no('Chưa có liều tấn công magnesi sulfat. Nguy cơ co giật tái phát còn cao.');
    return jumpTo(Math.max(60, 1200 - (S.t - S.mgAt)), () => { S.stage = 1; }, () => info('Phút 20, xong liều tấn công', [vit(), S.bp ? 'Đạt mục tiêu dưới 160/105 mmHg.' : 'Huyết áp vẫn trên ngưỡng cần điều trị.', 'Sản phụ tỉnh, hết nhìn mờ. Bạn làm gì tiếp?'], 'Tiếp tục xử trí', null, null, [Q.LINES.s1]));
  }
  if (S.stage === 1) {
    if (!S.bp) return no('Huyết áp còn trên 170/110 mmHg. Cần hạ áp trước.'); if (!S.mnt) return no('Chưa có magnesi duy trì. Nồng độ thuốc sẽ giảm và cơn giật có thể tái phát.');
    return jumpTo(4 * 3600, () => { S.stage = 2; S.tox = true; S.toxT = 0; }, () => info('Giờ thứ 4 dùng magnesi', [vit(), 'Sản phụ lừ đừ, than yếu tay chân. Nước tiểu 80 ml trong 4 giờ. Khám lại và xử trí ngay.'], 'Tiếp tục xử trí', null, null, [Q.LINES.s2]));
  }
  if (S.stage === 2) {
    const m = [S.rate !== 0 && 'Bơm magnesi vẫn đang chạy. Chọn bơm trên xe thuốc để ngưng.', !S.calci && 'Chưa tiêm thuốc đối kháng magnesi.'].filter(Boolean); if (m.length) return no(...m);
    score('tox', (fio2() > .35 ? 10 : 8) - (S.late ? 3 : 0));
    return jumpTo(3600, () => { S.stage = 3; S.tox = S.apnea = false; }, () => info('Một giờ sau khi xử trí', [vit(), 'Phản xạ gối trở lại, nước tiểu 60 ml trong giờ vừa qua. Đánh giá lại để dùng tiếp magnesi liều thấp hơn.'], 'Chọn hướng xử trí', () => ask('dispo', finish), null, [Q.LINES.s3]));
  }
}
const pumpP = new Panel(.15, .062, 1400); pumpP.mesh.material.transparent = false;
const drawPump = () => pumpP.draw((p, g, W0, H0) => { g.fillStyle = '#071f1c'; g.fillRect(0, 0, W0, H0); p.font(38, true); g.fillStyle = S?.mnt ? (S.rate ? '#5fe08a' : '#ffd45e') : '#6f918c'; g.fillText(S?.mnt ? `${num(S.rate)} g/giờ` : 'Chờ', 14, 56); });
function flowChart(back) {
  openModal((p, g, W0, H0) => {
    const F = Q.FLOW; frame(p, g, W0, H0, F.title); let y = 122; const hs = [80, 122, 118, 122, 92, 86];
    F.rows.forEach((row, r) => { const gap = 18, w = (W0 - 80 - gap * (row.length - 1)) / row.length, h = hs[r]; row.forEach(([a, b, hot], i) => { const x = 40 + i * (w + gap); p.rr(x, y, w, h, 12, hot ? C.deep : '#dcebe7'); const c = hot ? '#fff' : C.ink; const y2 = p.text(a, x + 16, y + 30, w - 32, 24, { b: true, c: hot ? C.sun : '#0b4a4f', lh: 1.2 }); p.text(b, x + 16, y2, w - 32, 21, { c, lh: 1.22 }); }); if (r < F.rows.length - 1) { g.fillStyle = C.coral; g.beginPath(); g.moveTo(W0 / 2 - 11, y + h + 3); g.lineTo(W0 / 2 + 11, y + h + 3); g.lineTo(W0 / 2, y + h + 15); g.fill(); } y += h + 18; });
    p.text(F.note, 40, y + 16, W0 - 80, 19, { c: '#4d6d69' }); p.button(40, H0 - 88, W0 - 80, 'Quay lại', back, { px: 26, alt: true });
  }, 'Lưu đồ xử trí sản giật. ' + Q.FLOW.rows.flat().map(x => x[0] + ': ' + x[1]).join('. ')); hush();
}

/* ---------- chọn chuyên khoa ---------- */
const CASES = { nhi: NHI, san: SAN };
const DEPT = [['nhi', 'Nhi khoa', 'Suy hô hấp, bé trai 4 tuổi'], ['san', 'Sản khoa', 'Sản giật, thai 35 tuần']];
function setCase(ca) {
  CA = ca; Q = CASES[ca]; K0 = ca === 'nhi' ? K : W; IDX = PACK = null; vbuf.clear(); kid.visible = bed.visible = ca === 'nhi'; bedS.visible = wo.visible = ca === 'san'; if (ca === 'nhi') W.pads.visible = false; nebKit.visible = ca === 'nhi';
  tag.mesh.position.z = ca === 'nhi' ? -.655 : -.46; tagB.position.copy(tag.mesh.position); tagB.translateZ(-.01);
  for (const t of targets) { const on = alive(t); t.g.visible = on; if (t.ca || !t.fixed) t.label.mesh.visible = on && !t.box && t.id !== 'kid'; } for (const b of boxes) if (b.names) b.t.label.setText(b.names[ca]); T('hx').label.setText(Q.KIN || 'Hỏi mẹ');
  dispatchEvent(new CustomEvent('doiCa', { detail: ca })); $('case').textContent = ca === 'nhi' ? 'Bé trai 4 tuổi khó thở' : 'Sản phụ co giật, thai 35 tuần';
}
function lobby() {
  S.on = false; listen(null); openModal((p, g, W0, H0) => {
    p.rr(0, 0, W0, H0, 28, C.white); let y = 40; if (logoIm) { const h = 190, w = h * logoIm.width / logoIm.height; g.drawImage(logoIm, (W0 - w) / 2, y, w, h); y += h; }
    p.font(64, true); g.fillStyle = '#0a7d33'; g.textAlign = 'center'; g.fillText(SIGN.text, W0 / 2, y + 76); p.font(36, true); g.fillStyle = C.ink; g.fillText('Chọn chuyên khoa', W0 / 2, y + 150); g.textAlign = 'left';
    const w = (W0 - 116) / 2, by = y + 184, bh = H0 - by - 48; DEPT.forEach(([ca, a, b], i) => { const x = 48 + i * (w + 20), k = p.buttons.length, on = p.hover === k; p.rr(x, by, w, bh, 18, on ? '#1b7a72' : C.deep); p.text(a, x + 34, by + 88, w - 68, 56, { b: true, c: '#fff' }); p.text(b, x + 34, by + 158, w - 68, 34, { c: '#d6ebe7' }); p.text('Vào ca', x + 34, by + bh - 40, w, 32, { b: true, c: C.sun }); p.buttons.push({ x, y: by, w, h: bh, cb: () => { audio(); setCase(ca); restart(); } }); });
  }, SIGN.text + '. Chọn chuyên khoa: ' + DEPT.map(d => d[1]).join(', ')); hush();
}

/* ---------- âm thanh ---------- */
let AC, muted = false, master;
function audio() { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume().catch(() => { }); }
function beep(f, d = .07, v = .06) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d); }
let noiseBuf;
function noise(d, f, q, env) { if (!AC) return; if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; env(g.gain, AC.currentTime); s.connect(b).connect(g).connect(master); s.start(); s.stop(AC.currentTime + d); }
const hiss = d => noise(d, 4200, .6, (g, t) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(.07, t + .15); g.linearRampToValueAtTime(0, t + d); });

/* ---------- giọng đọc: một tệp chung, giải mã từng câu khi cần ---------- */
let IDX = null, PACK = null, voiceOn = true, vq = [], vsrc = null, vtok = 0; const vbuf = new Map(), missing = new Set();
const loadVoice = () => IDX ??= Promise.all([fetch(`audio/${CA === 'san' ? 'san' : 'voice'}.json?v=5`).then(r => r.json()), fetch(`audio/${CA === 'san' ? 'san' : 'voice'}.mp3?v=5`).then(r => r.arrayBuffer())]).then(([i, p]) => { PACK = p; return i; }).catch(() => null);
const pieces = (idx, who, text) => { const k = who + '|' + text.trim(); if (idx[k]) return [k]; return text.split(/(\d+)/).map(x => x.trim()).filter(x => /[\p{L}\d%]/u.test(x)).map(x => who + '|' + x.replace(/^[.,\s]+/, '')).filter(k2 => { if (idx[k2]) return true; missing.add(k2); return false; }); };
function hush() { vtok++; vq = []; try { vsrc?.stop(); } catch { } vsrc = null; }
async function speak(list) {
  hush(); if (!voiceOn || muted || !AC) return; const me = vtok, idx = await loadVoice(); if (!idx || me !== vtok) return;
  vq = list.filter(x => x && x[1]).flatMap(([w, t]) => [...pieces(idx, w, t), null]);
  const next = async () => { if (me !== vtok) return; const k = vq.shift(); if (k === undefined) { vsrc = null; return; } if (k === null) return setTimeout(next, 260);
    let b = vbuf.get(k); if (!b) { const [o, n] = idx[k]; try { b = await AC.decodeAudioData(PACK.slice(o, o + n)); } catch { return next(); } if (vbuf.size > 60) vbuf.clear(); vbuf.set(k, b); }
    if (me !== vtok) return; vsrc = AC.createBufferSource(); vsrc.buffer = b; const g = AC.createGain(); g.gain.value = 1; vsrc.connect(g).connect(master); vsrc.onended = next; vsrc.start(); };
  next();
}
const N = (...t) => t.map(x => ['n', x]);

/* ---------- ống nghe: ran rít, ran ngáy, phế âm, tiếng tim chạy theo nhịp thở và nhịp tim của ca ---------- */
let ear = null, earG = null;
function listen(o) { if (!AC) return; if (earG) { const g = earG; g.gain.setTargetAtTime(0, AC.currentTime, .05); setTimeout(() => g.disconnect(), 500); } ear = o; earG = null; if (!o) return; earG = AC.createGain(); earG.gain.value = 0; earG.gain.setTargetAtTime(1.25, AC.currentTime, .08); earG.connect(master); o.b = o.h = AC.currentTime + .12; o.stop = o.secs ? AC.currentTime + o.secs : 0; }
function env(p, pts) { p.setValueAtTime(0, pts[0][0]); for (const [t, v] of pts) p.linearRampToValueAtTime(v, t); }
function tone(type, f, t, d, gain, dest, end = f) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(end, t + d); env(g.gain, gain); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); return o; }
function hush1(t, d, f, q, pts) { if (!noiseBuf) noise(.01, 500, 1, g => g.setValueAtTime(0, AC.currentTime)); const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; env(g.gain, pts); s.connect(b).connect(g).connect(earG); s.start(t, Math.random()); s.stop(t + d + .02); }
function wz(t, d, v) { const f = 380 + Math.random() * 110; for (const [m, a] of [[1, .095], [1.27, .062], [1.52, .042], [2.02, .022]]) { const o = tone(m > 1.4 ? 'sine' : 'triangle', f * m * (1 + Math.random() * .03), t, d, [[t, 0], [t + d * .22, a * v], [t + d * .7, a * v * .85], [t + d, 0]], earG, f * m * .84), l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .012; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); } }
function rg(t, d, v) { // ran ngáy: âm trầm, rung như tiếng ngáy
  const lp = AC.createBiquadFilter(), pk = AC.createBiquadFilter(), am = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain(), f = 92 + Math.random() * 26;
  lp.type = 'lowpass'; lp.frequency.value = 520; pk.type = 'peaking'; pk.frequency.value = 230; pk.Q.value = 2.2; pk.gain.value = 9; am.gain.value = .55; lfo.type = 'sawtooth'; lfo.frequency.setValueAtTime(31 + Math.random() * 6, t); lfo.frequency.linearRampToValueAtTime(23, t + d); lg.gain.value = .45; lfo.connect(lg).connect(am.gain); lp.connect(pk).connect(am).connect(earG); lfo.start(t); lfo.stop(t + d);
  tone('sawtooth', f, t, d, [[t, 0], [t + d * .15, .15 * v], [t + d * .6, .12 * v], [t + d, 0]], lp, f * .82); tone('sawtooth', f * 1.51, t, d, [[t, 0], [t + d * .2, .05 * v], [t + d, 0]], lp, f * 1.2);
}
function breath(t, T, s, on) {
  if (THU && CA === 'nhi') { const n = THU.dk.ca.ongNghe, a = n.ranAm?.[s.id] || 0; if (THU.dk.muc?.ngungTho > .5) return; if (a) for (let k = 0; k < 6 + 12 * a; k++) { const q = t + T * .36 * (.35 + .65 * Math.random()), d = .008 + Math.random() * .008; hush1(q, d, 420 + Math.random() * 500, 3, [[q, 0], [q + d * .2, .9 * a], [q + d, 0]]); } // ran ẩm theo vị trí đặt ống nghe
    s = { ...s, w: s.w * n.ran, g: s.g * n.ran, p: s.p * n.riRao * (n.riRaoTheoCho?.[s.id] ?? 1) }; }
  const e = S.sev, i = T * .36, x = T * .6, p = s.p * (.5 + .5 * (1 - e)); hush1(t, i, 420, .7, [[t, 0], [t + i * .5, .1 * p], [t + i, .01]]); hush1(t + i, x, 300, .7, [[t + i, 0], [t + i + x * .2, .06 * p], [t + i + x, 0]]);
  if (on !== 'g') { wz(t + i * 1.02, x * .95, s.w * (.35 + .75 * e)); if (e > .8) wz(t + i * .25, i * .7, s.w * .5); }
  if (on !== 'w') { rg(t + i, x * .62, s.g * (.12 + e)); if (e > .6) rg(t + i * .1, i * .75, s.g * .55 * e); }
}
function lubdub(t, T, v) { const s = Math.min(.3, T * .43); tone('sine', 62, t, .11, [[t, 0], [t + .012, .55 * v], [t + .1, 0]], earG, 44); tone('triangle', 128, t, .08, [[t, 0], [t + .01, .2 * v], [t + .07, 0]], earG, 92); const u = t + s; tone('sine', 84, u, .075, [[u, 0], [u + .008, .4 * v], [u + .065, 0]], earG, 66); tone('triangle', 176, u, .055, [[u, 0], [u + .007, .17 * v], [u + .05, 0]], earG, 140); }
function earTick() {
  if (!ear || !earG) return; const now = AC.currentTime; if (ear.stop && now > ear.stop) return listen(null); if (now > ear.b + 3) ear.b = ear.h = now + .1;
  if (THU && CA === 'nhi') { const T = 60 / Math.max(S.v.rr, 2); if (ear.b > now + T + .5) ear.b = now; const x = (now + (Math.ceil(br) - br) * T - ear.b) / T; ear.b += (x - Math.round(x)) * T; } // tiếng thở trong ống nghe trùng nhịp ngực
  while (ear.b < now + .35) { const T = 60 / Math.max(S.v.rr, 2); if (ear.site.p) breath(ear.b, T, ear.site, ear.on); ear.b += T; }
  while (ear.h < now + .35) { const T = 60 / (ear.site.fet ? S.v.fhr : S.v.hr); if (ear.site.fet) { hush1(ear.h, T * .3, 520, 1.1, [[ear.h, 0], [ear.h + T * .1, .5], [ear.h + T * .3, 0]]); hush1(ear.h + T * .42, T * .28, 380, 1.1, [[ear.h + T * .42, 0], [ear.h + T * .52, .3], [ear.h + T * .7, 0]]); } if (ear.site.h) lubdub(ear.h, T, ear.site.h); ear.h += T; }
}

/* ---------- monitor ---------- */
const buf = { e: new Float32Array(300), p: new Float32Array(300), r: new Float32Array(300) }; let bi = 0, hp = 0, rp = 0, monAcc = 0;
const gau = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
function stepWaves(dt) {
  const v = S.v, n = 6;
  for (let i = 0; i < n; i++) {
    const d = dt / n; hp += d * v.hr / 60; rp += d * v.rr / 60;
    if (hp >= 1) { hp -= 1; if (S.on && S.done[CA === 'san' ? 'mon' : 'spo2'] && !ear) beep(420 + (v.spo2 - 70) * 14, .06, .03); }
    bi = (bi + 1) % 300;
    buf.e[bi] = .12 * gau(hp, .16, .025) - .14 * gau(hp, .27, .01) + gau(hp, .3, .012) - .26 * gau(hp, .335, .012) + .25 * gau(hp, .58, .05);
    buf.p[bi] = gau(hp, .45, .09) + .35 * gau(hp, .68, .07); buf.r[bi] = THU && CA === 'nhi' ? THU.song(br - (n - 1 - i) * d * v.rr / 60) : .5 + .5 * Math.sin(rp * Math.PI * 2);
  }
}
function drawMon() {
  mon.draw((p, g, W, H) => {
    g.fillStyle = '#071615'; g.fillRect(0, 0, W, H);
    if (!S.done[CA === 'san' ? 'mon' : 'spo2']) { g.textAlign = 'center'; p.font(34, true); g.fillStyle = '#7fa39e'; g.fillText('Chưa gắn cảm biến', W / 2, H / 2 - 8); p.font(26); g.fillText('Lấy SpO2 và điện tim ở xe bên trái', W / 2, H / 2 + 36); g.textAlign = 'left'; return; }
    const v = S.v, low = v.spo2 < 92, on = Math.floor(performance.now() / 400) % 2;
    const rows = [['e', '#5fe08a', 'Tim', Math.round(v.hr), 0], ['p', low ? '#ff7b68' : '#6fd3f2', 'SpO2', Math.round(v.spo2), 1], ['r', '#ffd45e', 'Thở', Math.round(v.rr), 2]];
    for (const [k, c, l, n, i] of rows) {
      const y = 14 + i * 138; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); let pen = false;
      for (let j = 0; j < 300; j++) { if ((j - bi + 300) % 300 < 10 && j !== bi) { pen = false; continue; } const x = 16 + j * 1.52, yy = y + 104 - buf[k][j] * 78; pen ? g.lineTo(x, yy) : g.moveTo(x, yy); pen = true; } g.stroke();
      if (k === 'p' && low && on) { g.fillStyle = '#8f1f12'; g.fillRect(488, y, W - 496, 128); }
      p.font(24); g.fillStyle = k === 'p' && low && on ? '#fff' : c; g.fillText(l, 500, y + 30); p.font(82, true); g.fillText(n + (k === 'p' ? '%' : ''), 496, y + 110);
    }
    const hb = v.sys >= 160 || v.dia >= 110; p.font(34, true); g.fillStyle = hb ? '#ff7b68' : '#dff3ee'; g.fillText(`HA ${Math.round(v.sys)}/${Math.round(v.dia)}`, 16, H - 14); p.font(22); g.fillStyle = '#9fc2bd'; const dv = S.nebOn ? 'Đang khí dung' : S.dev ? S.dev.t : 'Khí trời'; g.fillText(S.ctg ? `Tim thai ${Math.round(v.fhr)}` : dv.slice(0, 32), 250, H - 16);
  });
}

/* ---------- tia chọn, tay cầm, bàn tay ---------- */
const ray = new THREE.Raycaster(); let hot = null, focus = -1;
const nutRa = taoNutThoat(() => raNgoai(), .8, true); nutRa.m.position.set(-1.45, 2.6, Z0 + .04); room.add(nutRa.m); // gắn cao trên vách sau, phía trên màn hình theo dõi, không che dụng cụ
const cast = () => { const v = castVat(), k = nutRa.m.visible && ray.intersectObject(nutRa.m)[0]; return k && !(v && v.d < k.distance) ? { thoat: true, i: 0, d: k.distance, p: k.point } : v; }; // vật ở trước nút thì vật được chọn
const castVat = () => { if (modal.mesh.visible) { const h = ray.intersectObject(modal.mesh)[0]; return h ? { panel: modal, i: modal.hit(h.uv), d: h.distance, p: h.point } : null; }
  if (!S.on) return null; const h = ray.intersectObjects([board.mesh, floor, ...targets.filter(t => alive(t) && (!t.box || t.box.open) && t.label.mesh.visible).flatMap(t => [t.hit, t.label.mesh])], false)[0]; if (!h) return null;
  if (h.object === floor) return free(h.point.x, h.point.z) ? { floor: h.point, d: h.distance, p: h.point } : null;
  return h.object === board.mesh ? { panel: board, i: board.hit(h.uv), d: h.distance, p: h.point } : { t: h.object.userData.t, d: h.distance, p: h.point }; };
function setHot(t) { if (t === hot) return false; if (hot) { hot.label.hot = false; hot.label.draw(); if (!hot.noScale) hot.body.scale.setScalar(1); } hot = t; if (t) { t.label.hot = true; t.label.draw(); if (!t.noScale) t.body.scale.setScalar(1.25); } return !!t; }
function hover(h) { ring.visible = !!h?.floor; if (h?.floor) ring.position.set(h.floor.x, .012, h.floor.z); let c = setHot(h?.t || null); c = nutRa.hover(!!h?.thoat) || c; c = modal.setHover(h?.panel === modal ? h.i : -1) || c; c = board.setHover(h?.panel === board ? h.i : -1) || c; return c; }
function fire(h) { if (!h) return; audio(); if (h.thoat) return nutRa.bam(); if (h.panel) { if (h.panel === modal && performance.now() - modalAt < 350) return; h.panel.buttons[h.i]?.cb(); } else if (h.floor) goTo(h.floor.x, h.floor.z); else act(h.t.id); }

const ctrls = [0, 1].map(i => {
  const c = renderer.xr.getController(i); rig.add(c); c.userData.on = false;
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: '#0b4a4f' })); line.renderOrder = 12; line.material.depthTest = false; line.scale.z = 2.5; c.add(line);
  const dot = new THREE.Mesh(ball(.009, 12), new THREE.MeshBasicMaterial({ color: C.coral, depthTest: false })); dot.renderOrder = 13; dot.visible = false; scene.add(dot);
  const grip = renderer.xr.getControllerGrip(i); rig.add(grip); const model = grp(grip); mk(model, cap(.017, .08), '#ffffff', [0, 0, .03], [Math.PI / 2 - .3, 0, 0]); mk(model, new THREE.TorusGeometry(.036, .007, 10, 28), '#2a3937', [0, .008, -.03], [-.9, 0, 0]); model.visible = false;
  const hand = renderer.xr.getHand(i); rig.add(hand); const hm = mat('#f3d3bd');
  hand.addEventListener('connected', e => { if (!e.data.hand) return; for (const j of Object.values(hand.joints)) if (!j.userData.b) j.userData.b = mk(j, ball(1, 10), hm, [0, 0, 0], [0, 0, 0], .009); });
  c.addEventListener('connected', e => { c.userData.on = true; c.userData.src = e.data; const scr = e.data.targetRayMode === 'gaze' || e.data.targetRayMode === 'screen'; line.visible = !scr; model.visible = !e.data.hand && e.data.targetRayMode === 'tracked-pointer'; });
  c.addEventListener('disconnected', () => { c.userData.on = false; dot.visible = false; model.visible = false; });
  c.addEventListener('selectstart', () => { last = i; aim(c); fire(cast()); });
  c.userData.line = line; c.userData.dot = dot; return c;
});
let last = 0;
const aim = c => { c.updateWorldMatrix(true, false); ray.ray.origin.setFromMatrixPosition(c.matrixWorld); ray.ray.direction.set(0, 0, -1).transformDirection(c.matrixWorld); };
let turned = false;
function xrTick(dt) {
  let main = null;
  for (const [i, c] of ctrls.entries()) {
    if (!c.userData.on) continue; aim(c); const h = cast(); c.userData.line.scale.z = h ? h.d : 2.5; c.userData.dot.visible = !!h; if (h) c.userData.dot.position.copy(h.p);
    if (!main || i === last) main = { h, c }; if (h && (h.t || h.i >= 0) && !(main.h?.t || main.h?.i >= 0)) main = { h, c };
    const a = c.userData.src?.gamepad?.axes; if (a?.length >= 4) { if (Math.abs(a[2]) > .7) { if (!turned) { turned = true; turn(-Math.sign(a[2]) * Math.PI / 6); } } else if (Math.abs(a[2]) < .3 && turned === true && a[2] !== undefined) c.userData.rest = true; if (Math.abs(a[3]) > .6) { rig.position.y = clamp(rig.position.y - Math.sign(a[3]) * dt * .5, -1, 1.2); } }
  }
  if (turned && ctrls.every(c => Math.abs(c.userData.src?.gamepad?.axes?.[2] || 0) < .3)) turned = false;
  if (main && hover(main.h)) main.c.userData.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.25, 25);
}
function turn(a) { camera.getWorldPosition(_v); rig.position.sub(_v).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(_v); rig.rotation.y += a; if (modal.mesh.visible) setTimeout(placeModal, 60); }

/* ---------- chuột, cảm ứng, bàn phím ---------- */
let yaw = 0, pitch = -.09, drag = null, zoom = 1; const ndc = new THREE.Vector2();
const pick = e => { ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, camera); return cast(); };
const playing = () => document.body.classList.contains('play') && !renderer.xr.isPresenting;
canvas.addEventListener('pointerdown', e => { if (!playing()) return; drag = { x: e.clientX, y: e.clientY, yaw, pitch, m: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!playing()) return; if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.hypot(dx, dy)); if (drag.m > 7 && !modal.mesh.visible) { const k = camera.fov / 60 * .0032; yaw = drag.yaw + dx * k; pitch = clamp(drag.pitch + dy * k, -1.1, .9); } } else { const h = pick(e); hover(h); canvas.classList.toggle('hot', !!(h && (h.t || h.floor || h.i >= 0))); } });
canvas.addEventListener('pointerup', e => { if (!drag) return; const m = drag.m; drag = null; if (m <= 7) fire(pick(e)); });
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', e => { if (!playing()) return; e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * .0008), .45, 1.15); size(); }, { passive: false });
addEventListener('keydown', e => {
  if (playing() && !modal.mesh.visible) { const w = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key.toLowerCase()]; if (w) { const c = Math.cos(yaw), q = Math.sin(yaw), x = here.x + (w[0] * c + w[1] * q) * .22, z = here.z + (w[1] * c - w[0] * q) * .22; if (free(x, z)) goTo(x, z); return; } if (e.key === 'Escape' && S.hold) return putBack(); }
  if (!playing() || document.activeElement?.tagName === 'BUTTON') return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); if (modal.mesh.visible) { const n = modal.buttons.length; modal.setHover((modal.hover + d + n) % n); } else if (S.on) { do focus = (focus + d + targets.length) % targets.length; while (!alive(targets[focus]) || (targets[focus].box && !targets[focus].box.open) || !targets[focus].label.mesh.visible); const t = targets[focus]; setHot(t); t.label.mesh.getWorldPosition(_v).sub(camera.getWorldPosition(new THREE.Vector3())); yaw = Math.atan2(-_v.x, -_v.z); pitch = clamp(Math.atan2(_v.y, Math.hypot(_v.x, _v.z)) * .6 - .05, -1, .9); live(t.label === clockT.label ? 'Đồng hồ' : t.id); } }
  if (e.key === 'Enter') { e.preventDefault(); if (modal.mesh.visible) modal.buttons[Math.max(0, modal.hover)]?.cb(); else if (hot) act(hot.id); }
});

/* ---------- vòng lặp ---------- */
function size() {
  if (renderer.xr.isPresenting) return; const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const intro = !document.body.classList.contains('play') && w > 900; const hf = 88 * Math.PI / 180;
  camera.fov = clamp(2 * Math.atan(Math.tan(hf / 2) / camera.aspect) * 180 / Math.PI, 40, 82) * zoom;
  intro ? camera.setViewOffset(w, h, -200, 0, w, h) : camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.rotation.set(pitch, yaw, 0); camera.updateMatrixWorld(true); if (modal.mesh.visible) placeModal();
}
addEventListener('resize', size);
const pink = new THREE.Color('#c96a63'), blue = new THREE.Color('#8a7fb0'), lipC = new THREE.Color(); let tPrev = 0, br = 0, sec = -1, blink = 2, lift = 0;
const desk = () => { rig.position.set(here.x, 0, here.z); rig.rotation.set(0, 0, 0); camera.position.set(0, 1.62, 0); camera.rotation.set(pitch, yaw, 0); };
const CU = new URLSearchParams(location.search).has('cu'); if (!CU) canvas.style.opacity = 0; canvas.style.transition = 'opacity .5s';
const CHO = new URLSearchParams(location.search).has('cu') ? Promise.resolve() : import('./nhanVatThu.js').then(m => m.napNhanVat(bed, bedS, kid, mom, K, () => [AC, master], { get S() { return S; }, get CA() { return CA; }, restart, closeModal, openModal, frame, tell, info, dongHo: t => T('clock')?.label.setText(t), gan() { K.probe.visible = K.leads.visible = true; mark('spo2'); }, fio2, renderer }, wo, W)).then(t => { THU = t; window.sim.THU = t; FACE.kid.src = 'img/chanDungBe.jpg'; FACE.mom.src = 'img/chanDungMe.jpg'; }).catch(err => console.error('Không nạp được nhân vật mới, dùng bản cũ.', err));
renderer.setAnimationLoop(ms => {
  const dt = Math.min(.2, (ms - tPrev) / 1000 || 0); tPrev = ms;
  const run = S.on && !modal.mesh.visible; earTick();
  if (run) {
    S.t += dt; if (CA === 'san') tickSan(dt); else {
    if (S.sed > 0) S.sed += dt; const treated = S.rounds > 0, oxy = goalSp(S.sev, 0) >= 92;
    if (THU) S.worse = THU.dk.xauDi(S, dt, fio2()); else if (!(oxy && treated)) S.worse = clamp(S.worse + (S.t > 60 ? dt / (oxy ? 400 : 200) : 0), 0, 1); else S.worse = Math.max(0, S.worse - dt / 20);
    if (!('o2' in S.pts) && fio2() > .21 && goalSp(S.sev, 0) >= 94) { S.o2At = S.t; S.pts.o2 = S.t <= O2_FAST ? 15 : S.t <= O2_OK ? 10 : 5; }
    }
    if (Math.floor(S.t) !== sec) { sec = Math.floor(S.t); drawBoard(); }
  }
  const G = goal(), k = 1 - Math.exp(-dt / 3.5); for (const q in G) S.v[q] += (G[q] - (S.v[q] ?? G[q])) * k;
  // thở, tím, chớp mắt
  br += dt * S.v.rr / 60; const b = .5 - .5 * Math.cos(br * Math.PI * 2), eff = .35 + .65 * S.sev;
  THU?.chay(dt, br, CA, S, ms, !!ear);
  if (CA === 'san') womanMove(dt, ms); else {
  K.chest.scale.set(1.08 + b * .07 * eff, 1 + b * .015, .82 + b * .1 * eff); K.torso.position.y = b * .008 * eff; K.notch.material.opacity = b * .75 * S.sev; K.head.rotation.x = .3 - b * .05 * eff + (S.sed > 0 ? .28 : 0);
  K.mouth.scale.set(1, .7 + b * .6 * eff, 1); K.lip.color.copy(lipC.copy(pink).lerp(blue, clamp((92 - S.v.spo2) / 13, 0, .9)));
  blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3; const ey = blink < 0 ? .12 : S.sed > 0 ? .3 : 1; for (const e of K.eyes) e.scale.y = ey; }
  K.momHead.rotation.y = -.12 + Math.sin(ms / 1900) * .12;
  for (const b of boxes) { const k2 = 1 - Math.exp(-dt * 9); b.k += ((b.open ? 1 : 0) - b.k) * k2; b.move(b.k); }
  if (K.neb.visible) for (const m of K.mist) { const p = m.userData.p = (m.userData.p + dt * .55) % 1, a = m.id * 2.4; m.position.set(Math.cos(a) * .05 * p, p * .11 - .01, .055 + Math.sin(a) * .03 * p + p * .02); m.scale.setScalar(.5 + p * 2.2); m.material.opacity = .42 * (1 - p); }
  handM.rotation.z = -S.t / 3600 * Math.PI * 2; handS.rotation.z = -Math.floor(S.t % 60) / 60 * Math.PI * 2;
  stepWaves(dt); if ((monAcc += dt) > .075) { monAcc = 0; drawMon(); }
  if (fx) { fx.t += Math.min(dt, .1); fade.visible = true; fade.material.opacity = clamp(fx.t < .9 ? fx.t / .6 : (1.7 - fx.t) / .7, 0, 1); if (!fx.mid && fx.t > .75) { fx.mid = true; fx.cb(); } if (fx.t > 1.7) { fade.visible = false; const e = fx.end; fx = null; e(); } }
  nutRa.m.visible = renderer.xr.isPresenting; if (renderer.xr.isPresenting) { if (lift && ms > lift) { lift = 0; camera.getWorldPosition(_v); if (_v.y < 1.35) rig.position.y += 1.5 - _v.y; placeModal(); } xrTick(dt); } else camera.rotation.set(pitch, yaw, 0);
  renderer.render(scene, camera);
});

/* ---------- vào ca, vào VR ---------- */
const play = () => { document.body.classList.add('play'); size(); restart(); canvas.focus({ preventScroll: true }); };
const raNgoai = () => thoatKinh(renderer, () => { if (S.hold) putBack(true); S.on = false; fx = null; fade.visible = false; closeModal(); listen(null); hush(); drawBoard(); document.body.classList.remove('play'); size(); $('flat').focus({ preventScroll: true }); }); // về màn hình chọn bài
$('ra').onclick = raNgoai;
$('flat').onclick = () => { audio(); play(); };
$('again').onclick = () => { restart(); canvas.focus({ preventScroll: true }); };
$('snd').onclick = e => { muted = !muted; if (muted) hush(); if (master) master.gain.value = muted ? 0 : 1; e.target.textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; e.target.setAttribute('aria-pressed', String(!muted)); };
async function enter() {
  audio(); $('why').textContent = '';
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });
    const started = document.body.classList.contains('play'); document.body.classList.add('play'); here.x = here.z = 0; rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); face();
    s.addEventListener('end', () => { setTimeout(() => { yaw = 0; carry(); desk(); size(); }, 50); });
    await renderer.xr.setSession(s); if (!started) { restart(); lobby(); } carry(); lift = performance.now() + 900;
  } catch (err) { document.body.classList.remove('play'); $('why').textContent = 'Kính không mở được chế độ VR (' + err.message + '). Vẫn chạy được trên màn hình.'; }
}
$('vr').onclick = $('vr2').onclick = enter;
(async () => {
  let ok = false; try { ok = !!(await navigator.xr?.isSessionSupported('immersive-vr')); } catch { }
  canvas.style.opacity = THU || CU ? 1 : 0; const nut = $('flat'), chu = nut.textContent; if (!THU) { nut.disabled = $('vr').disabled = true; nut.textContent = 'Đang tải phòng và nhân vật'; await CHO; canvas.style.opacity = 1; nut.disabled = false; nut.textContent = chu; } // chờ nạp xong mới cho vào ca
  $('vr').disabled = !ok; $('vr').textContent = ok ? 'Vào kính' : 'Không thấy kính VR'; $('vr2').hidden = !ok;
  if (!ok) $('why').textContent = 'Không mở được VR ở đây. Hãy dùng trình duyệt trong kính.';
})();
const pumpT = targets.find(t => t.id === 'pump'); pumpP.mesh.position.set(-.07, .064, .0765); pumpT.body.add(pumpP.mesh);
for (const e of document.querySelectorAll('[data-ca]')) e.onclick = () => { setCase(e.dataset.ca); S = fresh(); aimLabels(); drawBoard(); drawTag(); drawPump(); dress(); try { history2(e.dataset.ca); } catch { } };
const history2 = c => window.history.replaceState(null, '', '#' + c);
setCase(location.hash === '#san' ? 'san' : 'nhi'); S = fresh(); drawPump(); dress(); here.z = .95; desk(); size(); face(); drawBoard(); drawTag(); drawMon();
Promise.all([500, 700].flatMap(w => ['BVP', 'BVPV'].map(f => document.fonts.load(`${w} 30px ${f}`, 'aếộ')))).then(() => { for (const t of targets) t.label.draw(); signDraw(logoIm); drawBoard(); drawTag(); if (modal.mesh.visible) modal.draw(); }).catch(() => { });
window.sim = { get S() { return S; }, get CA() { return CA; }, setCase, restart, lobby, flowChart, finish, boxes, goTo, here, missing, listen, speak, get AC() { return AC; }, get vq() { return vq; }, get ear() { return ear; }, get master() { return master; }, get yaw() { return yaw; }, set yaw(v) { yaw = v; }, act, targets, modal, board, camera, renderer, rig };
