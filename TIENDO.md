# Tiến độ nâng cấp nhân vật 3D

Bản gốc: thẻ Git `bangoc` (commit 3a2532f). Nhánh làm việc: `nhanvatmoi`. Chưa gộp, chưa đẩy lên GitHub.

## Giai đoạn 0. Kiểm tra: xong, đã duyệt (29/12/2026)

Mã nguồn
- three.js r184, tệp nằm sẵn trong `lib/`. Chưa có GLTFLoader, KTX2Loader, MeshoptDecoder.
- Không tải mô hình nào. Nhân vật, giường, dụng cụ đều dựng bằng khối cơ bản trong `app.js`. Phòng là ảnh dán lên tường.
- Ca Nhi: bé trai 4 tuổi, 16 kg, cơn hen cấp nặng. Nội dung ở `scenario.js`.
- Ca Sản: sản phụ 26 tuổi, 68 kg, thai 35 tuần, sản giật. Nội dung ở `san.js`.
- Sinh hiệu đầu ca và công thức diễn tiến nằm trong `app.js`: `fresh`, `goalNhi`, `goalSp`, `goalSan`, `tickSan`, `jump`, `jumpSan`.
- Cử động tính bằng mã trong vòng lặp chính (ca Nhi) và `womanMove` (ca Sản).
- Mẹ (ca Nhi) và chị gái (ca Sản) dùng chung một nhân vật.
- Chưa có màn hình giảng viên.

Mốc so sánh (trình duyệt máy tính, góc nhìn đầu ca)
| Ca | Tam giác | Lệnh vẽ |
|---|---|---|
| Nhi | 97.340 | 363 |
| Sản | 86.972 | 349 |

Tổng tải khoảng 13,3 MB. Chưa đo trên Quest 3.

## Đã quyết định
- Nhân vật 1 lấy theo ca đang có trên GitHub: bé trai 4 tuổi, 16 kg. Ngực để trần, nhãn mô phỏng in trên quần (thay cho tã), vòng tay và bảng đầu giường.
- Cho phép dùng bộ giải mã KTX2 (Basis Universal, giấy phép Apache 2.0) trong app.
- Danh sách cài đặt và phần sẽ sửa: đã duyệt.

## Giai đoạn 1. Cài đặt: xong phần máy, chờ kết nối (29/12/2026)
| Công cụ | Phiên bản | Trạng thái |
|---|---|---|
| Blender | 5.3.1 | đã cài |
| uv | 0.14.0 | đã cài |
| MPFB | 2.0.18 | đã cài, nạp được trên Blender 5.3.1 |
| MCP for Blender | 2.7.1, cố định phiên bản | đã chép add-on, đã khai báo với Claude Code, tắt gửi dữ liệu, chỉ nghe ở localhost |
| gltf-transform | 4.5.1 | đã cài |
| KTX-Software | | chưa cài, cài khi tới bước nén |

Tệp .blend và tệp tải thô để ngoài repo, trong hai thư mục `blender` và `taitho` cạnh thư mục repo.

## Việc tiếp theo
- Bật add-on trong Blender, mở lại Claude, kiểm tra kết nối.
- Giai đoạn 2: tạo rồi xóa khối hộp, dựng thử trẻ 4 tuổi nằm trên giường có nhịp thở, xuất GLB, mở trong app ở máy cục bộ.

## Giai đoạn 2: chạy thử (29/12/2026, chờ duyệt)
- Kết nối Blender qua localhost: tạo rồi xóa khối hộp thành công.
- MPFB dựng được cả cỡ nhũ nhi (65 cm) lẫn bé 4 tuổi (103 cm). Đã dựng bé trai 4 tuổi nửa nằm, 41.544 tam giác, 2,47 MB; ngực phải, ngực trái, bụng phồng là ba dạng riêng, chạy theo nhịp thở của monitor.
- Theo yêu cầu thêm của Dr Huy: dựng mẹ của bé (cao khoảng 1,55 m, 32.520 tam giác, 2,44 MB), chỉ hiện ở ca Nhi.
- Đã sửa mắt bé trắng, mất tròng đen: do lớp giác mạc trong suốt bị vẽ đặc.
- Xem bằng `?thu` trên địa chỉ (`nhanVatThu.js`). Không có `?thu` thì app giống "bangoc": Nhi 363 lệnh vẽ, 97.340 tam giác; Sản 349, 86.972. Có `?thu`: ca Nhi 318 lệnh vẽ, 154.940 tam giác.
- Còn lại cho giai đoạn 3: mặt bé hơi già, tóc bé còn khối, tay đặt chưa sát nệm, nhãn quần nhìn nghiêng khuất mép, tóc mẹ sát đầu; vòng tay và bảng nhãn chưa làm; dụng cụ (gọng mũi, mặt nạ, đầu dò) chưa gắn vào bé mới; tím môi, chớp mắt chưa nối.
- Chưa thử trên Quest 3. Chưa commit, chưa đẩy GitHub.
- Chờ quyết định: nhãn áo mẹ đang ghi "NGƯỜI NHÀ ẢO / VIRTUAL RELATIVE", khác nhãn chung "BỆNH NHÂN ẢO / VIRTUAL PATIENT".

- Dr Huy duyệt giai đoạn 2 (29/12/2026). Nhãn áo mẹ giữ "NGƯỜI NHÀ ẢO / VIRTUAL RELATIVE".

## Giai đoạn 3: bé 4 tuổi đủ bộ dấu hiệu (29/12/2026, chờ duyệt)
- `mohinh/beBonTuoi.glb` 6,27 MB. Bé 65.762 tam giác khi chưa đeo dụng cụ (mức cho phép 40.000 đến 70.000); mỗi dụng cụ thêm khoảng 60 đến 2.800.
- Lưới gốc đã trong mức cho phép nên không cần giảm; chỉ chia mịn vùng ngực bụng trước khi tạo dấu hiệu để thấy được khe liên sườn.
- `beBonTuoi.js`: 18 dấu hiệu và mức bóp bóng, mỗi mức 0 đến 1. Đã thử từng mức 0 và 1: mỗi dấu hiệu chỉ đổi phần của nó.
- Dụng cụ: gọng mũi, mặt nạ oxy, túi dự trữ, nấc Venturi, mặt nạ khí dung, bóng mask, ống hút, đầu dò SpO2, kim luồn, điện cực.
- Nhãn: quần (trước và hai bên hông), vòng tay trái, bảng đầu giường, bảng chân giường (`nhanMoPhong.js`), màn hình đầu (`index.html`).
- Âm thanh tổng hợp bằng mã, theo nhịp thở: thở rên, thở rít, khò khè, ran ẩm. Tiếng khóc để trống, chưa có nguồn CC0 chắc chắn. Chưa bật trong ca, để giai đoạn 4.
- `xemBe.html`: trang chỉnh thử từng dấu hiệu. `?thu`: bé mới trong ca Nhi, dấu hiệu lấy từ mức nặng và SpO2 có sẵn của ca.
- Trong ca (`?thu`): gọng mũi, mặt nạ, Venturi, mặt nạ có túi, kim luồn, khí dung, an thần đều hiện đúng. Ca Nhi 332 lệnh vẽ, 168.736 tam giác. Không có `?thu`: hai ca giữ nguyên số tam giác và lệnh vẽ như "bangoc"; khác duy nhất là dòng mô phỏng ở màn hình đầu.
- Biên độ và màu của từng dấu hiệu là ước lượng bằng mắt, chờ bác sĩ duyệt; không phải số liệu lâm sàng.
- Còn lại: ánh sáng phòng còn phẳng (giai đoạn 5); tóc có vài viền sáng khi nhìn rất gần; mẹ chưa hoàn thiện thêm; bóng mask và ống hút chưa nối vào ca; chưa thử Quest 3; chưa commit, chưa đẩy GitHub.
- Mã dựng: `D:\Claude VR\blender\ma\lamHet.sh`.

- Dr Huy duyệt giai đoạn 3 (29/12/2026).

## Giai đoạn 4: bộ điều khiển chung (29/12/2026, chờ duyệt bảng ba mức)
- `ca/suyHoHap.json`: toàn bộ thông số ca Nhi chép nguyên từ bản gốc. `boDieuKhien.js`: cách tính, chuyển từ từ, 7 quy tắc chặn tổ hợp vô lý.
- Đối chiếu công thức lấy thẳng từ thẻ "bangoc": 200.000 trạng thái ngẫu nhiên, 0 lệch. Chạy cùng một chuỗi xử trí ở bản gốc và bản mới: sinh hiệu và điểm từng bước giống nhau.
- Khi có `?thu`: ngực bé, sóng thở trên monitor, tiếng trong ống nghe và tiếng khò khè trong phòng chạy chung một nhịp; hít vào chiếm 36% chu kỳ, lấy từ mã tiếng thở có sẵn.
- `BANGTHONGSO.md`: đề xuất ba mức kèm nguồn, chờ duyệt. Chưa đưa vào app, chưa làm màn hình giảng viên.
- Dr Huy duyệt cả bảng ba mức (29/12/2026): chỉ mức nặng chấm điểm; thêm vẻ quấy 0,3 ở mức nặng; giữ magnesi 40 mg/kg.
- Đã đưa ba mức vào `ca/suyHoHap.json`; `giangVien.js` là bảng giảng viên (nút "Giảng viên" trên màn hình, nút ở bảng vào ca, và đồng hồ trên tường khi đang trình diễn).
- Khi trình diễn: không cộng, không trừ điểm; chỉ dùng được dụng cụ oxy, và bóng mask ở mức dọa ngưng thở.
- Kiểm tra: dọa ngưng thở tự ngưng hẳn sau 2 phút, mạch về 60; bóp bóng thì SpO2 về 94% sau khoảng 60 đến 70 giây. Sau khi thoát trình diễn, ca chấm điểm cho sinh hiệu và điểm từng bước trùng bản gốc. Công thức mức nặng vẫn lệch 0 trên 200.000 trạng thái.
- Chờ duyệt: mục 7 của `BANGTHONGSO.md`. Chưa thử trong kính, chưa commit, chưa đẩy GitHub.
- Dr Huy đồng ý sang giai đoạn 5 (29/12/2026); các câu và số ở mục 7 của `BANGTHONGSO.md` giữ như đề xuất.

