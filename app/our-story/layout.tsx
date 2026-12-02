
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Story | QIUIKS HERBALS Sivagangai",

  description:
    "Discover the story behind QIUIKS HERBALS, a herbal personal care brand from Sivagangai, Tamil Nadu. Learn about our traditional herbal hair oil preparation, herb sourcing and family journey.",

  keywords: [
    "QIUIKS HERBALS",
    "Qiuiks Herbals Sivagangai",
    "Herbal Hair Oil Sivagangai",
    "Traditional Herbal Hair Oil",
    "Tamil Nadu Herbal Products",
    "Herbal Personal Care",
    "மூலிகை எண்ணெய்",
    "சிவகங்கை மூலிகை பொருட்கள்",
    "QIUIKS HERBALS Our Story",
  ],

  alternates: {
    canonical: "/our-story",
  },

  openGraph: {
    title: "Our Story | QIUIKS HERBALS",
    description:
      "A family's herbal care journey from Sivagangai, Tamil Nadu.",
    url: "https://qiuiksherbals.netlify.app/our-story",
    type: "website",
  },
};

export default function OurStoryLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
