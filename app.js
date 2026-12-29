import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { BRIEF, POINTS, O2_FAST, O2_OK, FIND, ASK, HARM, LEARN, SOURCES } from './scenario.js';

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
  hit(uv) { const x = uv.x * this.cv.width, y = (1 - uv.y) * this.cv.height; return this.buttons.findIndex(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); }
  setHover(i) { if (i !== this.hover) { this.hover = i; this.draw(); return i >= 0; } return false; }
}

/* ---------- phòng ---------- */
const room = grp(scene);
{
  const X = 2.7, Z0 = -2.75, Z1 = 2.4, H = 2.9;
  const plane = (w, h, c, p, r) => mk(room, new THREE.PlaneGeometry(w, h), mat(c, { roughness: .95 }), p, r);
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const f = fc.getContext('2d');
  f.fillStyle = '#c9d6d1'; f.fillRect(0, 0, 256, 256); f.fillStyle = '#bccbc5'; f.fillRect(0, 0, 128, 128); f.fillRect(128, 128, 128, 128);
  const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4.5, 4.3); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  mk(room, new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshStandardMaterial({ map: ft, roughness: .6 }), [0, 0, (Z0 + Z1) / 2], [-Math.PI / 2, 0, 0]);
  plane(2 * X, Z1 - Z0, '#f7f8f4', [0, H, (Z0 + Z1) / 2], [Math.PI / 2, 0, 0]);
  for (const [w, p, r] of [[2 * X, [0, 0, Z0], 0], [2 * X, [0, 0, Z1], Math.PI], [Z1 - Z0, [-X, 0, (Z0 + Z1) / 2], Math.PI / 2], [Z1 - Z0, [X, 0, (Z0 + Z1) / 2], -Math.PI / 2]]) {
    const g = grp(room, p, [0, r, 0]);
    mk(g, new THREE.PlaneGeometry(w, H), mat('#f4f3ea', { roughness: .95 }), [0, H / 2, 0]);
    mk(g, new THREE.PlaneGeometry(w, 1.05), mat('#6db7ae', { roughness: .9 }), [0, .525, .004]);
    mk(g, box(w, .07, .03, 0), '#ffffff', [0, 1.06, .015]); mk(g, box(w, .1, .02, 0), '#3f8d86', [0, .05, .01]);
  }
  for (const x of [-1.1, 1.1]) mk(room, box(.6, .02, 1.6, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [x, H - .012, -.6]);
  // tranh tường: đồi, mặt trời, bóng bay
  const art = (r, c, x, y, z = .006, s = 1) => mk(room, new THREE.CircleGeometry(r, 40), mat(c, { roughness: 1 }), [x, y, Z0 + z], [0, 0, 0], s);
  art(.2, C.sun, -2.2, 2.42);
  for (const [x, y] of [[-1.55, 2.5], [1.75, 2.55]]) { art(.12, '#ffffff', x, y, .008); art(.09, '#ffffff', x - .13, y - .03, .009); art(.09, '#ffffff', x + .13, y - .03, .01); }
  for (const [x, y, c] of [[.62, 2.5, C.coral], [.84, 2.36, C.teal], [2.35, 2.3, '#f3a7b4']]) { art(.085, c, x, y, .007, [1, 1.2, 1]); mk(room, box(.004, .24, .002, 0), '#8aa39d', [x, y - .21, Z0 + .006]); }
  // cửa sổ bên phải
  const w = grp(room, [X - .02, 1.75, .3], [0, -Math.PI / 2, 0]);
  mk(w, box(1.5, 1.1, .05), '#ffffff'); for (const x of [-.36, .36]) mk(w, new THREE.PlaneGeometry(.66, .98), new THREE.MeshBasicMaterial({ color: '#bfe3f2' }), [x, 0, .03]);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) mk(w, cyl(.05, .06, 1.35, 10), i % 2 ? C.coral : C.sun, [s * (.86 + i * .07), -.05, .07]);
  // cửa ra vào sau lưng
  const d = grp(room, [0, 0, Z1 - .02], [0, Math.PI, 0]); mk(d, box(1.3, 2.15, .05), '#3f8d86', [0, 1.075, 0]); mk(d, box(.3, .5, .06), '#cfe9ef', [.3, 1.55, 0]); mk(d, cyl(.018, .018, .3), '#dfe5e3', [-.5, 1.05, .06]);
  // dải kỹ thuật đầu giường
  mk(room, box(1.7, .2, .06), '#ffffff', [0, 1.52, Z0 + .04]);
  for (const [x, c] of [[-.6, '#ffffff'], [-.42, '#ffffff'], [.4, '#2f9e57'], [.58, '#e8c53a']]) mk(room, cyl(.035, .035, .03), c === '#ffffff' ? '#dbe5e2' : c, [x, 1.52, Z0 + .08], [Math.PI / 2, 0, 0]);
}
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(10,40,38,.5)'); r.addColorStop(1, 'rgba(10,40,38,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const blob = (x, z, w, d, ry = 0) => { const m = mk(room, new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), [x, .006, z], [-Math.PI / 2, 0, ry]); return m; };

