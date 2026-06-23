import type { Metadata } from "next";
import { Noto_Sans_SC, ZCOOL_KuaiLe } from "next/font/google";
import "./globals.css";

const display = ZCOOL_KuaiLe({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const sans = Noto_Sans_SC({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "漂流鱼 DriftFish",
  description: "一条河流，一群鱼，一些没说出口的话。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
