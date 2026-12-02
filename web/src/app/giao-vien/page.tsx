import { redirect } from "next/navigation";

/** Site cá nhân: trang "Đội ngũ giáo viên" cũ chuyển sang trang giới thiệu cô Thoa. */
export default function TeachersPage() {
  redirect("/gioi-thieu");
}
