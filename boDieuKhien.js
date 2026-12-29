// Bộ điều khiển chung: một nguồn số duy nhất cho nhân vật, monitor và âm thanh. Số nằm trong tệp ca/*.json, ở đây chỉ có cách tính và quy tắc.
export const kep = (v, a = 0, b = 1) => Math.min(b ?? Infinity, Math.max(a ?? -Infinity, v));
const noiSuy = (diem, x) => { // đường gấp khúc qua các điểm [x, y]
  if (x <= diem[0][0]) return diem[0][1]; for (let i = 1; i < diem.length; i++) if (x <= diem[i][0]) { const [a, b] = diem[i - 1], [c, d] = diem[i]; return b + (d - b) * (x - a) / (c - a); } return diem.at(-1)[1];
};
const tinh = (q, bien) => 'coDinh' in q ? q.coDinh : noiSuy(q.diem, bien[q.theo]);

/* Quy tắc cố định cho mọi ca. Mỗi quy tắc: tên, khi nào vi phạm, cách sửa.
   d là bộ dấu hiệu sắp đưa ra: { spo2, rr, hr, muc, am, kietSuc, hoTro } */
export const QUY_TAC = [
  ['SpO2 từ 94% thì không tím trung ương', d => d.spo2 >= 94 && d.muc.tim > .02, d => { d.muc.tim = 0; }],
  ['Ngưng thở thì không có gắng sức, không có tiếng thở', d => d.muc.ngungTho > .95 && (['rutDuoiSuon', 'rutLienSuon', 'rutHomUc', 'canhMui', 'gatGu', 'nghichChieu'].some(k => d.muc[k] > .02) || Object.values(d.am).some(v => v > .02)), d => { for (const k of ['rutDuoiSuon', 'rutLienSuon', 'rutHomUc', 'canhMui', 'gatGu', 'nghichChieu']) d.muc[k] = 0; for (const k in d.am) d.am[k] = 0; }],
  ['Không đáp ứng thì không quấy khóc', d => d.muc.khongDapUng > .3 && d.muc.quayKhoc > .02, d => { d.muc.quayKhoc = 0; }],
  ['Li bì thì không quấy khóc', d => d.muc.liBi > .5 && d.muc.quayKhoc > .02, d => { d.muc.quayKhoc = 0; }],
  ['Kiệt sức thì phải li bì', d => d.kietSuc > .05 && Math.max(d.muc.liBi, d.muc.khongDapUng) < d.kietSuc * .75, d => { d.muc.liBi = Math.max(d.muc.liBi, d.kietSuc * .8); }],
  ['Kiệt sức thì gắng sức yếu đi', d => d.kietSuc > .05 && ['rutDuoiSuon', 'rutLienSuon', 'rutHomUc'].some(k => d.muc[k] > 1 - d.kietSuc * .6 + .02), d => { for (const k of ['rutDuoiSuon', 'rutLienSuon', 'rutHomUc']) d.muc[k] = Math.min(d.muc[k], 1 - d.kietSuc * .6); }],
  ['Hồng hào không đi cùng tím', d => d.muc.tim > .3 && d.muc.hong > .02, d => { d.muc.hong = 0; }],
];
const MUC = ['nguPhai', 'nguTrai', 'bungPhong', 'nghichChieu', 'ngungTho', 'rutDuoiSuon', 'rutLienSuon', 'rutHomUc', 'canhMui', 'gatGu', 'hong', 'tai', 'tim', 'noiBong', 'quayKhoc', 'liBi', 'khongDapUng'], AMS = ['thoRen', 'thoRit', 'khoKhe', 'ranAm'];

const tron = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a?.[k] && typeof a[k] === 'object' && !('coDinh' in b[k]) ? tron(a[k], b[k]) : b[k]; return o; };