## Giai đoạn 5: phòng, tối ưu, thử nghiệm (29/12/2026, chờ duyệt đẩy lên GitHub)
| Chỉ tiêu | Yêu cầu | Đo được (nhiều góc, mở hết tủ và ngăn) |
|---|---|---|
| Tam giác cả cảnh | dưới 500.000 | cao nhất 189.198 |
| Lệnh vẽ | dưới 150 | cao nhất 85 (trước đó 332) |
| Bệnh nhân | 40.000 đến 70.000 | 65.762 |
| Tổng tải một ca | dưới 50 MB | 36 MB |
| Hình/giây trên Quest 3 | từ 72 | CHƯA ĐO, cần thử trong kính |

- `gomVe.js` gom 555 khối một màu thành 11 lô vẽ. `phong.js`: ánh sáng Poly Haven, một đèn chính, bóng nung sẵn; nệm, chăn, gối mới. `nap.js`: nạp KTX2 và Meshopt. Kính chạy ở 72 hình/giây nếu máy hỗ trợ.
- Sau nén: nhịp thở, rút lõm, mắt và các mức đều chạy đúng; chữ nhãn đọc rõ trên màn hình.
- Chạy tự động trọn hai ca ở bản mới và bản gốc: ca Nhi 100/100 ở cả hai, ca Sản 91/100 ở cả hai, điểm từng mục giống nhau. Khác biệt: vài số lệch 1 đơn vị lúc đang chuyển và thời điểm cộng điểm oxy lệch một khung hình.
- Khác bản gốc về hình ở ca Sản: ánh sáng, sàn, bóng, nhãn mô phỏng. Sản phụ và chị gái vẫn là hình cũ, để giai đoạn 7.
- Không dùng bộ cài KTX-Software vì đòi quyền quản trị; dùng ktx2-encoder đặt ở `D:\Claude VR\congcu`. Lệnh nén: `node nen.mjs`.
- Còn lại: vài sợi tóc nhỏ lọt qua mặt gối; ngăn dưới của xe trái hơi chói.
- Hướng dẫn thử kính: `THUKINH.md`. Chưa commit, chưa đẩy GitHub.
- Dr Huy đồng ý đẩy lên GitHub để thử (29/12/2026). Đã gộp vào nhánh chính, bản acec43d. Trang thật: có `?thu=1` ra bản mới, không có thì bản cũ (363 và 349 lệnh vẽ như "bangoc"), console không lỗi. Chờ kết quả đo trên Quest 3 trước khi đổi bản mới thành mặc định.
- Dr Huy báo bản mới ĐẠT khi thử trên Quest 3 (29/12/2026), chưa có số hình/giây cụ thể.

## Bản mới thành mặc định (ở máy, chờ duyệt đẩy lên)
- Không cần `?thu` nữa. Thêm `?cu` vào địa chỉ thì ra bản cũ. Trong lúc tải, nút vào ca bị khóa và ghi "Đang tải phòng và nhân vật"; tải lỗi thì tự dùng bản cũ.
- Hai ảnh chân dung trong bảng vào ca và bảng hỏi mẹ đổi sang ảnh nhân vật mới, có nhãn (`img/chanDungBe.jpg`, `img/chanDungMe.jpg`). Mẹ đổi sang tóc dài, bớt mếu.

## Giai đoạn 6: ca hô hấp thứ hai (29/12/2026, chờ duyệt)
- Ca viêm phổi gồm hai mức, dựng bằng một tệp `ca/viemPhoi.json`. Không sửa mô hình 3D.
- Bộ điều khiển được bổ sung một lần để dùng chung cho mọi ca sau: danh sách ca `ca/danhSach.json`, bảng giảng viên chọn ca, ran ẩm theo vị trí đặt ống nghe. Từ ca thứ ba chỉ cần thêm tệp JSON và ghi tên vào danh sách.
- Kiểm tra: ca viêm phổi hiện đúng sinh hiệu, dấu hiệu, câu khám; ngực phải nở kém hơn trái; thở oxy SpO2 tăng; không chấm điểm. Chạy lại trọn hai ca: ca Nhi trùng bản gốc hoàn toàn, ca Sản trùng điểm, vài số lệch 1 đơn vị lúc đang chuyển.
- Thông số, nguồn, giả định và danh sách dấu hiệu còn thiếu: `BANGVIEMPHOI.md`.
- Dr Huy duyệt giai đoạn 6 và cho đẩy bản mới lên làm mặc định (29/12/2026).

## Giai đoạn 7: sản phụ và ca sản giật (29/12/2026, đã duyệt)
| Chỉ tiêu | Yêu cầu | Đo được ở ca Sản |
|---|---|---|
| Tam giác cả cảnh | dưới 500.000 | cao nhất 154.500 khi nhìn toàn cảnh (ca Nhi 190.640) |
| Lệnh vẽ | dưới 150 | cao nhất 100 lúc chơi trọn ca (ca Nhi 110) |
| Bệnh nhân | 40.000 đến 70.000 | khoảng 51.000, gắn đủ dụng cụ của ca khoảng 66.600 |
| Tổng tải (đủ cả hai ca) | dưới 50 MB | 45,8 MB |
| Hình/giây trên Quest 3 | từ 72 | CHƯA ĐO |

- Mới: `sanPhu.js` (dấu hiệu, tư thế, cử động), `giuongSan.js` (nệm uốn theo đầu giường), `mohinh/sanPhu.glb`, `mohinh/chiGai.glb`, `mohinh/matNaSp.ktx2`. Sửa: `nhanVatThu.js`, `beBonTuoi.js` (chỉ mở hai hàm dùng chung), `app.js` (một dòng truyền tham số), `index.html` (số phiên bản). Không sửa `san.js`.
- Chạy tự động trọn hai ca so với bản cũ: Nhi 100/100, Sản 91/100, điểm từng mục giống nhau; tim thai lệch 1 đơn vị ở một vài thời điểm. Có một lượt thử ra 77 vì trình duyệt bị ẩn, tụt còn 1 hình/giây nên kịch bản tự động bấm hụt bước magnesi duy trì; tái hiện được y hệt ở bản cũ. Đã sửa `choiThu.js` tự giữ nhịp hình, chạy lại ra 91 và 100.
- Đối chiếu Bộ Y tế: `BANGSANGIAT.md`, 6 điểm lệch hoặc chưa rõ, chưa sửa.
- Còn hạn chế: tóc chưa rủ theo trọng lực khi nằm nghiêng; điện cực tim nằm dưới áo nên không thấy; bóp bóng ở ca Sản chưa có hình.
- Dựng lại: `blender/ma/lamSp.sh` và `dungChi.py`. Dr Huy duyệt giai đoạn 7 và cho đẩy lên GitHub (29/12/2026). Số hình/giây trên Quest 3 chưa đo; 6 điểm trong `BANGSANGIAT.md`: Dr Huy quyết định giữ nguyên (29/12/2026).

## Ca cắt ruột thừa nội soi, chặng 1: kịch bản (29/12/2026, Dr Huy đã duyệt cùng các đề xuất A đến E)
- `BANGRUOTTHUA.md`: 9 bước, 100 điểm, thông số có nguồn, 5 điểm các nguồn không thống nhất. Chưa dựng hình, chưa viết mã.
- Chặng sau: bản thử thô một trocar, một ống soi, màn hình trực tiếp, để thử trong kính trước khi dựng đẹp.

## Ca cắt ruột thừa nội soi, chặng 2: bản thử thao tác (29/12/2026, Dr Huy cho đẩy lên để thử trong kính)
- Trang riêng `thuNoiSoi.html`, không có đường dẫn từ app chính, không sửa tệp nào của app. Tệp: `noiSoi.js` (ống soi, dụng cụ, màn hình, tay cầm), `oBung.js` (ổ bụng đơn giản), `moMem.js` (ruột thừa, mạc treo). Hình tự dựng bằng mã, không tải thêm tài nguyên.
- Đã có: ống soi 30 độ hiện hình trực tiếp, người phụ ảo giữ camera hoặc tự cầm; hai dụng cụ xoay quanh trocar; kẹp, nâng, đốt tách mạc treo; báo tuột kẹp, đốt gần manh tràng, dụng cụ khuất hình; đếm hình/giây.
- Đo trên máy: màn hình nội soi 26 lệnh vẽ, 23.000 tam giác; phòng 32 lệnh vẽ, 14.000 tam giác (kính vẽ hai mắt); tính mô mềm 0,3 mili giây mỗi khung hình; tải 0,9 MB.
- Đã thử: chạy trọn chuỗi 3 lượt; giả lập tay cầm (hướng đảo quanh trocar, giữ nút bên, đổi người cầm camera, nâng hạ bàn). CHƯA thử trong kính thật.
- Chưa làm: đặt trocar, buộc và cắt gốc, túi bệnh phẩm, chảy máu, chấm điểm, kíp mổ, phòng mổ đẹp.

## Huấn luyện kỹ năng: xử lý và khâu vết thương, chặng 1 (29/12/2026, Dr Huy đã duyệt)
- `BANGVETTHUONG.md`: 5 vết thương, 7 kiểu khâu, chỉ và kim, 10 bước, thiết kế rung, 5 điểm cần quyết định. Chưa viết mã, chưa dựng hình.

