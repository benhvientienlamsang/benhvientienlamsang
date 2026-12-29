// Bảng giảng viên: trình diễn ba mức nhẹ, nặng, dọa ngưng thở. Không chấm điểm. Ca chấm điểm luôn là mức nặng.
const DUOC_DUNG = ['cannula', 'mask', 'nrb', 'venturi'];
export function taoGiangVien(dk, app) {
  let demo = false; const tenMuc = ma => dk.goc.mucDo[ma].ten, so = ma => { const v = { ...dk.goc.khoiDau, ...dk.goc.mucDo[ma].khoiDau }; return `SpO2 ${v.spo2}%, thở ${v.rr}, mạch ${v.hr}`; };
  const G = {
    get demo() { return demo; },
    thoat() { demo = false; dk.chonMuc('nang'); app.dongHo('Tới lần đánh giá sau'); },
    chon(ma) {
      const S0 = app.S, dang = demo; if (!dang) { app.restart(); app.closeModal(); } else app.closeModal(); // đang trình diễn thì chuyển từ từ, không đặt lại
      demo = true; dk.chonMuc(ma); const S = app.S; dk.apMuc(S, !dang); S.on = true; app.dongHo('Bảng giảng viên'); app.tell(`Trình diễn: mức ${tenMuc(ma).toLowerCase()}`, dk.goc.mucDo[ma].moTa, false); if (!S.done.spo2) app.gan();
    },
    bopBong(bat) { app.S.hoTro = bat; app.tell(bat ? 'Bóp bóng với oxy' : 'Ngừng bóp bóng', bat ? 'Ngực nở theo từng nhịp bóp. Theo dõi SpO2 và mạch.' : 'Trẻ không tự thở đủ, SpO2 và mạch sẽ giảm.', false); },
    mo() {
      app.openModal((p, g, W, H) => {
        app.frame(p, g, W, H, 'Bảng giảng viên'); let y = p.text(demo ? 'Đang trình diễn, không chấm điểm. Đổi mức thì trẻ chuyển từ từ.' : 'Trình diễn ba mức, không chấm điểm. Chọn mức sẽ thoát ca đang chạy.', 48, 156, W - 96, 30, { c: '#35615c' }) + 6;
        for (const ma of ['nhe', 'nang', 'doaNgungTho']) { const on = demo && dk.maMuc === ma; y = p.button(48, y, W - 96, `${on ? '✓ ' : ''}${tenMuc(ma)}: ${so(ma)}`, () => G.chon(ma), { alt: !on, px: 32 }); y = p.text(dk.goc.mucDo[ma].moTa, 72, y + 30, W - 144, 26, { c: '#35615c' }) + 8; }
        if (demo && dk.maMuc === 'doaNgungTho') { const h = app.S.hoTro; p.button(48, y + 4, W - 96, h ? 'Ngừng bóp bóng' : 'Bóp bóng với oxy', () => { app.closeModal(); G.bopBong(!h); }, { px: 32 }); }
        p.button(48, H - 104, 560, 'Vào ca chấm điểm, mức nặng', () => { app.closeModal(); G.thoat(); app.restart(); }, { alt: true, px: 28 }); p.button(632, H - 104, W - 680, 'Đóng bảng', app.closeModal, { alt: true, px: 28 });
      }, 'Bảng giảng viên. Chọn mức nhẹ, nặng hoặc dọa ngưng thở.');
    },
    // trả về true nếu đã xử lý thay cho ca chấm điểm
    chan(id, t) {
      if (!demo) return false; if (id === 'clock') { G.mo(); return true; }
      const cam = (...m) => { app.info('Đang trình diễn', m, 'Quay lại'); return true; };
      if (id === 'neb' || id === 'hx') return cam('Khí dung và hỏi bệnh chỉ có trong ca chấm điểm, mức nặng.');
      if (t.def && !(DUOC_DUNG.includes(t.def.id) || (t.def.id === 'bvm' && dk.maMuc === 'doaNgungTho'))) return cam('Khi trình diễn chỉ dùng được dụng cụ oxy. Bóng mask dùng ở mức dọa ngưng thở.');
      return false;
    },
    loi(id, v) { const l = demo && dk.ca.loiKham?.[id]; return l ? [l[0], l[1].replace('{hr}', Math.round(v.hr))] : null; },
  };
  const nut = document.createElement('button'); nut.className = 'alt'; nut.id = 'gv'; nut.textContent = 'Giảng viên'; nut.onclick = () => { if (app.CA === 'nhi') G.mo(); }; document.getElementById('bar').prepend(nut);
  return G;
}
