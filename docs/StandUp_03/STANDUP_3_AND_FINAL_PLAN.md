# Gr_01 - Stand Up 3 và Final Project

Nguyen Huyen Minh Nhat và Le Tuan Huy | Cập nhật 01/12/2026

## Tiến độ từ Stand Up 2 đến Stand Up 3

Bài Stand Up 2 đã có web trend, ranking theo năm và age/sex, cùng phát hiện cyclist tăng khi tổng toàn quốc giảm. Bài tuần này cho thấy các quyết định thiết kế đã chạy trên web và được kiểm cùng với dữ liệu.

| Phần | Stand Up 2 | Stand Up 3 |
| --- | --- | --- |
| Chart | Dumbbell và heatmap ở dạng sketch. Còn cân nhắc Sankey và matrix cho Events. | Bốn chart chạy trên web. Matrix hỗ trợ so một loại sự kiện giữa nhiều road user. |
| Web | Chọn một năm để xem ranking, rồi xem profile age/sex. Nhóm đề xuất nối Compare, Events và Ages. | So hai năm trực tiếp trên dumbbell. Chọn road user trong Events rồi đọc Ages của cùng nhóm. Năm profile tách riêng với cặp năm so sánh. |
| Dữ liệu | Một workbook National và ba CSV trong KNIME. | Ba workbook và sáu CSV, đã tái tạo trong workspace sạch. Hai workbook mới cấp dữ liệu cho hai bảng Context. |

Nhóm dùng ví dụ 2019-2020 từ Stand Up 2 để minh họa các thay đổi trên. Câu hỏi xuyên suốt là **What differences does the national total hide?**

| Phần | Chart đã chọn | Câu hỏi và lý do |
| --- | --- | --- |
| Overview | Line | Tổng toàn quốc thay đổi thế nào trong 2011-2021? Đặt cặp năm đang so vào toàn bộ chuỗi và đánh dấu các mốc đổi cách ghi nhận 2012, 2017 |
| Compare | Dumbbell | Nhóm nào đi khác chiều với tổng? Hai năm dùng cùng một trục số lượt, cho thấy chiều và độ lớn chênh lệch |
| Events | Counterparty matrix | Cùng một nhóm phân loại sự kiện chiếm bao nhiêu ở các road user? Một cột dùng xuyên suốt để so nhiều nhóm |
| Ages | Age heatmap | Cơ cấu tuổi khác thế nào giữa các nhóm? Share trong mỗi nhóm là mặc định, Count vẫn có để xem số lượt |

Sankey minh họa tốt cơ cấu của một road user. Khi câu hỏi chính là so cùng một category giữa nhiều nhóm, matrix cho phép dò theo cột. Giữ sketch Sankey làm bằng chứng cân nhắc thiết kế trong Design Book. Hai workbook bổ sung cấp hai bảng Context, dùng chung cặp năm với Compare. Trong 2019-2020, Victoria giảm 1,508 lượt và Queensland tăng 286 lượt theo bang cư trú. Số lượt ghi nhận ở nhóm First Nations people tăng 434, từ 1,856 lên 2,290.

## Trạng thái và việc trước Stand Up 3

| Việc | Trạng thái | Tiêu chí xong |
| --- | --- | --- |
| Website | Bốn chart chính, hai bảng Context, chọn road user liên kết và cặp năm Compare độc lập với Profile year | Tập một lượt trên laptop trình bày, mở sẵn ảnh dự phòng |
| Đối chiếu National | 117,919 dòng gốc, 86,140 dòng Traffic. Khớp 11 tổng năm công bố và 132 cặp year/road user. Đối chiếu thêm 996 dòng Counterparty | Bốn CSV National khớp sau lượt chạy lại KNIME |
| States and Territories và First Nations | Hai nhánh KNIME đã chạy. Khớp 88 và 22 số T1, thêm 88 ô Counterparty ở T5 First Nations | Hai bảng Context đọc CSV đã đối chiếu |
| KNIME | `Gr_01_StandUp3.knwf` có 23 node đã chạy, ba file gốc và sáu CSV. Paths tương đối trong workflow data | Import file để trình bày ở lớp |
| Kiểm thử | JavaScript 9/9, EDA 9/9. Trình duyệt qua luồng chính, bàn phím, 1440/375/320 px và lỗi thiếu CSV | Nhat tự chạy lại luồng demo trên laptop trình bày |
| Bộ trình bày | Bốn slide chính, notes có vị trí trỏ và thao tác, slide 5 dự phòng | Tập khoảng 4:15. Slide 3 chốt thay đổi workflow, slide 4 chốt hai phát hiện từ Context |

Nguyen Huyen Minh Nhat nói và điều khiển demo trong suốt Stand Up 3.

## Xử lý đủ ba workbook

