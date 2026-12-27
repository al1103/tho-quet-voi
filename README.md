# Thợ quét vôi

Game 3D mô phỏng nghề quét vôi tường, chơi trên trình duyệt bằng một ngón tay hoặc chuột. HTML và JavaScript thuần, dùng three.js r128, không cần build.

## Chạy

```bash
python3 -m http.server 8000
```

Rồi mở http://localhost:8000. Cần có mạng để tải three.js và phông chữ từ CDN.

## Các file

| File | Nội dung |
| --- | --- |
| `index.html` | Trang, CSS và các màn hình giao diện |
| `sim.js` | Vật lý lớp vôi trên tường: ướt, khô, chảy, nứt, bong |
| `people.js` | Chủ nhà: hình vẽ, giọng điệu, lời kèo nhèo |
| `ui.js` | Chất liệu và hình minh hoạ giao diện |
| `assets.js` | Nạp model `.glb` dựng từ Blender, tra tìm bộ phận |
| `cheer.js` | Ăn mừng theo mốc độ phủ, thưởng tiền trà; nhà đầu tiên không đuổi người mới |
| `walls.js` | Chi tiết tường: vữa bong, lòi gạch, vết thấm, nứt, vách bên, đồ gá trên cửa |
| `scene.js` | Cảnh 3D: phòng, tường, sàn, chổi, giọt vôi, mèo |
| `game.js` | Luồng chơi: chọn nhà, pha vôi, quét, nghiệm thu |
| `career.js` | Đường đời người thợ: mở khu phố theo tổng sao (`NEED`), cấp nghề (`RANKS`), thành tích (`ACH`) |
| `tutorial.js` | Hướng dẫn từng bước ở màn đầu (lưu `S.tut` khi học xong hoặc bỏ qua) và bảng đồ nghề mở bằng nút `?` |
| `teabreak.js` | Nghỉ trà đá: quán nước vỉa hè, chạm ly để uống, xem tường khô; khô rồi còn ngồi thì chủ nhà nhắc rồi la (nhà đầu chỉ nhắc nhẹ) |

Các file `.js` dùng chung biến toàn cục nên phải nạp đúng thứ tự như trong `index.html`.

## Màn hình

Chạy được trên điện thoại (dọc và ngang), máy tính bảng và máy tính, không màn nào phải cuộn. Màn ngang thấp thì thông tin dạt sang trái, đồ nghề sang phải để tường ăn hết chiều cao. Bảng nào cao quá màn hình thì `fit()` trong `game.js` tự co lại.

## Model 3D

`assets/*.glb` được dựng bằng **script Python chạy trong Blender**, không vẽ tay. Script nằm ở `blender/`.

| Model | Dựng từ | Nội dung |
| --- | --- | --- |
| `assets/props.glb` | `blender/props.py` | Ghế đẩu, dép tổ ong, chậu cây, bình gốm, khay trà, hộp quà, thùng giấy, quạt cây |
| `assets/cat.glb` | `blender/cat.py` | Mèo Mướp, bốn chân rời để game cho nó bước |
| `assets/people.glb` | `blender/people.py` | Năm chủ nhà và cu Tí theo đúng hình 2D, có khuỷu tay, chân, lông mày và miệng đổi được |
| `assets/room.glb` | `blender/room.py` | Bàn thờ, cầu dao, chổi, nón lá, liễn đỏ, quạt treo, ảnh gia đình, chân tường, đèn tuýp |
| `assets/tea.glb` | `blender/tea.py` | Quán trà đá vỉa hè: thợ ngồi ghế nhựa, cô bán nước, ấm, con Vàng, xe máy, dãy nhà ống |

Dựng lại toàn bộ:

```bash
blender --background --python blender/build.py
```

Hoặc từng phần: `blender --background --python blender/props.py`

Xem thử một model: `blender --background --python blender/preview.py -- assets/props.glb xem.png`

### Quy ước phải giữ

- **Trục.** Trong Blender: Z là chiều cao, `-Y` là phía người chơi nhìn vào. Xuất GLB (yup) thì Blender Z thành Y của three, Blender `-Y` thành Z của three.
- **Nhân vật được tô và viền kiểu hoạt hình** lúc nạp (`toonify` trong `assets.js`). Vật liệu tên `nl_*` không bị viền, `skin_*` được pha đỏ khi chủ nhà nổi điên.
- **Đơn vị mét**, khớp thẳng với toạ độ cảnh trong `scene.js`.
- **Tên node là hợp đồng với JS.** `prop_<kind>`, `who_<key>`, `cat`, `room`; bộ phận xoay được đặt tên `leg0`–`leg3`, `head`, `arm_l`/`fore_l`, `leg_l`, `brow_l`, `mouth_smile`/`frown`/`open` (và bên `_r`), `fan_blade`, `fan_head`. Blender tự thêm đuôi `.001` khi trùng tên và GLTFLoader lại bỏ dấu chấm đi, nên `assets.js` tra bằng `partOf()` chứ không so tên chính xác.
- **Không đặt gì trước bức tường đang quét.** `room.glb` chỉ được bám hai vách bên và trần.
- **Kích thước phải khớp `PROP_DIM` trong `scene.js`**, vì game lấy nó để tính giọt vôi rơi trúng đồ đạc.

Thiếu file `.glb` hay hỏng mạng thì game vẫn chạy: `scene.js` tự quay về hình ghép từ khối cơ bản như trước.

### Kiểm tra model

`blender/check_assets.js` nạp các `.glb` bằng three.js trong Node và đối chiếu tên node, trục quay, kích thước với thứ code JS trông đợi:

```bash
npm install three@0.128.0
node blender/check_assets.js assets
```

## Độ khó

Chỉnh ở bảng `EASE` đầu `game.js`, mỗi nhà một dòng:

- `sim`: `cap` một lần nhúng quét được bao xa, `rich` vôi che khoẻ cỡ nào, `half` nửa bề rộng chổi,
  `dipMax` nhúng đầy tối đa, `quick` vung tay nhanh cỡ nào vôi vẫn ăn.
- `forgive`: bao nhiêu phần lỗi bị tính vào điểm (1 là tính đủ).
- `hurt`: chủ nhà mất kiên nhẫn nhanh cỡ nào.
- `nag`: số giây tối thiểu giữa hai lần càu nhàu lỗi vặt, 0 là không càu nhàu.

Nhà cô Bảy là màn làm quen: quét một lớp đã được 2 sao, hai lớp là 3 sao.
