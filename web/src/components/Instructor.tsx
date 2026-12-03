"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CalendarClock, CircleCheck, GraduationCap, Quote, Star, Users } from "lucide-react";
import { num } from "@/lib/api";
import { Reveal, SectionHeading } from "./ui";
import { useHomeData, type Instructor } from "./home-data";
import { teacherAvatar } from "./teachers/types";

/** Ảnh cô Thoa: ảnh tải lên (Quản trị › Hồ sơ giảng viên) hoặc avatar minh hoạ. */
export function InstructorPhoto({ t, className = "" }: { t: Instructor; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `#${t.avatarBg ?? "ffe3e3"}` }}>
      <svg viewBox="0 0 100 60" className="absolute inset-x-0 bottom-0 w-full opacity-40" aria-hidden>
        <path d="M0 60 L30 25 L40 33 L55 15 L100 60 Z" fill="#fff" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={teacherAvatar(t)}
        alt={t.name}
        className={t.avatarUrl ? "absolute inset-0 size-full object-cover" : "absolute bottom-0 left-1/2 h-[95%] -translate-x-1/2"}
      />
    </div>
  );
}

/** Chỉ hiện số liệu đã có (nhập ở Quản trị › Hồ sơ giảng viên); số 0 thì ẩn. */
export const instructorStats = (t: Instructor) =>
  [
    t.yearsExp > 0 && { icon: CalendarClock, v: `${t.yearsExp}+ năm`, l: "kinh nghiệm giảng dạy" },
    t.studentCount > 0 && { icon: Users, v: `${num(t.studentCount)}+`, l: "học viên đã học" },
    t.reviewCount > 0 && { icon: Star, v: `${t.rating.toLocaleString("vi-VN")}/5`, l: `${num(t.reviewCount)} đánh giá` },
  ].filter((x): x is { icon: typeof Star; v: string; l: string } => !!x);

/** Khối "Về cô Xuân Thoa" ở trang chủ (thay cho lưới đội ngũ giáo viên). */
export function InstructorHomeCard() {
  const { data: home } = useHomeData();
  const t = home?.instructor;
  return (
    <div id="giang-vien" className="scroll-mt-24">
      <SectionHeading title="Người đồng hành cùng bạn" subtitle="Cô trực tiếp giảng dạy, chữa bài và giải đáp cho từng học viên." href="/gioi-thieu" />
      {!t ? (
        <div className="h-[420px] animate-pulse rounded-2xl bg-ink/[.05]" />
      ) : (
        <Reveal className="overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-sm">
          <InstructorPhoto t={t} className="aspect-[4/3]" />
          <div className="p-4">
            <h3 className="text-lg font-extrabold">{t.name}</h3>
            {t.title && <p className="text-xs text-muted">{t.title}</p>}
            {(t.quote || t.bio) && (
              <blockquote className="relative mt-3 pl-5 text-[12px] italic leading-relaxed text-ink/70">
                <Quote className="absolute left-0 top-0 size-3.5 -scale-x-100 fill-brand-300 text-brand-300" />
                <span className="line-clamp-4">{t.quote || t.bio}</span>
              </blockquote>
            )}
            <ul className="mt-3 grid auto-cols-fr grid-flow-col gap-2 text-center">
              {instructorStats(t).map((s) => (
                <li key={s.l} className="rounded-xl bg-brand-50 px-1 py-2">
                  <p className="text-sm font-extrabold text-brand-500">{s.v}</p>
                  <p className="text-[10px] leading-tight text-muted">{s.l}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/gioi-thieu"
              className="group mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white shadow-lg shadow-brand-500/30"
            >
              Tìm hiểu về cô <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      )}
    </div>
  );
}

/** Trang /gioi-thieu: hồ sơ đầy đủ của cô. */
export function InstructorProfile() {
  const { data: home, loading } = useHomeData();
  const t = home?.instructor;
  if (loading && !t) return <div className="mx-auto mt-28 h-[420px] max-w-6xl animate-pulse rounded-3xl bg-ink/[.05]" />;
  if (!t) return <p className="mx-auto mt-32 max-w-6xl px-4 text-muted">Chưa có hồ sơ giảng viên.</p>;
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-[#fff7f6] to-white pt-24 lg:pt-28">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 sm:px-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <InstructorPhoto t={t} className="mx-auto aspect-[4/5] w-full max-w-[380px] rounded-3xl shadow-2xl shadow-brand-500/20" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-500">
              Giới thiệu giảng viên
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{t.name}</h1>
            {t.title && <p className="mt-2 text-base text-muted">{t.title}</p>}
            {t.bio && <p className="mt-5 max-w-2xl leading-relaxed text-ink/80">{t.bio}</p>}
            {t.quote && (
              <blockquote className="relative mt-5 max-w-2xl rounded-2xl bg-white p-5 pl-12 text-[15px] italic leading-relaxed text-ink/75 shadow-sm ring-1 ring-brand-100">
                <Quote className="absolute left-4 top-5 size-5 -scale-x-100 fill-brand-300 text-brand-300" />
                {t.quote}
              </blockquote>
            )}
            <ul className="mt-6 grid max-w-xl auto-cols-fr grid-flow-col gap-3">
              {instructorStats(t).map((s) => (
                <li key={s.l} className="rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-ink/5">
                  <s.icon className="mx-auto size-5 text-brand-500" />
                  <p className="mt-1 text-lg font-extrabold">{s.v}</p>
                  <p className="text-[11px] text-muted">{s.l}</p>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/khoa-hoc"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-500/30 hover:bg-brand-600"
              >
                Xem khóa học của cô <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/hoc-thu"
                className="inline-flex items-center justify-center rounded-xl border-2 border-brand-300 bg-white px-6 py-3 font-semibold text-brand-500 hover:bg-brand-50"
              >
                Học thử miễn phí
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
        {t.highlights.length > 0 && (
          <Reveal className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
            <h2 className="text-xl font-extrabold">Vì sao học cùng cô?</h2>
            <ul className="mt-4 space-y-3">
              {t.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 fill-emerald-500 text-white" /> {h}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        <Reveal delay={0.08} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
          <h2 className="text-xl font-extrabold">Chuyên môn</h2>
          {t.education && (
            <p className="mt-4 flex items-start gap-2.5 text-sm">
              <GraduationCap className="mt-0.5 size-4 shrink-0 text-brand-500" /> {t.education}
            </p>
          )}
          {t.levelRange && <p className="mt-3 text-sm text-ink/80">Giảng dạy trình độ: <b>{t.levelRange}</b></p>}
          {t.skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {t.skills.map((s) => (
                <span key={s} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
                  {s}
                </span>
              ))}
            </div>
          )}
        </Reveal>
      </section>
    </>
  );
}
