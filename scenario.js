// Nội dung chuyên môn của ca. Sửa lời, liều, điểm ở tệp này, không cần đụng tới phần dựng hình.
export const WEIGHT = 16;

export const BRIEF = {
  title: 'Bé trai 4 tuổi, 16 kg',
  text: ['Mẹ bế vào phòng cấp cứu vì khó thở tăng dần 3 giờ nay. Trẻ ngồi thở nhanh, co kéo, chỉ nói được từng từ.',
    'Bạn là bác sĩ đầu tiên tiếp cận. Dụng cụ thăm khám ở xe bên trái, oxy và thuốc ở xe bên phải. Có thể chọn đầu trẻ để xem đường thở, chọn mẹ để hỏi bệnh sử.',
    'Đồng hồ tính giờ dừng lại khi có bảng câu hỏi trước mặt.'],
  go: 'Bắt đầu ca'
};

// điểm tối đa của từng việc, cộng lại bằng 100
export const POINTS = [
  ['help', 'Gọi hỗ trợ', 8], ['A', 'A: đánh giá đường thở', 7], ['spo2', 'B: gắn SpO2 và điện tim', 8],
  ['o2', 'B: cho oxy sớm', 15], ['B', 'B: nghe phổi', 8], ['C', 'C: mạch, CRT, huyết áp', 7],
  ['D', 'D: tri giác, đường huyết', 7], ['E', 'E: nhiệt độ, da', 7], ['hx', 'Hỏi bệnh sử SAMPLE', 5],
  ['neb', 'Khí dung đúng phác đồ', 10], ['neb3', 'Khí dung đủ 3 lần trong giờ đầu', 5],
  ['ster', 'Corticoid toàn thân sớm', 8], ['dispo', 'Quyết định sau 60 phút', 5]
];
export const O2_FAST = 90, O2_OK = 180; // giây: đạt đủ 15 điểm, đạt 10 điểm, muộn hơn 5 điểm

const n = Math.round;
export const FIND = {
  help: () => ['Đã gọi hỗ trợ', 'Điều dưỡng và bác sĩ hồi sức đang tới. Xe cấp cứu và bóng mask đã sẵn sàng cạnh giường.'],
  A: () => ['A. Đường thở', 'Đường thở thông. Trẻ nói được từng từ ngắt quãng, không chảy dãi, không thở rít thanh quản. Rút lõm hõm trên ức rõ. Trẻ tự chọn tư thế ngồi, giữ nguyên tư thế này.'],
  spo2: v => ['B. SpO2 và điện tim', `SpO2 ${n(v.spo2)}% ${v.o2 ? 'khi đang thở oxy' : 'khi thở khí trời'}, nhịp thở ${n(v.rr)} lần/phút, tim ${n(v.hr)} lần/phút, nhịp xoang.`],
  B: v => ['B. Nghe phổi', v.sev > .8 ? 'Ran rít hai phế trường ở cả hai thì, thì thở ra kéo dài, thông khí giảm đều hai bên. Không ran ẩm, không mất phế âm khu trú.'
    : v.sev > .4 ? 'Ran rít chủ yếu ở thì thở ra, thông khí hai bên khá hơn trước, co kéo giảm.' : 'Còn ran rít nhẹ cuối thì thở ra, thông khí đều hai bên, co kéo nhẹ.'],
  C: v => ['C. Tuần hoàn', `Mạch quay rõ, ${n(v.hr)} lần/phút. CRT 2 giây, chi ấm. Huyết áp 98/62 mmHg. Chưa có dấu hiệu sốc.`],
  D: v => ['D. Thần kinh', (v.sev > .5 ? 'Tỉnh, kích thích, quấy (AVPU: A).' : 'Tỉnh, chịu nhìn mẹ, bớt quấy (AVPU: A).') + ' Đồng tử 3 mm, đều, phản xạ ánh sáng tốt. Đường huyết mao mạch 6,2 mmol/L.'],
  E: () => ['E. Bộc lộ', 'Nhiệt độ 37,8 °C. Không mày đay, không phù mặt, không ban, không vết đốt. Không có dấu hiệu da niêm gợi ý phản vệ.'],
  hx: () => ['Bệnh sử từ mẹ', 'Ho, sổ mũi, sốt nhẹ 2 ngày, khó thở tăng 3 giờ. Trước đây 3 đợt khò khè, lần nào khí dung cũng đỡ. Có thuốc dự phòng nhưng hay quên. Đã xịt salbutamol 2 lần ở nhà, không bớt. Không dị ứng thuốc, không sặc hay hóc.'],
  o2: () => ['Oxy qua mask có túi dự trữ', 'Mở 10 L/phút, túi phồng tốt. Mục tiêu SpO2 94–98%. Khi ổn định thì hạ dần lưu lượng theo SpO2.'],
  neb: k => [`Khí dung lần ${k}`, `Salbutamol 2,5 mg và ipratropium 250 mcg, khí nguồn oxy 6–8 L/phút. Chọn đồng hồ trên tường để chuyển tới phút thứ ${k * 20} và đánh giá lại.`],
  ster: () => ['Prednisolon 25 mg uống', 'Trẻ uống được, không nôn. Thuốc cần vài giờ mới rõ tác dụng, vì vậy cho sớm ngay trong giờ đầu.']
};

