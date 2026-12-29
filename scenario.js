// Nội dung chuyên môn của ca. Sửa lời, liều, lưu lượng, điểm ở tệp này, không cần đụng tới phần dựng hình.
export const WEIGHT = 16;
// biển tên trên tường và màn hình vào phòng. logo: tên tệp trong thư mục img, để trống thì chỉ hiện chữ
export const SIGN = { text: 'BỆNH VIỆN TIỀN LÂM SÀNG', logo: 'logo.png' };
const vn = x => String(x).replace('.', ',');

export const BRIEF = {
  title: 'Bé trai 4 tuổi, 16 kg',
  text: ['Mẹ bế vào phòng cấp cứu vì khó thở tăng dần 3 giờ nay. Trẻ ngồi thở nhanh, co kéo, chỉ nói được từng từ.',
    'Xe bên trái: dụng cụ khám. Xe bên phải: 5 ngăn thuốc, mở từng ngăn. Tủ kính sát tường trái: dụng cụ hô hấp.',
    'Chọn một vật để cầm, sau đó chọn trẻ hoặc máy khí dung để dùng, rồi chỉnh liều hay lưu lượng. Chọn lại chỗ cũ để cất.'],
  go: 'Bắt đầu ca'
};

// điểm tối đa của từng việc, cộng lại bằng 100
export const POINTS = [
  ['help', 'Gọi hỗ trợ', 8], ['A', 'A: đánh giá đường thở', 7], ['spo2', 'B: gắn SpO2 và điện tim', 8],
  ['o2', 'B: đưa SpO2 lên từ 94%', 15], ['B', 'B: nghe phổi', 8], ['C', 'C: mạch, CRT, huyết áp', 7],
  ['D', 'D: tri giác, đường huyết', 7], ['E', 'E: nhiệt độ, da', 7], ['hx', 'Hỏi bệnh sử SAMPLE', 5],
  ['neb', 'Giãn phế quản lần đầu đúng', 10], ['neb3', 'Đủ 3 lần trong giờ đầu', 5],
  ['ster', 'Corticoid toàn thân sớm', 8], ['dispo', 'Quyết định sau 60 phút', 5]
];
export const O2_FAST = 120, O2_OK = 240; // giây tới khi SpO2 dự kiến đạt 94%: đủ 15 điểm, 10 điểm, muộn hơn 5 điểm

const n = Math.round;
export const FIND = {
  help: () => ['Đã gọi hỗ trợ', 'Điều dưỡng và bác sĩ hồi sức đang tới, xe cấp cứu sẵn sàng cạnh giường.'],
  A: () => ['A. Đường thở', 'Đường thở thông. Trẻ nói được từng từ ngắt quãng, không chảy dãi, không thở rít thanh quản. Rút lõm hõm trên ức rõ. Trẻ tự chọn tư thế ngồi, giữ nguyên tư thế này.'],
  spo2: v => ['B. SpO2 và điện tim', `SpO2 ${n(v.spo2)}% ${v.o2 ? 'khi đang thở oxy' : 'khi thở khí trời'}, nhịp thở ${n(v.rr)} lần/phút, tim ${n(v.hr)} lần/phút, nhịp xoang.`],
  B: v => ['B. Nghe phổi', v.sev > .8 ? 'Ran rít và ran ngáy hai phế trường, nghe cả hai thì, thì thở ra kéo dài, thông khí giảm đều hai bên. Không ran ẩm, không mất phế âm khu trú. Nhịp tim nhanh, đều, không âm thổi.'
    : v.sev > .45 ? 'Ran rít chủ yếu ở thì thở ra, còn ran ngáy rải rác, thông khí hai bên khá hơn trước, co kéo giảm.' : 'Còn ran rít nhẹ cuối thì thở ra, thông khí đều hai bên, co kéo nhẹ.'],
  C: v => ['C. Tuần hoàn', `Mạch quay rõ, ${n(v.hr)} lần/phút. CRT 2 giây, chi ấm. Huyết áp 98/62 mmHg. Chưa có dấu hiệu sốc.`],
  D: v => ['D. Thần kinh', (v.sev > .5 ? 'Tỉnh, kích thích, quấy (AVPU: A).' : 'Tỉnh, chịu nhìn mẹ, bớt quấy (AVPU: A).') + ' Đồng tử 3 mm, đều, phản xạ ánh sáng tốt. Đường huyết mao mạch 6,2 mmol/L.'],
  E: () => ['E. Bộc lộ', 'Nhiệt độ 37,8 °C. Không mày đay, không phù mặt, không ban, không vết đốt. Không có dấu hiệu da niêm gợi ý phản vệ.'],
  hx: () => ['Bệnh sử từ mẹ', 'Khò khè tái phát 3 đợt, đáp ứng khí dung. Đang ho, sổ mũi, sốt nhẹ 2 ngày, khó thở tăng 3 giờ. Bỏ thuốc dự phòng. Không dị ứng, không hội chứng xâm nhập.']
};

