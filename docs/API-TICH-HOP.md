# Tài liệu tích hợp API — Khóa học tiếng Nhật

Tài liệu dành cho lập trình viên muốn hiển thị khóa học, bài học, bài tập và cho học viên đăng nhập / ghi danh **từ một website khác**.

- **Base URL:** `https://tiengnhatxuanthoa.com/api` (dưới đây viết tắt là `{BASE}`)
- **Định dạng:** JSON, UTF-8. Gửi body với header `Content-Type: application/json`.
- **Nhóm endpoint:**
  - `/public/*` — công khai, không cần đăng nhập.
  - `/auth/*` — đăng ký, đăng nhập, đăng xuất.
  - `/me/*` — dữ liệu của học viên đang đăng nhập.

---

## 1. Hai cách tích hợp

| Cách | Khi nào dùng | Cần gì |
|---|---|---|
| **A. Gọi từ backend** (PHP, Node, WordPress…) — *khuyên dùng* | Hiển thị danh sách khóa học, bài tập, gói học; cache được, tốt cho SEO | Không cần gì thêm |
| **B. Gọi thẳng từ trình duyệt** (JavaScript `fetch`) | Widget, trang tĩnh, đăng nhập học viên ngay trên web của bạn | Tên miền web của bạn phải được thêm vào danh sách CORS của API (gửi tên miền cho quản trị viên) |

---

## 2. Xác thực

Đăng nhập thành công, API trả về cookie `nh_token` (JWT, hạn **7 ngày**, `HttpOnly`). Mọi endpoint `/me/*` đọc token theo **một trong hai** cách:

1. **Cookie** `nh_token` — trình duyệt tự gửi nếu bạn dùng `credentials: "include"`.
2. **Header** `Authorization: Bearer <token>` — dùng cho backend: lấy giá trị `nh_token` từ header `Set-Cookie` của response đăng nhập rồi tự lưu lại.

### Đăng ký

```http
POST {BASE}/auth/register
{ "name": "Nguyễn Văn A", "email": "a@example.com", "password": "matkhau123", "level": "N5" }
```

`level` không bắt buộc (`N5`…`N1`). Mật khẩu tối thiểu 6 ký tự. Trả `201` + thông tin người dùng, kèm cookie đăng nhập. Email trùng → `409`.

### Đăng nhập / đăng xuất / người dùng hiện tại

```http
POST {BASE}/auth/login     { "email": "a@example.com", "password": "matkhau123" }
POST {BASE}/auth/logout
GET  {BASE}/auth/me
```

`login` trả `{ id, name, email, role, avatarUrl }`. Sai mật khẩu → `401`. Đăng nhập bị giới hạn số lần thử để chống dò mật khẩu.

---

## 3. Quy ước chung

**Lỗi** luôn có dạng:

```json
{ "error": "Thông báo lỗi tiếng Việt", "details": [ ... ] }
```

| Mã | Ý nghĩa |
|---|---|
| `400` | Dữ liệu không hợp lệ (`details` liệt kê từng trường) |
| `401` | Chưa đăng nhập / sai thông tin đăng nhập |
| `403` | Không có quyền |
| `404` | Không tìm thấy |
| `409` | Trùng dữ liệu hoặc trạng thái không cho phép |
| `429` | Gọi quá nhiều, thử lại sau |

**Phân trang:** `?page=1&pageSize=24`. Response có `items`, `total`, `page`, `pageSize`.

**Giá tiền:** số nguyên VNĐ (`299000`). **Thời gian:** ISO 8601 UTC.

---

## 4. Endpoint công khai

### Khóa học

```http
GET {BASE}/public/courses
```

| Tham số | Mô tả |
|---|---|
| `q` | Tìm theo tên |
| `level` | `N5`…`N1`, nhiều giá trị cách nhau bằng dấu phẩy |
| `category` | Nhóm khóa học (lấy từ `/public/courses/categories`) |
| `featured` | `true` = chỉ khóa nổi bật |
| `sort` | `order` (mặc định), `popular`, `newest`, `rating`, `price`, `lessons` |
| `page`, `pageSize` | Phân trang, `pageSize` tối đa 60 |

