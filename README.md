# ÔN TẬP YCT

Web ôn tập tiếng Trung cho học sinh nhỏ tuổi theo giáo trình 《YCT标准教程 1–6》.
Học sinh tự làm, web tự chấm và cộng sao. Giáo viên thêm bài mới bằng cách
thêm một file JSON, không phải sửa code.

## Cấu trúc

```
index.html              trang duy nhất, tự điều hướng bằng #/yct1/bai1
assets/style.css        giao diện
assets/app.js           bộ máy sinh hoạt động từ dữ liệu bài
assets/games.js         ba trò chơi dùng chung cho mọi bài
assets/games.css        giao diện trò chơi
assets/pinyin.js        trang Bảng pinyin (#/pinyin): thanh mẫu, vận mẫu, ghép âm
assets/pinyin.css       giao diện Bảng pinyin
assets/img/             hình trò chơi (cá, rong, gấu trúc, thỏ — gói CC0 của Kenney,
                        xem assets/img/NGUON-HINH.txt)
data/manifest.json      danh sách 6 cấp và các bài đã có
data/_mau-bai-moi.json  khung mẫu để chép khi soạn bài mới
data/yct1/bai1.json     nội dung bài 1 của YCT1
data/yct2/bai1.json     nội dung bài 1 của YCT2 (11 bài, sinh bằng cong-cu/dung-yct2.py)
data/pinyin.json        bảng ghép âm (397 âm tiết), dựng bằng cong-cu/dung-bang-pinyin.py
```

## Chạy web

Trang đọc dữ liệu bài bằng `fetch`, nên phải mở qua một đường link web, không
mở bằng cách bấm đúp vào file.

- **Cách dùng chính:** bật GitHub Pages cho repo (Settings → Pages → Deploy from
  branch → `main` / root). Link sẽ dạng `https://<tên-tài-khoản>.github.io/ON-TAP-YCT/`.
  Gửi link này cho phụ huynh.
- **Xem thử trên máy:** mở Terminal tại thư mục repo, chạy `python3 -m http.server 8000`
  rồi vào `http://localhost:8000`.

## Thêm một bài mới

1. Chép `data/_mau-bai-moi.json` thành `data/yct1/bai2.json` (đúng cấp, đúng số bài).
2. Điền nội dung bài. Các mục đều không bắt buộc — có mục nào thì web sinh ra
   hoạt động tương ứng cho mục đó:

   | Mục trong JSON | Hoạt động sinh ra |
   |---|---|
   | `words`, `phrases` | Thẻ từ vựng · Chữ Hán → nghĩa · Nghĩa → chữ Hán |
   | `sentences` | Xếp câu (và góp vào phần Nghe) |
   | `talk` | Con sẽ nói gì? |
   | `numbers` | Số đếm |
   | `song` | Đọc / hát theo |
   | `games` | Trò chơi: Gấu trúc câu cá · Đường đua rừng trúc · Ai trốn sau bụi trúc? |

3. Thêm một dòng vào `data/manifest.json`, trong `lessons` của cấp tương ứng:

```json
{ "id": "bai2", "no": 2, "title": "我是中国人", "sub": "Quốc tịch · giới thiệu" }
```

4. Commit và push. Bài mới hiện ra ngay, không cần sửa gì khác.

### Ghi chú về các trường

- `tok` trong `sentences` là các thẻ chữ để học sinh xếp câu. Bỏ trống thì web
  tự tách từng chữ một.
- `talk`: `right` là đáp án đúng, `also` là các đáp án khác cũng được chấp nhận,
  `note` là lời giải thích hiện sau khi trả lời.
  Ví dụ: chào cô giáo thì `right` là `老师好！`, `also` là `["您好！"]`.
- `pinyin`: thêm phiên âm cho các chữ mới của bài, dạng `{"中":"zhōng"}`.
  Phiên âm này hiện phía trên chữ Hán khi bật nút *Hiện phiên âm*.
- `audio`: không bắt buộc. Nếu máy học sinh có giọng đọc tiếng Trung thì web
  dùng giọng đó. Muốn chắc chắn luôn có tiếng, nhúng thêm file mp3 đã mã hoá
  base64 theo dạng `{"你好":"<base64>"}`.

### Trò chơi (mục `games`)

Mỗi bài có ba trò chơi, đều lấy nội dung từ mục `games` của chính bài đó:

- **Gấu trúc câu cá** — nghe (hoặc xem nghĩa) rồi bấm đúng con cá mang chữ.
- **Đường đua rừng trúc** — điền từ còn thiếu / chọn chữ theo nghĩa; đúng thì tiến
  1 bước. Chơi 1 bạn (đua với bạn Thỏ) hoặc 2 đội thay phiên trên màn hình lớp.
- **Ai trốn sau bụi trúc?** — nhớ 6 thẻ từ, một thẻ trốn mất, nói to rồi chọn chữ.

```json
"games": {
  "pool":  [ { "h": "老师", "p": "lǎo shī", "v": "thầy giáo, cô giáo", "e": "👩‍🏫" } ],
  "cloze": [ { "q": "老师＿＿！", "a": "好", "o": ["见", "再", "你"], "v": "Chào thầy/cô!" } ]
}
```

- `pool`: các từ đem ra chơi. `e` là hình minh hoạ (emoji), có thể bỏ trống.
  Nên bám đúng bảng từ của bài trong sách; cần ít nhất 4 từ (5 từ mới có trò thứ ba).