/* ---------- giường và bệnh nhi ---------- */
const bed = grp(scene, [0, 0, -1.6]);
blob(0, -1.6, 1.5, 2.4);
{
  mk(bed, box(.84, .07, 1.66), '#eef2f0', [0, .56, 0]);
  mk(bed, box(.78, .1, .98, .04), '#dff0f4', [0, .64, .3]);
  const b = grp(bed, [0, .62, -.2], [.62, 0, 0]); mk(b, box(.78, .1, .72, .04), '#dff0f4', [0, .05, -.36]); // lưng giường nâng
  mk(b, box(.52, .1, .3, .05), '#ffffff', [0, .14, -.56]);
  for (const x of [-.36, .36]) for (const z of [-.72, .72]) { mk(bed, cyl(.022, .022, .5, 10), '#9db3ae', [x, .3, z]); mk(bed, cyl(.05, .05, .03, 14), '#44615d', [x, .05, z], [0, 0, Math.PI / 2]); }
  mk(bed, box(.84, .34, .035), '#6db7ae', [0, .72, .83]); mk(bed, box(.84, .75, .035), '#6db7ae', [0, .9, -.83]);
  for (const s of [-1, 1]) { mk(bed, cyl(.013, .013, .8, 10), '#ffffff', [s * .425, .86, .22], [Math.PI / 2, 0, 0]); for (const z of [-.15, .2, .55]) mk(bed, cyl(.009, .009, .3, 8), '#ffffff', [s * .425, .72, z]); }
}
const kid = grp(bed, [0, .72, -.12]);
const K = {};
{
  const skin = K.skin = new THREE.MeshStandardMaterial({ color: '#f3c6a5', roughness: .75 }), hair = mat('#241a17', { roughness: .9 });
  const gown = '#fff1c9';
  const t = K.torso = grp(kid, [0, 0, 0], [-.42, 0, 0]);
  K.chest = mk(t, cap(.115, .2), gown, [0, .2, 0], [0, 0, 0], [1.08, 1, .82]);
  for (const [x, y] of [[-.05, .3], [.05, .24], [-.04, .15], [.055, .12]]) mk(t, ball(.012, 10), '#8fc9d8', [x, y, .093], [0, 0, 0], [1, 1, .4]);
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
  for (const s of [-1, 1]) mk(kid, cap(.06, .34), '#ff9d8e', [s * .075, .035, .25], [Math.PI / 2, 0, -s * .08]);
  mk(kid, box(.42, .1, .5, .05), '#ff9d8e', [0, .0, .3]); for (const s of [-1, 1]) mk(kid, ball(.045, 14), '#ff9d8e', [s * .09, .06, .52], [0, 0, 0], [.9, 1.3, .9]);
  // dụng cụ gắn trên người, ẩn tới khi dùng
  const clear = new THREE.MeshStandardMaterial({ color: '#d8f3ea', transparent: true, opacity: .5, roughness: .2 });
  const mask = () => { const g = grp(h, [0, -.055, .106]); mk(g, new THREE.SphereGeometry(.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), clear, [0, 0, -.005], [Math.PI / 2, 0, 0], [.95, .95, 1.15]); mk(g, new THREE.TorusGeometry(.049, .004, 8, 24), '#9fd8c5', [0, 0, -.006]); g.visible = false; return g; };
  K.o2 = mask(); mk(K.o2, ball(.05, 16), clear, [0, -.1, .035], [0, 0, 0], [.8, 1.15, .45]); tube(K.o2, [[0, -.05, .05], [.05, -.14, .07], [.2, -.25, 0], [.32, -.3, -.2]], .005, '#58b98d');
  K.neb = mask(); mk(K.neb, cyl(.02, .013, .06), clear, [0, -.045, .05]); mk(K.neb, cyl(.017, .012, .02), '#58b9d6', [0, -.06, .05]); tube(K.neb, [[0, -.07, .05], [.06, -.18, .07], [.2, -.27, 0], [.32, -.3, -.2]], .005, '#58b98d');
  K.mist = Array.from({ length: 14 }, (_, i) => { const m = mk(K.neb, ball(.012, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .4, depthWrite: false }), [0, 0, .05]); m.userData.p = i / 14; return m; });
  K.probe = grp(K.hands[0], [0, -.17, .01]); mk(K.probe, box(.026, .045, .026, .008), '#e23d3d'); tube(K.probe, [[0, -.02, 0], [-.05, -.02, .05], [-.2, .05, -.1], [-.32, .1, -.4]], .003, '#5c6b69'); K.probe.visible = false;
  K.leads = grp(t); for (const [x, y, c] of [[-.07, .31, '#e23d3d'], [.07, .31, '#e8c53a'], [.075, .13, '#2f9e57']]) mk(K.leads, cyl(.014, .014, .008, 14), c, [x, y, .094], [Math.PI / 2, 0, 0]); K.leads.visible = false;
}
kid.scale.setScalar(1.12);

/* ---------- mẹ ---------- */
const mom = grp(scene, [.86, 0, -2.0], [0, -.62, 0]);
{
  const skin = mat('#efc3a4'), hair = mat('#1f1715', { roughness: .9 }), shirt = '#7a5c9e';
  blob(.86, -2.0, .8, .8);
  mk(mom, cap(.13, .62), '#3b4a5e', [0, .5, 0], [0, 0, 0], [1.05, 1, .8]);
  mk(mom, cap(.155, .3), shirt, [0, 1.07, 0], [0, 0, 0], [1.08, 1, .75]);
  for (const s of [-1, 1]) { const a = grp(mom, [s * .18, 1.24, 0], [s < 0 ? -.7 : -.25, 0, s * .12]); mk(a, cap(.045, .2), shirt, [0, -.13, 0]); const f = grp(a, [0, -.28, 0], [-.9, 0, -s * .5]); mk(f, cap(.032, .17), skin, [0, -.1, 0]); mk(f, ball(.038, 14), skin, [0, -.22, 0]); }
  mk(mom, cyl(.045, .05, .1), skin, [0, 1.38, 0]);
  const h = K.momHead = grp(mom, [0, 1.52, .01], [.12, 0, 0]); mk(h, ball(.108, 28), skin, [0, 0, 0], [0, 0, 0], [.88, 1.12, .95]);
  mk(h, new THREE.SphereGeometry(.118, 28, 18, 0, Math.PI * 2, 0, 1.6), hair, [0, .012, -.018], [-.45, 0, 0], [.93, 1.08, 1]); mk(h, ball(.055), hair, [0, .03, -.13]); for (const s of [-1, 1]) mk(h, cap(.036, .17), hair, [s * .092, -.075, -.03], [.08, 0, s * .1], [.75, 1, 1.1]); mk(h, cap(.08, .16), hair, [0, -.08, -.07], [0, 0, 0], [1.05, 1, .55]);
  for (const s of [-1, 1]) { mk(h, ball(.0125, 12), '#ffffff', [s * .036, .002, .092], [0, 0, 0], [1.25, .95, .5]); mk(h, ball(.0095, 12), '#2b1a12', [s * .036, .001, .097], [0, 0, 0], [1, 1, .5]); mk(h, cap(.002, .022), hair, [s * .037, .03, .096], [0, 0, Math.PI / 2 - s * .2]); }
  mk(h, ball(.011, 12), skin, [0, -.02, .103]); mk(h, cap(.005, .02), '#c4544f', [0, -.055, .095], [0, 0, Math.PI / 2]);
}

