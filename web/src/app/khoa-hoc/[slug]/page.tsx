import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site";
import CourseDetail from "@/components/courses/CourseDetail";

export const metadata: Metadata = {
  title: "Chi tiết khóa học | Tiếng Nhật Xuân Thoa",
  description: "Lộ trình học chi tiết, tài liệu và đánh giá khóa học tiếng Nhật của cô Xuân Thoa. Học thử miễn phí bài đầu tiên.",
};

async function Inner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CourseDetail slug={slug} />;
}

export default function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <PageShell>
      <Suspense fallback={<div className="min-h-screen" />}>
        <Inner params={params} />
      </Suspense>
    </PageShell>
  );
}