## Khâu vết thương, chặng 2: bản thử một mũi rời (29/12/2026, chờ thử trong kính)
- Trang riêng `thuKhau.html`; tệp `khau.js` (da nhiều lớp, kim, chỉ, nút, rung, màn hình góc cận, bảng số) và `khauMau.js` (bài làm mẫu tự chạy). Không sửa app chính. Hình tự dựng bằng mã.
- Mô hình phóng to 2,5 lần (đổi bằng `?tile=`). Buộc nút được giản lược: nút A quấn một vòng, kéo hai tay để siết.
- Đã thử trên máy bằng bài làm mẫu: 3 mũi liên tiếp chạy trọn, đủ các mẫu rung (lõm da, xuyên bì, trong bì, trong mỡ, ra da, kéo chỉ, siết nút, nút khít). Khoảng 34 lệnh vẽ, 12.000 tam giác, tính 0,9 mili giây mỗi khung hình. CHƯA thử trong kính thật.
- Chưa làm: 4 vết thương còn lại, 6 kiểu khâu còn lại, chọn chỉ và kim, các bước trước và sau khâu, chấm điểm.
- Thêm theo yêu cầu của Dr Huy: bảng mặt cắt ngang (các lớp có ghi tên, kim và chỉ hiện theo thời gian thực, lớp đang đi qua được tô sáng) và bảng thiết diện dọc (từng mũi sâu tới lớp nào, khoảng cách giữa các mũi, mép đã khít hay còn hở). Bề dày các lớp là thông số minh họa, chưa có nguồn.
- Ba bảng (góc cận, mặt cắt ngang, thiết diện dọc) vẽ cùng nhịp 10 lần/giây từ cùng một trạng thái. Kéo đặt được từng bảng: chĩa tay cầm, giữ nút bên; cần gạt để đẩy xa, kéo gần; vị trí lưu trên máy; nút Y trả về chỗ cũ. Đã thử bằng chuột và tay cầm giả lập, chưa thử trong kính.

## Đổi tên trang, logo và nhãn hiệu (29/12/2026)
- `thuNoiSoi.html` đổi thành `VRnoisoi.html`, `thuKhau.html` đổi thành `VRkhau.html`. Địa chỉ cũ không còn dùng.
- Hai trang VR mới có logo DNC và dòng "BỆNH VIỆN TIỀN LÂM SÀNG" ở màn hình vào và trên tường phòng.
- Nhãn hiệu "DrHuy" (`hieu.js`), mỗi ứng dụng chỉ hai chỗ theo ý Dr Huy: app chính ở cửa tủ dụng cụ và mặt trước xe thuốc; VR nội soi ở chân màn hình và tay nắm dụng cụ tay phải; VR khâu ở chân màn hình và gói chỉ.
- Màn hình chọn chia hai nhánh theo ý Dr Huy: OSCE (Nhi khoa, Sản khoa, Ngoại khoa) và Huấn luyện kỹ năng, HLKN (Khâu vết thương). Ngoại khoa và Khâu vết thương mở sang trang `VRnoisoi.html`, `VRkhau.html`.
- Dòng cuối màn hình vào của cả ba trang đổi thành: "Sản phẩm được thiết kế bởi ThS. BSNT. Trần Quốc Huy đến từ Bệnh Viện Tiền Lâm Sàng và TT HLKN Y Khoa - Trường KHSK - DNC". Dòng cũ "đang chờ duyệt, chưa dùng để thi" đã bỏ theo yêu cầu của Dr Huy.

## VR khâu: thêm xử lý vết thương và kiểu khâu (29/12/2026, chờ duyệt)
- Bỏ chữ "bản đang phát triển" và "có rung" trên màn hình chọn và hai trang VR.
- Bảy bước: cầm máu, gây tê, rửa (50 mL cho mỗi cm, tức 200 mL cho vết 4 cm, theo Forsch 2017), thăm dò, khâu, băng, dặn dò. Khay dụng cụ bên phải: gạc, bơm tiêm thuốc tê, bơm rửa, kìm kẹp kim, băng.
- Ba kiểu khâu: mũi rời đơn, đệm dọc, đệm ngang. App tự nhận ra kiểu đã khâu và so với kiểu đã chọn. Nhíp tay trái đỡ được kim; kẹp lại thân kim ở lượt 2 thì kim quay ngược đầu.
- Bài làm mẫu chạy trọn quy trình trên máy: ba mũi đúng kiểu, mép khít 85%, tới bước dặn dò, không tuột chỉ. CHƯA thử trong kính.
- Số do nhóm dựng đặt, chưa có nguồn: thời gian ép gạc, số điểm tiêm tê, thời gian tiêm, tốc độ bơm rửa, ngưỡng mép khít 80%.
- Chưa làm: khâu vắt, đệm nửa vùi, khâu trong da, mũi vùi; cắt lọc; chọn chỉ và kim; bốn vết thương còn lại; chấm điểm.

## VR khâu: đủ bảy kiểu khâu, năm vết thương, cắt lọc, chọn chỉ, chấm điểm (29/12/2026, chờ duyệt)
- Năm vết thương chọn ở màn hình vào (`?vt=1..5`): cẳng tay, da đầu, đùi sâu, má, dập bẩn đến muộn. Mỗi vết thương có kích thước, bề dày lớp, mức chảy máu, chỉ phù hợp và ngày cắt chỉ riêng.
- Bảy kiểu khâu: rời đơn, đệm dọc, đệm ngang, đệm nửa vùi, mũi vùi lớp bì, khâu vắt, khâu trong da. Chỉ đi theo đường mũi kim sau khi kim được rút về phía mũi; rút lui thì không tính. App tự nhận kiểu đã khâu.
- Cắt lọc: gắp dị vật bằng nhíp, cắt mô dập bằng kéo; cắt vào da lành bị trừ điểm. Sáu gói chỉ ở khay trái (nylon 3-0, 4-0, 5-0; polyglactin 3-0, 4-0; lụa 3-0 kim tròn).
- Chấm điểm 100, hiện ở bước cuối. Vết thương 5 chấm quyết định không khâu kín.
- Bài làm mẫu (`?mau=a|b|c|d`) chạy trọn trên máy: cả năm vết thương tới bảng điểm; bốn kiểu khâu mới đều được nhận đúng; không tuột chỉ. Khoảng 62 lệnh vẽ, 13.000 tam giác, 1 mili giây tính mỗi khung hình. CHƯA thử trong kính.
- Do nhóm dựng đặt, chưa có nguồn: kích thước và bề dày lớp của từng vết thương, trọng số điểm, các ngưỡng (mép khít 80%, lệch mép 1,5 mm, lực siết), cách xử trí vết thương 5.
- Giản lược: buộc nút bằng nút A; đường khâu liên tục có đầu chỉ neo sẵn (khâu trong da) hoặc neo sau mũi đầu (khâu vắt); kim đi xuyên mô không bị cản.

## VR khâu: bàn tay và tia chọn (29/12/2026, chờ duyệt)
- Hai bàn tay đeo găng hiện ở vị trí tay cầm, ngón khép theo cò và nắm lấy dụng cụ.
- Tia chọn chỉ hiện ở bàn tay đang trống khi hướng vào dụng cụ hoặc gói chỉ; có vòng tiêu điểm ở đích; bóp cò để chọn. Tay phải đã cầm dụng cụ thì mất tia, tay trái chọn thay. Tay trái đang giữ chỉ hoặc đỡ kim thì cũng mất tia.
- Đã thử bằng tay cầm giả lập trên máy. CHƯA thử trong kính. VR nội soi và phòng Nhi, Sản chưa có bàn tay.

## VR khâu: buộc nút bằng dụng cụ, cắt chỉ, băng, camera cận (29/12/2026, chờ duyệt)
- Buộc nút bằng dụng cụ: nhíp đỡ kim, đầu kìm đi một vòng quanh sợi chỉ dài, kẹp đuôi chỉ ngắn, kéo hai tay ngược nhau. Chiều quấn phải đổi giữa các vòng thì mới tính nút vuông. Cách nhanh bằng nút A vẫn còn.
- Cắt chỉ bằng kéo: đuôi để lại dài bằng khoảng cách từ nút tới kéo (2 đến 12 mm), nằm sát da. Mẩu chỉ thừa rơi xuống săng. Nút X vẫn cắt được, để lại 5 mm.
- Băng dày hơn và phủ kín đường khâu, không còn lộ chỉ.
- Camera cận: cần gạt tay trái xoay ngang, dọc; giữ cò trái và gạt để lại gần, ra xa; bấm cần để về góc đầu. Góc nhìn được nhớ. Độ cao bàn chuyển sang cần gạt tay phải.
- Đã thử trên máy bằng tay cầm giả lập: ba vòng nút đổi chiều, cắt bằng kéo để lại 8 mm; các bài mẫu cũ vẫn chạy trọn. CHƯA thử trong kính.
- Nhãn gói chỉ đổi sang tiếng Anh như bao bì thật (tên chỉ, cấu trúc sợi, tính tiêu, loại kim): Nylon, Polyglactin 910, Silk.
- Kéo, nhíp và các dụng cụ khác tì lên mặt da (và mặt băng), không còn chìm xuống dưới. Nhíp vẫn đưa được vào lòng vết thương; kim tê vẫn đâm được qua da.
- Bài mẫu chạy lại trên vết thương 1, 2, 3, 5: đều tới bảng điểm, 100 điểm.

## VR khâu và VR nội soi: tay trái phải, không rơi vật phẩm, đốt, hướng dẫn tay cầm (30/12/2026, chờ duyệt)
- `tayCam.js` (mới): hướng dẫn nút tay cầm Meta Quest 3S cho hai trang VR. Vào kính thì hiện bảng, nút đang bấm sáng lên; phải bóp cò cả hai tay mới đóng; báo khi có vẻ cầm ngược hai tay cầm. Mở lại: nội soi bấm Y, khâu giữ Y 1 giây.
- VR khâu, bàn tay: tay phải trước đây bị xoay lệch 100 độ cùng dụng cụ nên ngón cái chúc xuống. Nay bàn tay theo đúng tay cầm; có nhãn TRÁI (xanh), PHẢI (cam). Bàn tay ẩn trong hình cận.
- VR khâu, không rơi: kim nhả ngoài vùng mổ hoặc dưới mặt bàn thì tự về cạnh vết thương; dụng cụ giữ kim không chui xuống dưới bàn; chỉ và chỉ thừa nằm trong gờ bàn.
- VR nội soi, đốt: vòng xanh chỉ chỗ đốt, thanh báo mức đốt, mô trắng rồi sém, khói, tia lửa, tiếng xèo, báo khi chạm ruột thừa hoặc sát manh tràng, đếm thời gian đốt.
- Nút B (làm lại) ở cả hai trang phải giữ hơn 1 giây, vì nằm sát nút A.
- Đã thử trên máy bằng tay cầm giả lập và bài mẫu: năm vết thương vẫn 100 điểm như bản trước. CHƯA thử trong kính.