/* ---------- xe dụng cụ và vật bấm được ---------- */
const targets = [];
function trolley(x, z, ry, c) {
  const g = grp(scene, [x, 0, z], [0, ry, 0]); blob(x, z, 1.7, .8, ry);
  mk(g, box(1.3, .035, .44), '#ffffff', [0, .9, 0]); mk(g, box(1.3, .03, .44), '#ffffff', [0, .35, 0]); mk(g, box(1.24, .24, .4), c, [0, .765, 0]);
  for (const s of [-.31, .31]) { mk(g, box(.56, .16, .02), '#ffffff', [s, .765, .2]); mk(g, cyl(.008, .008, .2, 8), '#9db3ae', [s, .765, .225], [0, 0, Math.PI / 2]); }
  for (const a of [-.6, .6]) for (const b of [-.18, .18]) { mk(g, cyl(.016, .016, .88, 8), '#c3d0cc', [a, .47, b]); mk(g, ball(.035, 12), '#44615d', [a, .035, b]); }
  return g;
}
const L = trolley(-1.08, -.95, .84, '#6db7ae'), R = trolley(1.08, -.95, -.84, '#ff9d8e');
mk(R, box(1.3, .02, .16), '#ffffff', [0, 1.13, -.15]); for (const a of [-.63, .63]) mk(R, box(.02, .23, .16), '#ffffff', [a, 1.02, -.15]);

function label(parent, text, p, w = .23, ry = 0) {
  const ls = text.split('|'), pn = new Panel(w, .034 * ls.length + .018, 1500); pn.done = false;
  pn.mesh.position.set(...p); pn.mesh.rotation.y = ry; parent.add(pn.mesh);
  pn.draw((q, g, W, H) => { q.rr(0, 0, W, H, 14, q.hot ? C.sun : q.done ? '#cfe6df' : C.white); g.textAlign = 'center'; q.font(36, true); g.fillStyle = C.ink; ls.forEach((t, i) => g.fillText((q.done && !i ? '✓ ' : '') + t, W / 2, 50 + i * 49)); });
  return pn;
}
function item(id, parent, p, text, build, { lp = [0, .2, .03], hb = [.23, .3, .22], w, ls = 1 } = {}) {
  const g = grp(parent, p), body = grp(g); build(body);
  const hit = mk(g, box(...hb, 0), new THREE.MeshBasicMaterial(), [0, hb[1] / 2 - .02, 0]); hit.visible = false;
  const t = { id, g, body, hit, label: label(g, text, lp, w) }; hit.userData.t = t; t.label.mesh.userData.t = t; t.label.mesh.scale.setScalar(ls); targets.push(t); return t;
}
const steel = mat('#cfd8d6', { metalness: .5, roughness: .35 });
const lay = [-Math.PI / 2, 0, 0];
item('spo2', L, [-.5, .92, .04], 'SpO2 và|điện tim', g => { mk(g, box(.13, .05, .09), '#e8edec', [0, .025, 0]); mk(g, box(.03, .03, .055, .008), '#e23d3d', [.03, .065, .03]); tube(g, [[-.05, .05, 0], [-.04, .09, .03], [.0, .06, .05], [.03, .065, .04]], .004, '#5c6b69'); });
item('B', L, [-.25, .92, .04], 'Ống nghe', g => { tube(g, [[-.06, .015, -.05], [-.03, .015, .03], [.03, .015, .04], [.06, .015, -.03], [.02, .015, -.08]], .006, '#b8324a'); mk(g, cyl(.024, .024, .014), steel, [-.06, .015, -.055]); tube(g, [[.02, .015, -.08], [.05, .02, -.1], [.075, .02, -.07]], .004, steel); });
item('C', L, [0, .92, .04], 'Mạch, CRT,|huyết áp', g => { mk(g, box(.12, .03, .1, .012), '#24508c', [-.01, .015, 0]); mk(g, ball(.026), '#1b2a33', [.075, .024, .03], [0, 0, 0], [1, .8, 1.3]); mk(g, cyl(.032, .032, .014), '#ffffff', [-.03, .045, 0], [.5, 0, 0]); });
item('D', L, [.25, .92, .04], 'Tri giác,|đường huyết', g => { mk(g, cyl(.01, .012, .13, 14), steel, [-.035, .012, 0], [Math.PI / 2, 0, .2]); mk(g, box(.05, .02, .085), '#2b6f9e', [.035, .01, 0]); mk(g, box(.034, .003, .03, 0), '#c8f0d8', [.035, .021, -.015]); });
item('E', L, [.5, .92, .04], 'Nhiệt độ,|xem da', g => { mk(g, box(.026, .016, .12, .008), '#ffffff', [0, .008, 0], [0, .5, 0]); mk(g, box(.018, .003, .03, 0), '#9fe0c8', [.008, .017, .014], [0, .5, 0]); mk(g, ball(.007, 10), '#ff6b57', [-.03, .008, -.055]); });