```json
{
  "items": [{
    "id": "4b217ddd-…", "slug": "n5-tieng-nhat-co-ban",
    "title": "N5 - Tiếng Nhật cơ bản", "subtitle": "Dành cho người mới bắt đầu",
    "level": "N5", "coverUrl": null, "badge": "Phổ biến",
    "price": 459000, "salePrice": 299000, "saleEndsAt": "2026-12-07T21:03:36.634Z",
    "durationHours": 28, "weeks": 10, "rating": 4.9, "ratingCount": 1024
  }],
  "total": 17, "page": 1, "pageSize": 24
}
```

```http
GET {BASE}/public/courses/categories   # bộ lọc + số lượng mỗi nhóm
GET {BASE}/public/courses/{slug}        # chi tiết 1 khóa
```

Chi tiết khóa học trả thêm:
- `description` (HTML), `effectivePrice` (giá đang áp dụng), `lessonsCount`, `totalDurationSec`, `teacher`.
- `modules[]` — chương, mỗi chương có `lessons[]`: `{ slug, title, type, durationSec, isFree, hasVideo, hasDocs, hasExercise }`.
- `firstFreeLesson` — bài học thử.
- `resources[]`, `lessonResources[]` — tài liệu.
- Khi gửi kèm token: `enrolled`, `canLearn`, `progress`, `resumeLesson`.

### Bài học

```http
GET {BASE}/public/lessons/{slug}
GET {BASE}/public/lessons/highlights?limit=3
```

Nội dung đầy đủ (video, tài liệu) chỉ trả khi bài `isFree` hoặc học viên đã ghi danh. Nếu không, API trả về phần giới thiệu và cờ khóa nội dung.

### Bài tập & đề thi

```http
GET {BASE}/public/quizzes?level=N4&skill=grammar
GET {BASE}/public/quizzes/filters    # danh sách level / skill / topic để dựng bộ lọc
GET {BASE}/public/quizzes/{slug}     # thông tin bài + danh sách câu hỏi (không kèm đáp án)
```

Mỗi item bài tập: `{ slug, title, level, skill, topic, difficulty, durationMin, questionCount, passScore }`.

### Gói học, lộ trình, thông tin khác

```http
GET  {BASE}/public/plans               # gói học: name, priceMonthly, priceYearly, features[]
GET  {BASE}/public/roadmap             # lộ trình N5 → N1, mỗi bước kèm khóa học
GET  {BASE}/public/home                # giảng viên chính + số liệu tổng
GET  {BASE}/public/reviews?limit=6     # đánh giá đã duyệt
GET  {BASE}/public/posts?pageSize=6    # bài viết blog
GET  {BASE}/public/posts/{slug}
POST {BASE}/public/subscribe           { "email": "a@example.com" }
POST {BASE}/public/trial-requests      { "name": "...", "phone": "0912345678", "email": "", "time": "Tối thứ 3", "note": "..." }   # đăng ký tư vấn / học thử
POST {BASE}/public/coupons/validate    { "code": "SALE10", "courseId": "..." }   # hoặc "planCode"
```

---

## 5. Endpoint của học viên (cần đăng nhập)

| Việc | Endpoint |
|---|---|
| Khóa học của tôi | `GET {BASE}/me/courses` |
| Ghi danh khóa **miễn phí** | `POST {BASE}/me/courses/{id hoặc slug}/enroll` |
| Mua khóa / gói học | `POST {BASE}/me/checkout` body `{ "courseId": "…", "paymentMethod": "vnpay" }` hoặc `{ "planCode": "co-ban", "billing": "month" }`, thêm `couponCode` nếu có |
| Đơn hàng | `GET {BASE}/me/orders`, `GET {BASE}/me/orders/{id}` |
| Cập nhật tiến độ bài | `POST {BASE}/me/lessons/{id}/progress` body `{ "percent": 80 }` hoặc `{ "completed": true }` |
| Bài học gần đây | `GET {BASE}/me/lessons/recent` |
| Tổng quan học tập | `GET {BASE}/me/dashboard` |
| Hồ sơ | `GET` / `PATCH {BASE}/me/profile` |
| Đổi mật khẩu | `POST {BASE}/auth/change-password` |

`paymentMethod`: `vnpay`, `momo`, `bank`, `card`. Khóa có phí phải đi qua `checkout`; `enroll` chỉ dùng cho khóa miễn phí.

### Làm bài tập

```http
POST  {BASE}/me/quizzes/{id}/attempts        { "fresh": false }        → tạo / tiếp tục lượt làm, trả { id, ... }
PATCH {BASE}/me/attempts/{attemptId}         { "questionId": "...", "answer": "B" }
POST  {BASE}/me/attempts/{attemptId}/submit                            → chấm điểm: score, maxScore, feedback
GET   {BASE}/me/attempts/{attemptId}                                   → xem lại kết quả
```

