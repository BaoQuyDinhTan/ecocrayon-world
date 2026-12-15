# ECOCRAYON WORLD

**Trò chơi web 3D giáo dục dành cho trẻ em Việt Nam từ 6–10 tuổi — một hành trình khám phá làng bút màu từ thiên nhiên.**

ECOCRAYON WORLD đưa em đi qua một ngôi làng đồng quê tươi sáng, nơi mỗi khu vực dạy một bước của quy trình sáng tạo: **Học từ vựng và màu sắc → Trồng và thu hoạch cà rốt → Chế biến bút sáp màu → Vẽ tranh → Triển lãm và nhận giấy chứng nhận**. Một lượt chơi hoàn chỉnh kéo dài khoảng **12–15 phút**, phù hợp cho lớp học, thư viện hoặc gia đình cùng trải nghiệm trên máy tính để bàn.

- **Trang chủ / mã nguồn:** <https://github.com/BaoQuyDinhTan/ecocrayon-world>
- **Nền tảng:** Web tĩnh chạy hoàn toàn trong trình duyệt — không tài khoản, không backend, không cơ sở dữ liệu, không thu thập dữ liệu cá nhân.
- **Trạng thái:** Bản phát hành Stage 12 RC2 đã được người dùng review thủ công, chấp thuận cho bàn giao dự án và được hợp nhất vào nhánh `main`. Không có dịch vụ trực tuyến hay triển khai hosting nào được tạo.

## Mục lục