item('o2', R, [-.48, .92, .08], 'Oxy mask|có túi', g => { const c = mat('#bfe9da', { transparent: true, opacity: .75, roughness: .2 }); mk(g, new THREE.SphereGeometry(.05, 18, 10, 0, 6.3, 0, 1.57), c, [-.025, .0, 0]); mk(g, ball(.045, 16), c, [.05, .02, .01], [0, 0, 0], [1.15, .45, .8]); tube(g, [[-.02, .05, 0], [.0, .08, -.03], [.06, .02, -.07], [0, .01, -.08]], .005, '#58b98d'); }, { lp: [0, .155, .06], hb: [.23, .2, .2] });
item('neb', R, [-.16, .92, .08], 'Khí dung', g => { mk(g, box(.12, .055, .09, .015), '#ffffff', [-.02, .028, -.01]); mk(g, cyl(.02, .014, .05), mat('#bfe9da', { transparent: true, opacity: .8 }), [.07, .035, .02]); mk(g, ball(.008, 10), '#2f9e57', [-.05, .04, .037]); }, { lp: [0, .13, .06], hb: [.23, .2, .2] });
item('ster', R, [.16, .92, .08], 'Prednisolon|uống', g => { mk(g, cyl(.024, .024, .07), '#f0f3f1', [-.02, .035, 0]); mk(g, cyl(.026, .026, .018), '#3f7fbf', [-.02, .078, 0]); for (const [x, z] of [[.03, .02], [.055, .0], [.035, -.025]]) mk(g, cyl(.01, .01, .006, 14), '#ffffff', [x, .004, z]); }, { lp: [0, .155, .06], hb: [.23, .2, .2] });
item('mida', R, [.48, .92, .08], 'Midazolam|tĩnh mạch', g => syringe(g, '#f0a63a'), { lp: [0, .155, .06], hb: [.23, .2, .2] });
item('adre', R, [-.42, 1.14, -.15], 'Adrenalin|tiêm bắp', g => syringe(g, '#e23d3d'), { lp: [0, .13, .02], hb: [.26, .2, .16] });
item('abx', R, [0, 1.14, -.15], 'Ceftriaxon|tĩnh mạch', g => { mk(g, cyl(.022, .022, .045), mat('#e8e2c8', { transparent: true, opacity: .85 }), [0, .023, 0]); mk(g, cyl(.017, .017, .014), '#3c8f5b', [0, .052, 0]); }, { lp: [0, .13, .02], hb: [.26, .2, .16] });
item('mgso4', R, [.42, 1.14, -.15], 'Magnesi sulfat|tĩnh mạch', g => { for (const x of [-.02, .02]) { mk(g, cyl(.011, .011, .04, 14), mat('#cfe5ee', { transparent: true, opacity: .8 }), [x, .02, 0]); mk(g, cyl(.004, .007, .018, 12), '#cfe5ee', [x, .048, 0]); } }, { lp: [0, .13, .02], hb: [.26, .2, .16], w: .27 });
function syringe(g, c) { mk(g, cyl(.011, .011, .08, 14), mat('#eef6f5', { transparent: true, opacity: .8 }), [0, .013, 0], [0, 0, Math.PI / 2]); mk(g, cyl(.009, .009, .04, 12), c, [.02, .013, 0], [0, 0, Math.PI / 2]); mk(g, cyl(.004, .004, .05, 8), '#ffffff', [-.06, .013, 0], [0, 0, Math.PI / 2]); mk(g, cyl(.014, .014, .004, 12), '#ffffff', [-.085, .013, 0], [0, 0, Math.PI / 2]); mk(g, cyl(.0012, .0012, .035, 6), steel, [.057, .013, 0], [0, 0, Math.PI / 2]); }

item('A', bed, [-.27, .98, -.4], 'Xem đường thở', () => { }, { lp: [-.13, .27, .14], hb: [.01, .01, .01], w: .29, ls: 1.35 });
{ const t = targets.at(-1); t.hit.removeFromParent(); t.hit = mk(K.head, ball(.15, 10), new THREE.MeshBasicMaterial(), [0, 0, 0]); t.hit.visible = false; t.hit.userData.t = t; t.body = K.head; t.noScale = true; }
item('hx', mom, [0, 0, 0], 'Hỏi mẹ', () => { }, { lp: [0, 1.79, .05], hb: [.46, 1.7, .4], w: .17, ls: 1.6 }); targets.at(-1).noScale = true;
item('help', scene, [-.72, 1.26, -2.73], 'Gọi hỗ trợ', g => { mk(g, box(.13, .13, .03), '#ffffff'); mk(g, cyl(.045, .045, .03), '#e2322a', [0, 0, .025], [Math.PI / 2, 0, 0]); }, { lp: [0, .125, .05], hb: [.26, .3, .1], ls: 1.6 });
targets.at(-1).hit.position.y = .03;
const clockT = item('clock', scene, [0, 2.2, -2.72], 'Tới lần đánh giá sau', g => { mk(g, cyl(.17, .17, .03, 40), '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0]); mk(g, new THREE.TorusGeometry(.17, .014, 10, 48), C.deep, [0, 0, .012]); for (let i = 0; i < 12; i++) mk(g, box(.008, i % 3 ? .018 : .034, .004, 0), C.deep, [Math.sin(i * Math.PI / 6) * .14, Math.cos(i * Math.PI / 6) * .14, .017]); }, { lp: [0, -.255, .05], hb: [.4, .56, .1], w: .42, ls: 1.6 });
clockT.hit.position.y = -.05;
const handM = grp(clockT.body, [0, 0, .022]); mk(handM, box(.008, .12, .004, 0), C.deep, [0, .05, 0]);
const handS = grp(clockT.body, [0, 0, .027]); mk(handS, box(.004, .14, .003, 0), C.coral, [0, .055, 0]);
// nhãn quay về phía người dùng
const face = () => { for (const t of targets) { t.label.mesh.lookAt(rig.position.x, 1.5, rig.position.z + .5); } };

// gộp các khối đứng yên cùng chất liệu để kính vẽ ít lượt hơn
function weld(root, skip = []) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map();
  (function walk(o) { if (skip.includes(o) || o.userData.t) return; if (o.isMesh && !o.material.map && !o.material.transparent) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } o.children.forEach(walk); })(root);
  for (const [m, list] of by) { if (list.length < 2) continue; const gs = list.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }); const g = mergeGeometries(gs); if (!g) continue; root.add(new THREE.Mesh(g, m)); list.forEach(o => { o.children.length ? (o.geometry = new THREE.BufferGeometry()) : o.removeFromParent(); }); }
}
{ const live = targets.map(t => t.g); weld(room); weld(bed, [kid, ...live]); weld(L, live); weld(R, live); weld(mom, [K.momHead, ...live]); weld(K.momHead); for (const t of targets) if (!t.noScale && t.id !== 'clock') weld(t.body); }

/* ---------- monitor và bảng thăm khám ---------- */
const mon = new Panel(.78, .52, 900), monG = grp(scene, [-1.22, 1.78, -2.2], [0, .5, 0]);
mk(monG, box(.86, .6, .06, .025), '#2a3937', [0, 0, -.035]); mk(monG, cyl(.025, .025, .6, 10), '#9db3ae', [0, -.1, -.37], [Math.PI / 2, 0, 0]); monG.add(mon.mesh);
const board = new Panel(.92, .84, 1000); board.mesh.position.set(1.66, 1.68, -2.1); board.mesh.rotation.y = -.66; board.mesh.scale.setScalar(1.12); scene.add(board.mesh);
{ const b = mk(scene, box(.96, .88, .03, .015), '#3f8d86', [0, 0, 0]); b.position.copy(board.mesh.position); b.rotation.copy(board.mesh.rotation); b.translateZ(-.02); b.scale.setScalar(1.12); }