export const ASK = {
  neb: {
    q: 'Khí dung lần đầu cho trẻ 16 kg này, bạn chọn cách nào?', cost: 5, opts: [
      ['Salbutamol 2,5 mg đơn thuần, khí nguồn là khí nén phòng', 'Cơn nặng nên phối hợp ipratropium ngay từ đầu. Khí nguồn không phải oxy có thể làm SpO2 tụt thêm vì salbutamol giãn mạch ở vùng phổi thông khí kém.'],
      ['Salbutamol 2,5 mg và ipratropium 250 mcg, khí nguồn là oxy', 0],
      ['Salbutamol 10 mg và ipratropium 500 mcg, khí nguồn là oxy', 'Liều gấp nhiều lần mức dùng cho trẻ dưới 5 tuổi, tăng nguy cơ nhịp nhanh, run và hạ kali máu.'],
      ['Budesonid 0,5 mg đơn thuần, khí nguồn là oxy', 'Corticoid khí dung không giãn phế quản ngay, không thay được thuốc cường beta 2 tác dụng ngắn.']]
  },
  ster: {
    q: 'Prednisolon uống cho trẻ 16 kg, bạn chọn liều nào?', cost: 4, opts: [
      ['5 mg, khoảng 0,3 mg/kg', 'Thấp hơn liều cơn cấp. Liều thường dùng là 1–2 mg/kg.'],
      ['60 mg, khoảng 4 mg/kg', 'Vượt liều. Liều thường dùng là 1–2 mg/kg, có giới hạn liều tối đa theo tuổi.'],
      ['25 mg, khoảng 1,6 mg/kg', 0],
      ['Chưa cho, chờ đánh giá sau 60 phút', 'Cơn nặng cần corticoid sớm. Thuốc tác dụng chậm nên chờ sẽ mất thời gian có lợi.']]
  },
  dispo: {
    q: 'Sau 60 phút và 3 lần khí dung, bạn quyết định thế nào?', cost: 5, opts: [
      ['Cho về, dặn xịt salbutamol tại nhà và tái khám sau 3 ngày', 'Trẻ vẫn cần oxy và còn thở nhanh. Cho về lúc này không an toàn.'],
      ['Đặt nội khí quản chủ động rồi chuyển hồi sức', 'Trẻ tỉnh, đang cải thiện. Đặt ống trong cơn hen có nguy cơ cao, chỉ dành cho ngừng thở, kiệt sức hoặc rối loạn tri giác.'],
      ['Thêm aminophylin tĩnh mạch và kháng sinh theo thường quy', 'Trẻ đang đáp ứng, chưa có bằng chứng nhiễm khuẩn. Aminophylin có khoảng điều trị hẹp, không dùng thường quy.'],
      ['Nhập viện, khí dung salbutamol mỗi 1–4 giờ, hạ dần oxy', 0]]
  }
};

export const HARM = {
  mida: [10, 'Dùng midazolam khi suy hô hấp', 'Trẻ lơ mơ, thở chậm lại, SpO2 tụt nhanh. Kíp trực phải bóp bóng hỗ trợ. Kích thích ở trẻ này là dấu hiệu thiếu oxy, không phải lý do để an thần.'],
  adre: [5, 'Tiêm bắp adrenalin khi không có phản vệ', 'Không có mày đay, phù mạch hay tiếp xúc dị nguyên. Adrenalin tiêm bắp dành cho phản vệ, không thay khí dung trong cơn hen.'],
  abx: [3, 'Dùng ceftriaxon khi chưa có bằng chứng nhiễm khuẩn', 'Sốt nhẹ sau nhiễm siêu vi, ran rít đều hai bên, không ran ẩm khu trú. Chưa có căn cứ dùng kháng sinh.'],
  mgso4: [3, 'Dùng magnesi sulfat quá sớm', 'Chưa tới chỉ định. Cân nhắc 40 mg/kg truyền tĩnh mạch trong 20 phút (tối đa 2 g), theo dõi huyết áp, khi cơn không cải thiện sau giờ điều trị đầu.'],
  hx1: [3, 'Hỏi bệnh sử kỹ trước khi cho oxy', '']
};

export const LEARN = [
  ['Chẩn đoán', 'Cơn hen cấp nặng: nói từng từ, SpO2 dưới 92%, nhịp thở trên 40, tim trên 150 lần/phút ở trẻ 4–5 tuổi, trên nền khò khè tái phát có đáp ứng giãn phế quản.'],
  ['Vì sao giảm oxy máu', 'Co thắt, phù nề và nút nhầy làm thông khí không đều, máu vẫn qua vùng thông khí kém (bất tương xứng V/Q). Oxy sửa được phần lớn, giãn phế quản mới sửa nguyên nhân.'],
  ['Dấu hiệu kiệt sức', 'Trẻ thở nhanh thường có PaCO2 thấp. PaCO2 bình thường hoặc tăng, ran rít mất đi, trẻ lơ mơ là dấu hiệu sắp ngừng thở, không phải đỡ.'],
  ['Tim còn nhanh sau khí dung', 'Một phần do salbutamol. Đánh giá đáp ứng bằng công thở, nhịp thở, SpO2 và phế âm, không dựa riêng vào nhịp tim.']
];
export const SOURCES = 'Nguồn liều và tiêu chuẩn: MSF Clinical guidelines, mục Acute asthma (bản 6/2023). BTS/SIGN 158 (2019), trẻ 2–5 tuổi. Cần đối chiếu GINA và hướng dẫn Bộ Y tế hiện hành trước khi giảng dạy.';
