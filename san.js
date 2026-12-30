// Ca sản giật. Căn cứ: Quyết định 1154/QĐ-BYT ngày 04/5/2024, mục 3.2.2 (tiền sản giật nặng) và mục 4 (sản giật).
// Sửa lời, liều, điểm ở tệp này. Chỗ nào văn bản không ghi số liệu đều được nói rõ trong lời giải thích.
export const WEIGHT = 68, WHO = 'sản phụ', KIN = 'Hỏi chị gái';
const vn = x => String(x).replace('.', ','), n = Math.round;

export const BRIEF = {
  title: 'Sản phụ 26 tuổi, thai 35 tuần', go: 'Bắt đầu ca',
  text: ['Con so, 68 kg. Nhức đầu, nhìn mờ từ sáng, chị gái đưa vào cấp cứu. Vừa nằm lên giường thì trợn mắt, co cứng rồi co giật toàn thân.',
    'Xe bên trái: dụng cụ khám. Xe bên phải: thuốc và đường truyền. Tủ kính sát tường trái: dụng cụ hô hấp, thông tiểu, xét nghiệm.',
    'Cầm một vật rồi chọn sản phụ để dùng. Trên giường có sẵn hai thao tác: đổi tư thế và chèn gối giữ an toàn.']
};
export const POINTS = [
  ['help', 'Gọi hỗ trợ', 4], ['side', 'Tư thế nghiêng trái', 8], ['prot', 'Bảo vệ khỏi chấn thương', 5], ['o2', 'Oxy qua mask 8–10 L/phút', 10],
  ['mon', 'Monitor, đo huyết áp', 5], ['iv', 'Đường truyền tĩnh mạch', 4], ['suc', 'Hút đờm dãi sau cơn', 2], ['mg', 'Magnesi sulfat tấn công', 15],
  ['bp', 'Hạ áp đúng ngưỡng, đúng thuốc', 10], ['ref', 'Khám phản xạ gân xương', 5], ['mnt', 'Magnesi sulfat duy trì', 6], ['lab', 'Xét nghiệm, thông tiểu', 6],
  ['fet', 'Đánh giá tim thai', 4], ['hx', 'Hỏi bệnh sử', 3], ['tox', 'Xử trí ngộ độc magnesi', 10], ['dispo', 'Quyết định chấm dứt thai kỳ', 3]
];
export const MG_FAST = 300; // giây tới khi bắt đầu magnesi: đủ điểm, muộn hơn trừ 5