// tấm kết quả cuối giường, dễ đọc khi đang nhìn trẻ
const tag = new Panel(.8, .3, 1100); tag.mesh.position.set(0, .83, -.655); tag.mesh.rotation.x = -.5; scene.add(tag.mesh); { const b = mk(scene, box(.83, .33, .015, .007), '#3f8d86', [0, 0, 0]); b.position.copy(tag.mesh.position); b.rotation.copy(tag.mesh.rotation); b.translateZ(-.01); }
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
let S;
const fresh = () => ({ on: false, over: false, t: 0, done: {}, pts: {}, pen: {}, order: [], nebs: 0, neb: false, nebT: 0, o2: false, o2At: 0, sev: 1, worse: 0, sed: 0, show: {}, find: ['Chưa có kết quả', 'Chọn đầu trẻ, dụng cụ ở xe trái hoặc hỏi mẹ. Kết quả hiện ở đây.'], v: { spo2: 87, rr: 52, hr: 156 } });
const goal = () => {
  const s = S.sev, w = S.worse;
  let sp = (S.o2 || S.neb) ? 94.5 + 4.2 * (1 - s) - w * 2 : 87 + 6.5 * (1 - s) - w * 6, rr = 28 + 24 * s + w * 5, hr = 120 + 36 * s + S.nebs * 4 + w * 8;
  if (S.sed > 0) { const k = clamp(S.sed / 6, 0, 1); sp -= 13 * k; rr -= 32 * k; }
  return { spo2: clamp(sp, 60, 99), rr: Math.max(10, rr), hr };
};
const view = () => ({ ...S.v, sev: S.sev, o2: S.o2 || S.neb });
const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function drawBoard() {
  board.draw((p, g, W, H) => {
    p.rr(0, 0, W, H, 10, C.white); let x = 34;
    for (const k of ['A', 'B', 'C', 'D', 'E']) { const on = S.done[k]; p.rr(x, 30, 84, 84, 12, on ? C.deep : C.soft); p.font(48, true); g.textAlign = 'center'; g.fillStyle = on ? '#fff' : '#7d9a95'; g.fillText(k, x + 42, 90); g.textAlign = 'left'; x += 100; }
    p.text('Phút ' + mmss(S.t), W - 330, 88, 320, 40, { b: true, c: C.deep });
    let y = p.text(S.find[0], 34, 190, W - 68, 46, { b: true, c: C.deep }); p.text(S.find[1], 34, y + 6, W - 68, S.find[1].length > 190 ? 38 : 42);
    const tx = [S.o2 && 'Oxy', S.nebs && `Khí dung ${S.nebs}/3`, S.done.ster && 'Prednisolon', S.done.help && 'Đã gọi hỗ trợ'].filter(Boolean);
    g.fillStyle = C.line; g.fillRect(34, H - 184, W - 68, 3); p.text(tx.length ? 'Đã làm: ' + tx.join(', ') : 'Chưa có can thiệp nào', 34, H - 134, W - 68, 30, { c: '#35615c' });
    if (S.on) p.button(W - 294, H - 98, 260, 'Kết thúc ca', askEnd, { px: 28, alt: true });
  });
}
const found = (id, a) => { S.find = FIND[id](a); drawBoard(); live(S.find.join('. ')); $('hint').textContent = S.find.join('. '); drawTag(); };
const mark = id => { S.done[id] = true; const t = targets.find(t => t.id === id); if (t && !t.label.done) { t.label.done = true; t.label.draw(); } };
const score = (id, n) => { if (!(id in S.pts)) S.pts[id] = n; };
const maxOf = id => POINTS.find(p => p[0] === id)[2];

function ask(key, then) {
  const q = ASK[key]; let lost = 0; const max = maxOf(key), tried = new Set();
  const show = (note) => openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Quyết định'); let y = p.text(q.q, 48, 168, W - 96, 38, { b: true }) + 4;
    q.opts.forEach(([t, bad], i) => { y = tried.has(i) ? dim(p, 48, y, W - 96, t) : p.button(48, y, W - 96, t, () => { if (bad) { lost += q.cost; tried.add(i); beep(180, .25); show(bad); } else { score(key, Math.max(0, max - lost)); closeModal(); then(); } }, { alt: true }); y += 14; });
    if (note) p.text(note, 48, Math.max(y + 34, H - 190), W - 96, 30, { c: '#a32c1a', b: true });
  }, note || q.q + ' ' + q.opts.map((o, i) => `${i + 1}. ${o[0]}`).join('. '));
  show();
}
function dim(p, x, y, w, t) { p.font(30); const ls = p.lines(t, w - 48), h = Math.max(74, ls.length * 39 + 32); p.rr(x, y, w, h, 12, '#f3f3ee'); let ty = y + (h - ls.length * 39) / 2 + 29; p.g.fillStyle = '#93a5a1'; for (const l of ls) { p.g.fillText(l, x + 24, ty); p.g.fillRect(x + 24, ty - 11, p.g.measureText(l).width, 2); ty += 39; } return y + h; }
const info = (title, paras, btn, cb, extra) => openModal((p, g, W, H) => { frame(p, g, W, H, title); let y = 172; for (const t of paras) y = p.text(t, 48, y, W - 96, 40) + 24; extra?.(p, g, W, H, y); p.button(48, H - 126, W - 96, btn, () => { closeModal(); cb?.(); }); }, title + '. ' + paras.join(' '));