/* Mỗi vật: id, n (nhãn, dấu | là xuống dòng), kind (hình khối), c (màu), f (các ô chỉnh), use (kết quả khi dùng).
   f: [khóa, nhãn, các mức, đơn vị, mức mặc định]. to: 'neb' là thuốc bỏ vào bầu khí dung.
   use trả về { t: tiêu đề, m: lời giải thích, pen: điểm trừ, dev: thiết bị oxy, bad: true nếu chưa thực hiện }.
   Các giá trị FiO2 là mức mô phỏng gần đúng, FiO2 thật thay đổi theo nhịp thở và độ kín của mask. */
const dev = (id, fi, t, m, o = {}) => ({ t, m, dev: { id, fi, ...o } });
const FL = 'L/phút';

export const CABINET = [
  [
    { id: 'cannula', n: 'Cannula mũi', kind: 'cannula', c: '#7fd0b4', f: [['l', 'Lưu lượng', [1, 2, 3, 4], FL, 1]], use: v => dev('cannula', .21 + .04 * v.l, 'Cannula mũi ' + v.l + ' ' + FL, `FiO2 khoảng ${n(21 + 4 * v.l)}%. Dễ chịu, phù hợp thiếu oxy nhẹ. Theo dõi SpO2, chưa đạt 94% thì phải lên bậc.`) },
    { id: 'mask', n: 'Mask oxy|đơn giản', kind: 'mask', c: '#7fd0b4', f: [['l', 'Lưu lượng', [3, 5, 6, 8, 10], FL, 2]], use: v => v.l < 5 ? dev('mask', .3, 'Mask đơn giản, lưu lượng quá thấp', 'Dưới 5 L/phút không đủ rửa khí thở ra trong mask, trẻ có thể hít lại CO2. Tăng lưu lượng hoặc đổi sang cannula.') : dev('mask', { 5: .37, 6: .4, 8: .48, 10: .55 }[v.l], `Mask đơn giản ${v.l} ${FL}`, 'FiO2 khoảng 35–55%, tùy lưu lượng và độ kín của mask.') },
    { id: 'nrb', n: 'Mask không|thở lại, có túi', kind: 'nrb', c: '#7fd0b4', f: [['l', 'Lưu lượng', [4, 6, 8, 10, 12, 15], FL, 3]], use: v => v.l < 10 ? dev('nrb', .45, 'Túi dự trữ bị xẹp', 'Lưu lượng dưới 10 L/phút không giữ được túi phồng, FiO2 giảm và trẻ phải gắng sức hơn. Tăng tới khi túi không xẹp trong thì hít vào.') : dev('nrb', { 10: .8, 12: .87, 15: .93 }[v.l], `Mask có túi ${v.l} ${FL}`, 'Túi phồng tốt. FiO2 cao, phù hợp thiếu oxy nặng ban đầu. Khi SpO2 ổn trong khoảng 94–98% thì hạ bậc dần.') },
    { id: 'venturi', n: 'Mask Venturi', kind: 'venturi', c: '#e8963a', f: [['f', 'FiO2', [24, 28, 35, 40, 60], '%', 2]], use: v => dev('venturi', v.f / 100, `Venturi FiO2 ${v.f}%`, 'FiO2 ổn định theo đầu nối màu, ít phụ thuộc kiểu thở. Lưu lượng oxy đặt theo số ghi trên đầu nối.') }
  ], [
    { id: 'hfnc', n: 'Oxy dòng cao|(HFNC)', kind: 'hfnc', c: '#3b7fa8', f: [['k', 'Dòng khí', [.5, 1, 1.5, 2], 'L/kg/phút', 1], ['f', 'FiO2', [30, 40, 50, 60, 80, 100], '%', 2]], use: v => dev('hfnc', v.f / 100, `HFNC ${n(v.k * WEIGHT)} ${FL}, FiO2 ${v.f}%`, `Dòng ${vn(v.k)} L/kg/phút tương đương ${n(v.k * WEIGHT)} L/phút cho trẻ 16 kg. Giảm công thở phần nào, bằng chứng trong cơn hen còn hạn chế. Không được làm chậm khí dung và corticoid.`, { rr: v.k * 2 }) },
    { id: 'cpap', n: 'CPAP', kind: 'cpap', c: '#4b6f8f', f: [['p', 'PEEP', [4, 5, 6, 8], 'cmH2O', 1], ['f', 'FiO2', [40, 50, 60, 80], '%', 1]], use: v => ({ ...dev('cpap', v.f / 100, `CPAP ${v.p} cmH2O, FiO2 ${v.f}%`, 'Trẻ còn tỉnh và chưa điều trị giãn phế quản đầy đủ. Áp lực dương sớm có thể tăng ứ khí, cân nhắc ở hồi sức khi điều trị đầu thất bại.', { rr: 2 }), pen: 2 }) },
    { id: 'bvm', n: 'Bóng mask', kind: 'bvm', c: '#5f9fc4', f: [['l', 'Oxy vào bóng', [5, 10, 15], FL, 1]], use: (v, S) => S.sed > 0 ? { t: 'Bóp bóng hỗ trợ', m: 'Thở lại đều, SpO2 hồi phục. Trong cơn hen bóp chậm, để đủ thời gian thở ra, tránh ứ khí.', wake: true } : { t: 'Bóp bóng khi trẻ còn tự thở tốt', m: 'Trẻ tỉnh, chống lại mask và quấy hơn. Bóng mask dành cho ngừng thở, thở nấc hoặc rối loạn tri giác.', pen: 3 } },
    { id: 'mdi', n: 'Salbutamol xịt|và buồng đệm', kind: 'spacer', c: '#3a8fd6', f: [['p', 'Số nhát, 100 mcg/nhát', [2, 4, 6, 10], 'nhát', 2]], use: v => v.p < 4 ? { t: 'Số nhát còn ít', m: 'Cơn nặng thường cần nhiều nhát hơn, xịt từng nhát, mỗi nhát thở 5–6 nhịp qua buồng đệm.', bad: true } : { t: `Xịt ${v.p} nhát qua buồng đệm`, m: 'Thay thế được khi chưa có máy khí dung. Trẻ đang thiếu oxy nên vẫn phải giữ oxy. Chọn đồng hồ để tới lần đánh giá sau.', round: { salb: 2.5, ipra: 0, gas: 'mdi' } } }
  ], [
    { id: 'suction', n: 'Ống hút|đàm nhớt', kind: 'suction', c: '#8fbf6a', f: [['s', 'Cỡ ống', [6, 8, 10], 'Fr', 1]], use: () => ({ t: 'Hút mũi', m: 'Ra ít dịch mũi trong, nhịp thở không đổi. Nguyên nhân chính là co thắt phế quản. Hút nhẹ, dưới 10 giây, tránh kích thích thêm.' }) },
    { id: 'opa', n: 'Ống thông|miệng hầu', kind: 'opa', c: '#e8c53a', f: [['s', 'Cỡ', [50, 60, 70], 'mm', 1]], use: () => ({ t: 'Đặt ống thông miệng hầu cho trẻ tỉnh', m: 'Trẻ nôn khan, nguy cơ nôn và co thắt thanh quản. Dụng cụ này chỉ dùng khi mất phản xạ hầu họng.', pen: 3 }) },
    { id: 'ett', n: 'Bộ đặt|nội khí quản', kind: 'ett', c: '#b9c7cc', f: [['s', 'Cỡ ống có bóng', [4, 4.5, 5], 'mm', 1]], use: v => ({ t: 'Đặt nội khí quản quá sớm', m: `Trẻ tỉnh, chưa kiệt sức, chưa điều trị giãn phế quản đủ. Đặt ống trong cơn hen dễ co thắt nặng hơn, tràn khí và tụt huyết áp.${v.s === 4.5 ? ' Cỡ 4,5 đúng theo công thức tuổi/4 + 3,5, nhưng chỉ định chưa có.' : ''}`, pen: 8 }) },
    { id: 'needle', n: 'Kim chọc|màng phổi', kind: 'ett', c: '#e08a3a', use: () => ({ t: 'Chọc màng phổi khi không có chỉ định', m: 'Phế âm giảm đều hai bên, khí quản giữa, không mất phế âm một bên. Không có dấu hiệu tràn khí áp lực.', pen: 8 }) }
  ]
];