1. [Giới thiệu và mục tiêu giáo dục](#giới-thiệu-và-mục-tiêu-giáo-dục)
2. [Hình ảnh minh họa](#hình-ảnh-minh-họa)
3. [Tính năng chính và tiến trình chơi](#tính-năng-chính-và-tiến-trình-chơi)
4. [Công nghệ sử dụng](#công-nghệ-sử-dụng)
5. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
6. [Cài đặt và chạy chương trình](#cài-đặt-và-chạy-chương-trình)
7. [Điều khiển trong game](#điều-khiển-trong-game)
8. [Dữ liệu lưu cục bộ](#dữ-liệu-lưu-cục-bộ)
9. [Xử lý sự cố thường gặp](#xử-lý-sự-cố-thường-gặp)
10. [Dành cho nhà phát triển và kiểm thử](#dành-cho-nhà-phát-triển-và-kiểm-thử)
11. [Giấy phép tài nguyên và ghi công](#giấy-phép-tài-nguyên-và-ghi-công)
12. [Hạn chế đã biết](#hạn-chế-đã-biết)
13. [Kiểm chứng bàn giao và tài liệu chi tiết](#kiểm-chứng-bàn-giao-và-tài-liệu-chi-tiết)

## Giới thiệu và mục tiêu giáo dục

Trò chơi lấy cảm hứng từ hình ảnh **sổ tay làng quê**, giấy kem, mực xanh rừng và các màu sáp thủ công. Mỗi em chọn một nhân vật trong ba nhân vật nguyên bản (**Mầm xanh**, **Mây xanh**, **Mặt trời**), đặt biệt danh ngắn gọn rồi khám phá ngôi làng Ecocrayon.

Các mục tiêu học tập được lồng ghép tự nhiên trong lối chơi:

- **Tiếng Anh và kiến thức thực vật:** nhận biết tên tiếng Anh của củ cà rốt (`carrot`), màu sắc và hình dáng của cây cối.
- **Tư duy khoa học – quy trình:** hiểu các bước biến nguyên liệu rau củ thành bút sáp màu sạch qua 8 công đoạn: nhận nguyên liệu, rửa, cắt, sấy, xay – lọc, trộn sáp, đổ khuôn – nguội, đóng gói.
- **Chăm sóc thiên nhiên:** tự tay gieo hạt, tưới nước ba lần và thu hoạch củ cà rốt; nhận điểm xanh và huy hiệu cho từng hành động.
- **Sáng tạo nghệ thuật:** vẽ tranh trên bảng vẽ kỹ thuật số, đặt tên, treo tranh trong phòng tranh và nhận giấy chứng nhận.
- **Kỹ năng số an toàn:** không đăng ký tài khoản, không nhập thông tin cá nhân thật (chỉ dùng biệt danh), không kết nối mạng khi chơi.

## Hình ảnh minh họa

> Ảnh chụp từ bản production Stage 12 RC2 tại 1280×720. Bộ ảnh đầy đủ ở [`docs/design/evidence/stage12/after/rc2/`](docs/design/evidence/stage12/after/rc2/) và chỉ mục bằng chứng tại [`docs/design/evidence/stage12/README.md`](docs/design/evidence/stage12/README.md).

<table>
  <tr>
    <td width="50%"><img src="docs/design/evidence/stage12/after/rc2/setup/avatar-setup-1280x720.png" alt="Màn hình tạo nhân vật với ba thẻ xem trước 3D" width="100%" /></td>
    <td width="50%"><img src="docs/design/evidence/stage12/after/rc2/world/plaza-world-1280x720.png" alt="Quảng trường làng Ecocrayon với cây xanh, bầu trời và ngôi làng" width="100%" /></td>
  </tr>
  <tr>
    <td><img src="docs/design/evidence/stage12/after/rc2/world/school-world-1280x720.png" alt="Lớp học trong làng Ecocrayon" width="100%" /></td>
    <td><img src="docs/design/evidence/stage12/after/rc2/world/factory-world-1280x720.png" alt="Xưởng bút màu với biển hiệu và cửa chớp xanh" width="100%" /></td>
  </tr>
  <tr>
    <td><img src="docs/design/evidence/stage12/after/rc2/hud/village-hud-1280x720.png" alt="Giao diện HUD trong lúc chơi" width="100%" /></td>
    <td><img src="docs/design/evidence/stage12/after/rc2/contact-motion-after-1280x720.png" alt="Ba nhân vật Mầm xanh, Mây xanh, Mặt trời khi di chuyển" width="100%" /></td>
  </tr>
</table>

## Tính năng chính và tiến trình chơi

### Cấu trúc hành trình

Tiến trình cốt truyện đi theo thứ tự và mở khóa dần các khu vực:

1. **Tạo nhân vật:** nhập biệt danh tối đa 16 ký tự, chọn một trong ba nhân vật có diện mạo, trang phục và kiểu tóc riêng. Thẻ xem trước hiển thị mô hình 3D trực tiếp.
2. **Hướng dẫn nhập môn:** bốn lời nhắc ngắn giúp làm quen di chuyển, tương tác, mục tiêu và giao diện.
3. **Lớp học:** hoàn thành ba bài học theo thứ tự — nghe/chọn tên tiếng Anh của củ cà rốt, chọn màu để tô, chọn bóng đúng của củ cà rốt. Hoàn thành cả ba bài nhận hạt giống, huy hiệu **Nhà thông thái** và mở khóa Khu vườn.
4. **Khu vườn:** gieo hạt, tưới nước ba lần (nhận điểm xanh sau mỗi lần tưới), thu hoạch củ cà rốt, nhận huy hiệu **Nhà nông nhí** và mở khóa Xưởng bút màu.
5. **Xưởng bút màu:** đi qua 8 trạm theo đúng thứ tự với bảng tiến độ bên trái và dòng giải thích ngắn tại từng bước. Hoàn thành bước đóng gói nhận hộp màu, huy hiệu **Nhà sáng tạo màu sắc** và mở khóa Xưởng vẽ.
6. **Xưởng vẽ:** vẽ trên bảng vẽ kỹ thuật số 900×600 với 8 màu sáp, 3 cỡ cọ, tẩy, hoàn tác và xóa tranh có hộp xác nhận an toàn. Lưu tranh để nhận huy hiệu **Họa sĩ nhí** và mở khóa Phòng tranh.
7. **Phòng tranh:** đặt tên bức tranh (tối đa 24 ký tự) và treo lên tường triển lãm để nhận huy hiệu **Bậc thầy ECOCRAYON** cùng giấy chứng nhận hoàn thành hành trình.
8. **Sau khi hoàn thành:** có thể xem lại thành tích, giấy chứng nhận, phần ghi công; quay lại các khu đã xong để chọn vào bình thường hoặc **Luyện tập** (không thay đổi dữ liệu lưu thật). Phòng tranh đã hoàn thành mở chế độ tham quan chỉ đọc.

### Các tính năng nổi bật

- **Thế giới 3D mã nguồn mở bằng hình học sinh mã:** làng quê nhiều màu với quảng trường, năm công trình biểu tượng (Lớp học, Khu vườn, Xưởng bút màu, Xưởng vẽ, Phòng tranh), cây xanh nhiều tầng, mặt cỏ chuyển màu, mây trôi nhẹ và ánh nắng ấm.
- **Ba nhân vật 3D nguyên bản:** Mầm xanh (mũ lá xanh, tạp dề kem), Mây xanh (mũ nồi xanh, khăn quàng cổ), Mặt trời (mũ vành rộng, tạp dề họa sĩ) với tóc, trang phục, huy hiệu sau lưng và biểu cảm riêng.
- **Giao diện tiếng Việt:** toàn bộ lời hướng dẫn, bài học, biển hiệu và thông báo đều bằng tiếng Việt có dấu đầy đủ; biển hiệu được tự động căn theo vùng mực thực tế. Giao diện dùng font **Nunito** tự lưu trữ.
- **Điều khiển linh hoạt:** mặc định nhìn bằng chuột (pointer lock) khi có cử chỉ tin cậy, tự động chuyển sang kéo chuột nếu trình duyệt không hỗ trợ; có thể chọn rõ **Kéo chuột** trong Cài đặt. Hỗ trợ đầy đủ bàn phím cho menu, bài học và công cụ vẽ.
- **Bảng điều khiển và trợ năng:** mục tiêu hiện tại, bản đồ nhỏ, túi đồ, huy hiệu, thành tích, cài đặt âm lượng/tắt âm, giảm chuyển động, độ nhạy chuột; vùng thông báo trực tiếp cho trình đọc màn hình; hộp xác nhận xóa tranh bẫy focus và hỗ trợ phím Escape.
- **Âm thanh nhẹ:** hiệu ứng nhấp, đúng, sai, thu hoạch và đóng dấu được tổng hợp bằng Web Audio API ngay trong trình duyệt, không cần tệp âm thanh ngoài.
- **Chạy hoàn toàn cục bộ:** không cần máy chủ backend, tài khoản hay Internet sau khi đã cài dependencies và build.

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ | TypeScript (`strict`, `noUncheckedIndexedAccess`) |
| Giao diện | React 19, DOM/CSS thuần, font Nunito tự lưu trữ |
| Đồ họa 3D | Three.js, @react-three/fiber, @react-three/drei, BufferGeometry sinh bằng mã |
| Bản vẽ tranh | Canvas 2D, xuất ảnh WebP |
| Quản lý trạng thái | Zustand + middleware `persist` |
| Build / dev server | Vite 6 |
| Kiểm thử | Vitest + coverage (unit/integration), Playwright (E2E Chromium) |
| Chất lượng mã | ESLint, TypeScript typecheck |
| Lưu trữ | `localStorage` của trình duyệt (không backend, không database) |
| Tài nguyên bên thứ ba | Chỉ font Nunito (OFL 1.1) — không có model, texture hay âm thanh ngoài |

## Yêu cầu hệ thống

### Chỉ cần để cài đặt và chơi

- **Node.js** theo đúng `engines` trong `package.json`: `^20.0.0 || ^22.0.0 || >=24.0.0` — khuyến nghị **Node 20 LTS, Node 22 LTS hoặc Node 24+**.
- **npm** đi kèm Node.js (dự án dùng `package-lock.json` phiên bản 3; nên dùng `npm ci`).
- **Git** (nếu tải mã nguồn bằng `git clone`; có thể tải ZIP thay thế).
- **Trình duyệt máy tính để bàn hiện đại có WebGL 2** (khuyến nghị Chrome/Chromium hoặc Microsoft Edge phiên bản mới, bật tăng tốc phần cứng). Trò chơi được thiết kế cho màn hình máy tính để bàn, tối ưu ở 1280×720 và 1920×1080.
- Kết nối Internet **chỉ cần trong lúc `npm ci`** để tải gói npm; sau đó chạy hoàn toàn cục bộ.

### Không cần cho người chơi thông thường

Người dùng thông thường **không cần** cài hoặc cấu hình: OpenCode, mô hình AI/API key, MCP server, agent skills, Python, Blender, Playwright, các worktree phát triển gốc, máy chủ backend hay cơ sở dữ liệu. Các công cụ kiểm thử/ghi bằng chứng chỉ phục vụ phát triển và được tách riêng ở phần [Dành cho nhà phát triển và kiểm thử](#dành-cho-nhà-phát-triển-và-kiểm-thử).

> **Ghi chú kiểm chứng:** quá trình kiểm chứng bàn giao chạy trên **Linux với Node.js 26.15.0**. Các lệnh Windows PowerShell và macOS đã được rà soát tương thích nhưng chưa được chạy trực tiếp trên hai hệ điều hành này.

## Cài đặt và chạy chương trình

### Quy trình nhanh (áp dụng cho cả Windows, Linux và macOS)

```bash
git clone https://github.com/BaoQuyDinhTan/ecocrayon-world.git
cd ecocrayon-world
npm ci
npm run dev
```

Sau khi Vite khởi động, mở địa chỉ được in trong terminal (mặc định là <http://localhost:5173>).

Build bản production và xem trước:

```bash
npm run build
npm run preview
```

`npm run build` tạo thư mục `dist/`; `npm run preview` phục vụ bản build đó (mặc định <http://localhost:4173>). Có thể đổi cổng khi cần:

```bash
npm run preview -- --port 4174 --host 127.0.0.1
```

### Windows (PowerShell)

1. Cài **Node.js LTS** (bản 64-bit) từ <https://nodejs.org/> và cài **Git for Windows** từ <https://git-scm.com/>.
2. Mở **PowerShell** tại thư mục muốn chứa dự án và kiểm tra:
   ```powershell
   node -v
   npm -v
   git --version
   ```
3. Chạy:
   ```powershell
   git clone https://github.com/BaoQuyDinhTan/ecocrayon-world.git
   cd ecocrayon-world
   npm ci
   npm run dev
   ```
4. Mở trình duyệt tại địa chỉ Vite in ra. Với bản production:
   ```powershell
   npm run build
   npm run preview
   ```
5. Nếu PowerShell báo không cho phép chạy `npm.ps1`, xem mục [Xử lý sự cố thường gặp](#xử-lý-sự-cố-thường-gặp).

Lưu ý: các lệnh chơi/build/preview trên **không cần biến môi trường kiểu POSIX** (`VAR=value npm ...`). Không cần Python, Blender hay công cụ AI.

### Linux (bash/zsh)

1. Cài Node.js 20, 22 hoặc 24+ (từ <https://nodejs.org/>, trình quản lý phiên bản như `nvm`/`fnm`, hoặc gói của bản phân phối nếu đúng phiên bản). Kiểm tra:
   ```bash
   node -v
   npm -v
   git --version
   ```
2. Chạy:
   ```bash
   git clone https://github.com/BaoQuyDinhTan/ecocrayon-world.git
   cd ecocrayon-world
   npm ci
   npm run dev
   ```
3. Xem trước bản production:
   ```bash
   npm run build
   npm run preview
   ```
4. Trên máy chủ/container không có màn hình, có thể cần cài thêm driver đồ họa ảo hoặc dùng trình duyệt có WebGL phần mềm để kiểm tra; việc chơi thực tế nên dùng máy có GPU và trình duyệt bật tăng tốc phần cứng.

### macOS (zsh/bash)

1. Cài Node.js 20, 22 hoặc 24+ từ <https://nodejs.org/> hoặc Homebrew (`brew install node` nếu phiên bản Homebrew cung cấp thỏa `>=24`). Kiểm tra:
   ```bash
   node -v
   npm -v
   git --version
   ```
2. Chạy:
   ```bash
   git clone https://github.com/BaoQuyDinhTan/ecocrayon-world.git
   cd ecocrayon-world
   npm ci
   npm run dev
   ```
3. Xem trước bản production:
   ```bash
   npm run build
   npm run preview
   ```
4. Trên macOS, hãy chắc chắn trình duyệt được phép dùng GPU/tăng tốc phần cứng nếu cảnh 3D hiển thị chậm hoặc đen.

### Biến môi trường và dấu nhắc lệnh

- Người dùng thông thường **không phải đặt biến môi trường nào** để cài đặt, chạy dev, build hay preview.
- Trong mã nguồn, cấu hình Playwright tự truyền `VITE_TEST_HOOKS` qua `webServer.env` và Vitest tự xử lý tương thích WebStorage của Node 24+ — không dùng cú pháp `VITE_TEST_HOOKS=1 npm ...` của riêng Linux/macOS.
- Nếu tự chạy các script đo hiệu năng tùy chọn có biến `PERF_URL`, `PERF_SECONDS`, `PERF_OUT`, `PERF_SAVE`:
  - **bash/zsh/Linux/macOS:** `PERF_URL=http://127.0.0.1:4173 node scripts/perf-sample.mjs`
  - **PowerShell:** `$env:PERF_URL = "http://127.0.0.1:4173"; node scripts/perf-sample.mjs`
  - **Command Prompt:** `set PERF_URL=http://127.0.0.1:4173 && node scripts/perf-sample.mjs`

## Điều khiển trong game

| Hành động | Điều khiển |
|---|---|
| Di chuyển | `W A S D` hoặc phím mũi tên |
| Chạy nhanh | Giữ `Shift` khi di chuyển |
| Tương tác / mở cửa / xác nhận | `E` (khi gần cửa, vườn, trạm xưởng) hoặc `Enter` khi lời nhắc/khung hội thoại đang chờ |
| Nhìn quanh mặc định | Ở chế độ **Nhìn bằng chuột**: nhấn **Tiếp tục** / **Bắt đầu** / hoàn tất hướng dẫn hoặc nút **Bật nhìn bằng chuột** để khóa con trỏ; sau đó di chuyển chuột để xoay camera. Nhấn `Esc` để nhả chuột (không vô tình mở Tạm dừng). Nếu trình duyệt từ chối/không hỗ trợ pointer lock, game tự chuyển sang kéo chuột và hiển thị thông báo. |
| Nhìn quanh dự phòng | Nhấn giữ chuột trái và kéo trên khung cảnh; hoặc chọn **Kéo chuột** trong Cài đặt → Cách nhìn |
| Thu phóng camera | Cuộn chuột (hoặc phím `-` / `=`) |
| Đóng bảng / mở Tạm dừng | `Esc` khi không ở chế độ khóa chuột; `Esc` cũng đóng hộp xác nhận đang mở |
| Menu, thẻ, hộp thoại | `Tab` / `Shift+Tab` di chuyển focus; phím mũi tên chọn mục; `Enter` hoặc `Space` kích hoạt |
| Bảng vẽ (Xưởng vẽ) | Dùng chuột để vẽ nét tự do; hoặc focus bảng vẽ, dùng phím mũi tên di chuyển con trỏ, `Space` để đóng dấu; chọn màu/cỡ cọ/tẩy/hoàn tác/xóa bằng chuột hoặc bàn phím |
| Phòng tranh | Nhập tên tranh bằng bàn phím, chọn **Treo tranh**; bảng đã hoàn thành mở chế độ tham quan |

**Mẹo:** Toàn bộ hành trình có thể hoàn thành bằng bàn phím (trừ thao tác vẽ tay tự do cần chuột hoặc bảng vẽ cảm ứng). Trong Cài đặt có thể tắt âm, chỉnh âm lượng, bật **Giảm chuyển động**, đổi chế độ camera và độ nhạy chuột (0.5×–2.0×).

## Dữ liệu lưu cục bộ

- Trò chơi **không có tài khoản, backend hay đồng bộ đám mây**. Tiến trình được lưu bằng `localStorage` của trình duyệt tại đúng địa chỉ (origin) đang chơi.
- Hai khóa lưu trữ chính:
  - `ecocrayon-save` — trạng thái hành trình phiên bản 1 (JSON): nhân vật, vị trí, khu đã mở, chương, vật phẩm, bài học, bước xưởng, phần thưởng, metadata tranh, cài đặt và cờ đã xem.
  - `ecocrayon-paintings-v1` — ảnh tranh dạng WebP mã hóa base64, tối đa **2 bức**, mỗi bức tối đa **400.000 byte**; tranh cũ nhất bị loại khi lưu tranh mới.
- **Lưu tự động:** mỗi thay đổi hợp lệ được ghi ngay; đóng tab và mở lại bằng **Tiếp tục** sẽ khôi phục tiến trình nếu cùng trình duyệt và cùng địa chỉ.
- **Kiểm tra an toàn:** dữ liệu lưu sai định dạng/phiên bản không hợp lệ sẽ bị bỏ qua và quay về trạng thái bắt đầu an toàn thay vì gây lỗi; ảnh quá lớn hoặc lỗi lưu sẽ hiển thị thông báo thân thiện.
- **Chơi ván mới / Bắt đầu lại:** xóa tiến trình, huy hiệu và ảnh tranh để bắt đầu lại; giữ lại cài đặt âm thanh, giảm chuyển động và camera đã chọn. Thao tác **Quay lại** khi đang chọn lại nhân vật không làm mất dữ liệu cũ.
- **Luyện tập:** khi vào lại khu đã hoàn thành ở chế độ Luyện tập, game dùng bản sao tạm thời trong bộ nhớ; không ghi đè dữ liệu lưu thật hay thay đổi chương/mở khóa.
- **Lưu ý về địa chỉ:** `npm run dev` (thường cổng 5173) và `npm run preview` (thường cổng 4173) là hai origin khác nhau nên có dữ liệu lưu riêng. Chọn một địa chỉ cố định khi chơi liên tục. Chế độ ẩn danh/riêng tư hoặc xóa dữ liệu trang web trong trình duyệt sẽ xóa tiến trình; đừng xóa dữ liệu trang web nếu muốn giữ tiến trình.
- Không có dữ liệu nào được gửi lên mạng, không có cookie quảng cáo, không có theo dõi người dùng.

## Xử lý sự cố thường gặp

### Cài đặt và lệnh npm

| Triệu chứng | Cách khắc phục |
|---|---|
| `npm ci` báo lỗi phiên bản Node hoặc `EBADENGINE` | Kiểm tra `node -v`; dùng Node 20.x, 22.x hoặc 24+ (khuyến nghị LTS). Trên Windows/macOS cài lại từ <https://nodejs.org/> hoặc dùng trình quản lý phiên bản; đảm bảo terminal mới nhận PATH mới. |
| `npm ci` lỗi do thiếu `package-lock.json` hoặc lock không khớp | Chạy đúng thư mục gốc repo (nơi có `package.json` và `package-lock.json`). Không xóa lockfile; nếu cần cài lại, xóa `node_modules` rồi chạy `npm ci`. |
| `vite` hoặc `npm run dev` báo không tìm thấy lệnh | Chưa chạy `npm ci` hoặc đang đứng sai thư mục. Chạy `npm ci` trong thư mục gốc dự án. |
| PowerShell báo `npm.ps1 cannot be loaded` / ExecutionPolicy | Mở Command Prompt hoặc Git Bash để chạy lệnh, hoặc chạy một lần trong PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (chỉ áp dụng cho tài khoản hiện tại) rồi mở lại terminal. |
| `git` hoặc `node` không được nhận diện | Cài Git/Node và mở cửa sổ terminal mới để cập nhật PATH; kiểm tra lại bằng `git --version`, `node -v`, `npm -v`. |
| Cổng đang được sử dụng | Vite sẽ báo cổng bận hoặc tự chọn cổng khác. Có thể chỉ định `npm run dev -- --port 5175` hoặc `npm run preview -- --port 4174`; lưu ý đổi cổng tạo origin lưu trữ mới. |
| `npm ci` lỗi mạng/proxy | Kiểm tra kết nối Internet, proxy công ty hoặc registry npm; thử lại `npm ci`. Sau khi cài xong, chơi và build không cần mạng. |

### WebGL, hiển thị và trình duyệt

| Triệu chứng | Cách khắc phục |
|---|---|
| Màn hình đen, chỉ thấy giao diện mà không thấy cảnh 3D | Bật **Use hardware acceleration / Tăng tốc phần cứng** trong cài đặt trình duyệt, cập nhật trình duyệt và driver GPU, đóng các tab nặng khác. Kiểm tra `chrome://gpu` (Chrome/Edge) xem WebGL có bị tắt không. Khuyến nghị Chrome/Chromium/Edge phiên bản mới. |
| Cảnh 3D giật hoặc quá chậm | Thử cửa sổ nhỏ hơn (1280×720), đóng ứng dụng nền, đảm bảo dùng GPU thực thay vì máy ảo/remote desktop; bật **Giảm chuyển động** trong Cài đặt. |
| Chuột không tự khóa để nhìn quanh | Một số trình duyệt chặn pointer lock cho đến khi có cú click tin cậy hoặc trong iframe/chế độ bảo mật. Nhấn nút **Bật nhìn bằng chuột** hoặc kéo chuột trái; game vẫn chơi được bằng chế độ kéo chuột và tự thông báo nếu không hỗ trợ. Nhấn `Esc` để nhả chuột. |
| Không có âm thanh | Kiểm tra nút tắt âm và âm lượng trong Cài đặt → Âm thanh; trình duyệt chỉ cho phát âm thanh sau khi người dùng click vào trang. |
| Nút nghe phát âm tiếng Anh không xuất hiện hoặc không đọc | Tính năng dùng Speech Synthesis của trình duyệt (giọng `en-US`); nếu hệ điều hành/trình duyệt không có giọng tiếng Anh, nút có thể ẩn hoặc không phát. Đây là tính năng bổ trợ, không chặn hoàn thành bài học. |
| Trang trắng sau khi cập nhật mã nguồn | Chạy lại `npm ci` nếu dependency thay đổi, sau đó `npm run build` và mở lại `npm run preview` (hard refresh `Ctrl+Shift+R` / `Cmd+Shift+R` nếu cần). |
| Mất tiến trình khi đổi cổng/chế độ ẩn danh | Tiến trình gắn với origin + hồ sơ trình duyệt. Dùng cố định một cổng, trình duyệt thường (không ẩn danh), và không xóa dữ liệu trang web. |

## Dành cho nhà phát triển và kiểm thử

> Các công cụ dưới đây **chỉ dành cho phát triển/kiểm thử**, không cần thiết để cài đặt và chơi game.

### Lệnh kiểm tra chất lượng

```bash
npm run typecheck      # kiểm tra TypeScript
npm run lint           # ESLint
npm test               # unit + integration tests
npm run test:coverage  # tests + coverage (ngưỡng cho src/game, collision, clampCamera)
npm run verify         # typecheck + lint + coverage + production build
npm run audit:assets   # kiểm tra registry, license và SHA-256 tài nguyên
npm run check:bundle   # ngân sách 6 MB gzip toàn bộ và 1.5 MB mỗi GLB
npm run benchmark      # đo draw call/triangle, ghi docs/perf-report.md (dev-only)
```

- `npm run verify` không cần đặt `NODE_OPTIONS` thủ công: `tests/setup.ts` cung cấp Storage trong bộ nhớ cho môi trường jsdom trên Node 24+ khi Node có experimental WebStorage. Cách này chạy giống nhau trên Windows PowerShell, Linux và macOS.
- Chưa có biến môi trường kiểu POSIX nào bắt buộc trong các script npm chính. Playwright truyền `VITE_TEST_HOOKS` qua cấu hình `webServer.env`; chỉ khi tự gọi `scripts/perf-sample.mjs` với biến `PERF_*` mới cần cú pháp env theo shell (xem bảng ở trên).

### Kiểm thử E2E (Playwright)

Cài Chromium cho Playwright (chỉ một lần):

```bash
npx playwright install chromium
# Trên Linux nếu thiếu thư viện hệ thống, có thể cần:
# npx playwright install --with-deps chromium
```

Chạy toàn bộ E2E (tự build và khởi động hai máy chủ xem trước tại cổng 4173 và 4174):

```bash
npx playwright test
```

- Dừng trước mọi máy chủ `npm run preview` thủ công đang chiếm cổng 4173/4174 trước khi chạy E2E, hoặc đặt biến môi trường `CI` (`CI=1` trên bash/zsh; `$env:CI='1'` trên PowerShell; `set CI=1` trên Command Prompt) để Playwright luôn tạo máy chủ mới và không tái sử dụng server cũ.
- Các script đo/ghi bằng chứng trong `scripts/stage*-evidence.mjs` cũng cần Playwright Chromium; chúng chỉ phục vụ tạo ảnh bằng chứng, không phải quy trình cài đặt game.
- `scripts/stage12-*-contact-sheets.py` (tùy chọn, chỉ để ghép bảng ảnh so sánh) cần Python 3 + Pillow; **không cần** Python cho bất kỳ phần nào của game hay build.
- `npm run benchmark` cần Playwright Chromium và ghi đè `docs/perf-report.md`; kết quả FPS trong môi trường headless/software-GL chỉ là mẫu ngân sách, không phải chứng nhận hiệu năng GPU thực.

### Cấu trúc thư mục chính

```text
src/
  app/       # ghép nối providers, màn hình, panel, test hooks
  engine/    # three.js/R3F: thế giới, nhân vật, camera, va chạm
  game/      # reducer thuần, dữ liệu nội dung tiếng Việt, lưu trữ
  ui/        # DOM panels, HUD, màn hình, trợ năng
  styles/    # CSS giao diện
  assets/    # registry.json, descriptor sinh mã, font Nunito + OFL, CREDITS.md
tests/
  unit/      # Vitest unit/integration
  e2e/       # Playwright end-to-end
scripts/     # audit, credits, bundle, benchmark, evidence
docs/        # đặc tả, kế hoạch, báo cáo và bằng chứng hình ảnh
```

## Giấy phép tài nguyên và ghi công

- **Tài nguyên do dự án tự sinh:** toàn bộ mô hình 3D, nhân vật, cây cối, công trình, bầu trời, đạo cụ, kết cấu vẽ bằng canvas, âm thanh Web Audio và các descriptor JSON trong `src/assets/generated/` đều được tạo bằng mã nguồn của dự án. Không có model GLB, ảnh texture, nhạc hay hiệu ứng âm thanh bên thứ ba nào được nhập vào.
- **Font chữ bên thứ ba duy nhất:** **Nunito** (The Nunito Project Authors), giấy phép **SIL Open Font License 1.1**, gồm 3 tệp WOFF2 (Vietnamese, latin-ext, latin) và văn bản giấy phép `src/assets/fonts/OFL.txt`.
- **Sổ đăng ký và kiểm tra:** mọi tài nguyên được khai báo trong `src/assets/registry.json` kèm nguồn, tác giả, giấy phép và SHA-256; danh sách ghi công được sinh tự động tại `src/assets/CREDITS.md` và hiển thị trong game tại **Tạm dừng → Ghi công**. Chạy `npm run audit:assets` để kiểm tra tính toàn vẹn và giấy phép.
- **Ký hiệu nội bộ `PROJECT-OWNED-UNLICENSED`:** đây là ký hiệu nội bộ của registry dành cho tài nguyên do chính dự án tạo; nó **không** cấp quyền sử dụng ra bên ngoài và không tạo ra giấy phép nguồn mở. Kho mã nguồn không kèm tệp giấy phép nguồn mở riêng cho mã nguồn; nếu muốn tái sử dụng ngoài phạm vi dự án, hãy liên hệ chủ sở hữu dự án.
- **Ảnh bằng chứng:** các ảnh trong `docs/design/evidence/` là ảnh chụp từ chính trò chơi để minh họa và kiểm chứng chất lượng.

## Hạn chế đã biết

- **Ưu tiên máy tính để bàn:** điều khiển được thiết kế cho bàn phím và chuột (và pointer lock); chưa tối ưu cho điện thoại/màn hình cảm ứng, màn hình quá nhỏ hoặc điều hướng chỉ bằng cảm ứng.
- **Đơn người chơi, cục bộ:** không có tài khoản, nhiều hồ sơ, đồng bộ đám mây, chế độ nhiều người chơi hay sao lưu tự động; dữ liệu chỉ nằm trong trình duyệt hiện tại.
- **Giới hạn bộ nhớ tranh:** tối đa 2 bức tranh được lưu, mỗi bức tối đa 400.000 byte WebP; tranh cũ nhất sẽ bị thay khi lưu bức mới.
- **Phụ thuộc trình duyệt:** pointer lock, Speech Synthesis (phát âm tiếng Anh), Web Audio và WebGL phụ thuộc trình duyệt/hệ điều hành; khi pointer lock không khả dụng, game tự chuyển sang kéo chuột. Kiểm thử E2E được thực hiện trên Chromium; Firefox/Safari chưa được kiểm thử trực tiếp.
- **Đồ họa phong cách low-poly/storybook:** nhân vật dùng rig cứng với các khối trang phục chồng lấp thay vì da/ quần áo mô phỏng mềm (skinned/cloth); mắt vẫn hơi lồi ở góc nghiêng tuyệt đối; tóc và cây cối là hình học sinh mã cách điệu, không phải tác phẩm điêu khắc thủ công hay texture chi tiết.
- **Ngân sách hiệu năng:** báo cáo `docs/perf-report.md` ghi nhận 97 draw call / 58.680 tam giác ở làng và 98 / 7.474 ở xưởng (đạt ngân sách tam giác ≤60k/≤15k nhưng draw call còn trên ngưỡng cảnh báo 80 — nợ tối ưu đã ghi nhận); các mẫu FPS là headless/software-GL, không phải chứng nhận hiệu năng GPU thực trên mọi máy.
- **Chưa có bản dịch đa ngôn ngữ:** toàn bộ nội dung hiện bằng tiếng Việt (kèm từ vựng tiếng Anh cơ bản trong bài học).
- **Hạn chế kiểm chứng đa nền tảng:** lần kiểm chứng bàn giao chạy trên Linux/Node.js 26.15.0. Các lệnh và cấu hình đã được rà soát cho Windows PowerShell và macOS nhưng chưa được chạy thực tế trên hai hệ điều hành đó.

## Kiểm chứng bàn giao và tài liệu chi tiết

- Báo cáo Stage 12 đầy đủ (gồm RC2): [`docs/STAGE-12-REPORT.md`](docs/STAGE-12-REPORT.md)
- Hướng dẫn chấp nhận thủ công: [`docs/MANUAL-ACCEPTANCE.md`](docs/MANUAL-ACCEPTANCE.md)
- Chỉ mục bằng chứng hình ảnh: [`docs/design/evidence/stage12/README.md`](docs/design/evidence/stage12/README.md)
- Báo cáo hiệu năng và ngân sách: [`docs/perf-report.md`](docs/perf-report.md)
- Nhật ký tiến độ phát triển: [`docs/PROGRESS.md`](docs/PROGRESS.md)
- Ghi công tài nguyên: [`src/assets/CREDITS.md`](src/assets/CREDITS.md)

Lần kiểm chứng bàn giao RC2 trên nhánh phát triển (Linux, Node.js 26.15.0) bao gồm:

- `npm run verify`: typecheck, lint, **83 tệp / 894 bài kiểm thử**, coverage **99,1% statements / 96,85% branches / 100% functions / 99,86% lines**, build production thành công.
- Toàn bộ bộ kiểm thử Playwright một lần trên mã nguồn cuối cùng: **53/53 bài kiểm thử qua** (51 `chromium-hooks` + 2 `production`), bao gồm hành trình đầy đủ từ màn hình tiêu đề đến giấy chứng nhận.
- `npm run audit:assets`: **0 lỗi**; `npm run check:bundle`: **492,4 kB gzip** (giới hạn 6 MB); `git diff --check`: sạch.
- `npm run benchmark`: làng **97 draw call / 58.680 tam giác**, xưởng **98 / 7.474**.
- Kiểm thử cài đặt sạch từ clone mới trên Linux: `npm ci`, `npm run build`, `npm run preview` và kiểm tra tải trang thành công; clone mới từ `main` sau khi hợp nhất cũng chứa đầy đủ trò chơi và tài liệu.

> Các con số kiểm thử/benchmark ở trên là kết quả của lần bàn giao trong môi trường phát triển; không phải chứng nhận hiệu năng trên phần cứng chuẩn hay xác nhận đã chạy trực tiếp trên Windows/macOS.
