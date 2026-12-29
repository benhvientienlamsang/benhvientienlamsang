// Ổ bụng đơn giản cho bản thử: phúc mạc, manh tràng, đại tràng lên, hồi tràng, ruột non. Đơn vị mét, gốc ở rốn, x về phía đầu, y ra trước, z sang trái người bệnh.
import * as THREE from 'three';
import { MoMem } from './moMem.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
export const TROCAR = { soi: V(0, 0, 0), trai: V(-.13, -.031, 0), phai: V(-.095, -.0386, .09) }; // rốn, trên xương mu, hố chậu trái
export const VOM = { tam: V(0, -.13, 0), r: V(.2, .13, .17) };

let hat = 7; const ng = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
function anhMo({ nen, mach, dam = .5, soMach = 26, dom = null, soc = null, w = 512 }) { // ảnh bề mặt mô: nền loang và mạch máu phân nhánh
  const c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); g.fillStyle = nen; g.fillRect(0, 0, w, w);
  const lap = (x, y, r, ve) => { for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < w + r) ve(x + dx, y + dy); };
  for (let i = 0; i < 240; i++) { const x = ng() * w, y = ng() * w, r = 14 + ng() * 60, s = ng() > .5; lap(x, y, r, (a, b) => { const q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, s ? 'rgba(255,225,200,.085)' : 'rgba(120,20,20,.075)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(a - r, b - r, r * 2, r * 2); }); }
  if (dom) for (let i = 0; i < 900; i++) { const x = ng() * w, y = ng() * w, r = 3 + ng() * 10; g.fillStyle = dom; g.globalAlpha = .05 + ng() * .12; g.beginPath(); g.ellipse(x, y, r, r * .7, ng() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
  const nhanh = (x, y, h, r, sau) => { g.strokeStyle = mach; for (let k = 0; k < 26 && r > .35; k++) { const nx = x + Math.cos(h) * 8, ny = y + Math.sin(h) * 8; g.globalAlpha = dam * Math.min(1, r / 2); g.lineWidth = r; lap(x, y, 12, (a, b) => { g.beginPath(); g.moveTo(a, b); g.lineTo(a + nx - x, b + ny - y); g.stroke(); }); x = (nx + w) % w; y = (ny + w) % w; h += (ng() - .5) * .55; r *= .965; if (sau && ng() < .14) nhanh(x, y, h + (ng() > .5 ? .8 : -.8), r * .65, sau - 1); } };
  for (let i = 0; i < soMach; i++) nhanh(ng() * w, ng() * w, ng() * 7, .8 + ng() * 2.2, 2); g.globalAlpha = 1; if (soc) soc(g, w);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// hai đầu dụng cụ làm mô lõm xuống khi chạm
export const DAY = { uDay: { value: [new THREE.Vector4(0, 9, 0, .012), new THREE.Vector4(0, 9, 0, .012)] } };
export function uot(o) {
  const m = new THREE.MeshStandardMaterial({ roughness: .36, metalness: 0, ...o }); if (o.map && !o.bumpMap) { m.bumpMap = o.map; m.bumpScale = o.bumpScale ?? .6; }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, DAY); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uDay[2];').replace('#include <begin_vertex>', '#include <begin_vertex>\nfor (int i = 0; i < 2; i++) { vec3 q = uDay[i].xyz - transformed; float d = length(q); transformed -= normalize(normal) * uDay[i].w * exp(-d * d / .00022); }'); }; return m;
}
function ong(diem, r, { n = 90, v = 20, ngan = 0, sau = 0, uv = 1, dep = 1 } = {}) { // ống ruột có ngấn
  const c = new THREE.CatmullRomCurve3(diem.map(p => V(...p)), false, 'centripetal'), g = new THREE.TubeGeometry(c, n, 1, v, false), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, L = c.getLength();
  for (let i = 0; i <= n; i++) { const u = i / n; c.getPointAt(u, _a); const dau = Math.min(1, Math.min(u, 1 - u) * L / r), R = r * Math.sqrt(1 - (1 - dau) ** 2 * .98) * (1 - sau * (.5 + .5 * Math.cos(u * L / (ngan || 1) * Math.PI * 2)) ** 3 * (ngan ? 1 : 0)); for (let j = 0; j <= v; j++) { const k = i * (v + 1) + j; _b.fromBufferAttribute(N, k); P.setXYZ(k, _a.x + _b.x * R, _a.y + _b.y * R * dep, _a.z + _b.z * R); U.setXY(k, u * L / r * .32 * uv, j / v); } }
  g.computeVertexNormals(); for (let i = 0; i <= n; i++) { const a = i * (v + 1), b = a + v; _a.fromBufferAttribute(g.attributes.normal, a).add(_b.fromBufferAttribute(g.attributes.normal, b)).normalize(); g.attributes.normal.setXYZ(a, _a.x, _a.y, _a.z); g.attributes.normal.setXYZ(b, _a.x, _a.y, _a.z); } return { g, c, r };
}
export function taoOBung() {
  const canh = new THREE.Scene(); canh.background = new THREE.Color('#1a0504');
  const pm = anhMo({ nen: '#d98a78', mach: '#8c2a2b', dam: .42, soMach: 30 }), ruotNon = anhMo({ nen: '#dd9487', mach: '#a02c30', dam: .55, soMach: 30 }), mo = anhMo({ nen: '#e2b45c', mach: '#a63d2a', dam: .5, soMach: 16, dom: '#f6d98c' }), rt = anhMo({ nen: '#cf6a60', mach: '#8d1620', dam: .8, soMach: 46 });
  const dai = anhMo({ nen: '#d79a8b', mach: '#9b3534', dam: .5, soMach: 24, soc: (g, w) => { for (const y of [.18, .51, .84]) { const q = g.createLinearGradient(0, (y - .045) * w, 0, (y + .045) * w); q.addColorStop(0, 'rgba(246,222,200,0)'); q.addColorStop(.3, 'rgba(246,222,200,.85)'); q.addColorStop(.7, 'rgba(246,222,200,.85)'); q.addColorStop(1, 'rgba(246,222,200,0)'); g.fillStyle = q; g.fillRect(0, (y - .045) * w, w, .09 * w); } } }); // ba dải cơ dọc
  const mac = anhMo({ nen: '#e6b765', mach: '#a4322b', dam: .4, soMach: 8, dom: '#f8dc95', soc: (g, w) => { g.strokeStyle = '#b3202a'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, .28 * w); g.bezierCurveTo(.3 * w, .36 * w, .6 * w, .5 * w, w, .62 * w); g.stroke(); g.lineWidth = 4; for (let i = 1; i < 9; i++) { const x = i / 9 * w; g.beginPath(); g.moveTo(x, (.7 - .28 * (1 - i / 9)) * w); g.lineTo(x + 22, .95 * w); g.stroke(); } } }); mac.wrapS = mac.wrapT = THREE.ClampToEdgeWrapping; mac.flipY = true;
  const them = (g, m, t) => { const o = new THREE.Mesh(g, m); o.name = t; canh.add(o); return o; };
  // phúc mạc: vòm trên và sàn sau, nhìn từ trong
  for (const [s, ry] of [[0, VOM.r.y * .95], [1, .078]]) { const g = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, s * Math.PI / 2, Math.PI / 2); g.scale(VOM.r.x * .96, ry, VOM.r.z * .96); g.translate(VOM.tam.x, VOM.tam.y, VOM.tam.z); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 3); them(g, uot({ map: pm, side: THREE.BackSide, roughness: .42, bumpScale: 1 }), 'phucMac'); }
  const colon = ong([[-.128, -.158, -.097], [-.09, -.157, -.105], [-.05, -.157, -.11], [0, -.16, -.115], [.07, -.163, -.118], [.17, -.165, -.112]], .029, { n: 130, v: 26, ngan: .034, sau: .17, uv: 1 });
  const hoi = ong([[-.062, -.156, -.082], [-.05, -.162, -.055], [-.042, -.168, -.025], [-.03, -.171, .01], [.012, -.17, .032], [.05, -.166, .008], [.045, -.164, -.04], [.09, -.166, -.05]], .0125, { n: 150, v: 16, uv: .8 });
  const non = ong([[-.055, -.182, .035], [-.09, -.18, .062], [-.05, -.173, .092], [.005, -.17, .082], [.04, -.172, .11], [.085, -.166, .078], [.07, -.164, .038], [.12, -.165, .012]], .0145, { n: 170, v: 16, uv: .8 });
  them(colon.g, uot({ map: dai }), 'manhTrang'); them(hoi.g, uot({ map: ruotNon }), 'hoiTrang'); them(non.g, uot({ map: ruotNon }), 'ruotNon');
  const mn = new THREE.SphereGeometry(.05, 26, 14); mn.scale(1.35, .22, .85); them(mn, uot({ map: mo, roughness: .5, bumpScale: 2 }), 'mo').position.set(.0, -.188, -.03);
  // va chạm: ruột là các viên cầu dọc theo ống, sàn là nửa bầu dục
  const cau = []; for (const [o, k] of [[colon, 44], [hoi, 60], [non, 66]]) for (let i = 0; i <= k; i++) cau.push({ p: o.c.getPointAt(i / k), r: o.r * (o === colon ? .93 : .97), manh: o === colon });
  const vaCham = (p, r) => { let sau = 0, manh = false; for (const c of cau) { _d.copy(p).sub(c.p); const L = _d.lengthSq(), R = c.r + r; if (L < R * R) { const d = Math.sqrt(L) || 1e-5; sau = Math.max(sau, R - d); manh ||= c.manh; p.addScaledVector(_d, (R - d) / d); } } _d.copy(p).sub(VOM.tam); const ry = _d.y > 0 ? VOM.r.y * .95 : .078, e = Math.hypot(_d.x / (VOM.r.x * .96), _d.y / ry, _d.z / (VOM.r.z * .96)); if (e > .985) { _d.multiplyScalar(.985 / e); const q = _a.copy(VOM.tam).add(_d); sau = Math.max(sau, p.distanceTo(q)); p.copy(q); } return { sau, manh }; };
  const manhGan = p => { let d = 9; for (const c of cau) if (c.manh) d = Math.min(d, c.p.distanceTo(p) - c.r); return d; };
  const mm = new MoMem({ duong: new THREE.CatmullRomCurve3([V(-.103, -.15, -.083), V(-.112, -.149, -.068), V(-.118, -.153, -.045), V(-.112, -.158, -.022), V(-.098, -.16, -.004)]), chan: new THREE.CatmullRomCurve3([V(-.09, -.152, -.078), V(-.072, -.156, -.062), V(-.062, -.162, -.044), V(-.063, -.166, -.027), V(-.068, -.168, -.01)]), vaCham });
  const ruot = them(mm.hinhRuot, uot({ map: rt, roughness: .3 }), 'ruotThua'), tam = them(mm.hinhMac, uot({ map: mac, side: THREE.DoubleSide, vertexColors: true, roughness: .4, bumpScale: 1.2 }), 'macTreo'); ruot.frustumCulled = tam.frustumCulled = false; for (const o of [ruot, tam]) o.material.onBeforeCompile = () => { };
  canh.add(new THREE.HemisphereLight('#ffd9cf', '#5a1a16', .5));
  return { canh, mm, vaCham, manhGan, gocRuot: mm.p[0] };
}