export const FIND = {
  help: () => ['Đã gọi hỗ trợ', 'Bác sĩ sản, gây mê hồi sức, nữ hộ sinh và kíp sơ sinh đang tới.'],
  A: v => ['A. Đường thở', v.sz ? 'Hàm cắn chặt, sùi bọt mép. Không cố nhét vật gì vào miệng trong cơn.' : v.pose === 'flat' && !v.stage ? 'Hết co giật, còn thở ngáy, lưỡi tụt ra sau, đờm dãi đọng ở họng. Cần đổi tư thế ngay.' : v.stage ? 'Đường thở thông, nói chuyện được.' : 'Hết co giật, còn thở khò khè do đờm dãi, chưa tụt lưỡi.'],
  prot: () => ['Đã giữ an toàn', 'Kéo hai thành giường, chèn gối quanh người, bỏ vật cứng. Không ghì chặt tay chân.'],
  mon: v => ['Sinh hiệu', `Huyết áp ${n(v.sys)}/${n(v.dia)} mmHg, SpO2 ${n(v.spo2)}%, nhịp thở ${n(v.rr)} lần/phút, tim ${n(v.hr)} lần/phút.`],
  B: v => ['Nghe tim phổi', v.sz ? 'Đang co giật, không nghe được phế âm rõ. Tim nhanh, đều.' : 'Phế âm hai bên rõ, không ran ẩm, chưa có dấu hiệu phù phổi. Tim đều, không âm thổi.'],
  ref: v => ['Phản xạ gân xương', v.sz ? 'Đang co giật, chưa khám được phản xạ. Khám lại ngay sau cơn.' : v.tox ? 'Phản xạ gối mất hai bên. Đây là dấu hiệu sớm của quá liều magnesi, thường xuất hiện trước liệt hô hấp.' : v.stage > 2 ? 'Phản xạ gối đã trở lại, một cộng hai bên.' : v.stage ? 'Phản xạ gối hai cộng hai bên, không còn rung giật bàn chân.' : 'Phản xạ gối tăng, rung giật bàn chân hai bên. Đây là mốc nền để theo dõi khi dùng magnesi.'],
  D: v => ['Tri giác, đường huyết', v.sz ? 'Không đáp ứng gọi. Mắt trợn ngược, đồng tử hai bên bằng nhau. Đường huyết 5,8 mmol/L.' : v.tox ? 'Lừ đừ, nói chậm, yếu cơ. Đồng tử hai bên bằng nhau.' : v.stage ? 'Tỉnh, trả lời đúng. Còn nhức đầu nhẹ, hết nhìn mờ. Không liệt khu trú.' : 'Lơ mơ sau cơn, đáp ứng khi gọi to. Đồng tử đều, không liệt khu trú, cổ mềm. Đường huyết 5,8 mmol/L.'],
  fet: v => ['Tim thai', v.sz ? `Tim thai chậm ${n(v.fhr)} lần/phút trong cơn. Ưu tiên ổn định mẹ, tim thai thường hồi phục sau cơn.` : `Tim thai ${n(v.fhr)} lần/phút, ${v.fhr >= 110 ? 'dao động nội tại trung bình, không có nhịp giảm muộn' : 'còn chậm, xem lại tư thế và oxy của mẹ'}. Chưa có cơn co tử cung.`],
  hx: () => ['Bệnh sử từ chị gái', 'Con so, thai 35 tuần. Hai tuần nay phù mặt và tay, tăng cân nhanh. Hai ngày nhức đầu, sáng nay nhìn mờ và đau thượng vị. Không động kinh, không dị ứng, không bệnh thận.']
};
// tư thế: [mã, tên, hàm trả về tiêu đề, lời giải thích, điểm trừ]. Mức điểm nghiêng phải và điểm trừ do nhóm biên soạn đặt
export const POSE = [
  ['flat', 'Nằm ngửa, đầu bằng', S => S.stage ? ['Đang nằm ngửa, đầu bằng', 'Đã tỉnh nên ít nguy cơ hít sặc hơn, nhưng tử cung vẫn đè tĩnh mạch chủ dưới, giảm máu về tim và giảm tưới máu rau. Nên nằm nghiêng.'] : ['Nằm ngửa, đầu bằng khi chưa tỉnh', 'Lưỡi dễ tụt, đờm dãi và chất nôn đọng ở họng nên dễ hít sặc. Tử cung 35 tuần đè tĩnh mạch chủ dưới, giảm máu về tim và giảm tưới máu rau.', 4]],
  ['right', 'Nằm nghiêng phải', () => ['Đã nằm nghiêng phải', 'Ít hít sặc hơn nằm ngửa. Nhưng tĩnh mạch chủ dưới nằm bên phải cột sống, nghiêng phải giảm chèn ép kém hơn. Nên nghiêng trái.']],
  ['left', 'Nằm nghiêng trái', () => ['Đã nằm nghiêng trái', 'Đúng. Tử cung rời khỏi tĩnh mạch chủ dưới, máu về tim và tưới máu rau tốt hơn. Đờm dãi tự chảy ra, giảm hít sặc.']],
  ['fowler', 'Nằm ngửa, đầu cao 30 độ', S => S.stage ? ['Đang nằm ngửa, đầu cao', 'Đã tỉnh nên dễ thở hơn, nhưng tử cung vẫn đè tĩnh mạch chủ dưới. Nên kê lệch sang trái.'] : ['Vẫn nằm ngửa, đầu cao', 'Đầu cao không ngăn được hít sặc khi chưa tỉnh, đầu dễ gập làm hẹp đường thở. Tử cung vẫn đè tĩnh mạch chủ dưới.', 2]]
];