/* ---------- hành động ---------- */
const flash = (o, s = 3) => { o.visible = true; S.show.hold = [o, s]; };
function act(id) {
  if (!S.on || modal.mesh.visible) return;
  audio();
  const first = !S.done[id];
  if (HARM[id] && id !== 'hx1') {
    if (id in S.pen) return info('Đã làm rồi', [HARM[id][2]], 'Tiếp tục');
    S.pen[id] = HARM[id][0]; mark(id); if (id === 'mida') { S.sed = 26; } beep(160, .4);
    S.find = [HARM[id][1], HARM[id][2]]; drawBoard(); drawTag(); $('hint').textContent = S.find.join('. '); return info(HARM[id][1], [HARM[id][2], `Trừ ${HARM[id][0]} điểm.`], 'Tiếp tục xử trí');
  }
  if (id === 'clock') {
    if (S.neb) return jump();
    return info('Chưa thể rời trẻ', [S.nebs >= 3 ? 'Đã đủ 3 lần khí dung.' : 'Trẻ chưa được khí dung ở lượt này. Hãy cho thuốc giãn phế quản trước, sau đó dùng đồng hồ để chuyển tới lần đánh giá kế tiếp.'], 'Quay lại');
  }
  if (id === 'o2') {
    if (S.o2) return found('o2');
    S.o2 = true; S.o2At = S.t; score('o2', S.t <= O2_FAST ? 15 : S.t <= O2_OK ? 10 : 5); mark('o2'); if (!S.neb) K.o2.visible = true; hiss(.8); beep(660, .12); return found('o2');
  }
  if (id === 'neb') {
    if (S.neb) return found('neb', S.nebs);
    const give = () => { S.nebs++; S.neb = true; S.nebT = S.t; mark('neb'); K.o2.visible = false; K.neb.visible = true; hiss(2.5); beep(660, .12); found('neb', S.nebs); };
    return S.nebs ? give() : ask('neb', give);
  }
  if (id === 'ster') { if (!first) return found('ster'); return ask('ster', () => { mark('ster'); beep(660, .12); found('ster'); }); }
  if (id === 'hx' && first && !S.o2 && !S.neb) S.pen.hx1 = HARM.hx1[0];
  if (id === 'spo2') { K.probe.visible = K.leads.visible = true; }
  if (id === 'B') wheeze();
  mark(id); score(id, maxOf(id)); if (first) beep(660, .12); found(id, view());
}
const fade = mk(camera, new THREE.SphereGeometry(.3, 16, 10), new THREE.MeshBasicMaterial({ color: '#062a2d', side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false }));
fade.renderOrder = 20; fade.visible = false; scene.updateMatrixWorld();
let fx = null;
function jump() {
  S.on = false; fx = { t: 0, mid: false, cb() {
    S.t = S.nebT + 1200; S.sev = [1, .72, .5, .34][S.nebs]; S.worse = 0; S.sed = 0; S.neb = false; K.neb.visible = false; K.o2.visible = S.o2;
    Object.assign(S.v, goal()); found('B', view());
  }, end() {
    S.on = true; drawBoard(); const v = view(), k = S.nebs, t = [`SpO2 ${Math.round(v.spo2)}% ${S.o2 ? 'với oxy' : 'khi ngừng khí nguồn, chưa thở oxy'}, nhịp thở ${Math.round(v.rr)}, tim ${Math.round(v.hr)} lần/phút.`, FIND.B(v)[1]];
    if (k < 3) { t.push('Trẻ còn co kéo, chưa đạt đáp ứng mong muốn. Bạn làm gì tiếp?'); info(`Đánh giá lại, phút ${k * 20} điều trị`, t, 'Tiếp tục xử trí'); }
    else { score('neb3', 5); info('Đánh giá lại sau 3 lần khí dung', [...t, 'Trẻ nói được câu ngắn, đòi uống nước.'], 'Chọn hướng xử trí', () => ask('dispo', finish)); }
  } };
}
function askEnd() { openModal((p, g, W, H) => { frame(p, g, W, H, 'Kết thúc ca ngay?'); p.text('Những việc chưa làm sẽ không có điểm.', 48, 180, W - 96, 36); p.button(48, 270, W - 96, 'Kết thúc và xem điểm', finish); p.button(48, 370, W - 96, 'Tiếp tục xử trí', closeModal, { alt: true }); }, 'Kết thúc ca ngay?'); }
const total = () => clamp(POINTS.reduce((a, p) => a + (S.pts[p[0]] || 0), 0) - Object.values(S.pen).reduce((a, b) => a + b, 0), 0, 100);
function finish() {
  S.on = false; S.over = true; drawBoard(); const T = total();
  openModal((p, g, W, H) => {
    frame(p, g, W, H, 'Kết quả'); p.font(60, true); g.textAlign = 'right'; g.fillStyle = C.sun; g.fillText(T + '/100', W - 48, 76); g.textAlign = 'left';
    const half = 7, cw = (W - 130) / 2;
    POINTS.forEach(([id, t, m], i) => { const x = i < half ? 48 : 82 + cw, y = 164 + (i % half) * 56, v = S.pts[id] || 0; p.font(28, false); g.fillStyle = v ? C.ink : '#a32c1a'; g.fillText(t, x, y); p.font(28, true); g.textAlign = 'right'; g.fillText(`${v}/${m}`, x + cw, y); g.textAlign = 'left'; g.fillStyle = C.line; g.fillRect(x, y + 14, cw, 2); });
    let y = 590; y = p.text(S.o2At || S.o2 ? `Thời gian tới khi có oxy: ${mmss(S.o2At)}` : 'Trẻ không được cho oxy.', 48, y, W - 96, 30, { b: true, c: C.deep }) + 4;
    const pen = Object.entries(S.pen).map(([k, v]) => `${HARM[k][1]} (−${v})`); p.text(pen.length ? 'Điểm trừ: ' + pen.join(', ') + '.' : 'Không có can thiệp bị trừ điểm.', 48, y, W - 96, 28, { c: pen.length ? '#a32c1a' : C.ink });
    p.button(48, H - 122, 590, 'Xem phân tích ca', learn); p.button(662, H - 122, W - 710, 'Làm lại từ đầu', restart, { alt: true });
  }, `Kết quả ${T} trên 100 điểm.`);
}
function learn() { openModal((p, g, W, H) => { frame(p, g, W, H, 'Phân tích ca'); let y = 158; for (const [h, t] of LEARN) { y = p.text(h, 48, y, W - 96, 30, { b: true, c: '#b23a28' }); y = p.text(t, 48, y - 2, W - 96, 27) + 12; } p.text(SOURCES, 48, y + 4, W - 96, 21, { c: '#4d6d69' }); p.button(48, H - 104, 590, 'Quay lại bảng điểm', finish, { px: 28, alt: true }); p.button(662, H - 104, W - 710, 'Làm lại từ đầu', restart, { px: 28 }); }, LEARN.flat().join('. ')); }
function restart() {
  S = fresh(); $('hint').textContent = 'Kéo để nhìn quanh, bấm vào vật có nhãn để dùng'; drawTag(); for (const t of targets) { t.label.done = false; t.label.draw(); } for (const k of ['o2', 'neb', 'probe', 'leads']) K[k].visible = false; fx = null; fade.visible = false; closeModal(); drawBoard();
  openModal((p, g, W, H) => { frame(p, g, W, H, BRIEF.title); let y = 180; for (const t of BRIEF.text) y = p.text(t, 48, y, W - 96, 42) + 26; p.button(48, H - 130, W - 96, BRIEF.go, () => { closeModal(); S.on = true; drawBoard(); audio(); }); }, BRIEF.title + '. ' + BRIEF.text.join(' '));
}

