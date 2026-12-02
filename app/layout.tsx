
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://qiuiksherbals.netlify.app"),

  title:
    "QIUIKS HERBALS | Herbal Hair Oil & Herbal Products in Tamil Nadu",

  description:
    "Shop QIUIKS HERBALS herbal hair oil, herbal soaps, shikakai powder, rosemary hair spray and traditional personal care products. Based in Sivagangai, Tamil Nadu. Order online via WhatsApp with courier delivery.",

  applicationName: "QIUIKS HERBALS",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "QIUIKS HERBALS | Herbal Hair Oil & Natural Personal Care",
    description:
      "Discover herbal hair oil, herbal soaps, shikakai powder and traditional personal care products from QIUIKS HERBALS in Sivagangai, Tamil Nadu.",
    url: "https://qiuiksherbals.netlify.app/",
    siteName: "QIUIKS HERBALS",
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "QIUIKS HERBALS | Herbal Products in Tamil Nadu",
    description:
      "Explore herbal hair care and personal care products from QIUIKS HERBALS, Sivagangai, Tamil Nadu.",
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