const steroid = (t, ok, lo) => (v, S) => S.done.ster ? { t: 'Trùng corticoid toàn thân', m: 'Trẻ đã có một corticoid toàn thân. Không phối hợp thêm thuốc thứ hai.', pen: 2 }
  : ok(v) ? { t: t(v), m: 'Đúng khoảng liều. Thuốc cần vài giờ mới rõ tác dụng, vì vậy cho sớm trong giờ đầu.', ster: true } : { t: 'Liều chưa phù hợp', m: v.d < lo ? 'Thấp hơn liều cơn cấp. Tính lại theo cân nặng 16 kg.' : 'Vượt liều cơn cấp. Tính lại theo cân nặng 16 kg.', bad: true, lost: 4 };

export const CART = [
  ['1. Thuốc cấp cứu', [
    { id: 'adre', n: 'Adrenalin|tiêm bắp', kind: 'amp', c: '#e23d3d', f: [['d', 'Liều', [.08, .16, .3], 'mg', 1]], use: () => ({ t: 'Tiêm bắp adrenalin khi không có phản vệ', m: 'Không có mày đay, phù mạch hay tiếp xúc dị nguyên. Adrenalin tiêm bắp dành cho phản vệ, không thay khí dung trong cơn hen.', pen: 5 }) },
    { id: 'atro', n: 'Atropin|tĩnh mạch', kind: 'amp', c: '#8e6fc4', iv: true, f: [['d', 'Liều', [.1, .32, .5], 'mg', 1]], use: () => ({ t: 'Dùng atropin khi không chậm nhịp', m: 'Nhịp tim đang nhanh, không có nhịp chậm do phế vị. Thuốc làm tim nhanh thêm và khô đàm.', pen: 5, hr: 12 }) },
    { id: 'mida', n: 'Midazolam|tĩnh mạch', kind: 'amp', c: '#f0a63a', iv: true, f: [['d', 'Liều', [.8, 1.6, 3.2], 'mg', 1]], use: () => ({ t: 'Dùng midazolam khi suy hô hấp', m: 'Trẻ lơ mơ, thở chậm lại, SpO2 tụt nhanh. Kích thích ở trẻ này là dấu hiệu thiếu oxy, không phải lý do để an thần. Lấy bóng mask trong tủ để hỗ trợ ngay.', pen: 10, sed: true }) },
    { id: 'keta', n: 'Ketamin|tĩnh mạch', kind: 'vial', c: '#d9739a', iv: true, f: [['d', 'Liều', [8, 16, 32], 'mg', 1]], use: () => ({ t: 'Dùng ketamin khi chưa có chỉ định', m: 'Chỉ cân nhắc khi chuẩn bị đặt ống trong cơn hen dọa ngừng thở, có người đủ kỹ năng xử trí đường thở.', pen: 5 }) }
  ]],
  ['2. Giãn phế quản', [
    { id: 'salb', n: 'Salbutamol|khí dung', kind: 'nebule', c: '#3a8fd6', to: 'neb', f: [['d', 'Liều', [1.25, 2.5, 5, 10], 'mg', 1]] },
    { id: 'ipra', n: 'Ipratropium|khí dung', kind: 'nebule', c: '#3fae6a', to: 'neb', f: [['d', 'Liều', [125, 250, 500], 'mcg', 0]] },
    { id: 'bude', n: 'Budesonid|khí dung', kind: 'nebule', c: '#b98a5a', to: 'neb', f: [['d', 'Liều', [.5, 1], 'mg', 0]] },
    { id: 'mgso4', n: 'Magnesi sulfat|tĩnh mạch', kind: 'amp', c: '#5fa9c9', iv: true, f: [['d', 'Liều', [160, 320, 640, 1600], 'mg', 1]], use: v => ({ t: 'Dùng magnesi sulfat quá sớm', m: `Bạn chọn ${n(v.d / WEIGHT)} mg/kg. Cân nhắc 40 mg/kg truyền trong 20 phút (tối đa 2 g), theo dõi huyết áp, khi cơn không cải thiện sau giờ điều trị đầu.`, pen: 3 }) },
    { id: 'amino', n: 'Aminophylin|tĩnh mạch', kind: 'amp', c: '#a7a13d', iv: true, f: [['d', 'Liều', [40, 80, 120], 'mg', 1]], use: () => ({ t: 'Dùng aminophylin thường quy', m: 'Khoảng điều trị hẹp, dễ nôn, loạn nhịp và co giật. Không dùng thường quy khi chưa điều trị đủ bằng salbutamol, ipratropium và corticoid.', pen: 3, hr: 8 }) }
  ]],
  ['3. Corticoid, kháng histamin', [
    { id: 'pred', n: 'Prednisolon|uống', kind: 'bottle', c: '#3f7fbf', f: [['d', 'Liều', [5, 10, 25, 60], 'mg', 0]], use: steroid(v => `Prednisolon ${v.d} mg uống, khoảng 1,6 mg/kg`, v => v.d >= 16 && v.d <= 32, 16) },
    { id: 'mpred', n: 'Methylprednisolon|tĩnh mạch', kind: 'vial', c: '#5b8f8a', iv: true, f: [['d', 'Liều', [8, 16, 32, 80], 'mg', 0]], use: steroid(v => `Methylprednisolon ${v.d} mg tĩnh mạch, ${v.d / WEIGHT} mg/kg`, v => v.d >= 16 && v.d <= 32, 16) },
    { id: 'dexa', n: 'Dexamethason|uống hoặc tiêm', kind: 'amp', c: '#6f7fd1', f: [['d', 'Liều', [1, 4, 8, 16], 'mg', 0]], use: steroid(v => `Dexamethason ${v.d} mg, ${vn(v.d / WEIGHT)} mg/kg`, v => v.d >= 2.4 && v.d <= 9.6, 2.4) },
    { id: 'diph', n: 'Diphenhydramin|tiêm', kind: 'amp', c: '#c77fb0', f: [['d', 'Liều', [8, 16, 25], 'mg', 1]], use: () => ({ t: 'Dùng kháng histamin khi không có chỉ định', m: 'Không giãn phế quản, gây buồn ngủ và khô đàm, làm khó theo dõi tri giác.', pen: 2 }) }
  ]],
  ['4. Kháng sinh, hạ sốt', [
    { id: 'cef', n: 'Ceftriaxon|tĩnh mạch', kind: 'vial', c: '#3c8f5b', iv: true, f: [['d', 'Liều', [400, 800, 1600], 'mg', 1]], use: () => ({ t: 'Dùng ceftriaxon khi chưa có bằng chứng nhiễm khuẩn', m: 'Sốt nhẹ sau nhiễm siêu vi, ran rít đều hai bên, không ran ẩm khu trú. Chưa có căn cứ dùng kháng sinh.', pen: 3 }) },
    { id: 'amox', n: 'Amoxicilin|uống', kind: 'bottle', c: '#e08aa0', f: [['d', 'Liều', [250, 500, 700], 'mg', 1]], use: () => ({ t: 'Dùng amoxicilin khi chưa có bằng chứng nhiễm khuẩn', m: 'Phần lớn cơn hen ở lứa tuổi này khởi phát do virus. Cho kháng sinh khi có dấu hiệu viêm phổi vi khuẩn.', pen: 3 }) },
    { id: 'para', n: 'Paracetamol|uống', kind: 'bottle', c: '#e2574a', f: [['d', 'Liều', [80, 160, 240, 400], 'mg', 1]], use: v => ({ t: `Paracetamol ${v.d} mg, ${n(v.d / WEIGHT)} mg/kg`, m: v.d > 240 ? 'Vượt 15 mg/kg/lần. Chưa cho thuốc.' : 'Nhiệt độ 37,8 °C, chưa bắt buộc hạ sốt. Có thể dùng nếu trẻ khó chịu, không ưu tiên lúc này.', bad: v.d > 240 }) }
  ]],
  ['5. Đường truyền, dịch', [
    { id: 'iv', n: 'Kim luồn|24G', kind: 'iv', c: '#e8c53a', use: () => ({ t: 'Đã có đường truyền', m: 'Đặt kim luồn 24G mu tay trái, cố định tốt. Làm sau khi đã cho oxy và khí dung, tránh làm trẻ quấy thêm khi chưa cần thuốc tĩnh mạch.', line: true }) },
    { id: 'nacl', n: 'Natri clorid|0,9%', kind: 'bag', c: '#5fa9c9', iv: true, f: [['d', 'Bolus', [80, 160, 320], 'mL', 1]], use: v => ({ t: `Bolus ${n(v.d / WEIGHT)} mL/kg khi không sốc`, m: 'CRT 2 giây, huyết áp bình thường. Truyền nhanh dịch không có chỉ định, thừa dịch có thể làm nặng thêm hô hấp.', pen: 2 }) },
    { id: 'glu', n: 'Glucose|10%', kind: 'bag', c: '#e0b23a', iv: true, f: [['d', 'Bolus', [32, 80], 'mL', 0]], use: () => ({ t: 'Bolus glucose khi không hạ đường huyết', m: 'Đường huyết 6,2 mmol/L. Không có chỉ định.', pen: 2 }) }
  ]]
];