/* ---------- âm thanh ---------- */
let AC, muted = false, master;
function audio() { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume().catch(() => { }); }
function beep(f, d = .07, v = .06) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d); }
let noiseBuf;
function noise(d, f, q, env) { if (!AC) return; if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; env(g.gain, AC.currentTime); s.connect(b).connect(g).connect(master); s.start(); s.stop(AC.currentTime + d); }
const hiss = d => noise(d, 4200, .6, (g, t) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(.07, t + .15); g.linearRampToValueAtTime(0, t + d); });
function wheeze() { if (!AC) return; const T = 60 / S.v.rr; for (let i = 0; i < 4; i++) { const t0 = AC.currentTime + i * T; for (const [f, v] of [[410, .035], [545, .02], [690, .012]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t0 + T * .35); o.frequency.linearRampToValueAtTime(f * .86, t0 + T * .97); g.gain.setValueAtTime(0, t0); g.gain.setValueAtTime(0, t0 + T * .35); g.gain.linearRampToValueAtTime(v * (.35 + S.sev), t0 + T * .5); g.gain.linearRampToValueAtTime(0, t0 + T * .97); o.connect(g).connect(master); o.start(t0); o.stop(t0 + T); } } noise(T * 4, 500, .8, (g, t) => { g.setValueAtTime(0, t); for (let i = 0; i < 4; i++) { g.linearRampToValueAtTime(.05, t + i * T + T * .2); g.linearRampToValueAtTime(.01, t + i * T + T * .36); g.linearRampToValueAtTime(.03, t + i * T + T * .7); g.linearRampToValueAtTime(0, t + i * T + T * .99); } }); }

/* ---------- monitor ---------- */
const buf = { e: new Float32Array(300), p: new Float32Array(300), r: new Float32Array(300) }; let bi = 0, hp = 0, rp = 0, monAcc = 0;
const gau = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
function stepWaves(dt) {
  const v = S.v, n = 6;
  for (let i = 0; i < n; i++) {
    const d = dt / n; hp += d * v.hr / 60; rp += d * v.rr / 60;
    if (hp >= 1) { hp -= 1; if (S.on && S.done.spo2) beep(420 + (v.spo2 - 70) * 14, .06, .03); }
    bi = (bi + 1) % 300;
    buf.e[bi] = .12 * gau(hp, .16, .025) - .14 * gau(hp, .27, .01) + gau(hp, .3, .012) - .26 * gau(hp, .335, .012) + .25 * gau(hp, .58, .05);
    buf.p[bi] = gau(hp, .45, .09) + .35 * gau(hp, .68, .07); buf.r[bi] = .5 + .5 * Math.sin(rp * Math.PI * 2);
  }
}
function drawMon() {
  mon.draw((p, g, W, H) => {
    g.fillStyle = '#071615'; g.fillRect(0, 0, W, H);
    if (!S.done.spo2) { g.textAlign = 'center'; p.font(34, true); g.fillStyle = '#7fa39e'; g.fillText('Chưa gắn cảm biến', W / 2, H / 2 - 8); p.font(26); g.fillText('Lấy SpO2 và điện tim ở xe bên trái', W / 2, H / 2 + 36); g.textAlign = 'left'; return; }
    const v = S.v, low = v.spo2 < 92, on = Math.floor(performance.now() / 400) % 2;
    const rows = [['e', '#5fe08a', 'Tim', Math.round(v.hr), 0], ['p', low ? '#ff7b68' : '#6fd3f2', 'SpO2', Math.round(v.spo2), 1], ['r', '#ffd45e', 'Thở', Math.round(v.rr), 2]];
    for (const [k, c, l, n, i] of rows) {
      const y = 14 + i * 138; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); let pen = false;
      for (let j = 0; j < 300; j++) { if ((j - bi + 300) % 300 < 10 && j !== bi) { pen = false; continue; } const x = 16 + j * 1.52, yy = y + 104 - buf[k][j] * 78; pen ? g.lineTo(x, yy) : g.moveTo(x, yy); pen = true; } g.stroke();
      if (k === 'p' && low && on) { g.fillStyle = '#8f1f12'; g.fillRect(488, y, W - 496, 128); }
      p.font(24); g.fillStyle = k === 'p' && low && on ? '#fff' : c; g.fillText(l, 500, y + 30); p.font(82, true); g.fillText(n + (k === 'p' ? '%' : ''), 496, y + 110);
    }
    p.font(24); g.fillStyle = '#9fc2bd'; g.fillText('HA 98/62' + (S.o2 || S.neb ? '   Đang thở oxy' : '   Khí trời'), 16, H - 14);
  });
}

/* ---------- tia chọn, tay cầm, bàn tay ---------- */
const ray = new THREE.Raycaster(); let hot = null, focus = -1;
const cast = () => { if (modal.mesh.visible) { const h = ray.intersectObject(modal.mesh)[0]; return h ? { panel: modal, i: modal.hit(h.uv), d: h.distance, p: h.point } : null; }
  if (!S.on) return null; const h = ray.intersectObjects([board.mesh, ...targets.flatMap(t => [t.hit, t.label.mesh])], false)[0]; if (!h) return null;
  return h.object === board.mesh ? { panel: board, i: board.hit(h.uv), d: h.distance, p: h.point } : { t: h.object.userData.t, d: h.distance, p: h.point }; };