export const HX = [
  ['Hôm nay em có triệu chứng gì trước khi co giật?', 'Dạ, em nó nhức đầu hai ngày nay, sáng nay than nhìn mờ với đau trên rốn.'],
  ['Thai mấy tuần rồi, có khám thai đều không?', 'Dạ ba mươi lăm tuần, con đầu lòng. Lần khám trước người ta nói huyết áp hơi cao, hẹn mà chưa đi lại.'],
  ['Em có từng bị động kinh hay co giật chưa?', 'Dạ chưa bao giờ, từ nhỏ tới giờ khỏe lắm.'],
  ['Em có dị ứng thuốc, bệnh thận hay bệnh cơ gì không?', 'Dạ không, chưa nghe bác sĩ nào nói.'],
  ['Em có ra huyết hay đau bụng từng cơn không?', 'Dạ không ra huyết, bụng cũng không gò cứng.'],
  ['Trước đó em có té hay bị đập đầu không?', 'Dạ không, đang nằm thì lên cơn thôi.']
];
export const HX_MIN = 4;
export const LINES = {
  start: ['m', 'Bác sĩ ơi, em gái tôi co giật rồi! Nó đang có bầu tám tháng, cứu nó với!'],
  help: ['n', 'Dạ, em gọi bác sĩ sản với gây mê rồi, đang lên liền.'],
  end1: ['n', 'Cơn co giật đã hết, sản phụ thở lại rồi bác sĩ.'],
  again: ['n', 'Bác sĩ ơi, sản phụ co giật lại! Chưa có magnesi.'],
  s1: ['p', 'Tôi bị sao vậy bác sĩ? Con tôi có sao không?'],
  s2: ['n', 'Bác sĩ ơi, sản phụ lừ đừ, thở chậm lắm!'],
  s3: ['p', 'Tôi thấy dễ thở hơn rồi, đỡ mệt nhiều.'],
  apnea: ['n', 'Nhịp thở xuống nữa rồi bác sĩ, vẫn chưa ngưng magnesi!'],
  iv: ['n', 'Có đường truyền rồi, kim mười tám, chảy tốt.']
};
export const SITES = [
  { id: 'pd', n: 'Đỉnh phổi phải', x: .36, y: .3, w: 0, g: 0, p: 1.6, h: .1 }, { id: 'td', n: 'Đỉnh phổi trái', x: .64, y: .3, w: 0, g: 0, p: 1.6, h: .2 },
  { id: 'pb', n: 'Đáy phổi phải', x: .32, y: .62, w: 0, g: 0, p: 1.4, h: .05 }, { id: 'tb', n: 'Đáy phổi trái', x: .7, y: .66, w: 0, g: 0, p: 1.4, h: .12 },
  { id: 'tim', n: 'Mỏm tim', x: .585, y: .53, w: 0, g: 0, p: .15, h: 1 }
];

const FL = 'L/phút', o2 = (id, fi, t, m, ok) => ({ t, m, dev: { id, fi }, pts: ok ? ['o2', 10] : null });
export const CABINET = [
  [
    { id: 'cannula', n: 'Cannula mũi', kind: 'cannula', c: '#7fd0b4', f: [['l', 'Lưu lượng', [2, 4, 6], FL, 1]], use: v => o2('cannula', .21 + .035 * v.l, `Cannula mũi ${v.l} ${FL}`, 'FiO2 thấp, chưa đủ cho sản phụ đang co giật và SpO2 thấp. Cần oxy 8–10 L/phút, có thể tăng tới 15 L/phút.') },
    { id: 'mask', n: 'Mask oxy|đơn giản', kind: 'mask', c: '#7fd0b4', f: [['l', 'Lưu lượng', [4, 6, 8, 10], FL, 1]], use: v => o2('mask', { 4: .3, 6: .4, 8: .5, 10: .58 }[v.l], `Mask oxy ${v.l} ${FL}`, v.l >= 8 ? 'Đúng khoảng 8–10 L/phút.' : 'Lưu lượng còn thấp, cần 8–10 L/phút.', v.l >= 8) },
    { id: 'nrb', n: 'Mask không|thở lại, có túi', kind: 'nrb', c: '#7fd0b4', f: [['l', 'Lưu lượng', [6, 10, 15], FL, 0]], use: v => o2('nrb', { 6: .45, 10: .8, 15: .93 }[v.l], v.l < 10 ? 'Túi dự trữ bị xẹp' : `Mask có túi ${v.l} ${FL}`, v.l < 10 ? 'Tăng lưu lượng tới khi túi không xẹp trong thì hít vào.' : 'Phù hợp khi SpO2 thấp, có thể tăng oxy tới 15 L/phút.', v.l >= 10) },
    { id: 'bvm', n: 'Bóng mask', kind: 'bvm', c: '#5f9fc4', use: (v, S) => S.apnea ? { t: 'Bóp bóng hỗ trợ', m: 'SpO2 hồi phục. Vẫn phải ngưng magnesi và tiêm calci gluconat.', fx: S => { S.apnea = false; S.bagged = true; } } : { t: 'Bóp bóng khi còn tự thở', m: 'Sản phụ còn tự thở, bóp bóng dễ làm căng dạ dày và hít sặc. Chuẩn bị sẵn bóng mask cạnh giường là đủ.', pen: 3 } }
  ], [
    { id: 'suc', n: 'Ống hút|đờm dãi', kind: 'suction', c: '#8fbf6a', use: (v, S) => S.sz > 0 ? { t: 'Hút đờm trong cơn giật', m: 'Không hút trong cơn. Ống hút kích thích hầu họng, dễ gây nôn, co thắt và chấn thương.', pen: 3 } : { t: 'Đã hút đờm dãi', m: 'Hút nhẹ khoang miệng sau cơn, thở êm hơn.', pts: ['suc', 2] } },
    { id: 'tongue', n: 'Cây ngáng lưỡi', kind: 'opa', c: '#e8c53a', use: (v, S) => ({ t: S.sz > 0 ? 'Cố đặt cây ngáng lưỡi trong cơn' : 'Đặt cây ngáng lưỡi sau cơn', m: 'Không bắt buộc đặt. Cố cạy hàm dễ gãy răng, chảy máu và tắc đường thở. Nằm nghiêng trái là đủ.', pen: 4 }) },
    { id: 'ett', n: 'Bộ đặt|nội khí quản', kind: 'ett', c: '#b9c7cc', use: (v, S) => ({ t: 'Đặt nội khí quản khi chưa có chỉ định', m: S.tox ? 'Còn tự thở, chưa ngưng thở. Ngưng magnesi, thở oxy và tiêm calci gluconat trước. Đặt ống khi ngưng thở hoặc không đáp ứng.' : 'Cơn sản giật thường tự hết. Đặt ống khi co giật kéo dài không đáp ứng, ngưng thở hoặc không bảo vệ được đường thở.', pen: 6 }) },
    { id: 'cpap', n: 'CPAP', kind: 'cpap', c: '#4b6f8f', use: () => ({ t: 'Dùng CPAP khi chưa tỉnh', m: 'Tri giác chưa tốt, nguy cơ hít sặc cao. Chưa có phù phổi.', pen: 3 }) }
  ], [
    { id: 'foley', n: 'Bộ thông tiểu', kind: 'suction', c: '#e0a93a', use: (v, S) => ({ t: 'Đã đặt thông tiểu', m: S.tox ? 'Nước tiểu 80 ml trong 4 giờ, dưới mức 100 ml trong 4 giờ. Magnesi thải qua thận nên đang tích lũy.' : 'Ra 120 ml nước tiểu sậm. Theo dõi mỗi giờ vì magnesi thải qua thận.', fx: S => { S.foley = true; }, pts: S.lab ? ['lab', 6] : null }) },
    { id: 'lab', n: 'Bộ lấy máu|xét nghiệm', kind: 'vial', c: '#a24a8c', use: (v, S) => ({ t: 'Kết quả xét nghiệm', m: 'Tiểu cầu 138.000/mm³, creatinin 82 µmol/L, AST 52 U/L, LDH 390 U/L, bilirubin và đông máu bình thường, protein/creatinin niệu tăng cao. Có dấu hiệu nặng, chưa đủ hội chứng HELLP.', fx: S => { S.lab = true; }, pts: S.foley ? ['lab', 6] : null }) },
    { id: 'kit', n: 'Bộ đỡ sinh', kind: 'bag', c: '#6db7ae', use: () => ({ t: 'Chuẩn bị sẵn bộ đỡ sinh', m: 'Chưa có cơn co, cổ tử cung đóng. Để sẵn, ưu tiên ổn định mẹ trước.' }) }
  ]
];

