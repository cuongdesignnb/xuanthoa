import { hashPassword, ALL_PERMISSIONS } from "../../lib/auth.js";
import type { SeedCtx } from "./ctx.js";
import { ensureBucket } from "../../lib/storage.js";

/** Tài khoản demo (in ra khi seed xong). */
export const DEMO = {
  admin: { email: "admin@nihongo.vn", password: "Admin@123" },
  staff: { email: "editor@nihongo.vn", password: "Editor@123" },
  student: { email: "minhanh@nihongo.vn", password: "Hocvien@123" },
};

/** Site cá nhân: một giảng viên duy nhất (nội dung mẫu — cô cập nhật lại ở Quản trị › Giáo viên). */
export const INSTRUCTOR_SLUG = "xuan-thoa";
const TEACHERS = [
  {
    slug: INSTRUCTOR_SLUG,
    name: "Cô Xuân Thoa",
    title: "Giảng viên tiếng Nhật · Người sáng lập khóa học",
    badge: "N1",
    native: false,
    featured: true,
    rating: 4.9,
    reviewCount: 520,
    skills: ["Luyện thi JLPT", "Ngữ pháp", "Giao tiếp", "Kanji"],
    yearsExp: 10,
    levelRange: "N5 – N1",
    bio: "Cô Xuân Thoa trực tiếp biên soạn và giảng dạy toàn bộ khóa học trên website — lộ trình từ bảng chữ cái đến JLPT N1, giải thích dễ hiểu dành riêng cho người Việt.",
    quote: "Học tiếng Nhật không khó nếu có lộ trình đúng và người đồng hành tận tâm. Cô sẽ cùng bạn đi từng bước, từ những chữ cái đầu tiên đến ngày cầm chứng chỉ JLPT.",
    education: "JLPT N1 · Nhiều năm học tập và làm việc tại Nhật Bản",
    highlights: [
      "Trực tiếp giảng dạy và chữa bài cho học viên",
      "Lộ trình N5 – N1 bài bản, dành riêng cho người Việt",
      "Giải thích ngữ pháp dễ hiểu, nhiều ví dụ thực tế",
      "Đồng hành, giải đáp thắc mắc trong suốt khóa học",
    ],
    avatarSeed: "Yuki",
    avatarBg: "ffe4e8",
    studentCount: 2600,
    completionRate: 92,
  },
];

const FIRST = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Ngô"];
const MID = ["Thảo", "Đức", "Hoàng", "Quang", "Thị", "Minh", "Thu", "Gia", "Khánh", "Ngọc"];
const LAST = ["Linh", "Minh", "Yến", "Huy", "Mai", "Anh", "Phương", "Hân", "Nam", "Trang", "Tuấn", "Hà", "Long", "Vy"];