## VR khâu: nút chỉ có lớp, bàn tay có khớp (30/12/2026)
- Nút chỉ: mỗi vòng là hai cọng xoắn quanh nhau theo đúng chiều quấn, vòng sau chồng lên vòng trước, thu nhỏ dần khi siết. Mũi đã cắt giữ nguyên nút này thay cho chấm tròn. Chỉ quấn thấy được quanh đầu kìm.
- Hai cọng chỉ cản nhau, nhớ cọng nào nằm trên. Khi đổi tay lúc chỉ đang căng vẫn có vài khung hình chạm nhau.
- Để dễ phân biệt, lúc buộc nút đuôi chỉ tô nhạt hơn phần chỉ phía kim, và chỉ vẽ đậm hơn trước khoảng 30%. Đây là quy ước dạy học, không phải màu chỉ thật.
- Bàn tay: mỗi ngón ba khớp, ngón trỏ theo cò, ba ngón sau theo nút bên, ngón cái theo nút và cần (kể cả khi chỉ chạm nhẹ). Thế cầm riêng cho nhíp, kìm và kéo, bơm tiêm. Cẳng tay hướng về khuỷu nên cổ tay gập được.
- Đã thử trên máy bằng bài mẫu và tay giả lập. CHƯA thử trong kính.

## Nút thoát trong kính, khâu khắp miếng da, tay trái kéo kim (30/12/2026)
- `nutThoat.js` (mới): nút đỏ THOÁT trong kính ở phòng Nhi, Sản, VR nội soi và VR khâu. Chĩa tay cầm, bóp cò hai lần trong 4 giây thì rời kính và về màn hình chọn bài. Trên máy tính có nút Thoát ở góc trên bên phải.
- VR khâu: đâm kim và móc lên ở bất kỳ chỗ nào trên miếng da giả đều dính chỉ, buộc nút và cắt được. Mũi ngoài vết thương là mũi tập: không kéo mép vết thương, không tính điểm. Chui kim từ mép ngoài miếng da thì không tính là mũi.
- Kim được ghi nhận đã qua da khi đuôi kim ra sau cùng, dù tay nào kéo. Rút lui theo đường cũ thì không tính.
- Nhíp tay trái gắp và kéo được kim cả khi kim còn trong da. Tay kẹp sau thì dẫn kim; kìm chưa thả thì kim trượt khỏi hàm kìm. Tầm kẹp kim nới từ 6 lên 8 mm (theo mô hình).
- Chuyển động tay được làm mượt nhẹ để bớt rung; kim xoay dần về thế chuẩn khi vừa kẹp, không nhảy.
- Đã thử trên máy bằng bài mẫu và tay giả lập. CHƯA thử trong kính.

## VR khâu: hai cọng chỉ móc nhau, nắm và đặt dụng cụ như thật (30/12/2026, theo video thử trong kính)
- Nguyên nhân chỉ xuyên nhau trong video: hai tay giữ căng hai cọng, đuôi chỉ bị ghim cả hai đầu nên không đẩy ra được. Nay app theo dõi mỗi lần cọng này đi ngang cọng kia; bị chặn thì hai cọng móc vào nhau và gập lại, quấn mấy vòng thì hiện bấy nhiêu vòng.
- Buộc nút bằng tay: nhíp giữ đuôi chỉ, tay cầm kim đi một vòng quanh cọng kia rồi kéo căng là thành một vòng nút. Chiều quấn đổi giữa các vòng thì mới là nút vuông. Nút A và cách quấn bằng kìm vẫn còn.
- Nắm: bóp đồng thời cò và nút bên. Giữ một trong hai là còn cầm. Buông cả hai thì dụng cụ rời tay, rơi xuống mặt bàn, nằm tại chỗ và nhặt lại được; thả ngoài bàn thì tự về khay. Kim cũng đặt được khắp mặt bàn và nằm xuống. Áp dụng cho sáu dụng cụ ở khay phải (tay phải) và nhíp (tay trái, vào kính phải nhặt nhíp).
- Bỏ chức năng giữ nút bên để đổi thế tay ở trang khâu. Kéo bảng: dùng bàn tay đang trống.
- Con trỏ: bàn tay trống luôn có tia thẳng; trúng dụng cụ thì tia xanh và có vòng tròn.
- Bàn tay: ngón 3, 4, 5 nắm trọn cán, ngón 2 duỗi theo thân, ngón cái tì lên. Kìm, kéo, nhíp, bơm tiêm có cán dài hơn cho vừa tay.
- Đã thử trên máy: 32 kiểu chuyển động ngẫu nhiên và một lượt buộc ba vòng bằng tay cầm giả lập, không có khung hình nào hai cọng xuyên nhau khi hai tay giữ chỉ. Bản này CHƯA thử trong kính.
## HLKN Điều dưỡng: VR lấy máu, đặt kim luồn, truyền dịch (30/12/2026, bản thử, chờ duyệt)
- Trang mới `VRkimluon.html` (mã `kimLuon.js`, `kimLuonDo.js`), có trong mục HLKN của màn hình chọn. Kịch bản và nguyên văn quy trình của thầy ở `BANGKIMLUON.md`.
- Làm theo đúng tài liệu 29 bước, thang điểm 100, 12 lỗi nặng. Lấy máu bằng kim riêng (bơm tiêm hoặc kim chân không), không lấy qua kim luồn.
- Người bệnh nam 32 tuổi hư cấu (`mohinh/benhNhanNam.glb`), mặc bộ pyjama bệnh nhân nam kẻ sọc (áo cài nút, quần dài), nhãn BỆNH NHÂN ẢO trên ngực và vòng tay.
- Người bệnh sợ kim: có chỉ số lo sợ ẩn, giảm khi điều dưỡng giải thích thật, báo trước; tăng khi nói dối "không đau" hoặc gạt đi. Khi kim qua da: nhăn mặt, kêu đau, mức cao thì giật tay làm trượt kim. Không tính vào 100 điểm.
- Giọng đọc tạo sẵn bằng Piper (cùng cách ca Nhi, Sản): 55 câu hướng dẫn, 25 câu của người bệnh (`audio/kimluon.*`, tạo lại bằng `congcu/giongKim.py` khi sửa lời).
- Hai chế độ: có hướng dẫn từng bước (chữ và giọng đọc) và không hướng dẫn (như khi thi). Đổi được ở trang mở đầu và ngay trong kính.
- Trong kính có biển DNC và Bệnh viện Tiền Lâm Sàng, một chữ DrHuy trên xe dụng cụ, dòng "Thoát ra màn hình chọn bài".
- Đã thử trên máy bằng tay cầm giả lập (`kimLuonMau.js`): làm đúng cả 29 bước đạt 100/100; bài cố ý làm sai bắt được N1, N2, N4, N5, N9, N12. CHƯA thử trong kính; tia chọn và giọng đọc chưa nghe thử trong kính.
- Đã thêm nắp kim (đậy lại nắp kim đã dùng bằng hai tay thì ghi N8) và đổ máu giữa các ống (N10). Bài thử lỗi (`chayLoi`) bắt được N3, N6, N7, N8, N10, N11; cả 12 lỗi nặng đều đã chạy thử trên máy.
- Chưa làm: màn hình để giảng viên nhập y lệnh và tổ hợp ống (đang dùng ví dụ 500 ml trong 4 giờ và ba ống citrat, huyết thanh, EDTA, có ghi rõ là ví dụ trên phiếu).

## Điều dưỡng: kim cố định trên tay, cầm nắm, garô, bàn xanh, thùng có miệng; màn hình tải về (30/12/2026)
- Tên thẻ ở màn hình chọn bài: "Điều dưỡng". Màn hình đầu tiên có logo DNC, tên bệnh viện và hai lựa chọn: dùng trực tiếp, tải về cài.
- Nguyên nhân kim rớt: nút bên trước đây nghĩa là trả dụng cụ về xe, và kim luôn chạy theo tay. Nay cầm giống VR khâu (cò cùng nút bên, buông cả hai là đặt). Kim qua da thì ghim vào tay người bệnh: buông tay vẫn nằm yên, nắm lại làm tiếp, kéo lùi hoặc nhấc hẳn tay thì rút.
- Mặt da và dải tĩnh mạch nay đo từ lưới người bệnh; trước đây tính gần đúng nên tĩnh mạch lệch ra mép tay. Đâm cách dải dưới 8 mm (quy ước cho dễ tập, không phải số liệu lâm sàng) thì vào tĩnh mạch.
- Rút máu, luồn ống nhựa, bơm rửa: cần gạt, hoặc tay kia nắm đuôi pít tông, cánh ống nhựa. Garô: có hình xem trước, thả vào cánh tay là buộc, tĩnh mạch nổi rõ. Rút kim chưa đặt gạc thì máu chảy.
- Bàn tay mới `banTay.js`: đủ khớp, theo tay cầm hoặc theo ngón tay thật (hand-tracking). Tay trần hiện chỉ có ở phòng Điều dưỡng.
- Mặt bàn xanh, nới sang trái, dụng cụ không đè nhau; khay hạt đậu đúng hình; thùng rác và hộp sắc nhọn có miệng mở.
- Cài đặt: ứng dụng web (`manifest.json`, `sw.js`, `caiDat.js`, danh sách tệp `taiVe.json`). Mật khẩu lưu dạng băm; trang tĩnh công khai nên chỉ là rào nhẹ. Thêm, bớt tệp trong app thì phải cập nhật `taiVe.json`.
- Đã thử trên máy, hai bên giường: 29 bước 100/100; đủ các lỗi nặng; cầm nắm bằng tay cầm và tay trần giả lập (`kimLuonThu.js`). CHƯA thử trong kính.

