// Tiêu chí của bảng kiểm truyền máu: [mục, tên, điểm, [[mã, tiêu chí]], tiêu chí thay thế khi có phản ứng truyền máu]
// Dùng cho bảng trong kính (truyenMau.js) và bản in (bangKiemTruyenMau.html). Chờ bác sĩ duyệt.
export const TIEU_CHI = [
  [1, 'Vệ sinh tay, giới thiệu', 4, [['vs', 'Vệ sinh tay trước khi chạm người bệnh'], ['gt', 'Chào, giới thiệu tên và nhiệm vụ']]],
  [2, 'Định danh, đối chiếu phiếu', 10, [['dd', 'Để người bệnh tự nói họ tên, ngày sinh'], ['dc', 'Đối chiếu với phiếu truyền máu']]],
  [3, 'Hỏi tiền sử truyền máu, dị ứng', 5, [['ts', 'Hỏi đã truyền máu chưa, có phản ứng không'], ['du', 'Hỏi dị ứng']]],
  [4, 'Giải thích, xin đồng ý', 4, [['gth', 'Nêu lợi ích và nguy cơ của truyền máu'], ['dy', 'Người bệnh đồng ý']]],
  [5, 'Sinh hiệu trước truyền', 6, [['sh0', 'Đo mạch, nhiệt độ, huyết áp, nhịp thở trước truyền']]],
  [6, 'Kiểm tra túi máu, hai người đối chiếu', 10, [['nhan', 'Đọc nhãn: mã túi, nhóm máu, tên, hạn dùng, màu máu'], ['hai', 'Bác sĩ và điều dưỡng cùng đối chiếu'], ['kltui', 'Kết luận đúng về túi máu']]],
  [7, 'Định nhóm ABO, Rh(D) tại giường', 14, [['sat', 'Sát khuẩn đầu ngón trước khi chích'], ['abd', 'Nhỏ đủ anti-A, anti-B, anti-D'], ['haimau', 'Thử cả máu người bệnh và máu túi'], ['doc', 'Đọc đúng ABO và Rh(D) của hai mẫu']]],
  [8, 'Kết luận hòa hợp', 6, [['kl', 'Kết quả khớp phiếu và nhãn mới kết luận truyền']]],
  [9, 'Mang găng, bỏ vật sắc nhọn', 4, [['gang', 'Mang găng sạch'], ['kim', 'Bỏ kim chích vào hộp sắc nhọn']]],
  [10, 'Dây có bầu lọc, đuổi khí', 6, [['loc', 'Dùng dây truyền máu có bầu lọc'], ['khi', 'Đuổi hết khí'], ['khoa', 'Khóa dây trước khi nối']]],
  [11, 'Sát khuẩn cổng, nối dây kín', 5, [['cong', 'Sát khuẩn cổng nối'], ['kho', 'Để khô'], ['kin', 'Nối kín, dây không còn khí']]],
  [12, 'Bắt đầu chậm theo y lệnh', 6, [['cham', 'Chỉnh đúng tốc độ 15 phút đầu (sai số 10%)']]],
  [13, 'Theo dõi sát 15 phút đầu', 8, [['olai', 'Ở lại cạnh giường'], ['hoi', 'Hỏi hoặc nhận ra triệu chứng'], ['sh15', 'Đo lại sinh hiệu']]],
  [14, 'Chỉnh tốc độ, theo dõi đến hết', 8, [['tang', 'Tăng đúng tốc độ theo y lệnh (sai số 10%)'], ['dan', 'Dặn dấu hiệu cần báo ngay'], ['het', 'Theo dõi đến khi truyền hết']], [['kd', 'Khóa dây máu trong 30 giây'], ['bao', 'Báo bác sĩ'], ['giu', 'Thay dây, giữ đường truyền bằng natri clorid 0,9%'], ['gui', 'Giữ túi máu, lấy mẫu, báo kho máu']]],
  [15, 'Sinh hiệu sau truyền, thu dọn, ghi phiếu', 4, [['sh2', 'Đo sinh hiệu sau truyền'], ['don', 'Tháo găng, vệ sinh tay'], ['phieu', 'Ghi đủ 6 mục, ký phiếu truyền máu']]],
];
export const LOI_NANG = ['Không định danh, hoặc nhận túi máu không khớp', 'Truyền sai túi máu', 'Mở dây khi còn khí', 'Không định nhóm tại giường trước khi truyền', 'Dây không có bầu lọc', 'Không dừng truyền khi có phản ứng', 'Vật sắc nhọn để ngoài hộp'];
