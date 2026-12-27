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
| `scene.js` | Cảnh 3D: phòng, tường, sàn, chổi, giọt vôi, mèo |
| `game.js` | Luồng chơi: chọn nhà, pha vôi, quét, nghiệm thu |

Các file `.js` dùng chung biến toàn cục nên phải nạp đúng thứ tự như trong `index.html`.

## Model 3D

`assets/*.glb` được dựng bằng **script Python chạy trong Blender**, không vẽ tay. Script nằm ở `blender/`.

| Model | Dựng từ | Nội dung |
| --- | --- | --- |
| `assets/props.glb` | `blender/props.py` | Ghế đẩu, dép tổ ong, chậu cây, bình gốm, khay trà, hộp quà, thùng giấy, quạt cây |
| `assets/cat.glb` | `blender/cat.py` | Mèo Mướp, bốn chân rời để game cho nó bước |
| `assets/people.glb` | `blender/people.py` | Năm chủ nhà và đứa bé, tay và đầu rời để xoay |
| `assets/room.glb` | `blender/room.py` | Chân tường, dây điện nổi, lịch bloc, đèn tuýp, xà trần |

Dựng lại toàn bộ:

```bash
blender --background --python blender/build.py
```

Hoặc từng phần: `blender --background --python blender/props.py`

Xem thử một model: `blender --background --python blender/preview.py -- assets/props.glb xem.png`

### Quy ước phải giữ

- **Trục.** Trong Blender: Z là chiều cao, `-Y` là phía người chơi nhìn vào. Xuất GLB (yup) thì Blender Z thành Y của three, Blender `-Y` thành Z của three.
- **Đơn vị mét**, khớp thẳng với toạ độ cảnh trong `scene.js`.
- **Tên node là hợp đồng với JS.** `prop_<kind>`, `who_<key>`, `cat`, `room`; bộ phận xoay được đặt tên `leg0`–`leg3`, `arm_l`, `arm_r`, `head`, `fan_blade`, `fan_head`. Blender tự thêm đuôi `.001` khi trùng tên và GLTFLoader lại bỏ dấu chấm đi, nên `assets.js` tra bằng `partOf()` chứ không so tên chính xác.
- **Không đặt gì trước bức tường đang quét.** `room.glb` chỉ được bám hai vách bên và trần.
- **Kích thước phải khớp `PROP_DIM` trong `scene.js`**, vì game lấy nó để tính giọt vôi rơi trúng đồ đạc.

Thiếu file `.glb` hay hỏng mạng thì game vẫn chạy: `scene.js` tự quay về hình ghép từ khối cơ bản như trước.

### Kiểm tra model

`blender/check_assets.js` nạp các `.glb` bằng three.js trong Node và đối chiếu tên node, trục quay, kích thước với thứ code JS trông đợi:

```bash
npm install three@0.128.0
node blender/check_assets.js assets
```
