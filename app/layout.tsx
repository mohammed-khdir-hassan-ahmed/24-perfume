import type { Metadata } from "next";
import { fontSirwan } from "@/public/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "24 perfume | عەترەکانی 24 perfume",
  description: "عەترەکانی 24 perfume ببینە و لە ڕێگەی واتساپەوە داوا بکە.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ckb" dir="rtl" className={fontSirwan.variable}>
      <body>{children}</body>
    </html>
  );
}