Câu trắc nghiệm trả về đúng/sai và lời giải ngay khi `PATCH`. Câu tự luận được chấm khi nộp bài.

---

## 6. Ví dụ code

### JavaScript (trình duyệt) — hiển thị danh sách khóa học

```html
<div id="courses"></div>
<script>
const BASE = "https://tiengnhatxuanthoa.com/api";
const vnd = (n) => n.toLocaleString("vi-VN") + "đ";

fetch(`${BASE}/public/courses?pageSize=6&sort=popular`)
  .then((r) => r.json())
  .then(({ items }) => {
    document.getElementById("courses").innerHTML = items.map((c) => `
      <a href="https://tiengnhatxuanthoa.com/khoa-hoc/${c.slug}" target="_blank" class="course">
        <span class="level">${c.level ?? ""}</span>
        <h3>${c.title}</h3>
        <p>${c.subtitle ?? ""}</p>
        <b>${vnd(c.salePrice ?? c.price)}</b>
        ${c.salePrice ? `<s>${vnd(c.price)}</s>` : ""}
      </a>`).join("");
  });
</script>
```

> Đoạn trên chỉ dùng `/public/*`, không cần đăng nhập. Nếu bị chặn CORS, hãy gọi qua backend (ví dụ PHP bên dưới) hoặc nhờ quản trị viên thêm tên miền của bạn.

### JavaScript — đăng nhập và lấy khóa học của học viên

```js
const BASE = "https://tiengnhatxuanthoa.com/api";

async function api(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    credentials: "include", // gửi/nhận cookie nh_token
    headers: { "Content-Type": "application/json", ...options.headers },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data;
}

await api("/auth/login", { method: "POST", body: { email, password } });
const me = await api("/auth/me");
const myCourses = await api("/me/courses");
```

### PHP (backend) — có cache 10 phút

```php
<?php
const XT_BASE = 'https://tiengnhatxuanthoa.com/api';

function xt_get(string $path, int $ttl = 600) {
    $cache = sys_get_temp_dir() . '/xt_' . md5($path) . '.json';
    if (is_file($cache) && time() - filemtime($cache) < $ttl) {
        return json_decode(file_get_contents($cache), true);
    }
    $ch = curl_init(XT_BASE . $path);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code !== 200) return null;
    file_put_contents($cache, $body);
    return json_decode($body, true);
}

$courses = xt_get('/public/courses?pageSize=6&sort=popular')['items'] ?? [];
foreach ($courses as $c) {
    printf('<a href="https://tiengnhatxuanthoa.com/khoa-hoc/%s">%s – %sđ</a><br>',
        htmlspecialchars($c['slug']), htmlspecialchars($c['title']),
        number_format($c['salePrice'] ?? $c['price'], 0, ',', '.'));
}
```

### Backend — đăng nhập rồi gọi `/me/*` bằng Bearer token (Node.js)

```js
const BASE = "https://tiengnhatxuanthoa.com/api";

const login = await fetch(`${BASE}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
if (!login.ok) throw new Error((await login.json()).error);
const token = login.headers.get("set-cookie").match(/nh_token=([^;]+)/)[1];

// Lưu token (hạn 7 ngày) theo phiên của người dùng trên hệ thống của bạn
const courses = await fetch(`${BASE}/me/courses`, {
  headers: { Authorization: `Bearer ${token}` },
}).then((r) => r.json());
```

---

## 7. Gợi ý tích hợp

- **Liên kết sang trang gốc** cho các việc nặng như xem video, thanh toán, làm bài: `https://tiengnhatxuanthoa.com/khoa-hoc/{slug}`, `/hoc/{lessonSlug}`, `/bai-tap/{quizSlug}`. Video được bảo vệ bằng token ngắn hạn nên không nhúng trực tiếp được.
- **Cache** các endpoint `/public/*` ở phía bạn (5–15 phút) để trang nhanh và không bị giới hạn tần suất.
- **Không lưu mật khẩu** học viên. Chỉ lưu token và xoá khi học viên đăng xuất.
- **Hiển thị lỗi** bằng trường `error` — đã là câu tiếng Việt dễ hiểu.
- `description` của khóa học và bài viết là **HTML** — khi hiển thị trên web của bạn nên lọc (sanitize) trước.