const alert = S => S.stage > 0 && !S.tox, high = S => S.v.sys >= 160 || S.v.dia >= 110;
const bp = (S, t, m) => S.bp ? { t: 'Đang có thuốc hạ áp', m: 'Đã dùng một thuốc và huyết áp đang xuống. Phối hợp thêm ngay dễ tụt huyết áp, giảm tưới máu rau thai. Đo lại sau 10–20 phút.', pen: 3 } : { t, m, fx: S => { S.bp = true; }, pts: ['bp', S.stage ? 6 : 10] };
export const CART = [
  ['1. Chống co giật', [
    { id: 'mgs', n: 'Magnesi sulfat|1,5 g/10 ml', kind: 'amp', c: '#3a8fd6', iv: true, ask: 'Dùng magnesi sulfat theo cách nào?', modes: [{ id: 'mg', n: 'Liều tấn công, truyền tĩnh mạch', f: [['g', 'Liều', [2, 4, 6, 10], 'g', 0], ['p', 'Thời gian', [5, 20, 60], 'phút', 0]], use: (v, S) => {
      if (S.tox) return { t: 'Thêm magnesi khi đang ngộ độc', m: 'Mất phản xạ gân xương và thở chậm. Thêm magnesi có thể gây ngưng thở, ngưng tim.', pen: 8 };
      if (S.mg) return v.g <= 4 && v.p === 5 && S.sz > 0 ? { t: `Nhắc lại ${v.g} g trong 5 phút`, m: 'Đúng khi co giật tái phát trong lúc đang dùng magnesi. Theo dõi sát dấu hiệu ngộ độc.', fx: S => { S.sz = Math.min(S.sz, 8); } } : { t: 'Đã có liều tấn công', m: 'Chỉ nhắc lại 2–4 g trong 5 phút khi co giật tái phát. Hiện nay chuyển sang liều duy trì.', bad: true };
      if (v.g === 10) return { t: 'Quá liều tấn công', m: 'Mười gam tĩnh mạch gây nguy cơ liệt hô hấp. Chưa thực hiện, hãy chỉnh lại.', bad: true, lost: 4 };
      if (v.p === 5) return { t: 'Truyền quá nhanh', m: 'Liều tấn công cần truyền chậm trong 20 phút. Truyền nhanh dễ tụt huyết áp, ức chế hô hấp. Chưa thực hiện.', bad: true, lost: 4 };
      if (v.p === 60 || v.g === 2) return { t: 'Liều tấn công chưa đủ', m: 'Không đạt nồng độ điều trị kịp thời để cắt cơn và phòng tái phát. Chưa thực hiện.', bad: true, lost: 4 };
      return { t: `Magnesi sulfat ${v.g} g trong 20 phút`, m: v.g === 6 ? 'Đúng: 6 g pha loãng trong glucose 5%, truyền tĩnh mạch chậm trong 20 phút. Theo dõi phản xạ gân xương, nhịp thở, nước tiểu. Chọn đồng hồ để tới phút 20.' : 'Mức 4 g được một số hướng dẫn quốc tế dùng, nhưng Quyết định 1154 ghi 6 g. Lượt này vẫn chạy. Chọn đồng hồ để tới phút 20.', fx: S => { S.mg = true; S.mgAt = S.t; if (S.sz > 0) S.sz = Math.min(S.sz, 25); }, pts: ['mg', (v.g === 6 ? 15 : 11) - (S.t > MG_FAST ? 5 : 0) - (S.lost.mg || 0)] };
    } }, { id: 'mnt', n: 'Duy trì bằng bơm tiêm điện', f: [['r', 'Tốc độ', [.5, 1, 2, 4], 'g/giờ', 0]], use: (v, S) => {
      if (S.tox) return { t: 'Tiếp tục magnesi khi đang ngộ độc', m: 'Phải ngưng magnesi ngay, thở oxy và tiêm calci gluconat.', pen: 8 };
      if (!S.mg) return { t: 'Chưa có liều tấn công', m: 'Truyền duy trì đơn thuần mất nhiều giờ mới đạt nồng độ điều trị. Cho liều tấn công trước.', bad: true, lost: 0 };
      if (v.r === 4) return { t: 'Tốc độ duy trì quá cao', m: 'Vượt mức 2 g/giờ, nguy cơ ngộ độc. Chưa thực hiện.', bad: true, lost: 3 };
      if (v.r === .5) return { t: 'Tốc độ duy trì thấp', m: 'Mức 0,5 g/giờ dành cho khi nồng độ cao hoặc nước tiểu ít. Lúc này chưa đủ phòng cơn tái phát. Chưa thực hiện.', bad: true, lost: 3 };
      return { t: `Magnesi duy trì ${v.r} g/giờ`, m: v.r === 2 ? 'Đúng: 2 g/giờ trong 4 giờ, sau đó đánh giá lâm sàng để giữ hoặc giảm còn 1 g/giờ. Kéo dài tới 24 giờ sau cơn cuối.' : 'Quyết định 1154 ghi 2 g/giờ trong 4 giờ đầu, sau đó mới xem xét giảm còn 1 g/giờ. Lượt này vẫn chạy.', fx: S => { S.rate = v.r; S.mnt = true; }, pts: ['mnt', (v.r === 2 ? 6 : 4) - (S.lost.mnt || 0)] };
    } }] },
    { id: 'diaz', n: 'Diazepam|tĩnh mạch', kind: 'amp', c: '#f0a63a', iv: true, f: [['d', 'Liều', [5, 10], 'mg', 1]], use: () => ({ t: 'Dùng diazepam thay cho magnesi', m: 'Magnesi sulfat là lựa chọn đầu tay. Diazepam chỉ dùng khi kích động và thật cần, vì ức chế hô hấp cả mẹ lẫn con.', pen: 5 }) },
    { id: 'mida', n: 'Midazolam|tĩnh mạch', kind: 'amp', c: '#e88a3a', iv: true, f: [['d', 'Liều', [1, 2, 5], 'mg', 1]], use: () => ({ t: 'Dùng midazolam thay cho magnesi', m: 'Magnesi sulfat là lựa chọn đầu tay. Thuốc an thần chỉ dùng khi kích động và thật cần.', pen: 5 }) },
    { id: 'phen', n: 'Phenytoin|tĩnh mạch', kind: 'vial', c: '#8e6fc4', iv: true, f: [['d', 'Liều', [500, 1250], 'mg', 1]], use: () => ({ t: 'Dùng phenytoin quá sớm', m: 'Phenytoin 1250 mg, tốc độ 50 mg/phút, dành cho trường hợp không đáp ứng magnesi hoặc tái phát trên 2 lần.', pen: 4 }) }
  ]],
  ['2. Thuốc hạ áp', [
    { id: 'nica', n: 'Nicardipin|truyền', kind: 'amp', c: '#e23d3d', iv: true, f: [['d', 'Tốc độ', [1, 5, 15], 'mg/giờ', 0]], use: (v, S) => v.d === 15 ? { t: 'Tốc độ khởi đầu quá cao', m: 'Dễ tụt huyết áp nhanh, giảm tưới máu rau thai. Khởi đầu 5 mg/giờ. Chưa thực hiện.', bad: true } : v.d === 1 ? { t: 'Tốc độ còn thấp', m: 'Khó đạt mục tiêu trong thời gian cho phép. Khởi đầu 5 mg/giờ. Chưa thực hiện.', bad: true } : bp(S, 'Nicardipin 5 mg/giờ', 'Đúng. Dạng tĩnh mạch phù hợp khi sản phụ chưa tỉnh. Mục tiêu: tâm thu dưới 160, tâm trương dưới 105 mmHg trong 2 giờ.') },
    { id: 'labe', n: 'Labetalol|tĩnh mạch', kind: 'vial', c: '#c0556a', iv: true, f: [['d', 'Liều đầu', [5, 20, 80], 'mg', 0]], use: (v, S) => v.d !== 20 ? { t: 'Liều đầu chưa phù hợp', m: 'Theo ACOG, liều đầu 10–20 mg tiêm chậm, sau đó tăng dần. Quyết định 1154 có nêu labetalol nhưng không ghi liều. Chưa thực hiện.', bad: true } : bp(S, 'Labetalol 20 mg tĩnh mạch', 'Quyết định 1154 có nêu thuốc này nhưng không ghi liều, mức 20 mg lấy theo ACOG. Tránh khi hen, suy tim, nhịp chậm. Đo lại huyết áp sau 10 phút.') },
    { id: 'hydra', n: 'Hydralazin|tĩnh mạch', kind: 'amp', c: '#d98a3d', iv: true, f: [['d', 'Liều đầu', [5, 20, 40], 'mg', 1]], use: (v, S) => v.d !== 5 ? { t: 'Liều đầu quá cao', m: 'Liều đầu thường dùng 5 mg tiêm chậm. Quyết định 1154 có nêu hydralazin nhưng không ghi liều. Chưa thực hiện.', bad: true } : bp(S, 'Hydralazin 5 mg tĩnh mạch', 'Quyết định 1154 có nêu thuốc này nhưng không ghi liều, mức 5 mg lấy theo thực hành quốc tế. Có thể gây tim nhanh và tụt huyết áp muộn.') },
    { id: 'nife', n: 'Nifedipin 10 mg|uống', kind: 'bottle', c: '#e2574a', use: (v, S) => !alert(S) ? { t: 'Cho uống thuốc khi chưa tỉnh', m: 'Sản phụ chưa tỉnh, cho uống thì nguy cơ hít sặc cao. Chọn đường tĩnh mạch.', pen: 4 } : bp(S, 'Nifedipin 10 mg uống', 'Lúc này sản phụ đã tỉnh nên uống được. Theo dõi sát huyết áp khi đang dùng magnesi.') },
    { id: 'capt', n: 'Captopril|ngậm', kind: 'bottle', c: '#7a8f3d', use: () => ({ t: 'Dùng thuốc ức chế men chuyển cho thai phụ', m: 'Tránh thuốc ức chế men chuyển và ức chế thụ thể angiotensin II. Thuốc gây suy thận thai, thiểu ối.', pen: 6 }) },
    { id: 'furo', n: 'Furosemid|tĩnh mạch', kind: 'amp', c: '#c9b23a', iv: true, use: () => ({ t: 'Dùng furosemid khi không phù phổi', m: 'Phổi không ran ẩm. Thể tích lòng mạch ở tiền sản giật đã giảm, lợi tiểu làm giảm tưới máu rau thai.', pen: 3 }) }
  ]],
  ['3. Giải độc, cấp cứu', [
    { id: 'calci', n: 'Calci gluconat|10%', kind: 'amp', c: '#3fae6a', iv: true, f: [['m', 'Thể tích', [2, 10, 50], 'ml', 0], ['p', 'Thời gian', [1, 5, 30], 'phút', 0]], use: (v, S) => !S.tox ? { t: 'Tiêm calci khi không ngộ độc magnesi', m: 'Còn phản xạ gân xương, thở tốt. Calci đối kháng magnesi, làm mất tác dụng phòng co giật.', pen: 3 } : v.m !== 10 || v.p !== 5 ? { t: 'Liều calci chưa đúng', m: v.p === 1 ? 'Tiêm quá nhanh dễ gây chậm nhịp, ngưng tim. Chưa thực hiện.' : 'Calci gluconat 10% 10 ml, tiêm tĩnh mạch chậm 5–10 phút. Chưa thực hiện.', bad: true } : { t: 'Calci gluconat 10% 10 ml, tiêm chậm', m: 'Đúng, tiêm trong 5–10 phút. Calci đối kháng magnesi ở bản vận động thần kinh cơ. Vẫn phải ngưng bơm magnesi.', fx: S => { S.calci = true; } } },
    { id: 'adre', n: 'Adrenalin', kind: 'amp', c: '#b8324a', iv: true, use: () => ({ t: 'Dùng adrenalin khi huyết áp đang cao', m: 'Không ngưng tim, không phản vệ. Thuốc làm huyết áp tăng thêm, nguy cơ xuất huyết não.', pen: 6 }) },
    { id: 'mani', n: 'Manitol|20%', kind: 'bag', c: '#8fa3b5', iv: true, use: () => ({ t: 'Truyền manitol khi chưa có chỉ định', m: 'Không có dấu hiệu tụt não. Manitol làm quá tải rồi mất dịch. Cân nhắc chụp sọ não khi không đáp ứng với magnesi hoặc có dấu thần kinh khu trú.', pen: 3 }) }
  ]],
  ['4. Thuốc sản khoa', [
    { id: 'dexa', n: 'Dexamethason|tiêm bắp', kind: 'amp', c: '#6f7fd1', f: [['d', 'Liều', [6, 12], 'mg', 0]], use: () => ({ t: 'Dùng corticoid khi thai trên 34 tuần', m: 'Corticoid trưởng thành phổi dùng cho thai 28–34 tuần. Thai này 35 tuần, không trì hoãn chấm dứt thai kỳ để chờ thuốc.', pen: 2 }) },
    { id: 'oxy', n: 'Oxytocin|truyền', kind: 'amp', c: '#d9739a', iv: true, use: () => ({ t: 'Khởi phát chuyển dạ khi mẹ chưa ổn định', m: 'Chấm dứt thai kỳ sau khi huyết động mẹ ổn định và đã kiểm soát được cơn giật.', pen: 3 }) },
    { id: 'meth', n: 'Methyldopa|uống', kind: 'bottle', c: '#5b8f8a', use: (v, S) => !alert(S) ? { t: 'Cho uống thuốc khi chưa tỉnh', m: 'Nguy cơ hít sặc cao. Methyldopa cũng tác dụng chậm, không dùng để hạ áp cấp cứu.', pen: 4 } : { t: 'Methyldopa 250 mg uống', m: 'Dùng để duy trì, khởi đầu 250 mg ngày 2 lần, tối đa 2 g/ngày. Không thay được thuốc hạ áp cấp cứu.' } }
  ]],
  ['5. Dịch truyền, dụng cụ tiêm', [
    { id: 'rl', n: 'Ringer lactat|500 ml', kind: 'bag', c: '#5fa9c9', iv: true, use: () => ({ t: 'Truyền dịch nhanh khi không mất máu', m: 'Thành mạch tăng tính thấm, truyền nhanh dễ gây phù phổi cấp. Không có dấu hiệu giảm thể tích hay chảy máu.', pen: 4 }) },
    { id: 'glu', n: 'Glucose 5%|500 ml', kind: 'bag', c: '#e0b23a', iv: true, use: () => ({ t: 'Glucose 5%', m: 'Dung môi để pha loãng magnesi sulfat liều tấn công.' }) },
    { id: 'iv', n: 'Kim luồn|18G', kind: 'iv', c: '#4fa36b', use: () => ({ t: 'Đã có đường truyền', m: 'Đặt kim luồn 18G, cố định chắc. Sẵn sàng cho magnesi và thuốc hạ áp.', line: true, pts: ['iv', 4] }) },
    { id: 'syr', n: 'Bơm tiêm|10 ml, 50 ml', kind: 'syr', c: '#3a8fd6', use: () => ({ t: 'Bơm tiêm', m: 'Dùng để rút thuốc, pha thuốc và lắp vào bơm tiêm điện.' }) },
    { id: 'gauze', n: 'Bông cồn,|gạc vô khuẩn', kind: 'gauze', c: '#4fa36b', use: () => ({ t: 'Bông cồn, gạc vô khuẩn', m: 'Sát khuẩn da trước khi đặt kim luồn, che chân kim sau khi đặt.' }) },
    { id: 'tape', n: 'Băng keo,|dây garô', kind: 'tape', c: '#d98a3d', use: () => ({ t: 'Băng keo, dây garô', m: 'Buộc garô để tìm tĩnh mạch, băng keo cố định kim luồn và dây truyền.' }) }
  ]]
];

