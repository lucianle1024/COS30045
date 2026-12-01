# Stand Up 3 - Gr_01

| Cần làm | Mở ở đâu |
| --- | --- |
| Xem bản web | Chạy `py -m http.server 8000 --directory web` từ thư mục repo, rồi mở [localhost:8000](http://localhost:8000/) |
| Tập nói | [Notes theo slide và thao tác](Gr_01_StandUp3_Notes.md) và [slide đã cập nhật](https://chatgpt.com/space/page_276b338367f481919915c19834769dad) |
| Kiểm dữ liệu | [Gr_01_StandUp3.knwf](../../knime/Gr_01_StandUp3.knwf), [kiểm tra National](../../data/processed/verification.json) và [kiểm tra hai workbook mới](../../data/processed/context_verification.json) |
| Xem tiến độ và việc trước Final | [Kế hoạch Stand Up 3 và Final](STANDUP_3_AND_FINAL_PLAN.md) |
| Rà Design Book | [Draft Markdown](../design_book/Gr_01_StandUp3_Draft.md) và [PDF](../design_book/Gr_01_StandUp3_Design_Book.pdf) |

## Demo trên laptop

Nhat tự nói và bấm demo, khoảng 4:15 theo notes. Slide 1 đối chiếu với Stand Up 2. Slide 2 dẫn vào web. Slide 3 chỉ phần mới trong KNIME. Slide 4 chốt số liệu từ hai workbook bổ sung.

1. Mở web qua HTTP, bấm **Reset view**. Kiểm Compare đang 2019/2020, Profile year 2021, Pedal cyclist và Ages ở Share.
2. Chỉ mốc 2019 và 2020 ở **Overview**. Ở **Compare**, tìm **+1,030** cho Pedal cyclist. Chỉ **45.4%** Non-collision trong **Events** rồi bấm **Car passenger**.
3. Sang **Ages**. Kiểm xem Car passenger đang được chọn và chỉ ô **17-25 = 26.8%**.
4. Mở **Context**, chỉ hai bảng rồi về slide 3. Dùng slide 5 và ảnh trong [evidence/](evidence/) khi cần dự phòng.

## Kiểm KNIME

Bản export đã import và chạy lại được trong workspace sạch.

1. Import `Gr_01_StandUp3.knwf` vào KNIME Analytics Platform 5.12.0. Mở ba **Excel Reader** và kiểm Source trỏ vào `knime://knime.workflow/data/`. Bản export chứa cả ba XLSX và sáu CSV.
2. Kiểm ba nhánh: National dùng `raw`, States and Territories dùng `raw!A2:F178`, First Nations dùng `raw!AG2:AM178`. Hai vùng hẹp lấy header ở dòng 2. Ba nhánh giữ Traffic và cộng số hospitalisations theo nhóm tương ứng.
3. Nếu cần tái tạo, chọn **Reset all → Execute all → Save**. Khi export để giữ kết quả, bỏ chọn **Reset Workflow(s) before export**. CSV Writer lưu vào `data/processed` bên trong workflow.
4. Kiểm output sau chạy theo bảng dưới. So sánh theo khóa và số đếm. Thứ tự dòng, dấu ngoặc kép và kiểu xuống dòng có thể khác giữa các CSV.

| Nguồn | Số dòng đầu ra và cách so |
| --- | --- |
| National | 11 annual, 132 year/road user, 1,683 age/sex, 996 Counterparty. Khớp 11 số T1 và 132 tổng nhóm |
| States and Territories | 88 dòng theo năm và bang/vùng cư trú, khớp 88 ô T1 |
| First Nations | 22 dòng theo năm và tình trạng được ghi nhận, khớp 22 ô T1. Đối chiếu thêm 88 ô Counterparty trong T5 từ raw |

## Kiểm từ repo

```bat
py tools\verify_data.py
py tools\verify_context.py
npm test
py -m unittest discover -s tools -p test_explore_data.py
git diff --check
```

Để so cả CSV từ lượt chạy KNIME riêng, thêm `--knime-output "đường dẫn tới workflow\data\processed"` vào hai lệnh Python đầu.

## Trước Final

Xem thứ tự công việc trong [kế hoạch](STANDUP_3_AND_FINAL_PLAN.md). Nộp PPTX, Design Book PDF và KNIME dưới dạng file riêng theo hướng dẫn Canvas.