## Điều dưỡng: nối dây, băng dính, chỉnh giọt, dấu chỉ từng bước; nút thoát lên vách (30/12/2026, theo góp ý khi thử kính)
- Nối dây: trước đây chưa gắn nút chặn thì bài từ chối mà không báo. Nay nối được (nối thẳng thì có lời nhắc quy trình chuẩn); chưa rút nòng hoặc còn gắn bơm tiêm thì báo rõ lý do. Đầu dây to hơn; thả giữa chừng thì nằm tại giường.
- Băng dính: trước đây dán lệch về phía khuỷu và gần như trong suốt. Nay trùm đúng chân kim, có viền trắng.
- Bảng chỉnh giọt cạnh cọc: số giọt/phút, vùng đúng y lệnh, nút tăng giảm, KHÓA, CHỐT, tiếng giọt rơi. Bầu đếm giọt to hơn, điểm bấm nằm đúng trên bầu (trước lệch 15 cm). Không hướng dẫn thì ẩn số, phải tự đếm.
- Túi dịch màu trắng đục rõ; túi sai loại vẩn đục có màu ngả vàng.
- Dấu chỉ từng bước: mũi tên cam (vật cần lấy, nút cần bấm), mũi tên xanh (chỗ làm). Tắt hướng dẫn thì tắt.
- Sửa thêm: lướt bông cồn ngang chỗ khác không còn làm mất phần sát khuẩn; điểm chọn thùng rác nằm ở miệng thùng; mũi kim lướt ngang nắp ống không còn tự chia máu; ấn kim xuống cũng được tính là tiến kim; đâm hỏng hai lần vẫn được hướng dẫn làm tiếp để tập (mục đó 0 điểm).
- Nút THOÁT gắn trên vách ở mọi phòng (Nhi, Sản, nội soi, khâu, Điều dưỡng), vật phía trước che được nút.
- `kimLuonThu.js` có thêm `chayTheoDau()`: người máy chỉ đi theo dấu chỉ, làm trọn 29 bước. CHƯA thử trong kính.

## Điều dưỡng: bốn bài, truyền máu, lau máu, sửa bảng hồ sơ; ứng dụng tên VR BVTLS (30/12/2026)
- Vào Điều dưỡng chọn một trong bốn bài: rút máu, đặt kim luồn và truyền dịch, phối hợp (29 bước), truyền máu. Bài 1 và 2 dùng đúng các mục của thang 29 bước, quy về 100 điểm. Địa chỉ: `VRkimluon.html?bai=mau|dich|phoi|truyenmau`.
- Truyền máu (`truyenMau.js`): kịch bản, thang điểm, nguồn và các điểm chờ duyệt ở `BANGTRUYENMAU.md`. Có túi máu sai lệch và phản ứng truyền máu xuất hiện ngẫu nhiên. Định nhóm bằng anti-A, anti-B, anti-D. Câu nói mới chỉ có chữ, chưa có giọng đọc.
- Hồ sơ: trước đây bảng chỉ hiện 6 dòng nên dòng "Ký tên" bị cắt mất, người học kẹt lại. Nay hiện đủ, có dòng quay lại bảng ngoài, mũi tên chỉ đúng từng dòng cần chọn.
- Máu ở chỗ chọc: lau bằng gòn hoặc gạc thì sạch, giữ khoảng 3 giây thì cầm máu; vết kim và quầng đỏ còn lại.
- Ứng dụng cài về đổi tên thành VR BVTLS. Màn hình tải về ghi rõ còn một bước cài vào Thư viện; lời mời cài của trình duyệt được bắt sớm hơn. Chưa xác nhận được trên kính thật.

## Bảng kiểm truyền máu, icon mới (30/12/2026)
- Bảng kiểm 15 mục, tách thành từng tiêu chí đạt hoặc không (`bangKiemTM.js`). Trong kính: chọn "Xem bảng kiểm" ở bảng bên phải để xem khi đang làm; nộp bài thì bảng hiện kết quả.
- `bangKiemTruyenMau.html`: xem kết quả lần gần nhất trên thiết bị đó, in ra, hoặc in bảng trống để giảng viên chấm tay. Tên người học điền trực tiếp trên trang, không lưu.
- Icon ứng dụng mới (bác sĩ đeo kính, chữ VR BVTLS): `img/vrbvtls*.png`. Hai tệp `img/icon192.png`, `img/icon512.png` không còn dùng.

## Rửa tay bằng động tác, giọng đọc truyền máu (30/12/2026)
- Bốn bài Điều dưỡng: chọn chai sát khuẩn xong phải đưa hai tay lại chà vào nhau, đủ 30 giây (đồng hồ bài chạy nhanh gấp 6; đứng yên thì chậm hơn) mới tính là đã vệ sinh tay. Có bọt, tiếng chà, rung tay cầm. Đang cầm dụng cụ thì phải đặt xuống trước.
- Giọng đọc: `audio/truyenmau.mp3`, `audio/truyenmau.json`, 64 câu (hướng dẫn truyền máu, lời người bệnh, các câu nhắc trước đây chưa có tiếng). Sửa lời hướng dẫn thì phải tạo lại giọng câu đó. Chuông báo khi có phản ứng, tiếng báo khi qua bước mới.
- Người máy thử `chayTheoDau()` làm cả động tác chà tay. Giọng chưa được người nghe kiểm tra.

## Nút Cập nhật cho bản đã cài (30/12/2026, chờ duyệt)
- (Từ 30/12 tối: nút này là hình ống nghe nhỏ ở góc dưới bên trái, không chữ, hiện cả trên trình duyệt.) Bản đã cài vào Thư viện có nút "Cập nhật": hỏi lại máy chủ từng tệp trong `taiVe.json`, cất bản mới, báo số tệp đã đổi rồi tự mở lại. Không phải gỡ hay cài lại.
- `sw.js`: trang và mã (html, js, json) luôn hỏi lại máy chủ khi có mạng, nên mở app là có mã mới; tệp lớn vẫn dùng bộ nhớ đệm thường.
- Đã thử trên máy: lần đầu cất 104 tệp, bấm lại báo "Đang là bản mới nhất", đổi một tệp thì báo "Đã cập nhật 1 tệp". CHƯA thử trên kính. Biểu tượng trong Thư viện do kính tự đọc lại từ `manifest.json`, nút này không ép được.
- Bỏ dòng "Cả hai cách đều nhận tay cầm Meta Quest 3S..." ở màn hình đầu.

## Màn hình đầu: ảnh nền và nút kính mờ (30/12/2026, chờ duyệt)
- Màn hình "Bạn muốn dùng theo cách nào?" dùng ảnh nền thầy gửi (`img/nenCua.webp`) thay nền xanh; khung và nút kiểu kính mờ, bo góc lớn. Chỉ đổi màn hình đầu, màn hình chọn bài giữ nguyên. Đã xem trên máy, chưa xem trên kính.

## 30/12/2026: chữ màn hình đầu, cách cầm dụng cụ khâu, video giới thiệu
- Màn hình đầu: đổi chữ "mất mạng" thành "mất kết nối", "Cần có mạng" thành "Cần duy trì internet". Đã đẩy cùng nút Cập nhật và ảnh nền (3514630).
- VR khâu: bàn tay cầm kìm, kéo kiểu ba điểm tựa (đốt xa ngón I và ngón IV trong vòng, ngón II duỗi dọc thân, ngón III đỡ trước vòng dưới), nhíp kiểu cầm bút, theo tài liệu "Cách cầm dụng cụ trong khâu vết thương" thầy gửi. Tư thế tính bằng tối ưu số trên máy, bảng CAM trong khau.js. Vòng kìm, kéo nới bán kính 10,5 mm. Chưa đẩy, chưa thử trong kính.
- Video giới thiệu 74 giây dựng ngoài repo (D:\Claude VR\video): cảnh quay từ app, giọng Piper vi_VN vais1000 hạ cao độ, nhạc và hiệu ứng tự tổng hợp bằng numpy.

## Giao diện dành cho kính (30/12/2026)
- Màn hình đầu chỉ còn hai nút "Online" (dùng trực tiếp) và "Offline" (tải về cài, vẫn hỏi mật khẩu), đặt bên trái để không che ảnh nền. Bỏ kiểu kính mờ.
- Màn hình chọn bài và vào bài làm lại cho cửa sổ ngang của kính: OSCE và Huấn luyện kỹ năng là hai nhóm bên trái, mỗi bài một ảnh chụp từ chính cảnh 3D (`img/bai/`), bấm vào thì mở màn hình vào bài. Bốn bài Điều dưỡng hiện thẳng ở nhóm kỹ năng, `VRkimluon.html` không có `?bai=` thì chuyển về `./#kynang`.
- Kiểu dáng dùng chung nằm ở `giaoDien.css`. Hướng dẫn nút tay cầm gom vào hộp "Cách điều khiển".
- Đã xem trên máy ở ba cỡ cửa sổ, chưa xem trong kính.

