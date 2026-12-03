import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Yönetim",
    template: "%s · OyunKöşe Yönetim",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