export const ASK = {
  dispo: { q: 'Mẹ đã ổn định, thai 35 tuần, chưa chuyển dạ, tim thai tốt. Bạn chọn hướng nào?', cost: 3, opts: [
    ['Giữ thai tới đủ 37 tuần, tiếp tục magnesi duy trì', 'Thai trên 34 tuần. Kéo dài thai kỳ sau sản giật làm tăng nguy cơ cho mẹ mà lợi ích cho con ít.'],
    ['Mổ lấy thai ngay vì mọi ca sản giật đều phải mổ', 'Sản giật không phải là chỉ định mổ lấy thai. Chọn cách sinh theo tuổi thai, ngôi thai, cổ tử cung.'],
    ['Chấm dứt thai kỳ sớm, chọn cách sinh theo sản khoa', 0],
    ['Tiêm corticoid đủ 48 giờ rồi mới chấm dứt thai kỳ', 'Corticoid trưởng thành phổi áp dụng cho thai 28–34 tuần. Thai này 35 tuần, không trì hoãn.']] }
};
export const HX_EARLY = [2, 'Hỏi bệnh sử kỹ trước khi cho oxy'];
export const LEARN = [
  ['Chẩn đoán', 'Co giật toàn thân ở thai phụ có tăng huyết áp, nhức đầu, nhìn mờ, đau thượng vị, sau khi loại trừ động kinh, xuất huyết não, nhồi máu não, thuốc. Hạ đường huyết đã loại trừ bằng đo mao mạch.'],
  ['Vì sao là magnesi, không phải diazepam', 'Cơn giật do co mạch và phù não. Magnesi giãn mạch não, ổn định màng thần kinh, giảm cơn tái phát tốt hơn. Diazepam cắt cơn nhưng ức chế hô hấp mẹ và con.'],
  ['Hạ áp vừa đủ', 'Điều trị khi tâm thu từ 170 hoặc tâm trương từ 110 mmHg, đưa về dưới 160 và 105 mmHg trong 2 giờ. Hạ quá nhanh làm giảm tưới máu rau thai.'],
  ['Ngộ độc magnesi', 'Magnesi thải qua thận, nước tiểu ít thì tích lũy. Mất phản xạ gân xương trước, sau đó liệt hô hấp. Thở dưới 10 lần/phút: ngưng magnesi, oxy, calci gluconat 10% 10 ml tiêm chậm 5–10 phút.']
];
export const SOURCES = 'Căn cứ: Quyết định 1154/QĐ-BYT ngày 04/5/2024, mục 3.2.2 và 4. Văn bản không ghi liều labetalol và hydralazin, hai liều này lấy theo ACOG 2020 và thực hành quốc tế. Diễn tiến ca, kết quả xét nghiệm và thang điểm do nhóm biên soạn đặt, chờ bộ môn Sản duyệt.';
// lưu đồ vẽ lại từ phần chữ của văn bản, văn bản không có hình lưu đồ riêng cho sản giật
export const FLOW = {
  title: 'Lưu đồ xử trí sản giật',
  rows: [
    [['Co giật ở thai phụ có tăng huyết áp', 'Gọi hỗ trợ', 1]],
    [['Tư thế, an toàn', 'Nghiêng trái, chèn gối, không ngáng lưỡi, không hút trong cơn'], ['Hô hấp', 'Oxy 8–10 L/phút qua mask, tăng tới 15 L/phút khi cần'], ['Tuần hoàn', 'Đường truyền, monitor, đo huyết áp']],
    [['Magnesi sulfat tấn công', '6 g pha glucose 5%, truyền 20 phút, sau đó 2 g/giờ trong 4 giờ', 1], ['Tâm thu ≥ 170 hoặc tâm trương ≥ 110', 'Hạ xuống dưới 160/105 mmHg trong 2 giờ', 1]],
    [['Co giật tái phát', 'Nhắc lại 2–4 g trong 5 phút. Vẫn giật: phenytoin hoặc thiopental, đặt ống, hồi sức'], ['Theo dõi ngộ độc', 'Phản xạ, nhịp thở, nước tiểu. Thở < 10: ngưng magnesi, oxy, calci gluconat 10% 10 ml']],
    [['Mẹ ổn định: chấm dứt thai kỳ', '28–34 tuần: corticoid. Trên 34 tuần: sớm nhất có thể. Không phải mọi ca đều mổ', 1]],
    [['Sau sinh', 'Tiếp tục magnesi 24–48 giờ, giữ mục tiêu huyết áp như trước sinh']]
  ], note: 'Vẽ lại từ nội dung Quyết định 1154/QĐ-BYT (04/5/2024), không phải hình gốc của Bộ Y tế.'
};