## Thao tác tự nhiên hơn, hướng dẫn nội soi (30/12/2026)
- Kim luồn: nòng kim trượt dần theo tay, rời hẳn khi mũi kim qua khỏi đốc (31 mm), đốc ống nhựa áp sát da. Đẩy nòng trở lại hơn 12 mm sau khi đã rút là lỗi N7. Nút chặn có ren: xoay cổ tay 110 độ theo chiều kim đồng hồ để vặn chặt, ngược lại để tháo, buông tay giữa chừng thì nút tự vặn nốt. Tháo nút mà không ấn chặn thì máu loang dần.
- Khâu: sợi chỉ tự rơi, đung đưa, theo tay (`Day.chay`, `chiVong`, `haiTay`), chỉ thẳng khi bị kéo căng. Lực uốn để thấp, chỉ bện mềm hơn nylon. Khi hai tay giữ hai đầu mà hai cọng chưa vướng nhau thì cả hai chuyển động tự do.
- Khâu: kim móc da nhạy hơn (POP0, TENT, GAN, TAM_KEP), da đội lên trước khi mũi kim ló ra. Móc nông 0,25 mm cũng ăn vào da.
- Nội soi: hướng dẫn 9 bước và 3 lời nhắc, có mũi tên, bảng đánh dấu bước, giọng đọc `audio/noisoi.*` (lời nằm ở `HD` trong noiSoi.js, sửa lời phải tạo lại giọng). Tắt, bật bằng ô chọn ở màn hình vào bài hoặc bấm cần gạt tay trái; thêm `?thi` thì tắt.
- Đã chạy người máy trên máy tính: kim luồn 100 điểm, bốn bài khâu mẫu giữ nguyên điểm, nội soi đi hết các bước. CHƯA thử trong kính.

## Thế cầm bơm tiêm, ống nghiệm, buộc nút bằng kìm, cắt chỉ bằng kéo (30/12/2026, tối)
- `CAM_DC` trong banTay.js: vị trí từng ngón cho bơm tiêm khi đâm (cái trên, trỏ giữa áp út dưới), khi bơm (trỏ, giữa móc tai bơm, cái ấn pít tông), khi rút (tay kia kẹp đuôi pít tông), giá đỡ chân không, cầm ống nghiệm, ấn ống vào giá đỡ. Giải bằng bình phương tối thiểu theo kích thước dụng cụ trong kimLuonDo.js: đổi kích thước dụng cụ thì phải giải lại.
- Trong kính, cần gạt không còn điều khiển pít tông. Rút: tay kia nắm đuôi pít tông kéo lùi. Bơm rửa: giữ nút bên, bóp cò từ từ.
- Khâu: bỏ nút A (quấn nhanh), nút X (cắt) và cách quấn tay. Một vòng nút phải đủ: nhíp giữ đầu dài, kìm đi trọn vòng, kẹp đuôi, lùi cho đuôi chui qua (17 mm), kéo hai phía đối nhau. Nhả giữa chừng thì tuột.
- Cắt chỉ chỉ bằng kéo, từng đầu một, kéo mở ngậm theo cò, ngón cái và áp út theo vòng kéo. Khâu vắt: mũi đầu chỉ cắt đuôi ngắn.
- Bài máy làm mẫu viết lại theo đúng các động tác này; bốn bài mẫu đều đủ ba vòng, đổi chiều. CHƯA thử trong kính.

## 30/12/2026 (đêm): phân khu Nhà thuốc, Toa 1
- Tệp mới: `VRnhathuoc.html`, `nhaThuoc.js`, `ca/toaNhi.json` (chép nguyên văn tệp thầy gửi, không sửa), `mohinh/nhaThuoc.glb` (dựng bằng Blender, mã `blender/ma/dungNhaThuoc.py` ngoài repo), `audio/nhathuoc.*` (giọng người nhà, Piper, tạo bằng `congcu/giongThuoc.py`), `img/bai/nhaThuoc.webp`. Trang chọn bài có thêm nhóm "Nhà thuốc", thẻ "Khoa Nhi". Các tệp đã vào `taiVe.json` để chạy khi mất kết nối. Không gọi AI khi chạy.
- Luồng 7 bước: hỏi thêm người nhà; chấm từng dòng toa (Đúng, Sai, Cần làm rõ, lý do, mức nguy hiểm); chọn xử trí; dược sĩ kiểm toa còn sót lỗi; hiện toa đã sửa (Toa 7 chọn hoãn kháng sinh thì dùng phuongAnHai); lấy thuốc trên kệ xuống khay; xếp ý dặn dò; nộp bài, chấm theo chamDiem.
- Đúng quyTacHienThi: chẩn đoán, mức nguy hiểm, loại lỗi, đáp án, nguồn chỉ hiện sau khi nộp; lý do, xử trí, câu hỏi, kệ thuốc, ý dặn dò xáo mỗi lần mở; có bước kiểm lỗi còn sót trước phần dược sĩ.
- Mới mở Toa 1. Toa 2 đến 10 hiện "sắp có", chờ thầy thử Toa 1 trên Quest 3S.
- [DUYỆT] cách chia điểm trong từng mục (tệp chỉ cho điểm tối đa): hỏi thêm tính theo số câu có thongTinQuyetDinh đã hỏi; phân loại chia đều theo dòng, dòng lỗi chọn sai mức nguy hiểm được nửa điểm dòng đó; lý giải chia đều theo dòng; lấy thuốc = (số hộp đúng trừ số hộp sai) trên số hộp phải lấy; hướng dẫn: tệp không có ý nhiễu nên trộn huongDan với khamNgayKhi cho sinh viên xếp nhóm, tính theo số ý xếp đúng. Không đặt ngưỡng đạt nào khác ngoài "bỏ sót lỗi mức đỏ thì không đạt"; lỗi đỏ được dược sĩ chặn lại ở bước kiểm toa thì không tính là bỏ sót.
- Đã chạy thử trên máy tính: lượt làm đúng 100/100; lượt bỏ sót ibuprofen 49,3 điểm, KHÔNG ĐẠT. CHƯA thử trong kính.
- Phòng thuốc dựng lại bằng Blender (`blender/ma/veNhanThuoc.py` vẽ tấm nhãn, `dungNhaThuoc.py` dựng): 4 tủ sát tường sau (2 tủ THUỐC KÊ ĐƠN, 2 tủ THUỐC KHÔNG KÊ ĐƠN), tủ khóa THUỐC KIỂM SOÁT ĐẶC BIỆT bên trái, tủ SẢN PHẨM NÀY KHÔNG PHẢI LÀ THUỐC bên phải; mỗi tầng có nhãn nhóm thuốc; 393 hộp, 113 nhãn; thêm biển tư vấn, nhiệt kế ẩm kế, thùng biệt trữ, máy lạnh. Cả phần hộp thuốc là một lưới, một ảnh nhãn 2048 px. Kệ "THUỐC CẤP PHÁT THEO TOA" để trống cho hộp thuốc của bài.
- [DUYỆT] Tên trên hộp là tên hoạt chất, không ghi hàm lượng; tên hãng (TLS Pharma, DNC Care, Sen Việt, An Nhi, Mộc Lam, Bình Minh) là giả định, không dùng nhãn hiệu có thật. Cách xếp hoạt chất vào khu kê đơn, không kê đơn, kiểm soát đặc biệt là đề xuất của máy, chờ thầy rà theo danh mục Bộ Y tế. Thầy ghi "GDP"; tôi bố trí theo cách chia khu của nhà thuốc bán lẻ (GPP), chờ thầy xác nhận.
- Thêm tủ "VẬT TƯ Y TẾ · DỊCH TRUYỀN" ở tường trái (găng tay; bơm tiêm, kim tiêm; dây truyền, vật tư tiêm truyền; dịch truyền; vật tư khác). Phòng nay có 7 tủ, 463 hộp, 132 nhãn. Thùng biệt trữ và máy lạnh dời về phía sau bên trái. [DUYỆT] dịch truyền là thuốc, đang để chung tủ vật tư theo yêu cầu; chờ thầy xác nhận.
- Kệ "THUỐC CẤP PHÁT THEO TOA": tầng trên cùng và tầng dưới xếp hộp trang trí (không bấm được); hai tầng giữa có nhãn "Thuốc của toa đang cấp phát", dành cho hộp thuốc của bài. Phòng nay 502 hộp.

## 30/12/2026 (khuya): Nhà thuốc, tủ lạnh, tủ khóa, đi lại, thẻ thông tin thuốc
- Tủ lạnh "THUỐC BẢO QUẢN LẠNH" ở tường trái (insulin, liraglutid, huyết thanh kháng độc tố uốn ván, erythropoietin, oxytocin, latanoprost), cửa mở đóng được. Insulin chuyển từ tủ kê đơn sang tủ lạnh.
- Tủ "THUỐC KIỂM SOÁT ĐẶC BIỆT": cửa kính có bản lề và ổ khóa. Bấm vào cửa khi đang khóa thì báo "Tủ đang khóa"; bấm vào ổ khóa thì mở khóa và mở cửa; bấm lần nữa thì đóng và khóa lại.
- Đi lại: cần gạt tay trái để đi, cần gạt tay phải gạt ngang xoay 30 độ, đẩy dọc chỉnh độ cao; máy tính dùng W A S D hoặc mũi tên. Có chặn tường, quầy, kệ cấp phát, người nhà.
- Bấm vào hộp thuốc bất kỳ (518 hộp, 140 nhãn) mở thẻ thông tin: vị trí khu và nhóm, công dụng, chỉ định, chống chỉ định, liều người lớn, liều trẻ em, cách dùng, nguồn. Danh sách hộp ở `ca/thuocNhaThuoc.json` (máy sinh từ `veNhanThuoc.py`); nội dung chuyên môn ở `ca/thuocThongTin.json`, khóa là tên hoạt chất.
- [DUYỆT] Nội dung chuyên môn: mới có 3 thuốc mẫu (Paracetamol, Ibuprofen, Oresol), ghi "ĐỀ XUẤT, CHỜ DUYỆT" ngay trên thẻ, nguồn: Dược thư Quốc gia Việt Nam, Bộ Y tế (hướng dẫn Dengue), WHO (tiêu chảy 2005). 137 nhãn còn lại hiện "Chưa có nội dung", chờ thầy quyết cách soạn. Danh sách thuốc để tủ lạnh cũng là đề xuất, chờ duyệt.
- Đã thử trên máy tính: mở tủ lạnh, mở khóa và khóa lại tủ, thẻ thuốc, chặn tường. CHƯA thử trong kính.

