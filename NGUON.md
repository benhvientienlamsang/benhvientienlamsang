# Nguồn tài nguyên và giấy phép

| Tài nguyên | Dùng cho | Nguồn | Giấy phép |
|---|---|---|---|
| MakeHuman system assets (hình thể, da young_asian_female, mắt, mày, mi, răng, lưỡi, tóc short02, long01, ponytail01, quần áo female_casualsuit01, giày shoes01) | `mohinh/beBonTuoi.glb`, `mohinh/meThu.glb`, `mohinh/sanPhu.glb`, `mohinh/chiGai.glb` | files.makehumancommunity.org/asset_packs/makehuman_system_assets | CC0 |
| three.js r184: GLTFLoader.js, SkeletonUtils.js | nạp mô hình GLB | github.com/mrdoob/three.js | MIT |
| three.js r184: KTX2Loader.js (đã bỏ phần Zstandard), WorkerPool.js, ColorSpaces.js | nạp ảnh nén | github.com/mrdoob/three.js | MIT |
| ktx-parse, meshopt_decoder | đọc KTX2, giải nén lưới | github.com/donmccurdy/KTX-Parse, github.com/zeux/meshoptimizer | MIT |
| Basis Universal (`lib/basis/`) | giải mã ảnh KTX2 | github.com/BinomialLLC/basis_universal | Apache 2.0, ngoại lệ đã được Dr Huy duyệt |
| Poly Haven "Hospital Room" (HDRI) | ánh sáng môi trường `mohinh/moiTruong.bin` | polyhaven.com/a/hospital_room | CC0 |
| Poly Haven "Rough Linen" | vân vải nệm, gối `mohinh/vaiNen.ktx2` | polyhaven.com/a/rough_linen | CC0 |