- `cloze`: câu điền từ cho đường đua. `q` có đúng một chỗ trống `＿＿`, `a` là đáp
  án, `o` là 3 lựa chọn sai, `v` là nghĩa tiếng Việt. Có thể thêm `hint` (hình gợi
  ý, dùng khi nhiều từ cùng điền được, ví dụ 🐟 cho 这儿有很多小＿＿。) và `say`
  (đoạn đọc lên sau khi trả lời, mặc định là cả câu).
  Ba lựa chọn sai phải sai hẳn: tránh từ nào điền vào cũng thành câu đúng.
- Bài chưa có mục `games` thì trò chơi tự lấy từ `words` + `phrases`, và đường đua
  chỉ hỏi dạng “Từ nào có nghĩa là…”.

## Bài đã có

- **YCT1 — Bài 1: 你好！** — 你 好 老 师 再 见 · 老师 你好 您好 再见 ·
  các câu 你好！老师好！您好！再见！你好吗？我很好，再见。· số 一–十 · bài hát 你好.
- **YCT1 — Bài 2–11** — xem `data/manifest.json`. Cả 11 bài đều đã có mục `games`,
  từ trong `pool` đối chiếu theo bảng từ cuối sách 《YCT标准教程1》.

- **YCT2 — Bài 1–11** — soạn theo 《YCT标准教程2》 (bài 12 trong sách là bài ôn tập,
  không làm riêng). Mỗi bài: bảng từ mục *Let's learn* (kể cả từ có dấu *), cụm từ ví dụ
  của bảng từ, câu ở *Let's read*, bài hát ở *Let's chant / Let's sing*, 5–6 tình huống
  *Con sẽ nói gì?*, trò chơi với `pool` = bảng từ của bài và 7–9 câu điền từ. Bài 6 có
  thêm Số đếm tiền (一块 … 一百块), bài 11 có Số đếm với 零 (六零七…).
  Dữ liệu nằm trong `cong-cu/dung-yct2.py`; sửa ở đó rồi chạy
  `python3 cong-cu/dung-yct2.py` để sinh lại 11 file JSON và cập nhật manifest
  (script tự kiểm chỗ trống, đáp án, lựa chọn, số âm tiết pinyin).

## Bảng pinyin (#/pinyin)

Nút **🔤 Bảng pinyin** ở trang chủ, dùng chung cho mọi cấp. Có 3 phần:

- **Thanh mẫu 声母** — 21 thanh mẫu + y, w, xếp theo vị trí phát âm, kèm âm đọc
  (b đọc bō…) và gợi ý ngắn cho học sinh Việt. Nút “Ghép” mở bảng ghép của thanh mẫu đó.
- **Vận mẫu 韵母** — 24 vận mẫu (6 đơn, 9 kép, 9 mũi) và 16 âm tiết đọc nguyên
  整体认读音节. Bấm vào để nghe 4 thanh.
- **Ghép âm 拼音表** — xem theo từng thanh mẫu hoặc cả bảng (thanh mẫu × vận mẫu,
  ô trống là không ghép được). Bấm âm tiết để nghe 4 thanh.

Giọng đọc là giọng máy zh-CN. Máy đọc chữ Hán chứ không đọc chữ pinyin, nên mỗi
âm tiết + thanh có một chữ Hán thông dụng đọc đúng âm đó (妈 mā, 麻 má…). Thanh nào
không có chữ thông dụng thì nút thanh đó mờ đi. Một vài vận mẫu không đứng một mình
được (ong, eng) thì nghe trong âm tiết tong, feng.

Muốn dựng lại `data/pinyin.json` (cần `pypinyin`, `jieba`): đứng ở thư mục repo chạy
`python3 cong-cu/dung-bang-pinyin.py`. Sửa chữ đọc cho từng âm tiết ở mục `FIX` trong file đó.

## Nhật ký

- **18/12/2026** — Thêm YCT2 đủ 11 bài (từ vựng, bài khoá, bài hát, tình huống, trò chơi),
  đối chiếu với sách 《YCT标准教程2》 bản scan và bản tiếng Việt (OCR).

- **09/12/2026** — Thêm trang Bảng pinyin: thanh mẫu, vận mẫu, âm tiết đọc nguyên,
  bảng ghép âm có 4 thanh.

## Lưu ý

- Số sao và kết quả lưu bằng `localStorage` trên máy học sinh, không gửi đi đâu.
- Giọng đọc là giọng máy, chỉ để tham khảo, không thay được giọng đọc mẫu của cô.

## Vòng xoay khủng long (trò chơi trên lớp)

Trang `#/vong-xoay`, mã ở `assets/vong-xoay.js` + `assets/vong-xoay.css`. Trên vòng là câu hỏi tiếng Trung soạn theo YCT1 bài 1–5 (bảng `CAU_HOI` đầu file, mỗi câu có câu trả lời mẫu cho cô xem bằng nút “Gợi ý trả lời”; chỉ hiện chữ Hán + phiên âm). Cô xoay vòng, con trả lời bằng tiếng Trung; bấm "Đúng rồi" thì khủng long mẹ đẻ trứng, bấm trứng hai lần để gõ vỡ, khủng long con nở ra về chuồng của đội. Muốn thêm câu hỏi thì thêm vào `CAU_HOI`; thêm bài thì thêm số bài vào `BAI`.

- 20/12/2026: thêm Vòng xoay khủng long cho YCT1 bài 1–5.
- 20/12/2026: Bảng pinyin thêm tab Vòng xoay (đọc thanh mẫu / vận mẫu / âm tiết theo thanh); vòng xoay khủng long đổi sang câu hỏi để trả lời bằng tiếng Trung.