## 30/12/2026 (rất khuya) Thẻ thuốc tra theo Dược thư Quốc gia
- Theo yêu cầu "tất cả thông tin thuốc tra cứu trên Dược thư Quốc gia" và "phiên bản cuối cùng là dùng luôn": 98 hoạt chất được tra theo chuyên luận Dược thư Quốc gia Việt Nam 2022 (lần xuất bản thứ ba), tóm tắt lại vào `ca/thuocThongTin.json` (công dụng, chỉ định, chống chỉ định, liều người lớn, liều trẻ em, cách dùng). Bỏ nhãn "chờ duyệt" trên thẻ, chân thẻ ghi "Tóm tắt theo Dược thư Quốc gia Việt Nam 2022". Mã gộp: `D:\Claude VR\congcu\gopDuocThu.py`.
- 85 mục đủ nội dung. Không có chuyên luận nên để trống (thẻ ghi rõ): Bacillus clausii, Vitamin B1 B6 B12, Cồn sát khuẩn, Nước mắt nhân tạo, Nước biển sâu, Siro ho thảo dược, Cao ích mẫu, Hoạt huyết dưỡng não, Dầu gió, Calamin, Nước cất pha tiêm. Thiếu liều: Fentanyl (bản tra được không có mục liều), Kẽm gluconat (Dược thư chỉ có Kẽm sulfat, không quy đổi liều).
- Chỗ bản tra cứu có dấu hiệu in sai, đã KHÔNG đưa số đó lên thẻ, ghi trong trường `ghiChu` của từng thuốc (không hiện trên thẻ): Methylprednisolon (0,5 - 17 mg/kg), Dexamethason (microgam/ngày hay microgam/kg), Esomeprazol (liều trẻ 3 - 12 kg), Gabapentin (tối đa 50 hay 70 mg/kg), Acid valproic, Hydrocortison (mg/m2), Oxytocin (tốc độ truyền), Erythropoietin (liều trước mổ), Fluconazol (thời gian điều trị), Diosmectit, Cetirizin (trẻ 12 tháng đến dưới 2 tuổi), Alopurinol.
- Không có điều kiện bảo quản (bản tra được không có mục này). 36 nhãn không phải thuốc: thẻ ghi "không phải là thuốc nên không có chuyên luận".
- Đã thử trên máy tính: thẻ Erythropoietin (dài nhất), Amoxicilin, Dầu gió, Fentanyl hiện đủ, không tràn. CHƯA thử trong kính. Chưa đẩy lên GitHub.
- Theo yêu cầu "bỏ hãng giả định, chỉ cần hoạt chất": bỏ tên hãng trên thẻ thuốc và trên nhãn hộp (vẽ lại tấm nhãn, dựng lại `mohinh/nhaThuoc.glb`), bỏ trường `hang` trong `ca/thuocNhaThuoc.json`. Hộp còn dải màu, chữ Rx, hoạt chất, dạng bào chế. Đã xem trên máy tính.

## 31/12/2026 Hàm lượng trên hộp thuốc
- Theo yêu cầu ghi dạng bào chế kèm hàm lượng: tra mục "Dạng thuốc và hàm lượng" của Dược thư Quốc gia 2022 cho 92 hộp. 80 hộp in thêm một hàm lượng dưới dạng bào chế; thẻ có mục "Dạng và hàm lượng" liệt kê các hàm lượng Dược thư nêu, chế phẩm nước có quy đổi theo 1 ml (phép chia, ghi "tương đương"). Mã gộp và bảng chọn: `D:\Claude VR\congcu\gopHamLuong.py` (bảng `CHON`), kết quả ở `D:\Claude VR\blender\nhaThuocHamLuong.json`.
- [DUYỆT] Hàm lượng in trên hộp do Claude chọn trong số các hàm lượng Dược thư nêu (bảng `CHON`), chờ thầy xem lại.
- 12 hộp không in hàm lượng vì Dược thư không nêu đúng dạng đó: Ibuprofen hỗn dịch uống (chỉ có sirô 20 mg/ml), Calci ống uống, Nystatin bột rơ miệng, Oresol, Albendazol viên nhai, Mebendazol viên nhai, Insulin trộn sẵn lọ, Kẽm gluconat siro, Sắt + acid folic, Ringer lactat, Glucose 5%, Natri clorid 0,9% (hai mục cuối đã có nồng độ trong tên).
- [DUYỆT] Số mg trong 1 giọt: Dược thư chỉ nêu theo giọt ở Vitamin D3; các thuốc khác chưa ghi, chờ thầy quyết có quy đổi theo quy ước 1 ml khoảng 20 giọt hay không.
- Thẻ thu chữ xuống 17 đến 18 px ở 31 thuốc để đủ chỗ; cần xem trong kính có đọc được không. Đã thử trên máy tính, chưa đẩy lên GitHub.
- Theo góp ý của thầy: chỉ thuốc uống dạng nhỏ giọt mới ghi theo giọt. Vitamin D3 in trên hộp 200 IU/giọt (Dược thư nêu); Simethicon ghi Dược thư không nêu lượng trong 1 giọt. Bỏ ý định quy đổi 20 giọt/ml cho mọi chế phẩm nước.
- Theo yêu cầu của thầy: thay hộp chung "Siro ho thảo dược" bằng ba hộp Siro cao lá thường xuân, Siro bổ phế chỉ khái lộ, Viên ngậm ho thảo dược (nhóm Thuốc từ dược liệu). Tấm nhãn 142 trên 143 ô. Ba loại này không có chuyên luận Dược thư, thẻ không có chỉ định và liều.

## 31/12/2026 Sửa bài sản giật theo góp ý của thầy
- Nhãn bơm: chỉ còn "Bơm tiêm điện". Ngăn 1 xe thuốc: hai hộp "Magnesi sulfat liều tấn công" và "bơm duy trì" gộp thành một hộp "Magnesi sulfat 1,5 g/10 ml" (hàm lượng lấy trong mục Dạng thuốc và hàm lượng của Dược thư Quốc gia 2022). Khi dùng, sinh viên tự chọn "Liều tấn công, truyền tĩnh mạch" hay "Duy trì bằng bơm tiêm điện" rồi mới chỉnh liều; thang điểm giữ nguyên (mục mg, mnt).
- Ngăn 5 đổi tên "Dịch truyền, dụng cụ tiêm": Ringer lactat 500 ml, Glucose 5% 500 ml, Kim luồn 18G (chuyển từ tủ kính sang), Bơm tiêm 10 ml và 50 ml, Bông cồn và gạc vô khuẩn, Băng keo và dây garô. Ba món mới chỉ để đủ dụng cụ, không tính điểm.
- Lời thoại: bỏ câu nhắc "Quyết định 1154", "Hướng dẫn của Bộ Y tế" ở 21 chỗ, chỉ giữ ở chỗ có so sánh (4 g và 6 g, 1 g/giờ và 2 g/giờ, labetalol, hydralazin). Con số không đổi. Nguồn vẫn ghi ở trang Phân tích ca.
- Giọng: thêm 63 câu vào `audio/san.*` bằng `congcu/giongSanThem.py` (Piper vi_VN vais1000). Chưa nghe lại.
- [DUYỆT] Hàm lượng 1,5 g/10 ml cho hộp Magnesi sulfat; có thêm bước pha loãng riêng (chọn dung môi, thể tích) hay không, thể tích pha cần thầy cho; các hộp khác còn ghi đường dùng trên nhãn (Diazepam tĩnh mạch, Nicardipin truyền, Dexamethason tiêm bắp...) có đổi sang hàm lượng không.
- Đã thử trên máy tính bằng lệnh: dùng được cả hai cách, điểm mg 15, mnt 6, iv 4; không câu nào thiếu giọng. CHƯA thử trong kính.

## 31/12/2026 IMCI (Nhi khoa): đã đọc tài liệu, chờ duyệt kịch bản
- Thầy yêu cầu thêm nhánh IMCI trong Nhi khoa, dựng phòng bằng Blender; Toa 2 đến 10 Nhà thuốc gác sang hôm sau.
- Nguồn nội dung: "HLKN2 - IMCI - BM Nhi - DNC.docx" (khám đánh giá và phân loại trẻ bệnh 2 tháng đến 5 tuổi). Tài liệu có bảng đánh giá, phân loại và hướng xử trí; không có ca bệnh mẫu, không có bảng vấn đề về tai, không có liều kháng sinh và phác đồ A, B, C chi tiết.
- [DUYỆT] Kịch bản và ca bệnh đề xuất đã gửi thầy trong phiên làm việc; chưa dựng gì.

## 31/12/2026: Phòng khám IMCI (Nhi khoa), xong trên máy, chưa đẩy

- Thẻ Nhi khoa mở ra hai bài: Cấp cứu suy hô hấp (bài cũ) và Phòng khám IMCI (`VRimci.html`, `imci.js`).
- Phòng `mohinh/phongImci.glb` dựng bằng Blender theo ảnh mẫu thầy gửi: tranh tường, sàn gỗ, trần giật cấp, đèn mây, cửa sổ có rèm, giường cá voi, cân trẻ nhỏ, thước hươu cao cổ, bàn bác sĩ, tủ và bồn rửa, góc chơi. Không gắn nhãn bệnh nhân ảo, người nhà ảo trong phòng.
- 5 bài học có hướng dẫn (HD1 đến HD5) và 5 bài tự làm có chấm điểm (TL1 đến TL5). Luồng: nghe lời mẹ, hỏi và khám theo 7 nhóm (dùng được đồng hồ, nhiệt kế, thước MUAC, cốc nước, ống nghe, sổ tiêm chủng, cân), đếm nhịp thở 60 giây, phân loại 11 mục theo ba màu, chọn xử trí, xem tổng kết.
- Đã thử trên máy tính bằng lệnh: cả 10 bài chạy hết, làm đúng được 100 điểm; bài TL3 cố ý làm sai ra 36,9 điểm và "không đạt" vì sót hai phân loại hồng; 42 câu giọng mẹ đủ; console không lỗi. Chưa thử trong kính.
- [ĐÃ DUYỆT 31/12/2026] Số liệu 10 ca do Claude soạn. Thang điểm 30/50/20, mục chính hệ số 3, sót phân loại hồng thì không đạt. Chưa có phần vấn đề về tai, liều thuốc, lịch tiêm chủng. Trẻ mọi tuổi dùng chung một mô hình bé trai co giãn theo tuổi.

