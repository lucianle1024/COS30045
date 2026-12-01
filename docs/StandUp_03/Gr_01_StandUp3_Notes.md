# Gr_01 - Stand Up 3 - Beyond the Total

**Nguyen Huyen Minh Nhat** trình bày và bấm demo từ đầu đến cuối. Tập khoảng **4 phút 15 giây**, gồm một lượt demo web. Bài chính dùng slide 1-4, slide 5 để dự phòng.

1. Mở slide 1 và mở [web demo](http://localhost:8000/) ở tab riêng. Chạy `py -m http.server 8000 --directory web` từ thư mục repo nếu cần.
2. Bấm **Reset view** trên web. Kiểm **Compare 2019-2020**, **Profile year 2021**, **Pedal cyclist** và **Share** ở Ages.

## 0:00-0:40 | Slide 1 - What changed since Stand Up 2?

| Chỉ hoặc bấm ở đâu | Nói bằng tiếng Anh |
| --- | --- |
| Chỉ từng hàng **Charts**, **Website**, **Data** từ cột Stand Up 2 sang cột Stand Up 3. | Hi, I am Nhat. Last week we showed a national trend and a ranking for one year, and sketched ways to explore the differences. This week we put the dumbbell, Events matrix and age heatmap on the website. A road-user selection now carries through to the Events and Ages views. On the data side, KNIME now reads three workbooks and exports six CSVs. |

## 0:40-1:00 | Slide 2 - One live walkthrough, four charts

| Chỉ hoặc bấm ở đâu | Nói bằng tiếng Anh |
| --- | --- |
| Chỉ dòng **2019-2020 example from Stand Up 2** và các hàng **Compare**, **Events**, **Ages**. Chuyển sang tab web. | Last week we found that the national total fell by 4.8 percent from 2019 to 2020 while pedal cyclist hospitalisations rose by 14.1 percent. I'll use that example to show how the new views work together. |

## 1:00-2:35 | Web live

| Chỉ hoặc bấm ở đâu | Nói bằng tiếng Anh |
| --- | --- |
| Ở **Overview**, chỉ 2019 và 2020 trên line. Bấm **Compare**, chỉ hai điểm và **+1,030** ở hàng **Pedal cyclist**. Trỏ **Profile year 2021**. | Here's the national trend. In Compare, the two dots show both years on the same scale. Pedal cyclist hospitalisations rose by 1,030. I'll keep those two years and open the 2021 profile. |
| Bấm **Events**. Chỉ hàng **Pedal cyclist**, cột **Non-collision** và caption **45.4%**. | We chose the matrix for Events because each column lines up the same event category across road users. For pedal cyclists, the non-collision share is 45.4 percent, or 3,705 of 8,163 hospitalisations. |
| Bấm hàng **Car passenger** trong Events, rồi **Ages**. Chỉ hàng được chọn và ô **17-25 = 26.8%**. | When I select Car passenger in Events, Ages follows that selection. For car passengers in 2021, the 17 to 25 group accounts for 26.8 percent. |
| Bấm **Context** và chỉ tên hai bảng. Quay lại deck ở slide 3. | The new Context section uses the same comparison years. These two tables come from the two additional workbooks. |

## 2:35-3:20 | Slide 3 - What changed in KNIME

| Chỉ hoặc bấm ở đâu | Nói bằng tiếng Anh |
| --- | --- |
| Chỉ **3 to 4 CSVs** và dòng **Counterparty** ở bên trái. Chỉ hai workbook bên phải và mũi tên đến **Context tables**. | We added a Counterparty export to the National branch. It groups the records by year and road user and gives the Events matrix its counts. Two new branches read the States and Territories and First Nations workbooks. Each writes one CSV for Context. |
| Chỉ dòng **Reset All + Execute All** rồi trỏ tên file KNIME. | We reset and ran KNIME in a clean workspace, reproduced all six CSVs and checked them against the source data. The workflow includes all three original workbooks. |

## 3:20-4:15 | Slide 4 - What the new workbooks reveal

| Chỉ hoặc bấm ở đâu | Nói bằng tiếng Anh |
| --- | --- |
| Chỉ cột **Change** của **Victoria** và **Queensland**, rồi dòng **By residence**. | The first new workbook lets us compare states by residence. From 2019 to 2020, Victoria recorded 1,508 fewer hospitalisations and Queensland recorded 286 more. The national decline we saw last week contains both directions. |
| Chỉ hàng **First Nations people** từ 2019 sang 2020. Chốt tại slide 4. | The second workbook adds First Nations status. In the First Nations group, recorded hospitalisations rose from 1,856 to 2,290. That is 434 more. The two new views let us show which groups changed in different directions over the same two years. |

## Dự phòng và Q&A

- **Vì sao chọn matrix?** Mỗi cột giữ cùng một category nên có thể so giữa các road user. Trên slide 5, chỉ ô **45.4%** ở hàng Pedal cyclist. Mẫu số là tổng **8,163** lượt của nhóm đó trong năm 2021.
- **Hai nguồn mới tính gì?** Bảng bang và vùng lãnh thổ nhóm theo nơi cư trú. Bảng First Nations nhóm theo tình trạng được ghi nhận. Các số ở slide 4 là lượt nhập viện.
- **Web trục trặc?** Dùng slide 5 cho Events, cùng ảnh [Compare](evidence/compare_live.png) và [Ages](evidence/ages_live.png) để chỉ thao tác.