| Nguồn BITRE | Phần xử lý | Kiểm tra trước khi dùng |
| --- | --- | --- |
| `hospitalisation_injury_publication_sep2023.xlsx` | Sheet `raw`, lọc `Cause of injury = Traffic`, SUM `Hospitalisations`. Bốn output là annual, road user, age/sex và Counterparty | Khớp tổng năm T1 và 132 cặp year/road user. Giữ zero, Unknown và nhóm sex gốc. Cả bốn CSV do KNIME xuất đã đối chiếu với dữ liệu gốc |
| `state-and-territory-hospitalisation-injury-publication-2023.xlsx` | `raw!A2:F178`, 176 dòng Traffic. Cộng hai nửa năm theo năm và bang/vùng cư trú | Khớp 88 ô T1. Tổng Australia còn gồm nơi cư trú không ghi nhận hoặc thuộc migratory/offshore |
| `First-Nations-hospitalised-injuries-2023.xlsx` | `raw!AG2:AM178`, 176 dòng Traffic. Cộng bốn nhóm Counterparty theo năm và tình trạng First Nations ghi nhận | Khớp 22 ô T1 và 88 ô T5. Đọc các giá trị `n.p.` ở những block khác đúng như đã công bố. Tổng Australia gồm cả tình trạng chưa ghi rõ |
| Data Dictionary PDF | Tra tên biến và định nghĩa cùng metadata của từng workbook | Ghi URL, phiên bản và ghi chú nguồn trong Method và Design Book |

Hai workbook bổ sung có 11 tổng Australia trong T1 khớp National. Các bảng phụ dùng phạm vi ghi nhận riêng. Lượt Reset All và Execute All của KNIME 5.12.0 tái tạo sáu CSV. Bản export giữ cả ba workbook gốc, các output và trạng thái EXECUTED. Workflow đã được import, chạy lại và đối chiếu đủ sáu CSV trong workspace sạch. Xem kết quả đối chiếu trong `data/processed/verification.json` và `context_verification.json`.

## Luồng trình bày

| Mốc tập | Màn hình | Việc cần làm |
| --- | --- | --- |
| 0:00-0:40 | Slide 1 | Đối chiếu ba thay đổi về chart, web và dữ liệu |
| 0:40-1:00 | Slide 2 | Dùng phát hiện cyclist từ tuần trước để dẫn vào demo |
| 1:00-2:35 | Web live | Overview → Compare → Events → Ages → Context. Đổi sang Car passenger trong Events để cho thấy Ages đi theo |
| 2:35-3:20 | Slide 3 | Chỉ CSV Counterparty mới, hai nhánh bổ sung và kết quả chạy lại KNIME |
| 3:20-4:15 | Slide 4 | Chỉ số 2019-2020 của Victoria, Queensland và nhóm First Nations people |
| Dự phòng / Q&A | Slide 5 và ảnh | Events matrix bản chạy thật, mẫu số theo row. Dùng `compare_live.png` và `ages_live.png` nếu trình duyệt gặp trục trặc |

## Week 13 - thứ tự đến Final Project Presentation

1. **Chốt bản dữ liệu.** Ba workbook và sáu CSV đã đối chiếu. Trước Final, chạy lại workflow nếu cập nhật data và giữ PDF, web, CSV cùng phiên bản.
2. **Thử với người xem.** Giao ba task: tìm nhóm tăng khi tổng giảm, đọc mẫu số Events, đổi road user rồi đọc tuổi. Ghi đúng/sai, điểm vướng và sửa một bước có bằng chứng trước/sau. Rà keyboard, màn hình hẹp, labels và dữ liệu thiếu.
3. **Đóng gói bản nộp.** Hoàn chỉnh Sections 1-5 của Design Book, nguồn và AI declaration theo thực tế. So PDF, KNIME và web từng con số, kiểm link web trên máy khác, khóa commit của bản nộp. Kiểm lịch và format final trên Canvas.
4. **Viết final talk sau khi khóa web.** Mở bằng chênh lệch 2019-2020, demo một lượt, giải thích ba nguồn và một thay đổi sau usability test. Chia đoạn theo phần trực tiếp làm của hai người và canh giờ theo format final.

## Nguồn

- [BITRE Hospitalised Injury](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury) và Data Dictionary trong repo.
- [Bản Stand Up 2 ở GitHub](https://github.com/lucianle1024/COS30045/tree/7b31a66fc4a8d552c102d92c0ec936c9e86c96b5).
- [Project Stand-up 2/3](https://chatgpt.com/library?file_id=libfile_ced6c5ef127c8191a795667b10a7a989&account_id=personal) và [Project Design Book and Website](https://chatgpt.com/library?file_id=libfile_65b3bf9e79c48191a8a9053d3c5ff50e&account_id=personal).