// chấm bầu khí dung trước khi chạy máy
export function cupCheck(c, gas) {
  const m = []; let pts = 0;
  if (!c.salb) return { stop: true, m: ['Bầu khí dung chưa có salbutamol. Đây là thuốc giãn phế quản chính, thiếu nó thì lượt khí dung này không giải quyết được co thắt.'] };
  if (c.salb >= 2.5 && c.salb <= 5) pts += 5; else m.push(c.salb < 2.5 ? 'Salbutamol 1,25 mg là liều thấp cho trẻ 16 kg có cơn nặng, đáp ứng sẽ kém.' : 'Salbutamol 10 mg vượt mức thường dùng 2,5–5 mg, trẻ run và tim nhanh hơn.');
  if (c.ipra === 250) pts += 3; else m.push(c.ipra ? 'Liều ipratropium thường dùng ở tuổi này là 250 mcg.' : 'Cơn nặng nên phối hợp ipratropium 250 mcg ngay từ đầu.');
  if (gas === 'oxy') pts += 2; else m.push('Khí nguồn là khí nén phòng. Trẻ đang thiếu oxy, SpO2 có thể tụt thêm vì salbutamol giãn mạch ở vùng thông khí kém.');
  if (c.bude) m.push('Budesonid khí dung không thay được corticoid toàn thân trong cơn nặng.');
  return { pts, m, good: 'Đúng phác đồ. Lưu lượng oxy 6–8 L/phút, mask áp sát mặt, trẻ ngồi.' };
}

