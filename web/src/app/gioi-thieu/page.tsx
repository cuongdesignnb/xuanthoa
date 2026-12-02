import type { Metadata } from "next";
import { CtaStrip, PageShell } from "@/components/site";
import { InstructorProfile } from "@/components/Instructor";
import { TestimonialsAndAdvice } from "@/components/teachers/Highlights";

export const metadata: Metadata = {
  title: "Giới thiệu cô Xuân Thoa | Tiếng Nhật Xuân Thoa",
  description: "Cô Xuân Thoa trực tiếp biên soạn và giảng dạy các khóa học tiếng Nhật N5 – N1, luyện thi JLPT và giao tiếp dành cho người Việt.",
};

export default function AboutPage() {
  return (
    <PageShell cta={false}>
      <InstructorProfile />
      <div className="mt-10">
        <TestimonialsAndAdvice />
      </div>
      <CtaStrip title="Bắt đầu học tiếng Nhật cùng cô Xuân Thoa" text="Học thử miễn phí trước khi đăng ký — cô sẽ đồng hành cùng bạn suốt lộ trình." />
    </PageShell>
  );
}