export default async function seedCore(ctx: SeedCtx) {
  const { db, schema } = ctx;
  await ensureBucket();

  /* Nhóm quyền */
  const [adminRole, editorRole, supportRole, accountantRole] = await db
    .insert(schema.roles)
    .values([
      { name: "Quản trị viên", description: "Toàn quyền hệ thống", permissions: ALL_PERMISSIONS },
      {
        name: "Biên tập nội dung",
        description: "Quản lý khóa học, bài học, bài tập, blog và media",
        permissions: ["dashboard.read", "courses.write", "quizzes.write", "posts.write", "media.write", "teachers.read", "moderation.write"],
      },
      {
        name: "Chăm sóc học viên",
        description: "Hỗ trợ học viên, xử lý ticket, đánh giá và thông báo",
        permissions: ["dashboard.read", "students.write", "support.write", "moderation.write", "notifications.write", "orders.read"],
      },
      {
        name: "Kế toán",
        description: "Theo dõi đơn hàng, doanh thu, mã giảm giá",
        permissions: ["dashboard.read", "orders.write", "plans.write", "coupons.write", "reports.read"],
      },
    ])
    .returning();

  /* Nhân sự */
  await db.insert(schema.users).values([
    { email: DEMO.admin.email, passwordHash: await hashPassword(DEMO.admin.password), name: "Nguyễn Minh Anh", role: "admin", roleId: adminRole.id, avatarUrl: null, phone: "0901 234 567" },
    { email: DEMO.staff.email, passwordHash: await hashPassword(DEMO.staff.password), name: "Trần Thu Trang", role: "staff", roleId: editorRole.id, phone: "0902 345 678" },
    { email: "support@nihongo.vn", passwordHash: await hashPassword("Support@123"), name: "Lê Văn Hùng", role: "staff", roleId: supportRole.id },
    { email: "ketoan@nihongo.vn", passwordHash: await hashPassword("Ketoan@123"), name: "Phạm Hồng Nhung", role: "staff", roleId: accountantRole.id },
  ]);

  /* Học viên demo (dùng cho dashboard học viên) + học viên ngẫu nhiên trải đều 12 tháng */
  const studentHash = await hashPassword(DEMO.student.password);
  const students = [
    { email: DEMO.student.email, passwordHash: studentHash, name: "Minh Anh", level: "N4" as "N5" | "N4" | "N3" | "N2" | "N1", targetLevel: "N3" as "N4" | "N3" | "N2", targetDate: "12/2026", streak: 12, xp: 2450, createdAt: ctx.daysAgo(200), lastActiveAt: new Date() },
  ];
  for (let i = 0; i < 160; i++) {
    const name = `${ctx.pick(FIRST)} ${ctx.pick(MID)} ${ctx.pick(LAST)}`;
    const ago = Math.floor(Math.pow(ctx.rand(), 1.6) * 365);
    students.push({
      email: `hocvien${i + 1}@example.com`,
      passwordHash: studentHash,
      name,
      level: ctx.pick(["N5", "N5", "N4", "N4", "N3", "N2", "N1"] as const),
      targetLevel: ctx.pick(["N4", "N3", "N2"] as const),
      targetDate: "12/2026",
      streak: ctx.int(0, 40),
      xp: ctx.int(0, 6000),
      createdAt: ctx.daysAgo(ago),
      lastActiveAt: ctx.daysAgo(Math.min(ago, Math.floor(Math.pow(ctx.rand(), 2) * 90))),
    });
  }
  await db.insert(schema.users).values(students.map((s, i) => ({ ...s, status: i % 37 === 36 ? ("blocked" as const) : ("active" as const) })));

  /* Giảng viên (tài khoản đăng nhập của cô) */
  const [teacherUser] = await db
    .insert(schema.users)
    .values([{ email: "thoa@nihongo.vn", passwordHash: await hashPassword("Teacher@123"), name: "Xuân Thoa", role: "teacher" }])
    .returning();
  await db.insert(schema.teachers).values(TEACHERS.map((t, i) => ({ ...t, order: i, userId: teacherUser.id, createdAt: ctx.daysAgo(900) })));

  /* Thành tích */
  await db.insert(schema.achievements).values([
    { code: "diligent", title: "Học viên chăm chỉ", description: "Học liên tục 7 ngày", icon: "sakura", tone: "pink" },
    { code: "streak10", title: "Giữ lửa 10 ngày", description: "Đạt chuỗi 10 ngày học", icon: "flame", tone: "orange" },
    { code: "lessons50", title: "Hoàn thành bài 50", description: "Hoàn thành 50 bài học", icon: "book", tone: "blue" },
    { code: "n4fighter", title: "N4 Fighter", description: "Đang chinh phục N4", icon: "fuji", tone: "indigo" },
    { code: "first-quiz", title: "Bài kiểm tra đầu tiên", description: "Hoàn thành bài tập đầu tiên", icon: "star", tone: "amber" },
  ]);

  /* Trạng thái dịch vụ */
  await db.insert(schema.services).values([
    { key: "api", name: "API & Backend", uptime: 99.9 },
    { key: "payment", name: "Thanh toán (VNPAY/MoMo)", uptime: 99.9 },
    { key: "email", name: "Email & Thông báo", uptime: 99.8 },
    { key: "cdn", name: "CDN & Tài nguyên", uptime: 99.9 },
    { key: "mobile", name: "Ứng dụng mobile (iOS/Android)", uptime: 99.9 },
  ]);

  /* Cài đặt hệ thống */
  await db.insert(schema.settings).values([
    { key: "site", value: { name: "Tiếng Nhật Xuân Thoa", tagline: "Học tiếng Nhật cùng cô Xuân Thoa", hotline: "1900 6868", email: "hotro@nihongo.plus", adminEmail: "admin@nihongo.vn", version: "2.5.0" } },
    { key: "social", value: { facebook: "#", youtube: "#", tiktok: "#", instagram: "#" } },
    { key: "payment", value: { vnpay: true, momo: true, bank: true, currency: "VND" } },
    { key: "ai", value: { model: "", gradingEnabled: true } },
    { key: "video", value: { allowDownload: false, watermark: true, tokenTtlSec: 600 } },
    { key: "media", value: { webpQuality: 82, maxWidth: 2400, deleteOriginal: true } },
  ]);

  console.log("  Tài khoản demo:", DEMO);
}