function setHot(t) { if (t === hot) return false; if (hot) { hot.label.hot = false; hot.label.draw(); if (!hot.noScale) hot.body.scale.setScalar(1); } hot = t; if (t) { t.label.hot = true; t.label.draw(); if (!t.noScale) t.body.scale.setScalar(1.25); } return !!t; }
function hover(h) { let c = setHot(h?.t || null); c = modal.setHover(h?.panel === modal ? h.i : -1) || c; c = board.setHover(h?.panel === board ? h.i : -1) || c; return c; }
function fire(h) { if (!h) return; audio(); if (h.panel) { if (h.panel === modal && performance.now() - modalAt < 350) return; h.panel.buttons[h.i]?.cb(); } else act(h.t.id); }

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
canvas.addEventListener('pointermove', e => { if (!playing()) return; if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.hypot(dx, dy)); if (drag.m > 7 && !modal.mesh.visible) { const k = camera.fov / 60 * .0032; yaw = clamp(drag.yaw + dx * k, -2.6, 2.6); pitch = clamp(drag.pitch + dy * k, -1.1, .9); } } else { const h = pick(e); hover(h); canvas.classList.toggle('hot', !!(h && (h.t || h.i >= 0))); } });
canvas.addEventListener('pointerup', e => { if (!drag) return; const m = drag.m; drag = null; if (m <= 7) fire(pick(e)); });
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', e => { if (!playing()) return; e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * .0008), .45, 1.15); size(); }, { passive: false });
addEventListener('keydown', e => {
  if (!playing() || document.activeElement?.tagName === 'BUTTON') return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { e.preventDefault(); if (modal.mesh.visible) { const n = modal.buttons.length; modal.setHover((modal.hover + d + n) % n); } else if (S.on) { focus = (focus + d + targets.length) % targets.length; const t = targets[focus]; setHot(t); t.label.mesh.getWorldPosition(_v).sub(camera.getWorldPosition(new THREE.Vector3())); yaw = clamp(Math.atan2(-_v.x, -_v.z) * .8, -2.6, 2.6); pitch = clamp(Math.atan2(_v.y, Math.hypot(_v.x, _v.z)) * .6 - .05, -1, .9); live(t.label === clockT.label ? 'Đồng hồ' : t.id); } }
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
const desk = () => { rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); camera.position.set(0, 1.62, .95); camera.rotation.set(pitch, yaw, 0); };
renderer.setAnimationLoop(ms => {
  const dt = Math.min(.2, (ms - tPrev) / 1000 || 0); tPrev = ms;
  const run = S.on && !modal.mesh.visible;
  if (run) {
    S.t += dt; if (S.sed > 0) S.sed -= dt; if (!(S.o2 || S.neb) || !S.nebs) S.worse = clamp(S.worse + dt / (S.o2 || S.neb ? 400 : 160) * (S.t > 60 ? 1 : 0), 0, 1); else S.worse = Math.max(0, S.worse - dt / 20);
    if (S.show.hold && (S.show.hold[1] -= dt) < 0) { S.show.hold[0].visible = false; S.show.hold = null; }
    if (Math.floor(S.t) !== sec) { sec = Math.floor(S.t); drawBoard(); }
  }
  const G = goal(), k = 1 - Math.exp(-dt / 3.5); for (const q in G) S.v[q] += (G[q] - S.v[q]) * k;
  // thở, tím, chớp mắt
  br += dt * S.v.rr / 60; const b = .5 - .5 * Math.cos(br * Math.PI * 2), eff = .35 + .65 * S.sev;
  K.chest.scale.set(1.08 + b * .07 * eff, 1 + b * .015, .82 + b * .1 * eff); K.torso.position.y = b * .008 * eff; K.notch.material.opacity = b * .75 * S.sev; K.head.rotation.x = .3 - b * .05 * eff + (S.sed > 0 ? .28 : 0);
  K.mouth.scale.set(1, .7 + b * .6 * eff, 1); K.lip.color.copy(lipC.copy(pink).lerp(blue, clamp((92 - S.v.spo2) / 13, 0, .9)));
  blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3; const ey = blink < 0 ? .12 : S.sed > 0 ? .3 : 1; for (const e of K.eyes) e.scale.y = ey;
  K.momHead.rotation.y = -.12 + Math.sin(ms / 1900) * .12;
  if (K.neb.visible) for (const m of K.mist) { const p = m.userData.p = (m.userData.p + dt * .55) % 1, a = m.id * 2.4; m.position.set(Math.cos(a) * .05 * p, p * .11 - .01, .055 + Math.sin(a) * .03 * p + p * .02); m.scale.setScalar(.5 + p * 2.2); m.material.opacity = .42 * (1 - p); }
  handM.rotation.z = -S.t / 3600 * Math.PI * 2; handS.rotation.z = -Math.floor(S.t % 60) / 60 * Math.PI * 2;
  stepWaves(dt); if ((monAcc += dt) > .075) { monAcc = 0; drawMon(); }
  if (fx) { fx.t += dt; fade.visible = true; fade.material.opacity = clamp(fx.t < .9 ? fx.t / .6 : (1.7 - fx.t) / .7, 0, 1); if (!fx.mid && fx.t > .75) { fx.mid = true; fx.cb(); } if (fx.t > 1.7) { fade.visible = false; const e = fx.end; fx = null; e(); } }
  if (renderer.xr.isPresenting) { if (lift && ms > lift) { lift = 0; camera.getWorldPosition(_v); if (_v.y < 1.35) rig.position.y += 1.5 - _v.y; placeModal(); } xrTick(dt); } else camera.rotation.set(pitch, yaw, 0);
  renderer.render(scene, camera);
});

/* ---------- vào ca, vào VR ---------- */
const play = () => { document.body.classList.add('play'); size(); restart(); canvas.focus({ preventScroll: true }); };
$('flat').onclick = () => { audio(); play(); };
$('again').onclick = () => { restart(); canvas.focus({ preventScroll: true }); };
$('snd').onclick = e => { muted = !muted; if (master) master.gain.value = muted ? 0 : 1; e.target.textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; e.target.setAttribute('aria-pressed', String(!muted)); };
async function enter() {
  audio(); $('why').textContent = '';
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });
    const started = document.body.classList.contains('play'); document.body.classList.add('play'); rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    s.addEventListener('end', () => { setTimeout(() => { desk(); size(); }, 50); });
    await renderer.xr.setSession(s); if (!started) restart(); lift = performance.now() + 900;
  } catch (err) { document.body.classList.remove('play'); $('why').textContent = 'Kính không mở được chế độ VR (' + err.message + '). Vẫn chạy được trên màn hình.'; }
}
$('vr').onclick = $('vr2').onclick = enter;
(async () => {
  let ok = false; try { ok = !!(await navigator.xr?.isSessionSupported('immersive-vr')); } catch { }
  $('vr').disabled = !ok; $('vr').textContent = ok ? 'Vào VR' : 'Không thấy kính VR'; $('vr2').hidden = !ok;
  if (!ok) $('why').textContent = 'Trình duyệt này chưa mở được VR. Hãy mở địa chỉ này bằng trình duyệt trong kính, hoặc chạy trên màn hình.';
})();
S = fresh(); desk(); size(); face(); drawBoard(); drawTag(); drawMon();
Promise.all([500, 700].flatMap(w => ['BVP', 'BVPV'].map(f => document.fonts.load(`${w} 30px ${f}`, 'aếộ')))).then(() => { for (const t of targets) t.label.draw(); drawBoard(); drawTag(); if (modal.mesh.visible) modal.draw(); }).catch(() => { });
window.sim = { get S() { return S; }, act, targets, modal, board, camera, renderer, rig };
