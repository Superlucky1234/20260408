import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals-fixed.css";
import { ResearchProvider } from "@/lib/research-context";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "时空对话者 - 中国传统美术对话式学习平台",
  description: "与黄公望对话，学习山水画，创作水墨作品，体验传统文化之美",
  keywords: ["传统美术", "水墨画", "AI对话", "学习平台", "传统文化"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-gradient-to-br from-ink-light to-stone-gray/10 font-sans text-ink-dark">
        <div className="relative flex min-h-screen flex-col">
          <div className="absolute inset-0 bg-[url('/textures/paper-texture.jpg')] opacity-[0.08] pointer-events-none" />
          <ResearchProvider>
            <div className="relative z-10 flex-1">{children}</div>
          </ResearchProvider>
          <footer className="relative z-10 border-t border-ink/10 py-4 text-center text-sm text-ink/60">
            <p>© 2026 时空对话者 - 上海交大设计学院IIDE专硕毕业设计</p>
            <p className="mt-1">探索传统艺术，连接古今智慧</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
