// Bảng giảng viên: trình diễn các ca và các mức nặng, không chấm điểm. Danh sách ca nằm ở ca/danhSach.json; ca chấm điểm luôn là ca đầu tiên, mức nặng.
const DUOC_DUNG = ['cannula', 'mask', 'nrb', 'venturi'];
export function taoGiangVien(dk, dsCa, app) {
  let demo = false, xem = 0; const muc = () => dsCa[xem].mucDo, so = ma => { const v = { ...dsCa[xem].khoiDau, ...muc()[ma].khoiDau }; return `SpO2 ${v.spo2}%, thở ${v.rr}, mạch ${v.hr}`; }, dang = ma => demo && dk.goc === dsCa[xem] && dk.maMuc === ma;
  const G = {
    get demo() { return demo; },
    thoat() { demo = false; dk.doiCa(dsCa[0]); app.dongHo('Tới lần đánh giá sau'); },
    chon(ma, ca = xem) {
      const cu = demo; if (!cu) { app.restart(); app.closeModal(); } else app.closeModal(); // đang trình diễn thì chuyển từ từ, không đặt lại
      xem = ca; demo = true; dk.doiCa(dsCa[ca], ma); const S = app.S, m = muc()[ma]; dk.apMuc(S, !cu); S.on = true; app.dongHo('Bảng giảng viên'); app.tell(`Trình diễn: ${ca ? '' : 'mức '}${m.ten.toLowerCase()}`, m.moTa, false); if (!S.done.spo2) app.gan();
    },
    bopBong(bat) { app.S.hoTro = bat; app.tell(bat ? 'Bóp bóng với oxy' : 'Ngừng bóp bóng', bat ? 'Ngực nở theo từng nhịp bóp. Theo dõi SpO2 và mạch.' : 'Trẻ không tự thở đủ, SpO2 và mạch sẽ giảm.', false); },
    mo() {
      if (demo) xem = Math.max(0, dsCa.indexOf(dk.goc));
      app.openModal((p, g, W, H) => {
        app.frame(p, g, W, H, 'Bảng giảng viên'); const n = dsCa.length, w = (W - 96 - 16 * (n - 1)) / n;
        dsCa.forEach((c, i) => p.button(48 + i * (w + 16), 122, w, (i === xem ? '✓ ' : '') + (c.tenNgan || c.ten), () => { xem = i; p.draw(); }, { alt: i !== xem, px: 28 }));
        let y = p.text(demo ? 'Đang trình diễn, không chấm điểm. Đổi mức thì trẻ chuyển từ từ.' : 'Trình diễn, không chấm điểm. Chọn mức sẽ thoát ca đang chạy.', 48, 234, W - 96, 26, { c: '#35615c' }) - 6;
        for (const ma in muc()) { const on = dang(ma); y = p.button(48, y, W - 96, `${on ? '✓ ' : ''}${muc()[ma].ten}: ${so(ma)}`, () => G.chon(ma), { alt: !on, px: 30 }); y = p.text(muc()[ma].moTa, 72, y + 28, W - 144, 24, { c: '#35615c' }) - 2; }
        if (demo && dk.ca.kietSuc && dk.goc === dsCa[xem]) { const h = app.S.hoTro; p.button(48, y, W - 96, h ? 'Ngừng bóp bóng' : 'Bóp bóng với oxy', () => { app.closeModal(); G.bopBong(!h); }, { px: 30 }); }
        p.button(48, H - 96, 560, 'Vào ca chấm điểm, mức nặng', () => { app.closeModal(); G.thoat(); app.restart(); }, { alt: true, px: 26 }); p.button(632, H - 96, W - 680, 'Đóng bảng', app.closeModal, { alt: true, px: 26 });
      }, 'Bảng giảng viên. Chọn ca và mức nặng.');
    },
    // trả về true nếu đã xử lý thay cho ca chấm điểm
    chan(id, t) {
      if (!demo) return false; if (id === 'clock') { G.mo(); return true; }
      const cam = (...m) => { app.info('Đang trình diễn', m, 'Quay lại'); return true; };
      if (id === 'neb' || id === 'hx') return cam('Khí dung và hỏi bệnh chỉ có trong ca chấm điểm.');
      if (t.def && !(DUOC_DUNG.includes(t.def.id) || (t.def.id === 'bvm' && dk.ca.kietSuc))) return cam('Khi trình diễn chỉ dùng được dụng cụ oxy. Bóng mask dùng ở mức dọa ngưng thở.');
      return false;
    },
    loi(id, v) { const l = demo && dk.ca.loiKham?.[id]; return l ? [l[0], l[1].replace('{hr}', Math.round(v.hr))] : null; },
  };
  const nut = document.createElement('button'); nut.className = 'alt'; nut.id = 'gv'; nut.textContent = 'Giảng viên'; nut.onclick = () => { if (app.CA === 'nhi') G.mo(); }; document.getElementById('bar').prepend(nut);
  return G;
}
