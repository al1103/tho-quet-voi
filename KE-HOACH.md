# Kế hoạch lên game lớn

Ý chính: từ "quét 5 bức tường" thành **đời một người thợ quét vôi**, đi từ thợ phụ lên chủ thầu.

## Đợt 1 — Có đường đi dài
- Bản đồ khu phố thay cho danh sách nhà: Xóm trọ → Phố cổ → Chung cư cũ → Biệt thự → Đình làng.
- Từ 5 nhà lên khoảng 20 nhà. Mỗi khu mở bằng số sao.
- Cấp nghề: Thợ phụ → Thợ chính → Thợ cả → Cai thầu.
- Thành tích và cuốn album ảnh "trước / sau" của từng nhà đã làm.

## Đợt 2 — Đồ nghề và tiền có chỗ tiêu
- Đồ nghề nâng cấp nhiều bậc: chổi đót → chổi lông → con lăn → máy phun.
- Pha màu theo ý chủ nhà.
- Sửa sang quán / kho đồ nghề của mình bằng tiền kiếm được.

## Đợt 3 — Mỗi khu một trò mới
- Phố cổ: tường ngoài trời, mưa bất chợt.
- Chung cư: trần nhà và cầu thang, phải bắc thang.
- Biệt thự: kẻ chỉ, in hoa văn.
- Đình làng: phục chế, không được làm mất hoa văn cũ (màn trùm).

## Đợt 4 — Giữ chân người chơi
- Việc gấp mỗi ngày, khách quen quay lại, chuyện của từng chủ nhà.
- Cài được như ứng dụng trên điện thoại, chơi không cần mạng.

## Việc kỹ thuật phải làm trước đợt 1
`game.js` đang chứa cả dữ liệu nhà, độ khó và luồng chơi. Tách dữ liệu nhà sang `jobs.js`
để thêm nhà mới không đụng luật chơi, và để nhiều người (hoặc agent) làm song song.