export class BoDieuKhien {
  constructor(goc) { this.goc = goc; this.muc = null; this.am = null; this.loi = []; this.chonMuc('nang'); }
  // mỗi mức chỉ ghi những số khác mức nặng; mức nặng là số gốc của ca
  doiCa(goc, ma = 'nang') { this.goc = goc; this.chonMuc(ma); }
  chonMuc(ma) { this.maMuc = ma; this.ca = tron(this.goc, this.goc.mucDo?.[ma] || {}); }
  apMuc(S, ngay) { const c = this.ca, { nang, ...v } = c.khoiDau; Object.assign(S, { sev: nang, worse: 0, sed: 0, kietSuc: c.kietSuc?.muc || 0, tKhong: 0, tMuc: 0, hoTro: false, spTT: v.spo2 }); if (ngay) Object.assign(S.v, v); }
  // mức dọa ngưng thở: xấu dần khi không hỗ trợ thở, hồi phục SpO2 khi bóp bóng với oxy
  chayKietSuc(S, dt, fi) {
    const k = this.ca.kietSuc; if (!k) return; S.tMuc += dt; S.tKhong = S.hoTro ? 0 : S.tKhong + dt; const b = k.bopBong, q = this.ca.sinhHieu.spo2, nen = this.spo2(S, S.sev, 0, fi), u = kep(S.tKhong / k.giayToiNgungTho), dich = S.hoTro ? b.spo2 : nen + (k.spo2Cuoi - nen) * u;
    S.spTT += (dich - S.spTT) * (1 - Math.exp(-dt * Math.log((b.spo2 - q.khiNang) / (b.spo2 - 94)) / b.giayDat94));
  }
  ngungTho(S) { const k = this.ca.kietSuc; return !k || S.hoTro ? 0 : S.tKhong >= k.giayToiNgungTho || S.tMuc % k.chuKyConNgung > k.chuKyConNgung - k.giayMoiCon ? 1 : 0; }
  khoiDau() { const { nang, ...v } = this.ca.khoiDau; return { v: { ...v, fhr: 0 }, sev: nang }; }
  // S: trạng thái ca (sev mức nặng, worse xấu dần, sed giây sau an thần, rounds số lượt thuốc, hrx, dev, nebOn, gas)
  spo2(S, sev, xau, fi) { const q = this.ca.sinhHieu.spo2, nen = q.khiNang + q.themKhiNhe * (1 - sev) - xau * q.truKhiXau; return nen + (q.tranOxy - nen) * q.hieuQuaOxy * (1 - Math.exp(-(fi - .21) / q.hangSoFiO2)) - (S.nebOn && S.gas !== 'oxy' ? q.truKhiNen : 0); }
  dich(S, fi) {
    const ks = this.ca.kietSuc; if (ks) { const u = kep(S.tKhong / ks.giayToiNgungTho), r = this.ca.sinhHieu; return S.hoTro ? { spo2: S.spTT, rr: ks.bopBong.rr, hr: ks.bopBong.hr } : { spo2: kep(S.spTT, ...r.spo2.gioiHan), rr: u >= 1 ? 0 : r.rr.nen, hr: r.hr.nen + (ks.hrCuoi - r.hr.nen) * u }; }
    const h = this.ca.sinhHieu, s = S.sev, w = S.worse; let sp = this.spo2(S, s, w, fi), rr = h.rr.nen + h.rr.theoNang * s + w * h.rr.theoXau - (S.dev?.rr || 0); const hr = h.hr.nen + h.hr.theoNang * s + S.rounds * h.hr.moiLuotThuoc + w * h.hr.theoXau + S.hrx;
    if (S.sed > 0) { const k = kep(S.sed / h.anThan.giayDatDinh); sp -= h.anThan.truSpo2 * k; rr -= h.anThan.truRr * k; }
    return { spo2: kep(sp, ...h.spo2.gioiHan), rr: kep(rr, ...h.rr.gioiHan), hr };
  }
  xauDi(S, dt, fi) { const d = this.ca.dienTien, du = this.spo2(S, S.sev, 0, fi) >= d.spo2CoiLaDuOxy; return !(du && S.rounds > 0) ? kep(S.worse + (S.t > d.batDauSauGiay ? dt / (du ? d.giayXauKhiCoOxy : d.giayXauKhiThieuOxy) : 0)) : Math.max(0, S.worse - dt / d.giayHoiPhuc); }
  sauThuoc(S, bau) { const d = this.ca.dapUng; return S.sev * (bau.salb < d.salbutamolThapMg ? d.heSoLieuThap : bau.ipra === d.ipratropiumDuMcg ? d.heSoCoIpratropium : d.heSoChiSalbutamol) * (S.done.ster ? d.heSoCoCorticoid : 1); }
  bienDo(S) { return S.hoTro ? 1 : this.ca.bienDoTho.nen + this.ca.bienDoTho.theoNang * S.sev; }
  /* Dấu hiệu nhìn và nghe được. Thở chậm lại có hai nghĩa: do đỡ thì mức nặng giảm, trẻ vẫn tỉnh; do kiệt sức (S.kietSuc) hay an thần thì trẻ li bì, gắng sức yếu đi. */
  dauHieu(S, dt) {
    const c = this.ca, bien = { nang: S.sev, spo2: S.v.spo2, rr: S.v.rr, hr: S.v.hr, xau: S.worse }, kietSuc = S.kietSuc || 0, d = { spo2: S.v.spo2, rr: S.v.rr, hr: S.v.hr, kietSuc, muc: Object.fromEntries(MUC.map(k => [k, 0])), am: Object.fromEntries(AMS.map(k => [k, 0])) };
    for (const k in c.dauHieu) d.muc[k] = tinh(c.dauHieu[k], bien); for (const k in c.amThanh) d.am[k] = tinh(c.amThanh[k], bien);
    if (S.sed > 0) d.muc.liBi = Math.max(d.muc.liBi, c.triGiac.liBiKhiAnThan); if (kietSuc) d.muc.liBi = Math.max(d.muc.liBi, c.triGiac.liBiKhiKietSuc * kietSuc);
    d.muc.ngungTho = this.ngungTho(S); if (S.hoTro) for (const k of ['rutDuoiSuon', 'rutLienSuon', 'rutHomUc', 'nghichChieu', 'gatGu']) d.muc[k] = 0; // bóp bóng: ngực nở thụ động
    this.loi = []; for (const [ten, sai, sua] of QUY_TAC) if (sai(d)) { this.loi.push(ten); sua(d); }
    // chuyển từ từ, không nhảy; riêng tím bám theo SpO2 vốn đã chuyển từ từ
    if (!this.muc) { this.muc = { ...d.muc }; this.am = { ...d.am }; } else { const k = 1 - Math.exp(-dt / c.sinhHieu.giayChuyen); for (const q of MUC) this.muc[q] += (d.muc[q] - this.muc[q]) * (q === 'tim' ? 1 : q === 'ngungTho' ? 1 - Math.exp(-dt / .4) : k); for (const q of AMS) this.am[q] += (d.am[q] - this.am[q]) * k; }
    return this;
  }
  datLai() { this.muc = this.am = null; }
}
export const kiemTra = d => QUY_TAC.filter(([, sai]) => sai(d)).map(q => q[0]);
export const napCa = async () => { const doc = async t => (await fetch(`ca/${t}.json`)).json(), ds = await Promise.all((await doc('danhSach')).map(doc)); return { dk: new BoDieuKhien(ds[0]), ds }; };
