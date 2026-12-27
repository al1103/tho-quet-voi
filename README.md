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
| `scene.js` | Cảnh 3D: phòng, tường, sàn, chổi, giọt vôi, mèo |
| `game.js` | Luồng chơi: chọn nhà, pha vôi, quét, nghiệm thu |

Các file `.js` dùng chung biến toàn cục nên phải nạp đúng thứ tự như trong `index.html`.