export const ASK = {
  dispo: {
    q: 'Sau 60 phút và 3 lần giãn phế quản, bạn quyết định thế nào?', cost: 5, opts: [
      ['Cho về, dặn xịt salbutamol tại nhà và tái khám sau 3 ngày', 'Trẻ vẫn cần oxy và còn thở nhanh. Cho về lúc này không an toàn.'],
      ['Đặt nội khí quản chủ động rồi chuyển hồi sức', 'Trẻ tỉnh, đang cải thiện. Đặt ống trong cơn hen có nguy cơ cao, chỉ dành cho ngừng thở, kiệt sức hoặc rối loạn tri giác.'],
      ['Thêm aminophylin tĩnh mạch và kháng sinh theo thường quy', 'Trẻ đang đáp ứng, chưa có bằng chứng nhiễm khuẩn. Aminophylin có khoảng điều trị hẹp, không dùng thường quy.'],
      ['Nhập viện, khí dung salbutamol mỗi 1–4 giờ, hạ dần oxy', 0]]
  }
};
export const HX_EARLY = [3, 'Hỏi bệnh sử kỹ trước khi cho oxy'];

export const LEARN = [
  ['Chẩn đoán', 'Cơn hen cấp nặng: nói từng từ, SpO2 dưới 92%, nhịp thở trên 40, tim trên 150 lần/phút ở trẻ 4–5 tuổi, trên nền khò khè tái phát có đáp ứng giãn phế quản.'],
  ['Chọn dụng cụ oxy', 'Chọn theo mức thiếu oxy rồi chỉnh theo SpO2. Cannula hợp với thiếu oxy nhẹ, mask có túi cho FiO2 cao khi khởi đầu nặng. Lưu lượng thấp làm mask đơn giản ứ CO2 và làm túi dự trữ xẹp.'],
  ['Vì sao giảm oxy máu', 'Co thắt, phù nề và nút nhầy làm thông khí không đều, máu vẫn qua vùng thông khí kém (bất tương xứng V/Q). Oxy sửa được phần lớn, giãn phế quản mới sửa nguyên nhân.'],
  ['Dấu hiệu kiệt sức', 'Trẻ thở nhanh thường có PaCO2 thấp. PaCO2 bình thường hoặc tăng, ran rít mất đi, trẻ lơ mơ là dấu hiệu sắp ngừng thở, không phải đỡ.']
];
export const SOURCES = 'Nguồn liều salbutamol, ipratropium, prednisolon, dexamethason, magnesi và tiêu chuẩn nặng: MSF Clinical guidelines (6/2023), BTS/SIGN 158 (2019). Các mức còn lại, FiO2 và thang điểm do nhóm biên soạn đặt để mô phỏng, chờ duyệt. Cần đối chiếu GINA, hướng dẫn Bộ Y tế và dạng thuốc sẵn có.';

