
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://qiuiksherbals.netlify.app"),

  title: "QIUIKS HERBALS | Herbal Hair Oil, Soaps & Personal Care",

  description:
    "Discover QIUIKS HERBALS, a herbal personal care brand in Sivagangai, Tamil Nadu. Shop herbal hair oil, rosemary hair spray, herbal soaps, shikakai powder and traditional herbal care products. Order through WhatsApp.",

  applicationName: "QIUIKS HERBALS",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "QIUIKS HERBALS | Herbal Care, Rooted in Nature",
    description:
      "Explore herbal hair care, skin care and traditional personal care products from QIUIKS HERBALS, Sivagangai, Tamil Nadu.",
    url: "https://qiuiksherbals.netlify.app/",
    siteName: "QIUIKS HERBALS",
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "QIUIKS HERBALS",
    description:
      "Herbal hair care and personal care products from Sivagangai, Tamil Nadu.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