Tự làm bằng mã: các dấu hiệu hô hấp và gắng sức, mặt nạ màu da `mohinh/matNaDa.ktx2`, vân da `mohinh/daMin.ktx2`, lọn tóc, toàn bộ dụng cụ, âm thanh hô hấp (`amThanhBe.js`, không dùng tệp thu âm).
Nét mặt (nhắm mắt, há miệng, khóc, cánh mũi): dịch chuyển có sẵn trong MPFB, tài nguyên CC0.
Tự làm: texture quần và nhãn của bé, màu mắt, màu áo quần và nhãn của mẹ, các dạng thở, tư thế.
Mọi nhân vật dựng từ thông số, hoàn toàn hư cấu, không dùng ảnh người thật.
Công cụ dựng (không đi kèm app): Blender và MPFB (GPL), MCP for Blender, glTF Transform (MIT), ktx2-encoder (MIT).
Nệm, chăn, gối và bóng đổ trong phòng: tự dựng và nung bằng Blender.
Sản phụ và chị gái: tự làm áo bệnh viện, nhãn, vòng tay, dụng cụ, bọt mép, mặt nạ màu da `mohinh/matNaSp.ktx2`, tư thế, cử động co giật, màu áo chị gái. Nệm giường Sản dựng bằng mã (`giuongSan.js`).
Người bệnh nam (bài kim luồn): dựng bằng MPFB, da `young_asian_male`, tóc `short01`, lông mày, lông mi, răng, lưỡi, mắt từ gói tài nguyên MakeHuman (CC0). Tự làm: bộ pyjama kẻ sọc, nhãn, vòng tay, nét mặt đau và lo sợ, tư thế. Dụng cụ, phòng, giường trong `kimLuon.js` và `kimLuonDo.js` tự dựng bằng mã.
Giọng đọc bài truyền máu và các câu nhắc thêm (`audio/truyenmau.*`): cùng Piper vi_VN vais1000 (dữ liệu VAIS-1000, CC BY 4.0), tạo ngày 30/12/2026.
Giọng đọc bài nội soi (`audio/noisoi.*`): cùng Piper vi_VN vais1000 (dữ liệu VAIS-1000, CC BY 4.0), tạo ngày 30/12/2026.
Giọng đọc bài kim luồn: Piper vi_VN vais1000 (dữ liệu VAIS-1000, CC BY 4.0), chạy trên máy; giọng người bệnh là cùng giọng đã hạ cao độ.
Ảnh nền màn hình đầu `img/nenCua.webp`: do thầy Trần Quốc Huy cung cấp ngày 30/12/2026; nguồn gốc và giấy phép CHỜ thầy xác nhận.
Trình tự buộc nút bằng dụng cụ: Boston University School of Medicine, Instrument Tie (bumc.bu.edu/surgery/training/technical-training/instrument-tie) và University of Bristol, Clinical Skills: Instrument Tie. Cách cầm bơm tiêm, giá đỡ khi lấy máu: Indian Hills Community College MLT112, unit 3 procedure; Greiner Bio-One, Blood Collection Manual.
Giọng đọc `audio/thaotac.*`: cùng Piper vi_VN vais1000, tạo ngày 30/12/2026.
Nhà thuốc: phòng `mohinh/nhaThuoc.glb` tự dựng bằng Blender (không dùng tài nguyên ngoài). Dữ liệu toa `ca/toaNhi.json` do ThS. BSNT. Trần Quốc Huy soạn, nguồn chuyên môn ghi trong trường `nguon` của từng toa. Giọng người nhà `audio/nhathuoc.*`: Piper vi_VN vais1000 (CC BY 4.0), tạo ngày 30/12/2026. Người nhà dùng lại `mohinh/meThu.glb`.
Nhãn hộp thuốc và biển khu trong `mohinh/nhaThuoc.glb`: tự vẽ bằng Pillow (phông Segoe UI của Windows, chỉ dùng để vẽ ảnh, không kèm tệp phông). Hộp chỉ ghi hoạt chất và dạng bào chế, không ghi tên hãng.
Thông tin thuốc trong `ca/thuocThongTin.json`: tóm tắt bằng lời riêng theo chuyên luận Dược thư Quốc gia Việt Nam 2022 (Bộ Y tế, lần xuất bản thứ ba, Quyết định 3445/QĐ-BYT ngày 23/12/2022), tra ngày 30/12/2026 qua bản đăng lại tại trungtamthuoc.com/hoat-chat. Không chép nguyên văn. Tên chuyên luận ghi trong trường `nguon` của từng thuốc.
Phòng khám IMCI: phòng `mohinh/phongImci.glb` tự dựng bằng Blender, bố cục theo ảnh mẫu phòng khám Nhi do ThS. BSNT. Trần Quốc Huy cung cấp (ảnh này cũng dùng làm ảnh thẻ `img/bai/imci.webp`). Tranh tường, áp phích, mặt đồng hồ, thước đo, sổ tiêm chủng tự vẽ bằng Pillow (phông Segoe UI của Windows, chỉ dùng để vẽ ảnh). Bảng phân loại và xử trí trong `ca/imci.json` lấy từ tài liệu "HLKN2 - IMCI - BM Nhi - DNC" của Bộ môn Nhi; mười ca bệnh là hư cấu. Giọng người mẹ `audio/imci.*`: Piper vi_VN vais1000 (CC BY 4.0), tạo ngày 31/12/2026. Trẻ và mẹ dùng lại `beBonTuoi.js` và `mohinh/meThu.glb`; `mohinh/aoMeTron.jpg`, `mohinh/quanBeTron.jpg` là vải của hai nhân vật này đã bỏ nhãn.
Bàn tay người khám `mohinh/banTayNguoi.glb`: trích từ bàn tay phải của `mohinh/meThu.glb` (MakeHuman, CC0), dựng lại khớp ngón, đổi thành găng và ống tay áo. Cách véo da theo tài liệu HLKN2 IMCI của Bộ môn Nhi; cách làm các dấu hiệu khác theo tài liệu huấn luyện IMCI của WHO, chờ duyệt.