## 31/12/2026: IMCI, khám trực tiếp trên trẻ (xong trên máy, chưa đẩy)

- Việc khám không còn bấm trên bảng là ra kết quả: chọn việc khám rồi phải làm trên người trẻ, đúng vùng (đầu mặt cổ, ngực, bụng, cánh tay, bàn tay, bàn chân). Sai vùng hoặc thả tay sớm thì bị ghi lỗi thao tác; ở bài tự làm việc đó chỉ được nửa điểm.
- Khung phóng to cạnh giường hiện cận cảnh vùng đang khám.
- Véo da bụng: người học tự chọn vị trí (giữa rốn và thành bụng), hướng nếp véo (dọc thân trẻ, theo cổ tay), giữ đủ một giây rồi thả; nếp da mất nhanh, chậm hay rất chậm theo ca; người học tự nhận định.
- Bàn tay người khám `mohinh/banTayKham.glb` dựng bằng Blender (mã `blender/ma/dungBanTay.py`), đủ năm ngón, gập từng đốt: véo bằng ngón cái và ngón trỏ, ấn ngón trỏ tìm phù (theo ý thầy), đỡ, chạm.
- Trẻ thiếu máu hiện da tái. Gập cổ khi khám cổ cứng.
- Đã thử bằng lệnh trên máy tính: 10 bài chạy hết với luồng mới, 100 điểm khi làm đúng; véo sai vị trí, sai hướng, chưa đủ một giây đều bị bắt. Chưa thử trong kính.
- [CHỜ DUYỆT] Lời mô tả thao tác từng dấu hiệu (ngoài véo da) viết theo tài liệu huấn luyện IMCI của WHO vì tài liệu bộ môn không tả. Thời gian mô phỏng: ấn tìm phù 3 giây, nếp da mất chậm 1,2 giây, rất chậm 3 giây, nhanh 0,2 giây. Thao tác chưa đạt lần đầu tính nửa điểm.
- Chưa thể hiện được bằng hình: mắt trũng, phỏng nước tay chân miệng, ban sởi, chấm xuất huyết, vết lõm khi phù, lòng bàn tay mở ngửa; các dấu hiệu này vẫn báo bằng chữ sau khi khám đúng vùng. Trẻ vẫn nằm đầu cao trên giường cá voi, chưa nằm thẳng như tài liệu yêu cầu khi véo da.
- 31/12/2026: bỏ chữ "nên làm" cạnh các việc khám; khung phóng to có hàng nút Gần, Xa, Xoay trái, Xoay phải, Lên, Xuống, Đặt lại. Thử bằng lệnh trên máy tính, chưa thử trong kính.
- 31/12/2026: biển logo DNC và "Bệnh viện Tiền Lâm Sàng" gắn ngay trên bảng thao tác và trên tường sau phía trên cửa sổ (biển cũ bị bảng che).
- 31/12/2026: thêm biển logo lớn trên tường trái; bảng thao tác và khung phóng to dời được bằng nút nắm của tay cầm (máy tính: phím B, K). Phần nắm kéo trong kính chưa thử được trên máy tính.
- 31/12/2026: vẽ lại áp phích bị chữ đè nhau (ngưỡng thở nhanh, dấu hiệu nguy hiểm, bảng ba màu, góc ORS, rửa tay). Áp phích thở nhanh chỉ còn đúng nội dung tài liệu bộ môn: 2 tháng đến dưới 12 tháng ≥ 50 lần/phút, 12 tháng đến 5 tuổi ≥ 40 lần/phút, đếm trong một phút; bỏ câu "khi trẻ nằm yên, không khóc, không đang bú" do Claude tự thêm. [CHỜ THẦY CHỈ RÕ] thầy báo áp phích này có lỗi kiến thức, chưa biết thầy muốn nói dòng nào.
- 31/12/2026: áp phích thở nhanh vẽ lại theo bảng thầy gửi: < 2 tháng > 60; 2-12 tháng > 50; 1-5 tuổi > 40; 6-8 tuổi > 30; > 8 tuổi > 20 lần/phút. [CHỜ DUYỆT] áp phích ghi dấu ">" theo bảng của thầy, còn bảng phân loại và lời giải thích trong ca/imci.json vẫn ghi "từ 50 (40) lần/phút trở lên" theo tài liệu HLKN2 IMCI; chưa sửa phần này, chờ thầy quyết.
- 31/12/2026: theo ý thầy, trên tường chỉ còn một biển logo DNC và tên bệnh viện (tường trái); bỏ biển nhỏ trên cửa sổ. Biển trên đầu bảng thao tác còn giữ.
- 31/12/2026: bỏ luôn biển logo trên đầu bảng thao tác theo ý thầy; trong phòng chỉ còn một biển lớn ở tường trái.

## 31/12/2026: IMCI, dựng lại thao tác khám cho nhìn rõ (`khamTre.js`)

- Bỏ dòng "làm trên trẻ" ở bảng và các câu nhắc tương tự; bảng chỉ còn mô tả thao tác.
- Mỗi việc khám có diễn hoạt riêng: hai bàn tay cử động, trẻ đáp ứng, dụng cụ hiện ra (nhiệt kế, thước MUAC, cốc và thìa), chú thích từng giai đoạn ở đầu khung phóng to. Bước "nhìn" trước đây bấm là xong, nay có góc quay lia qua vùng cần nhìn.
- Bàn tay mới `mohinh/banTayNguoi.glb` (thay `banTayKham.glb`), có da liền khối và khớp ngón.
- Khung phóng to lớn hơn, mỗi bước một góc quay (trước đây khám đầu mặt lại nhìn vào đỉnh tóc), chỉ vẽ trẻ, giường, tay và dụng cụ; trong kính vẽ cách một khung hình.
- Bài có hướng dẫn: chọn việc khám thì chiếu mẫu bằng bàn tay mờ và hiện vòng sáng ở chỗ cần khám. Bài tự làm không có mẫu và vòng sáng.
- Bấm "Bắt đầu khám" thì đưa người khám tới sát giường. Đếm nhịp thở có khung phóng to ngực bụng.
- Dấu hiệu nay nhìn thấy được: mắt trũng, chấm xuất huyết cẳng tay, máu mũi, chảy nước mũi, phỏng nước tay chân, loét miệng, lòng bàn tay (ngửa được).
- Thời gian giữ cò đổi theo diễn hoạt (3,5 đến 5 giây). Đã thử bằng lệnh: 10 bài chạy hết, 100 điểm khi làm đúng; sai vùng, thả sớm vẫn bị bắt. Chưa thử trong kính.
- [CHỜ DUYỆT] Hình dấu hiệu và cách đặt tay do Claude dựng.
- 31/12/2026, theo ý thầy: khám chỗ nào trước cũng được. Chạm vùng nào trên trẻ thì bảng hiện các việc khám ở vùng đó; các bước trong một việc làm theo thứ tự tùy ý; bỏ lỗi "Chưa đúng vùng"; bài có hướng dẫn sang phân loại được bất cứ lúc nào. Cuối bài có trang "Bảng kiểm" theo quy trình IMCI: đạt, chưa đạt ngay lần đầu, chưa đủ, chưa làm; thứ tự làm chỉ ghi lại, không tính điểm. Thang điểm giữ nguyên.

## 31/12/2026: IMCI chọn chỗ khám, niêm mạc mắt; nội soi dễ điều khiển, chỉnh camera
- IMCI: việc khám nhiều chỗ (phỏng nước, sốt xuất huyết, sởi, cổ và thóp, phù) hiện hàng nút chọn chỗ khám; chọn xong khung phóng to tới ngay chỗ đó, khám xong một chỗ thì quay lại hàng nút. Phỏng nước báo kết quả riêng từng chỗ. Chưa khám được mông vì trẻ nằm ngửa, mặc quần.
- IMCI: thêm việc `tm2` nhìn niêm mạc mắt (kéo mi dưới), đưa vào bảng kiểm của cả 10 ca. `tm1` và `tm2`: người học tự nhận định bình thường (hồng), bất thường (nhợt, rất nhợt), có hình màu đối chiếu. Nhận định sai ở bài tự làm hiện trong bảng kiểm, không trừ điểm. Phân loại thiếu máu vẫn theo lòng bàn tay như tài liệu bộ môn. [CHỜ DUYỆT] lời mô tả ba mức màu do Claude viết; chưa có ca nào rất nhợt.
- Nội soi: kiểu điều khiển "Dễ" (mặc định): bóp cò thì dụng cụ tự qua trocar, sau đó đầu dụng cụ đi cùng chiều tay trên màn hình, gần đích thì chậm lại, không ra khỏi hình, đầu đốt nằm trong vòng xanh là tính chạm mạc treo. Kiểu "Như thật" giữ cách cũ (đảo chiều quanh trocar).
- Nội soi: chỉnh camera bằng cần gạt (phải: dịch hình; trái: gần, xa, xoay ống kính 30 độ; bấm cần phải: đặt lại) hoặc bảng bên phải màn hình (chĩa rồi bóp cò, chuột bấm được). Trocar camera đặt trên rốn, tại rốn hoặc dưới rốn (cách 3 cm, số này do Claude chọn). Độ cao bàn: giữ nút bên rồi gạt cần.
- Hai lời hướng dẫn mới của kiểu Dễ và lời bước 4 chưa có giọng đọc, chỉ hiện chữ.
- Đã thử bằng lệnh và tay cầm giả lập: 10 bài IMCI 100 điểm khi làm đúng; nội soi kiểu Dễ đi hết các bước, mạc treo còn 0%. CHƯA thử trong kính.
