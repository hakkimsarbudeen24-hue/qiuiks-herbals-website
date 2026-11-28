import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QIUIKS HERBALS | Herbal Care, Rooted in Nature",
  description: "Explore QIUIKS HERBALS traditional-inspired herbal care products. Order directly through WhatsApp.",
  openGraph: { title: "QIUIKS HERBALS", description: "Herbal care, rooted in nature.", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