// ---- lời thoại: n là điều dưỡng và người dẫn, m là mẹ, k là trẻ ----
export const HX = [
  ['Cháu khó thở từ lúc nào, có ho hay sốt không?', 'Dạ, cháu ho với sổ mũi hai ngày nay, sốt nhẹ thôi. Chừng ba tiếng nay thì thở mệt hẳn.'],
  ['Cháu có dị ứng thuốc hay thức ăn gì không?', 'Dạ không, từ nhỏ tới giờ cháu chưa dị ứng gì.'],
  ['Cháu đang dùng thuốc gì?', 'Có thuốc xịt dự phòng, mà tôi hay quên. Hồi nãy tôi xịt thuốc cắt cơn hai lần rồi mà không bớt.'],
  ['Trước đây cháu có bị như vậy chưa?', 'Dạ có, ba đợt khò khè rồi. Lần nào vô bệnh viện phun khí dung cũng đỡ.'],
  ['Cháu ăn uống lần cuối lúc nào?', 'Cháu uống ít sữa cách đây bốn tiếng, từ đó tới giờ không chịu ăn.'],
  ['Trước khi khó thở cháu có bị sặc, hóc gì không?', 'Dạ không, cháu nằm coi phim, không ăn gì, cũng không sặc.']
];
export const HX_MIN = 4; // số câu tối thiểu để đủ điểm bệnh sử
export const LINES = {
  start: ['m', 'Bác sĩ ơi, coi giùm con tôi với! Cháu thở mệt quá, xịt thuốc ở nhà hai lần rồi mà không đỡ.'],
  A: ['k', 'Con mệt... khó thở...'],
  help: ['n', 'Dạ, em tới liền. Em báo bác sĩ hồi sức rồi ạ.'],
  iv: ['k', 'Đau! Mẹ ơi!'],
  sed: ['n', 'Bác sĩ ơi, cháu lơ mơ rồi, SpO2 đang tụt!'],
  r1: ['m', 'Cháu bớt chưa bác sĩ? Tôi thấy cháu còn thở nhanh lắm.'],
  r2: ['m', 'Hình như cháu dễ thở hơn hồi nãy rồi.'],
  r3: ['k', 'Mẹ ơi, con khát nước.']
};
export const SITES = [ // x, y theo hình thân người trên bảng, w: ran rít, g: ran ngáy, p: phế âm, h: tiếng tim
  { id: 'pd', n: 'Đỉnh phổi phải', x: .36, y: .3, w: .8, g: .6, p: 1, h: .1 }, { id: 'td', n: 'Đỉnh phổi trái', x: .64, y: .3, w: .8, g: .6, p: 1, h: .2 },
  { id: 'pb', n: 'Đáy phổi phải', x: .32, y: .62, w: 1, g: 1, p: .7, h: .05 }, { id: 'tb', n: 'Đáy phổi trái', x: .7, y: .66, w: 1, g: 1, p: .7, h: .12 },
  { id: 'tim', n: 'Mỏm tim', x: .585, y: .53, w: .12, g: .1, p: .15, h: 1 }
];
