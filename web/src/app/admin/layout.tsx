import type { Metadata } from "next";
import { AdminProviders } from "@/components/admin/Providers";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Quản trị | Tiếng Nhật Xuân Thoa", template: "%s | Quản trị Xuân Thoa" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>;
}
