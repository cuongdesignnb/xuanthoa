/**
 * Chuyển DB đang chạy (đã seed kiểu nhiều giáo viên) sang site cá nhân của cô Xuân Thoa.
 * Giữ nguyên giáo viên "nổi bật" (đổi hồ sơ thành cô Thoa), gán mọi khóa học / bài viết / đánh giá cho cô,
 * ẩn (draft) các giáo viên còn lại. Chạy lại nhiều lần vẫn an toàn.
 *
 *   DATABASE_URL=... node scripts/to-personal.mjs          # xem trước
 *   DATABASE_URL=... node scripts/to-personal.mjs --apply  # thực hiện
 */
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Thiếu DATABASE_URL");
const apply = process.argv.includes("--apply");
const sql = postgres(url, { max: 1, prepare: !/:6543/.test(url), ssl: /supabase/.test(url) ? "require" : undefined, onnotice: () => {} });

const PROFILE = {
  slug: "xuan-thoa",
  name: "Cô Xuân Thoa",
  title: "Giảng viên tiếng Nhật · Người sáng lập khóa học",
  badge: "N1",
  native: false,
  featured: true,
  status: "published",
  level_range: "N5 – N1",
  avatar_seed: "Yuki",
  bio: "Cô Xuân Thoa trực tiếp biên soạn và giảng dạy toàn bộ khóa học trên website — lộ trình từ bảng chữ cái đến JLPT N1, giải thích dễ hiểu dành riêng cho người Việt.",
  quote: "Học tiếng Nhật không khó nếu có lộ trình đúng và người đồng hành tận tâm. Cô sẽ cùng bạn đi từng bước, từ những chữ cái đầu tiên đến ngày cầm chứng chỉ JLPT.",
  education: "JLPT N1 · Nhiều năm học tập và làm việc tại Nhật Bản",
};
const HIGHLIGHTS = [
  "Trực tiếp giảng dạy và chữa bài cho học viên",
  "Lộ trình N5 – N1 bài bản, dành riêng cho người Việt",
  "Giải thích ngữ pháp dễ hiểu, nhiều ví dụ thực tế",
  "Đồng hành, giải đáp thắc mắc trong suốt khóa học",
];
const SKILLS = ["Luyện thi JLPT", "Ngữ pháp", "Giao tiếp", "Kanji"];

const teachers = await sql`select id, slug, name, featured, status from teachers order by (slug = 'xuan-thoa') desc, featured desc, "order"`;
const main = teachers[0];
if (!main) throw new Error("DB chưa có giáo viên nào");
console.log(`Giảng viên chính: ${main.name} (${main.slug}) → ${PROFILE.name}; ẩn ${teachers.length - 1} giáo viên khác`);

if (!apply) {
  console.log("Xem trước xong. Thêm --apply để thực hiện.");
} else {
  await sql.begin(async (tx) => {
    await tx`update teachers set ${tx(PROFILE)}, highlights = ${HIGHLIGHTS}, skills = ${SKILLS}, "order" = 0, updated_at = now() where id = ${main.id}`;
    await tx`update teachers set status = 'draft', featured = false where id <> ${main.id}`;
    const c = await tx`update courses set teacher_id = ${main.id} where teacher_id is distinct from ${main.id}`;
    const p = await tx`update posts set author_id = ${main.id} where author_id is not null and author_id <> ${main.id}`;
    const r = await tx`update reviews set teacher_id = ${main.id} where teacher_id is not null and teacher_id <> ${main.id}`;
    await tx`update settings set value = value || ${tx.json({ name: "Tiếng Nhật Xuân Thoa", tagline: "Học tiếng Nhật cùng cô Xuân Thoa" })} where key = 'site'`;
    console.log(`Đã gán ${c.count} khóa học, ${p.count} bài viết, ${r.count} đánh giá cho cô Thoa.`);
  });
}
await sql.end();
